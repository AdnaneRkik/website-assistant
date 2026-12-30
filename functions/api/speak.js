import { MAX_TEXT, speak, VOICES } from "../_lib/assistant/speak.js";
import { overLimit } from "../_lib/assistant/limit.js";

const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const sound = (body, keep = true) => new Response(body, { headers: { "Content-Type": "application/octet-stream", "Cache-Control": keep ? "private, max-age=86400" : "no-store" } });

export async function onRequestPost({ request, env, waitUntil }) {
  const origin = request.headers.get("Origin");
  if (origin !== new URL(request.url).origin) return json({ error: "origin" }, 403);
  let body;
  try { body = JSON.parse((await request.text()).slice(0, 4000)); } catch (e) { return json({ error: "json" }, 400); }
  const text = String(body?.text || "").replace(/\s+/g, " ").trim(), lang = String(body?.lang || "");
  if (!text || text.length > MAX_TEXT || !Object.hasOwn(VOICES, lang)) return json({ error: "text" }, 400);
  // The same sentence is made once and then kept for a month at the nearest location.
  // Not in a request conversation: there the sentences are about the visitor's own business.
  const store = typeof caches === "undefined" || body.keep === false ? null : caches.default;
  const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`3 ${VOICES[lang]} ${text}`)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const key = new Request(`https://speak.internal/${lang}/${hash}`), kept = await store?.match(key);
  if (kept) return sound(kept.body);
  if (await overLimit(request, "speak", 30, 150)) return json({ error: "slow" }, 429);
  // Without a Deepgram key the voice shares the free allowance with the chat, so each visitor gets a few answers a day.
  const quiet = !env.DEEPGRAM_API_KEY && await overLimit(request, "speak-free", 8, 10);
  const r = quiet ? null : await speak(env, text, lang);
  if (!r) return json({ error: "resting" }, 503);
  if (!store) return sound(r.body, body.keep !== false);
  const [now, later] = r.body.tee(); // one goes to the visitor straight away, one is kept
  waitUntil(store.put(key, new Response(later, { headers: { "Content-Type": "application/octet-stream", "Cache-Control": "public, max-age=2592000" } })).catch((e) => console.error("speak: not kept", e.message)));
  return sound(now);
}
