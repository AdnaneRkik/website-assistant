import { ask, MAX_QUESTION } from "../_lib/assistant/core.js";
import { claudeWriter } from "../_lib/assistant/claude.js";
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
  if (await overLimit(request, "assistant", 6, 150)) return json({ error: "slow" }, 429);
  // Without a key, or after 100 questions a day from one visitor, the free model answers.
  const claude = env.ANTHROPIC_API_KEY && !(await overLimit(request, "claude", 6, 100)) ? claudeWriter(env.ANTHROPIC_API_KEY) : null;
  const reply = async (onStep) => { const { usage, reason, ...result } = await ask(env.AI, question, earlier, onStep, claude); return result; };
  if (!(request.headers.get("Accept") || "").includes("application/x-ndjson")) return json(await reply());
  // The chat window asks for one JSON line per step, then the checked answer as the last line.
  const lines = new ReadableStream({
    async start(out) {
      const line = (x) => out.enqueue(new TextEncoder().encode(JSON.stringify(x) + "\n"));
      try { line(await reply(line)); } catch (e) { console.error("assistant:", e.message); line({ error: "error" }); }
      out.close();
    },
  });
  return new Response(lines, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
