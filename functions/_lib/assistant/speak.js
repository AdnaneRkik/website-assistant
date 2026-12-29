// Reads an answer aloud with a natural voice. With a Deepgram key it uses Deepgram, otherwise the same family of
// voices on Cloudflare Workers AI. Those have no French, and they use the daily free allowance much faster.
export const VOICES = { en: "minerva", es: "silvia", fr: "agathe" }; // friendly and warm in Deepgram's own description
const ON_CLOUDFLARE = { en: "minerva", es: "selena" };
export const MAX_TEXT = 600;

// Written for the ear: names a voice would mumble, and thousands without a comma, which Spanish and French read as decimals.
const N8N = { en: "N eight N", es: "ene ocho ene", fr: "N huit N" };
export function forEar(text, lang) {
  const t = text.replace(/\bn8n\b/gi, N8N[lang]).replace(/(\d)[,.\u00a0\u202f](?=\d{3}(?!\d))/g, "$1").replace(/["“”«»]/g, "");
  return lang === "fr" ? t : t.replace(/\bAdnane\b/g, "Adnan"); // French reads the final e correctly
}

export async function speak(env, written, lang) {
  const voice = VOICES[lang];
  if (!voice) return null;
  const text = forEar(written, lang);
  if (env.DEEPGRAM_API_KEY) try {
    const r = await fetch(`https://api.deepgram.com/v1/speak?model=aura-2-${voice}-${lang}&encoding=mp3&mip_opt_out=true`, { method: "POST", headers: { Authorization: `Token ${env.DEEPGRAM_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ text }), signal: AbortSignal.timeout(12000) });
    if (r.ok) return { by: "deepgram", body: await r.arrayBuffer() };
    console.error("speak: Deepgram answered", r.status);
  } catch (e) { console.error("speak:", e.message); }
  if (!env.AI || lang === "fr") return null;
  try {
    const r = await env.AI.run(`@cf/deepgram/aura-2-${lang}`, { text, speaker: ON_CLOUDFLARE[lang], encoding: "mp3" }, { returnRawResponse: true });
    return r.ok ? { by: "cloudflare", body: await r.arrayBuffer() } : null;
  } catch (e) { console.error("speak:", e.message); return null; }
}
