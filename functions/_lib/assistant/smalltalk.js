// Thanks, greetings, goodbyes and compliments need no search and no AI. Only messages made up entirely of such words count:
// one other word ("Thanks, and in Excel?") and the message is treated as a question.
const list = (s) => new Set(s.split(" "));
// in order of weight: "thanks, bye" is a goodbye
const MARK = {
  bye: { en: list("bye goodbye"), es: list("adios chao"), fr: list("ciao revoir") },
  thanks: { en: list("thanks thank thankyou thx ty cheers appreciated"), es: list("gracias agradecido agradecida"), fr: list("merci") },
  hello: { en: list("hi hello hey morning afternoon evening greetings"), es: list("hola buenas buenos"), fr: list("bonjour salut bonsoir coucou") },
  praise: { en: list("great nice cool interesting awesome perfect amazing good excellent impressive helpful useful wonderful brilliant wow love"), es: list("interesante perfecto perfecta impresionante increible estupendo guay util bien vale"), fr: list("interessant parfait impressionnant utile bien bravo chouette") },
};
const NEUTRAL = list("ok okay super genial excellent top");
const FILL = list("that thats this it its is was were are so very much really a an the lot for your you all help info information answer answers i see got understood alright no yes yeah well done job work and to know have day one like looks sounds eso esto es era muy mucho muchas muchos mil por la el tu su ayuda respuesta informacion todo y que un una dias tardes noches trabajo me gusta si hasta luego pronto c'est cest c est tres beaucoup pour l'aide aide votre ta reponse tout et je vois d'accord accord au bonne bon journee soiree oui non le les travail");

const tidy = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019]/g, "'").replace(/\b(that|it)'s\b/g, "$1s");

export function smallTalk(text) {
  const t = tidy(text), words = t.match(/[a-z0-9']+/g) || [];
  if (/^(and |hi |hello |hey )*how are you( doing)?( today)?$/.test(words.join(" "))) return { kind: "hello", lang: "en" };
  if (/[?¿]/.test(t) || !words.length || words.length > 14 || /^(is|are|was|were|do|have|es|est)$/.test(words[0])) return null;
  let kind = "", lang = "";
  for (const w of words) {
    let known = FILL.has(w);
    if (NEUTRAL.has(w)) { known = true; kind ||= "praise"; }
    for (const [k, byLang] of Object.entries(MARK)) for (const [l, set] of Object.entries(byLang)) if (set.has(w)) {
      known = true; if (!kind || Object.keys(MARK).indexOf(k) < Object.keys(MARK).indexOf(kind)) kind = k;
      if (!lang) lang = l;
    }
    if (!known) return null;
  }
  return kind ? { kind, lang } : null;
}
