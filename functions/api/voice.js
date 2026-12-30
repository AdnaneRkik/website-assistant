import { listen, seconds, MAX_SECONDS, LONG_SECONDS, RATE } from "../_lib/assistant/voice.js";
import { MAX, counters } from "../_lib/assistant/brief.js";
import { overLimit } from "../_lib/assistant/limit.js";

const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// Without an id: a short question in the chat. With the id of a request conversation, which exists only after the robot check: up to 90 seconds.
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin"), url = new URL(request.url), id = (url.searchParams.get("id") || "").slice(0, 40), long = !!id;
  const max = 44 + (long ? LONG_SECONDS : MAX_SECONDS) * RATE * 2;
  if (origin && origin !== url.origin) return json({ error: "origin" }, 403);
  if (Number(request.headers.get("Content-Length")) > max) return json({ error: "audio" }, 413);
  if (await overLimit(request, "voice", 20, 200)) return json({ error: "slow" }, 429);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > max) return json({ error: "audio" }, 413);
  if (!seconds(bytes)) return json({ error: "audio" }, 400);
  if (long) {
    if (!env.BRIEFS) return json({ error: "off" }, 503);
    let n; try { n = await counters(env.BRIEFS).hear(id); } catch (e) { console.error("voice:", e.message); return json({ error: "off" }, 503); }
    if (!n) return json({ error: "gone" }, 410);
    if (n.heard > MAX.heard) return json({ error: "enough" }, 429);
  }
  const r = await listen(env.AI, bytes, url.searchParams.get("lang"), { key: env.DEEPGRAM_API_KEY, long });
  return json(r, r.error === "audio" ? 400 : 200);
}
