import { listen, MAX_SECONDS, RATE } from "../_lib/assistant/voice.js";
import { overLimit } from "../_lib/assistant/limit.js";

const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const MAX_BYTES = 44 + MAX_SECONDS * RATE * 2;

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "origin" }, 403);
  if (Number(request.headers.get("Content-Length")) > MAX_BYTES) return json({ error: "audio" }, 413);
  if (await overLimit(request, "voice", 20, 200)) return json({ error: "slow" }, 429);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_BYTES) return json({ error: "audio" }, 413);
  const r = await listen(env.AI, bytes, new URL(request.url).searchParams.get("lang"));
  return json(r, r.error === "audio" ? 400 : 200);
}
