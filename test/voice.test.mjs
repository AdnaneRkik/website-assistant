import test from "node:test"; import assert from "node:assert/strict";
import { listen, seconds } from "../functions/_lib/assistant/voice.js"; import { onRequestPost } from "../functions/api/voice.js";
const wav = (sec, rate = 16000) => { const n = Math.round(sec * rate) * 2, b = Buffer.alloc(44 + n); b.write("RIFF", 0); b.writeUInt32LE(36 + n, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n, 40); return new Uint8Array(b); };
const ai = (...outs) => { const seen = []; return { seen, run: async (m, i) => { seen.push(i); const o = outs[Math.min(seen.length, outs.length) - 1]; if (o instanceof Error) throw o; return o; } }; };
const said = (text, language) => ({ text, transcription_info: { language } });

test("only the expected kind of recording is accepted", async () => {
  assert.equal(seconds(wav(2)), 2); assert.equal(seconds(wav(2, 44100)), 0); assert.equal(seconds(new Uint8Array(100)), 0);
  const a = ai(said("x", "en")); assert.deepEqual(await listen(a, wav(17)), { error: "audio" }); assert.equal(a.seen.length, 0);
});
test("the text and the spoken language come back", async () => assert.deepEqual(await listen(ai(said(" ¿Usa Make? ", "es")), wav(1), "en"), { text: "¿Usa Make?", lang: "es" }));
test("an unexpected language is read again in the language of the page", async () => {
  const a = ai(said("Olá", "pt"), said("Hola", "es")); assert.deepEqual(await listen(a, wav(1), "es"), { text: "Hola", lang: "es" }); assert.equal(a.seen[1].language, "es");
});
test("silence and a repeated hint are not a question", async () => {
  assert.deepEqual(await listen(ai(said("", "en")), wav(1)), { error: "silent" });
  assert.deepEqual(await listen(ai(said("n8n, Make, Zapier, HubSpot, Airtable.", "en")), wav(1)), { error: "silent" });
  assert.equal((await listen(ai(said("Zapier", "en")), wav(1))).text, "Zapier");
});
test("when the allowance is used up the visitor is asked to type", async () => { assert.deepEqual(await listen(ai(new Error("4006")), wav(1)), { error: "resting" }); assert.deepEqual(await listen(null, wav(1)), { error: "resting" }); });
test("the address refuses other websites and files that are too big", async () => {
  const go = (body, headers = {}) => onRequestPost({ request: new Request("https://a.com/api/voice?lang=en", { method: "POST", body, headers }), env: { AI: ai(said("Hi there", "en")) } });
  assert.equal((await go(wav(1), { Origin: "https://b.com" })).status, 403); assert.equal((await go(wav(20))).status, 413); assert.equal((await go("hello")).status, 400);
  assert.deepEqual(await (await go(wav(1), { Origin: "https://a.com" })).json(), { text: "Hi there", lang: "en" });
});
