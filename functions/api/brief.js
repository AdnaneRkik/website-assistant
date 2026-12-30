// The visitor tells what they need: start (email and robot check), next (a question or the draft), send (one mail to the owner).
import { MAX, step, talkOf, briefOf, filesOf, seenOf, nameOf, mail, emailOk, counters } from "../_lib/assistant/brief.js";
import { claudeForm } from "../_lib/assistant/claude.js";
import { opened } from "../_lib/assistant/files.js";
import { overLimit } from "../_lib/assistant/limit.js";

const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const LANG = (x) => (["en", "es", "fr"].includes(x) ? x : "en");

// A typing mistake in the address would lose the answer. Only a domain that surely does not exist is refused.
async function noSuchDomain(email) {
  try { const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(email.split("@").pop())}&type=MX`, { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(2500) }); return (await r.json()).Status === 3; } catch (e) { return false; }
}
async function human(env, token, ip) {
  try { const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: String(token || "").slice(0, 5000), remoteip: ip }), signal: AbortSignal.timeout(8000) }); return (await r.json()).success === true; } catch (e) { return false; }
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "origin" }, 403);
  if (Number(request.headers.get("Content-Length") || 0) > 13e6) return json({ error: "long" }, 413);
  // New files to read come as a form with the text next to them, everything else is plain JSON.
  let raw, body, blobs = [];
  try { if (/^multipart\/form-data/.test(request.headers.get("Content-Type") || "")) { const form = await request.formData(); raw = String(form.get("json") || ""); blobs = form.getAll("file").filter((f) => typeof f !== "string").slice(0, 3); } else raw = await request.text(); if (raw.length > 13e6) return json({ error: "long" }, 413); body = JSON.parse(raw); } catch (e) { return json({ error: "json" }, 400); }
  if (!env.BRIEFS) return json({ error: "off" }, 503);
  const count = counters(env.BRIEFS), lang = LANG(body?.lang), id = String(body?.id || "").slice(0, 40);
  try {
    if (body?.do === "start") {
      if (body.fax) return json({ id: crypto.randomUUID() }); // a robot filled the hidden field; this number leads nowhere
      const email = String(body.email || "").trim();
      if (!emailOk(email)) return json({ error: "email" }, 400);
      if (await overLimit(request, "brief", 5, 15)) return json({ error: "slow" }, 429);
      if (await noSuchDomain(email)) return json({ error: "email" }, 400);
      if (!(await human(env, body.ts, request.headers.get("CF-Connecting-IP")))) return json({ error: "check" }, 403);
      const made = await count.start(); return made ? json({ id: made }) : json({ error: "full" }, 429);
    }
    if (body?.do === "next") {
      if (raw.length > 60000) return json({ error: "long" }, 413);
      const talk = talkOf(body.talk); if ((Array.isArray(body.talk) ? body.talk : []).reduce((n, t) => n + String(t?.text || "").length, 0) > MAX.all) return json({ error: "long" }, 413);
      if (!talk.at(-1)?.me || talk.find((t) => t.me).text.length < 2) return json({ error: "empty" }, 400);
      const row = await count.take(id); if (!row) return json({ error: "gone" }, 410);
      const set = MAX.reserve + MAX.perFile * blobs.length, write = env.ANTHROPIC_API_KEY && row.calls <= MAX.calls && (await count.rich(set)) ? claudeForm(env.ANTHROPIC_API_KEY) : null;
      const files = (Array.isArray(body.files) ? body.files : []).slice(0, 3).map(nameOf), fresh = write && blobs.length ? await opened(env.AI, blobs.map((f) => ({ name: nameOf(f.name), blob: f }))) : [];
      const { reason, dollars, asked, drafts, odd, ...out } = await step({ talk, files, fresh, notes: seenOf(body.seen), draft: briefOf(body.draft), lang }, row, write);
      if (reason) console.log("brief:", reason.slice(0, 200));
      await count.count(id, { asked, drafts, odd, dollars: dollars === null ? 0 : (dollars || 0) - (write ? set : 0) });
      if (odd && row.odd + 1 >= MAX.odd) return json({ closed: true });
      const unread = blobs.map((f) => nameOf(f.name)).filter((n) => !out.seen?.some((f) => f.name === n)); // Adnane gets them all the same
      return json(unread.length ? { ...out, unread } : out);
    }
    if (body?.do === "send") {
      const email = String(body.email || "").trim(), talk = talkOf(body.talk, 40000), files = filesOf(body.attachments);
      if (!emailOk(email) || (await noSuchDomain(email))) return json({ error: "email" }, 400);
      if (!files) return json({ error: "file" }, 400);
      if (!talk.some((t) => t.me && t.text.length > 1)) return json({ error: "empty" }, 400);
      const free = await count.send(id); if (free !== "ok") return json({ error: free }, free === "gone" ? 410 : 429);
      const m = mail({ name: body.name, email, brief: briefOf(body.brief), talk, lang, files: files.map((f) => f.filename), notes: seenOf(body.seen).filter((n) => files.some((f) => f.filename === n.name)), from: body.from });
      const sent = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: "Website Requests <leads@send.adnaneautomations.com>", to: [env.CONTACT_TO], reply_to: email, ...m, ...(files.length ? { attachments: files } : {}) }) }).catch(() => ({ ok: false }));
      if (!sent.ok) { await count.unsend(id, 1); return json({ error: "send" }, 502); }
      return json({ sent: true });
    }
  } catch (e) { console.error("brief:", e.message); return json({ error: "error" }, 500); }
  return json({ error: "json" }, 400);
}
