// Turns speech into text: a short question in the chat, or a longer description in the request conversation.
// The recording is only passed on to the speech model, never stored.
export const VOICE_MODEL = "@cf/openai/whisper-large-v3-turbo";
export const MAX_SECONDS = 16, LONG_SECONDS = 91, RATE = 16000;
const LANGS = ["en", "es", "fr"];
// The names a visitor is likely to say. Without them "n8n" and "BigQuery" are often written wrong.
const NAMES = ["Adnane", "n8n", "Make", "Zapier", "HubSpot", "Airtable", "BigQuery", "Shopify", "QuickBooks", "Claude", "MCP"], HINT = NAMES.join(", ") + ".";

// Only the plain WAV file the chat window makes: 16 kHz, one channel, 16 bit.
export function seconds(bytes) {
  if (bytes.length < 46) return 0;
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), tag = (at) => String.fromCharCode(...bytes.subarray(at, at + 4));
  if (tag(0) !== "RIFF" || tag(8) !== "WAVE" || tag(36) !== "data" || v.getUint16(20, true) !== 1 || v.getUint16(22, true) !== 1 || v.getUint32(24, true) !== RATE || v.getUint16(34, true) !== 16) return 0;
  return (bytes.length - 44) / (RATE * 2);
}

function base64(bytes) {
  let s = ""; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}

// Whisper on Cloudflare: inside the free daily allowance.
async function whisper(ai, bytes, page) {
  const input = { audio: base64(bytes), vad_filter: true, initial_prompt: HINT };
  let out = await ai.run(VOICE_MODEL, input), lang = out.transcription_info?.language;
  if (out.text?.trim() && !LANGS.includes(lang)) { lang = page; out = await ai.run(VOICE_MODEL, { ...input, language: lang }); }
  return { text: String(out.text || ""), lang };
}
// Deepgram: takes over when Cloudflare fails, is too slow or its allowance is used up. mip_opt_out: the recording is not kept for training.
async function deepgram(key, bytes, page) {
  const q = new URLSearchParams([["model", "nova-3"], ["language", "multi"], ["smart_format", "true"], ["mip_opt_out", "true"], ...[...NAMES, "Jotform", "GoHighLevel", "Pipedrive", "Retool", "Google Sheets", "WhatsApp"].map((n) => ["keyterm", n])]);
  const r = await fetch("https://api.deepgram.com/v1/listen?" + q, { method: "POST", headers: { Authorization: `Token ${key}`, "Content-Type": "audio/wav" }, body: bytes, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error("deepgram " + r.status);
  const a = (await r.json()).results?.channels?.[0]?.alternatives?.[0], lang = a?.languages?.[0];
  return { text: String(a?.transcript || ""), lang: LANGS.includes(lang) ? lang : page };
}
const within = (ms, job) => { let t; return Promise.race([job, new Promise((_, no) => { t = setTimeout(() => no(new Error("too slow")), ms); })]).finally(() => clearTimeout(t)); };
const N8N = /\b(?:n|ene)[\s,-]*(?:eight|8|ocho|huit)[\s,-]*(?:n|ene)\b/gi; // spoken letter by letter

// page: the language of the page, used when the spoken language is none of the three. key: Deepgram, optional. long: the request conversation.
export async function listen(ai, bytes, page = "en", { key = "", long = false, wait = long ? 15000 : 8000 } = {}) {
  const length = seconds(bytes); page = LANGS.includes(page) ? page : "en";
  if (!length || length > (long ? LONG_SECONDS : MAX_SECONDS)) return { error: "audio" };
  const ways = [ai && (() => within(wait, whisper(ai, bytes, page))), key && (() => deepgram(key, bytes, page))].filter(Boolean);
  for (const way of ways) {
    try {
      const out = await way(), text = out.text.replace(/\s+/g, " ").replace(N8N, "n8n").trim().slice(0, long ? 3000 : 300);
      // On noise the model tends to repeat the hint. That is not a question.
      if (text.length < 2 || HINT.toLowerCase().includes(text.toLowerCase().replace(/[.?!]+$/, "")) && text.split(",").length > 2) return { error: "silent" };
      return { text, lang: out.lang };
    } catch (e) { console.error("voice:", e.message); }
  }
  return { error: "resting" };
}
