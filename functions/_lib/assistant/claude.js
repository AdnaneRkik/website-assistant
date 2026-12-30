// Claude writes the answer. Use the key of a prepaid account with a monthly limit, so the cost has a ceiling.
// Any failure here (limit reached, credit used up, busy, too slow, refused) is thrown, and core.js lets the free model answer.
import Anthropic from "@anthropic-ai/sdk";

export const CLAUDE_MODEL = "claude-opus-5-6";
const PRICE = { input: 4, output: 20 }; // dollars per million tokens, for the evaluation

export function claudeWriter(apiKey, more = {}) {
  if (!apiKey) return null;
  const client = new Anthropic({ apiKey, maxRetries: 1, timeout: 12000, ...more });
  // onText gets the text written so far.
  return async (system, user, onText) => {
    let text = "";
    const stream = client.messages.stream({ model: CLAUDE_MODEL, max_tokens: 2000, output_config: { effort: "low" }, system, messages: [{ role: "user", content: user }] }, { signal: AbortSignal.timeout(20000) });
    stream.on("text", (t) => { text += t; onText(text); });
    const { usage, stop_reason } = await stream.finalMessage();
    if (stop_reason !== "end_turn") throw new Error(`Claude stopped: ${stop_reason}`);
    return { text, usage: { dollars: (usage.input_tokens * PRICE.input + usage.output_tokens * PRICE.output) / 1e6 } };
  };
}

// Claude fills in a form with fixed fields instead of writing free text.
export function claudeForm(apiKey, more = {}) {
  const client = new Anthropic({ apiKey, maxRetries: 0, timeout: 20000, ...more }); // the prepared question is better than a long wait
  return async (system, user, schema) => { // user: text, or a list of blocks with files
    const { content, usage, stop_reason } = await client.messages.create({ model: CLAUDE_MODEL, max_tokens: 3000, output_config: { effort: "low", format: { type: "json_schema", schema } }, system, messages: [{ role: "user", content: user }] }, Array.isArray(user) ? { timeout: 40000 } : {});
    const dollars = (usage.input_tokens * PRICE.input + usage.output_tokens * PRICE.output) / 1e6;
    try { if (stop_reason !== "end_turn") throw new Error(`Claude stopped: ${stop_reason}`); return { data: JSON.parse(content.findLast((c) => c.type === "text").text), dollars }; } catch (e) { throw Object.assign(e, { dollars }); }
  };
}
