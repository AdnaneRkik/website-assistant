// Reads an answer aloud with a natural voice. With a Deepgram key it uses Deepgram, otherwise the same family of
// voices on Cloudflare Workers AI. Those have no French, and they use the daily free allowance much faster.
// Friendly voices that also stay the same person: measured over seven sentences, "minerva" moved 5.3 semitones, "helena" 1.8.
export const VOICES = { en: "helena", es: "silvia", fr: "agathe" };
const ON_CLOUDFLARE = { en: "helena", es: "selena" };
export const MAX_TEXT = 1000;
// Plain samples, 24,000 a second, 16 bit, one channel: the browser can play them while the rest is still being made.
const SOUND = { encoding: "linear16", container: "none", sample_rate: 24000 };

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
    const r = await fetch(`https://api.deepgram.com/v1/speak?model=aura-2-${voice}-${lang}&${new URLSearchParams(SOUND)}&mip_opt_out=true`, { method: "POST", headers: { Authorization: `Token ${env.DEEPGRAM_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ text }), signal: AbortSignal.timeout(45000) });
    if (r.ok) return { by: "deepgram", body: r.body };
    console.error("speak: Deepgram answered", r.status);
  } catch (e) { console.error("speak:", e.message); }
  if (!env.AI || lang === "fr") return null;
  try {
    const r = await env.AI.run(`@cf/deepgram/aura-2-${lang}`, { text, speaker: ON_CLOUDFLARE[lang], ...SOUND }, { returnRawResponse: true });
    return r.ok ? { by: "cloudflare", body: r.body } : null;
  } catch (e) { console.error("speak:", e.message); return null; }
}
