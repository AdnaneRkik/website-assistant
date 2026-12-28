import { ask, MAX_QUESTION } from "../_lib/assistant/core.js";
import { overLimit } from "../_lib/assistant/limit.js";

const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "origin" }, 403);
  const raw = await request.text();
  if (raw.length > 4000) return json({ error: "long" }, 413);
  let body;
  try { body = JSON.parse(raw); } catch (e) { return json({ error: "json" }, 400); }
  const question = String(body?.question || "").trim(), earlier = String(body?.earlier || "").trim().slice(0, MAX_QUESTION);
  if (question.length < 2) return json({ error: "empty" }, 400);
  if (question.length > MAX_QUESTION) return json({ error: "long" }, 400);
  if (await overLimit(request, "assistant", 6, 40)) return json({ error: "slow" }, 429);
  const { usage, reason, ...result } = await ask(env.AI, question, earlier);
  return json(result);
}
