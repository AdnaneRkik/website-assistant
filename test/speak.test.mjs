import test from "node:test"; import assert from "node:assert/strict";
import { onRequestPost } from "../functions/api/speak.js"; import { forEar } from "../functions/_lib/assistant/speak.js";
const sound = () => new Response(new Uint8Array([255, 243, 1]));
const go = (body, env = {}, origin = "https://a.com") => onRequestPost({ request: new Request("https://a.com/api/speak", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body), headers: origin ? { Origin: origin } : {} }), env });
const cloud = (seen = []) => ({ seen, AI: { run: async (m, i) => { seen.push([m, i]); return sound(); } } });
const withFetch = async (reply, run) => { const real = globalThis.fetch, seen = []; globalThis.fetch = async (u, o) => { seen.push([String(u), o]); return reply(); }; try { await run(seen); } finally { globalThis.fetch = real; } };

test("only this website may ask, and only for short text in a known language", async () => {
  assert.equal((await go({ text: "Hi", lang: "en" }, cloud(), "https://b.com")).status, 403); assert.equal((await go({ text: "Hi", lang: "en" }, cloud(), "")).status, 403);
  for (const bad of ["x", { text: "", lang: "en" }, { text: "Hi", lang: "de" }, { text: "Hi", lang: "toString" }, { text: "a".repeat(1001), lang: "en" }]) assert.equal((await go(bad, cloud())).status, 400);
});
test("without a key the voice comes from Cloudflare, which has no French", async () => {
  const env = cloud(), r = await go({ text: "Hola  a\ntodos", lang: "es" }, env);
  assert.equal(r.headers.get("Content-Type"), "application/octet-stream"); assert.equal(env.seen[0][0], "@cf/deepgram/aura-2-es"); assert.equal(env.seen[0][1].text, "Hola a todos");
  assert.equal((await go({ text: "Bonjour", lang: "fr" }, cloud())).status, 503); assert.equal((await go({ text: "Hi", lang: "en" }, {})).status, 503);
});
test("with a key Deepgram speaks all three, and Cloudflare helps when it fails", async () => {
  await withFetch(sound, async (seen) => { const env = { ...cloud(), DEEPGRAM_API_KEY: "k" }; assert.equal((await go({ text: "Bonjour", lang: "fr" }, env)).status, 200); assert.match(seen[0][0], /aura-2-agathe-fr&encoding=linear16&container=none&sample_rate=24000/); assert.equal(seen[0][1].headers.Authorization, "Token k"); assert.equal(env.seen.length, 0); });
  await withFetch(() => new Response("no credit", { status: 402 }), async () => { const env = { ...cloud(), DEEPGRAM_API_KEY: "k" }; assert.equal((await go({ text: "Hello", lang: "en" }, env)).status, 200); assert.equal(env.seen.length, 1); assert.equal((await go({ text: "Bonjour", lang: "fr" }, env)).status, 503); });
});
test("names and numbers are spelled for the ear", () => {
  assert.equal(forEar('Adnane built 5 n8n flows, 2,909 hours, version 2.5, "Payout Check".', "en"), "Adnan built 5 N eight N flows, 2909 hours, version 2.5, Payout Check.");
  assert.equal(forEar("Adnane usa n8n: 2.909 horas.", "es"), "Adnan usa ene ocho ene: 2909 horas.");
});
