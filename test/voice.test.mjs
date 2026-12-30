import test from "node:test"; import assert from "node:assert/strict";
import { listen, seconds } from "../functions/_lib/assistant/voice.js"; import { onRequestPost } from "../functions/api/voice.js";
import { MAX, counters } from "../functions/_lib/assistant/brief.js"; import { d1 } from "./sqlite-d1.mjs";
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

/* Deepgram stands in */
async function withDeepgram(answer, run) { const real = globalThis.fetch, calls = []; globalThis.fetch = async (url, o) => { calls.push({ url: String(url), o }); return answer instanceof Error ? Promise.reject(answer) : answer(); }; try { return await run(calls); } finally { globalThis.fetch = real; } }
const heard = (transcript, lang) => () => Response.json({ results: { channels: [{ alternatives: [{ transcript, languages: [lang] }] }] } });
test("Deepgram takes over when Cloudflare fails or takes too long, and only then", async () => {
  await withDeepgram(heard("Hola, uso Make", "es"), async (calls) => {
    assert.equal((await listen(ai(said("Hi there", "en")), wav(1), "en", { key: "k" })).text, "Hi there"); assert.equal(calls.length, 0);
    assert.deepEqual(await listen(ai(new Error("4006")), wav(1), "en", { key: "k" }), { text: "Hola, uso Make", lang: "es" });
    assert.match(calls[0].url, /language=multi&.*mip_opt_out=true.*keyterm=n8n/); assert.equal(calls[0].o.headers.Authorization, "Token k");
    assert.equal((await listen({ run: () => new Promise(() => {}) }, wav(1), "en", { key: "k", wait: 20 })).text, "Hola, uso Make"); assert.equal(calls.length, 2);
    assert.deepEqual(await listen(ai(said("", "en")), wav(1), "en", { key: "k" }), { error: "silent" }); assert.equal(calls.length, 2);
  });
  await withDeepgram(new Error("down"), async () => assert.deepEqual(await listen(null, wav(1), "en", { key: "k" }), { error: "resting" }));
  await withDeepgram(heard("", "en"), async () => assert.deepEqual(await listen(null, wav(1), "en", { key: "k" }), { error: "silent" }));
});
test("n8n spoken letter by letter is written as n8n", async () => {
  for (const [t, want] of [["maybe with n eight n or make", "maybe with n8n or make"], ["con ene ocho ene", "con n8n"], ["N 8 N works", "n8n works"], ["we have eight new orders", "we have eight new orders"]]) assert.equal((await listen(ai(said(t, "en")), wav(1))).text, want);
});
test("a long recording needs a request conversation that is open, and is counted", async () => {
  const db = d1(), count = counters(db), id = await count.start(), a = ai(said("word ".repeat(1000), "en"));
  const go = (q, sec, env = { AI: a, BRIEFS: db }) => onRequestPost({ request: new Request("https://a.com/api/voice?lang=en" + q, { method: "POST", body: wav(sec) }), env });
  assert.equal((await go("", 60)).status, 413); assert.equal((await go("&id=nope", 60)).status, 410); assert.equal((await go("&id=" + id, 95)).status, 413); assert.equal(a.seen.length, 0);
  const r = await go("&id=" + id, 90); assert.equal(r.status, 200); assert.equal((await r.json()).text.length, 3000);
  assert.equal((await go("&id=" + id, 5, { AI: a })).status, 503);
  for (let i = 1; i < MAX.heard; i++) assert.equal((await go("&id=" + id, 1)).status, 200);
  assert.deepEqual(await (await go("&id=" + id, 1)).json(), { error: "enough" }); assert.equal(a.seen.length, MAX.heard);
  const two = await count.start(); await count.send(two); assert.equal((await go("&id=" + two, 1)).status, 410);
});
