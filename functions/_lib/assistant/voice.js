// Turns a short spoken question into text. The recording is only passed on to the speech model, never stored.
export const VOICE_MODEL = "@cf/openai/whisper-large-v3-turbo";
export const MAX_SECONDS = 16, RATE = 16000;
const LANGS = ["en", "es", "fr"];
// The names a visitor is likely to say. Without them "n8n" and "BigQuery" are often written wrong.
const HINT = "Adnane, n8n, Make, Zapier, HubSpot, Airtable, BigQuery, Shopify, QuickBooks, Claude, MCP.";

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

// page: the language of the page, used when the spoken language is none of the three.
export async function listen(ai, bytes, page = "en") {
  const long = seconds(bytes);
  if (!long || long > MAX_SECONDS) return { error: "audio" };
  if (!ai) return { error: "resting" };
  const input = { audio: base64(bytes), vad_filter: true, initial_prompt: HINT };
  try {
    let out = await ai.run(VOICE_MODEL, input), lang = out.transcription_info?.language;
    if (out.text?.trim() && !LANGS.includes(lang)) { lang = LANGS.includes(page) ? page : "en"; out = await ai.run(VOICE_MODEL, { ...input, language: lang }); }
    const text = String(out.text || "").replace(/\s+/g, " ").trim().slice(0, 300);
    // On noise the model tends to repeat the hint. That is not a question.
    if (text.length < 2 || HINT.toLowerCase().includes(text.toLowerCase().replace(/[.?!]+$/, "")) && text.split(",").length > 2) return { error: "silent" };
    return { text, lang };
  } catch (e) { console.error("voice:", e.message); return { error: "resting" }; }
}
