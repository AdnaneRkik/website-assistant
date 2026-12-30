/* Website assistant. Adds the chat to the page and talks to /api/assistant. No cookies, nothing is stored. */
(function () {
  const TEXT = {
    en: { open: "Ask AI", offer: "Tell Adnane what you need", mind: "It sounds like you have something in mind. I can write it down for Adnane, he answers by email within a day.",  title: "Adnane's assistant", hello: "What would you like to know about Adnane's work?", ph: "Type or talk", reply: "Ask another question", talk: "Talk", hear: "Listening...", wait: "Writing down your question", stop: "Done", cancel: "Cancel", listen: "Listen", quiet: "Stop", private: "Your voice is turned into text and is not stored.", mute: "Reading aloud isn't available right now.",
      silent: "I didn't hear a question. Tap the microphone and try again.", blocked: "The microphone is blocked. Allow it in your browser, or type your question.", novoice: "Voice isn't available right now. Please type your question.", send: "Send", close: "Close", fresh: "New chat", big: "Larger window", less: "Smaller window", note: "AI can make mistakes.", policy: "Privacy",
      searching: "Searching this website", reading: "Reading", checking: "Checking the answer against the website", done: (n) => `Read ${n} sources and checked the answer`, looked: (n) => `Read ${n} sources`, own: "Prepared answer from this website, not written by the AI", closest: "The AI isn't available right now. This is the closest prepared answer on this website:",
      missing: (x) => `I couldn't find anything about ${x} on this website. The quickest way to find out is to ask Adnane, he usually replies within a day.`, none: "I'm sorry, I couldn't find that on this website. The quickest way to find out is to ask Adnane, he usually replies within a day.", unsure: "Good question, but I'm not sure enough to answer it. These pages may help, or ask Adnane directly.", resting: "The assistant isn't available right now. These pages may help:", slow: "That's a lot of questions at once. Please wait a minute.", long: "Please keep the question under 300 characters.", error: "Something went wrong. Please try again.",
      chat: { thanks: "You're welcome! If you have a task in mind, describe it, and I'll look for something similar Adnane has built.", praise: "Glad you like it! If you have a task in mind, describe it, and I'll look for something similar Adnane has built.", hello: "Hello! Ask me what Adnane builds, which tools he works with, or how a project starts.", bye: "Goodbye, and thanks for stopping by. If you need Adnane later, his contact details are at the bottom of the page." }, contact: "Contact details", upwork: "Upwork profile",
      ready: [
        ["Have you connected Shopify to other tools?", "Yes. For an art store I built five n8n workflows: Shopify orders go into Airtable, the print suppliers' emails are read for status and tracking, and the customer gets the tracking number without anyone copying it.", "Shopify to Supplier Order Pipeline", "#project=shopify-supplier-pipeline"],
        ["Can you build an AI voice agent?", "Yes, and you can hear one. In the Estimate Caller demo a voice agent follows up on an estimate, answers simple questions, refuses a discount and leaves the office a note. It is a demo with a made-up company, not a client project. You can also talk to me: tap the microphone below.", "Estimate Caller", "/demos/estimate-caller/"],
        ["Which AI agents and demos can I try?", "There are 16 working demos on this site, all with made-up or public data. Good ones to start with: the HubSpot Lead Desk, where AI reads an enquiry and drafts the reply, Ask Your Numbers, which answers questions about sales data, and the Estimate Caller, a voice agent you can listen to.", "Demos", "/demos/"],
        ["How much does a project cost?", "It depends on the scope, so there is no price list here. Projects are hourly or fixed price with milestones. Describe what you need, and I answer in writing with a price.", "Contact", "#contact"],
        ["Which tools do you work with?", "Mostly n8n, Make, Zapier, Claude and OpenAI for automation and AI, BigQuery, SQL and Python for data, and Looker Studio, Power BI and Tableau for dashboards. I also connect tools like HubSpot, Shopify, Stripe, Airtable and Google Sheets. If your tool has an API or an export, I can work with it.", "Services", "/#services"],
        ["How much experience do you have?", "On Upwork I have delivered 85 projects and 2,909 hours, with 100% Job Success and the Top Rated Plus badge. The 50 public reviews are there for you to read.", "Upwork", "https://www.upwork.com/freelancers/~011fca57c867ae0152"],
      ] },
    es: { open: "Pregunta a la IA", offer: "Cuéntale a Adnane qué necesitas", mind: "Parece que tienes algo en mente. Puedo anotarlo para Adnane, él responde por email en menos de 24 horas.",  title: "Asistente de Adnane", hello: "¿Qué te gustaría saber del trabajo de Adnane?", ph: "Escribe o habla", reply: "Haz otra pregunta", talk: "Hablar", hear: "Te escucho...", wait: "Escribiendo tu pregunta", stop: "Listo", cancel: "Cancelar", listen: "Escuchar", quiet: "Parar", private: "Tu voz se convierte en texto y no se guarda.", mute: "Ahora mismo no puedo leerlo en voz alta.",
      silent: "No he oído ninguna pregunta. Toca el micrófono y prueba otra vez.", blocked: "El micrófono está bloqueado. Permítelo en el navegador o escribe tu pregunta.", novoice: "La voz no está disponible ahora. Escribe tu pregunta, por favor.", send: "Enviar", close: "Cerrar", fresh: "Nueva conversación", big: "Ventana más grande", less: "Ventana más pequeña", note: "La IA puede equivocarse.", policy: "Privacidad",
      searching: "Buscando en esta web", reading: "Leyendo", checking: "Comprobando la respuesta con la web", done: (n) => `${n} fuentes leídas y respuesta comprobada`, looked: (n) => `${n} fuentes leídas`, own: "Respuesta preparada de esta web, no la escribió la IA", closest: "La IA no está disponible ahora mismo. Esta es la respuesta preparada más cercana de esta web:",
      missing: (x) => `No he encontrado nada sobre ${x} en esta web. Lo más rápido es preguntarle a Adnane, suele responder en un día.`, none: "Lo siento, eso no lo encuentro en esta web. Lo más rápido es preguntarle a Adnane, suele responder en un día.", unsure: "Buena pregunta, pero no estoy lo bastante seguro para responder. Estas páginas pueden ayudar, o pregunta a Adnane directamente.", resting: "El asistente no está disponible ahora mismo. Estas páginas pueden ayudar:", slow: "Son muchas preguntas seguidas. Espera un minuto, por favor.", long: "La pregunta no puede pasar de 300 caracteres.", error: "Algo ha fallado. Inténtalo de nuevo.",
      chat: { thanks: "¡De nada! Si tienes una tarea en mente, cuéntamela y busco algo parecido que haya hecho Adnane.", praise: "¡Me alegro de que te guste! Si tienes una tarea en mente, cuéntamela y busco algo parecido que haya hecho Adnane.", hello: "¡Hola! Pregúntame qué construye Adnane, con qué herramientas trabaja o cómo empieza un proyecto.", bye: "¡Hasta luego, y gracias por tu visita! Si más adelante necesitas a Adnane, sus datos de contacto están al final de la página." }, contact: "Datos de contacto", upwork: "Perfil de Upwork",
      ready: [
        ["¿Has conectado Shopify con otras herramientas?", "Sí. Para una tienda de arte creé cinco workflows en n8n: los pedidos de Shopify entran en Airtable, se leen los correos de las imprentas para saber el estado y el seguimiento, y el cliente recibe el número de envío sin que nadie lo copie.", "Shopify to Supplier Order Pipeline", "#project=shopify-supplier-pipeline"],
        ["¿Puedes crear un agente de voz con IA?", "Sí, y puedes escuchar uno. En la demo de llamadas de seguimiento, un agente de voz llama por un presupuesto, contesta lo sencillo, no concede descuentos y deja una nota a la oficina. Es una demo en inglés con una empresa inventada, no un proyecto de cliente. También puedes hablar conmigo: toca el micrófono de abajo.", "Estimate Caller", "/demos/estimate-caller/"],
        ["¿Qué agentes de IA y demos puedo probar?", "En esta web hay 16 demos que funcionan, todas con datos inventados o públicos. Para empezar: HubSpot Lead Desk, donde la IA lee una consulta y prepara la respuesta, Ask Your Numbers, que contesta preguntas sobre ventas, y Estimate Caller, un agente de voz que puedes escuchar.", "Demos", "/demos/"],
        ["¿Cuánto cuesta un proyecto?", "Depende del alcance, así que aquí no hay lista de precios. Trabajo por horas o a precio fijo con hitos. Cuéntame qué necesitas y te respondo por escrito con un precio.", "Contact", "#contact"],
        ["¿Con qué herramientas trabajas?", "Sobre todo n8n, Make, Zapier, Claude y OpenAI para automatización e IA, BigQuery, SQL y Python para datos, y Looker Studio, Power BI y Tableau para dashboards. También conecto HubSpot, Shopify, Stripe, Airtable o Google Sheets. Si tu herramienta tiene API o exportación, puedo trabajar con ella.", "Services", "/#services"],
        ["¿Cuánta experiencia tienes?", "En Upwork he entregado 85 proyectos y 2.909 horas, con un 100% de Job Success y la insignia Top Rated Plus. Hay 50 reseñas públicas que puedes leer.", "Upwork", "https://www.upwork.com/freelancers/~011fca57c867ae0152"],
      ] },
    fr: { open: "Demander à l'IA", offer: "Dites à Adnane ce qu'il vous faut", mind: "On dirait que vous avez un projet en tête. Je peux le noter pour Adnane, il répond par email sous 24 heures.",  title: "L'assistant d'Adnane", hello: "Que voulez-vous savoir sur le travail d'Adnane ?", ph: "Écrivez ou parlez", reply: "Posez une autre question", talk: "Parler", hear: "Je vous écoute...", wait: "J'écris votre question", stop: "Terminé", cancel: "Annuler", listen: "Écouter", quiet: "Arrêter", private: "Votre voix est transformée en texte et n'est pas conservée.", mute: "La lecture à voix haute n'est pas disponible pour le moment.",
      silent: "Je n'ai pas entendu de question. Touchez le micro et réessayez.", blocked: "Le micro est bloqué. Autorisez-le dans le navigateur, ou écrivez votre question.", novoice: "La voix n'est pas disponible pour le moment. Écrivez votre question.", send: "Envoyer", close: "Fermer", fresh: "Nouvelle conversation", big: "Agrandir la fenêtre", less: "Réduire la fenêtre", note: "L'IA peut se tromper.", policy: "Confidentialité",
      searching: "Recherche sur ce site", reading: "Lecture de", checking: "Vérification de la réponse avec le site", done: (n) => `${n} sources lues et réponse vérifiée`, looked: (n) => `${n} sources lues`, own: "Réponse préparée de ce site, pas écrite par l'IA", closest: "L'IA n'est pas disponible pour le moment. Voici la réponse préparée la plus proche sur ce site :",
      missing: (x) => `Je n'ai rien trouvé sur ${x} sur ce site. Le plus rapide est de demander à Adnane, il répond en général sous 24 heures.`, none: "Désolé, je n'ai pas trouvé cela sur ce site. Le plus rapide est de demander à Adnane, il répond en général sous 24 heures.", unsure: "Bonne question, mais je ne suis pas assez sûr pour répondre. Ces pages peuvent aider, ou demandez directement à Adnane.", resting: "L'assistant n'est pas disponible pour le moment. Ces pages peuvent aider :", slow: "Cela fait beaucoup de questions d'un coup. Attendez une minute, s'il vous plaît.", long: "La question ne peut pas dépasser 300 caractères.", error: "Un problème est survenu. Réessayez.",
      chat: { thanks: "Avec plaisir ! Si vous avez une tâche en tête, décrivez-la et je chercherai quelque chose de semblable qu'Adnane a construit.", praise: "Content que ça vous plaise ! Si vous avez une tâche en tête, décrivez-la et je chercherai quelque chose de semblable qu'Adnane a construit.", hello: "Bonjour ! Demandez-moi ce que construit Adnane, avec quels outils il travaille ou comment commence un projet.", bye: "Au revoir, et merci de votre visite ! Si vous avez besoin d'Adnane plus tard, ses coordonnées sont en bas de la page." }, contact: "Coordonnées", upwork: "Profil Upwork",
      ready: [
        ["Avez-vous déjà connecté Shopify à d'autres outils ?", "Oui. Pour une boutique d'art, j'ai créé cinq workflows n8n : les commandes Shopify arrivent dans Airtable, les e-mails des imprimeurs sont lus pour connaître l'état et le suivi, et le client reçoit son numéro de suivi sans que personne ne le recopie.", "Shopify to Supplier Order Pipeline", "#project=shopify-supplier-pipeline"],
        ["Pouvez-vous créer un agent vocal IA ?", "Oui, et vous pouvez en écouter un. Dans la démo d'appels de relance, un agent vocal relance un client sur un devis, répond aux questions simples, refuse une remise et laisse une note au bureau. C'est une démo en anglais avec une entreprise inventée, pas un projet client. Vous pouvez aussi me parler : touchez le micro ci-dessous.", "Estimate Caller", "/demos/estimate-caller/"],
        ["Quels agents IA et démos puis-je essayer ?", "Ce site propose 16 démos qui fonctionnent, toutes avec des données inventées ou publiques. Pour commencer : HubSpot Lead Desk, où l'IA lit une demande et prépare la réponse, Ask Your Numbers, qui répond à des questions sur les ventes, et Estimate Caller, un agent vocal à écouter.", "Demos", "/demos/"],
        ["Combien coûte un projet ?", "Cela dépend du périmètre, il n'y a donc pas de tarifs ici. Je travaille à l'heure ou au forfait par jalons. Décrivez votre besoin et je vous réponds par écrit avec un prix.", "Contact", "#contact"],
        ["Avec quels outils travaillez-vous ?", "Surtout n8n, Make, Zapier, Claude et OpenAI pour l'automatisation et l'IA, BigQuery, SQL et Python pour les données, et Looker Studio, Power BI et Tableau pour les tableaux de bord. Je connecte aussi HubSpot, Shopify, Stripe, Airtable ou Google Sheets. Si votre outil a une API ou un export, je peux travailler avec.", "Services", "/#services"],
        ["Quelle est votre expérience ?", "Sur Upwork, j'ai livré 85 projets et 2 909 heures, avec 100 % de Job Success et le badge Top Rated Plus. Les 50 avis publics sont consultables.", "Upwork", "https://www.upwork.com/freelancers/~011fca57c867ae0152"],
      ] },
  };
  const small = matchMedia("(max-width: 560px)");
  const lang = () => (TEXT[document.documentElement.lang] ? document.documentElement.lang : "en"), T = () => TEXT[lang()];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const icon = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  // The mark is the sign of the season, given by the page (window.SEASON_MARK). Without one it is a plain speech bubble. It moves while the assistant works.
  const SIGN = window.SEASON_MARK || { name: "plain", svg: '<path d="M7 7h18a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H15l-6 5v-5H7a3 3 0 0 1-3-3V10a3 3 0 0 1 3-3z" fill="#507194"/>' };
  const MARK = `<span class="ask__mark ask__mark--${SIGN.name}" aria-hidden="true"><svg viewBox="0 0 32 32">${SIGN.svg}</svg></span>`;
  const root = el("div", "ask");
  root.innerHTML = `<button type="button" class="ask__open" aria-expanded="false" aria-controls="ask-box">${MARK}<b></b></button>
    <div class="ask__box" id="ask-box" role="dialog" aria-labelledby="ask-title" data-lenis-prevent>
      <div class="ask__head">${MARK}<strong id="ask-title"></strong><span class="ask__tag">AI</span>
        <button type="button" data-do="fresh">${icon('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', 1.8)}</button><button type="button" data-do="size">${icon('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', 1.8)}</button><button type="button" data-do="close">${icon('<path d="M6 6l12 12M18 6L6 18"/>', 1.8)}</button></div>
      <div class="ask__log" role="log" aria-live="polite" tabindex="-1"></div>
      <div class="ask__hello">${MARK}<p></p></div>
      <form class="ask__form"><textarea rows="1" maxlength="300"></textarea>
        <div class="ask__rec" hidden><span class="ask__bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="ask__hear" role="status"></span><button type="button" data-do="cancel">${icon('<path d="M6 6l12 12M18 6L6 18"/>', 2)}</button><button type="button" data-do="stop">${icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.4)}</button></div>
        <button type="button" data-do="talk">${icon('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>', 2)}</button><button type="submit">${icon('<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>', 2.2)}</button></form>
      <div class="ask__ideas"></div><div class="ask__brief"></div>
      <p class="ask__note" role="status"></p></div>`;
  const $ = (s) => root.querySelector(s), log = $(".ask__log"), input = $("textarea"), send = $("[type=submit]"), opener = $(".ask__open"), talk = $("[data-do=talk]"), box = $(".ask__box");
  const CAN_HEAR = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder && window.AudioContext && window.OfflineAudioContext);
  let earlier = "", busy = false, asked = new Set(), run = 0;

  /* Ready answers: the FAQ of the page plus the ones above. They need no AI, so they always work. */
  function ready() {
    const faq = (window.I18N?.[lang()]?.["faq.items"] || []).map((f) => [f.q, f.a, "FAQ", "/about#faq"]);
    return [...T().ready, ...faq];
  }
  const words = (s) => [...new Set((s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]{3,}/g) || []).map((w) => w.slice(0, 5)))];
  const COMMON = new Set(words("the and for you your our what how does can with that this are his her has have who why when which there will would about from adnane project projects work works que como para con por una los las del puede cual cuales tiene esta este son hay trabajo proyecto les des est une pour avec dans sur vous votre vos nos notre quel quelle quels comment peut travail projet"));
  function closest(q) {
    const list = ready(), bags = list.map((r) => [new Set(words(r[0])), new Set(words(r[1]))]), asks = words(q).filter((w) => !COMMON.has(w));
    let best = null, top = 0;
    list.forEach((r, i) => { const s = asks.reduce((n, w) => n + (bags[i][0].has(w) ? 2 : bags[i][1].has(w) ? 1 : 0), 0); if (s > top) { top = s; best = r; } });
    return top >= 2 ? best : null;
  }

  function labels() {
    const t = T(), name = (s, x) => { const e = $(s); e.setAttribute("aria-label", x); e.title = x; };
    $(".ask__open b").textContent = t.open;
    $("#ask-title").textContent = t.title; $(".ask__hello p").textContent = t.hello; note();
    name("[data-do=fresh]", t.fresh); name("[data-do=close]", t.close); name("[data-do=size]", box.classList.contains("is-big") ? t.less : t.big); name("[type=submit]", t.send); name("[data-do=talk]", t.talk); name("[data-do=stop]", t.stop); name("[data-do=cancel]", t.cancel);
    input.placeholder = asked.size ? t.reply : CAN_HEAR ? t.ph : t.reply; input.setAttribute("aria-label", t.hello);
    if (!asked.size) ideas($(".ask__ideas"), [0, 1, 2]);
  }
  function ideas(where, picks) {
    const list = ready(); where.textContent = "";
    where.append(offer(where.dataset.first)); picks.forEach((i) => { const r = list[i], b = el("button", "", r[0]); b.type = "button"; b.onclick = () => prepared(r); where.append(b); });
  }
  /* The visitor can hand over a request at any time. brief.js does that and is only loaded when it is needed. */
  const NEED = /\b(i|we)('d| would)? (need|want|like to)\b|\b(looking for|have a problem|(help|build|make) (me|us)|for us|my|our)\b|\b(necesito|necesitamos|quiero|queremos|quisiera|me gustaria|busco|buscamos|tengo un problema|tenemos un problema|mis?|nuestr[oa]s?|(hacer|ayudar|crear)(me|nos))\b|\b(besoin|il (me|nous) faut|on (voudrait|veut|aimerait|cherche)|j'ai un probleme|je veux|je voudrais|nous voulons|nous voudrions|j'aimerais|je cherche|nous cherchons|mon|ma|mes|notre|nos)\b/;
  const ASKS = /^\s*do (i|we) need|\b(i|we)('d| would)? (want|need|like) to (know|see|ask|learn|understand)|\b(quiero|quisiera|me gustaria) (saber|ver|preguntar|entender)|\bje (veux|voudrais) (savoir|voir|demander)|\bj'aimerais (savoir|voir)/;
  const wants = (q) => { q = q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/’/g, "'").replace(ASKS, ""); return NEED.test(q); };
  function offer(first = "") { const b = el("button", "ask__offer"); b.type = "button"; b.innerHTML = icon('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', 1.9) + "<span></span>"; b.lastChild.textContent = T().offer; b.dataset.first = first; return b; }
  let request = null;
  async function needs(first) {
    if (busy || request) return; hush(); drop(); root.classList.add("is-brief"); const host = $(".ask__brief");
    try { if (!window.Brief) await new Promise((ok, no) => { const s = el("script"); s.src = "/brief.js?v=3"; s.onload = ok; s.onerror = no; document.head.append(s); }); } catch (e) { location.href = "/audit"; return; }
    if (request || !root.classList.contains("is-brief")) return; request = window.Brief.open(host, { mark: MARK, first, onDone: chat }); if (!small.matches) request.focus();
  }
  function chat() { request?.stop(); request = null; root.classList.remove("is-brief"); }
  root.addEventListener("click", (e) => { const b = e.target.closest(".ask__offer"); if (b) needs(b.dataset.first); });
  function grow() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 132) + "px"; const empty = !input.value.trim(); send.disabled = busy || empty; talk.disabled = busy; root.classList.toggle("can-talk", CAN_HEAR && empty); }
  function fresh() { chat(); hush(); drop(); run++; busy = false; earlier = ""; asked.clear(); log.textContent = ""; input.value = ""; root.classList.remove("is-chat"); labels(); grow(); if (!small.matches) input.focus(); }

  function ask(q) {
    hush(); note();
    asked.add(q); root.classList.add("is-chat"); log.querySelectorAll(".ask__next").forEach((e) => e.remove()); input.placeholder = T().reply;
    log.append(el("div", "ask__me", q)); const turn = el("div", "ask__turn"); log.append(turn); log.scrollTop = log.scrollHeight; return turn;
  }
  // Every sentence is checked before it arrives. The words only fade in one after the other.
  function write(turn, text, cls = "") {
    const p = el("p", "ask__text " + cls); let n = turn.querySelectorAll(".ask__w").length;
    fade(p, text, (k) => Math.min((n + k) * 18, 1600)); turn.append(p); return Math.min(turn.querySelectorAll(".ask__w").length * 18, 1600);
  }
  function fade(p, text, delay) { let k = 0; text.split(/(\s+)/).forEach((w) => { if (!w.trim()) return p.append(w); const s = el("span", "ask__w", w); s.style.animationDelay = delay(k++) + "ms"; p.append(s); }); }
  // An answer that arrives sentence by sentence.
  function growing(turn) {
    let p = null, text = "", until = 0;
    return {
      get text() { return text; },
      add(more) { if (!p) { p = el("p", "ask__text"); turn.append(p); } const from = Math.max(0, until - performance.now()); let k = 0; fade(p, (text ? " " : "") + more, (i) => { k = i + 1; return from + i * 18; }); until = performance.now() + from + k * 18; text += (text ? " " : "") + more; },
      left: () => Math.max(0, until - performance.now()),
    };
  }
  const anchor = ({ title, link }) => { const a = el("a", "", title); a.href = link; if (/^https:/.test(link)) { a.target = "_blank"; a.rel = "noopener"; } a.addEventListener("click", () => { if (link.includes("#") && (small.matches || box.classList.contains("is-big"))) toggle(false); }); return a; };
  function finish(turn, wait, links = [], footer = "") {
    const end = el("div", "ask__end"); end.style.animationDelay = wait + "ms";
    if (footer) end.append(el("p", "ask__own", footer));
    const row = el("div", "ask__links");
    if (CAN_SPEAK) row.append(speaker()); end.append(row);
    if (links.length) { links.forEach((l) => { const a = anchor(l); a.insertAdjacentHTML("beforeend", icon('<path d="M7 17 17 7M9 7h8v8"/>')); row.append(a); }); }
    // two more questions with a ready answer, so the next step costs nothing
    const list = ready(), left = list.map((r, i) => i).filter((i) => !asked.has(list[i][0]) && i > 1), from = asked.size * 3 % Math.max(1, left.length);
    const q = turn.previousSibling.textContent, mind = wants(q); if (mind && !footer) end.append(el("p", "ask__mind", T().mind));
    const next = el("div", "ask__ideas ask__next"); if (mind) next.dataset.first = q; ideas(next, left.length ? [...new Set([left[from], left[(from + 4) % left.length]])].slice(0, mind ? 1 : 2) : []); end.append(next);
    turn.append(end); log.scrollTop = Math.max(0, turn.previousSibling.offsetTop - log.offsetTop - 14);
  }
  function prepared(r) { if (busy) return; const turn = ask(r[0]); finish(turn, write(turn, r[1]), [{ title: r[2], link: r[3] }], T().own); earlier = r[0]; }

  /* What it is doing right now, sent by the server. Afterwards it folds into one line that can be opened. */
  function progress(turn) {
    const t = T(), line = el("div", "ask__step"); line.innerHTML = MARK; const label = el("span", "", t.searching); line.append(label); turn.append(line);
    let read = [], timer;
    return {
      step(s) {
        if (s.step === "reading") { read = s.read.filter((x, k) => s.read.findIndex((y) => y.link === x.link) === k); let i = 0; const show = () => { label.textContent = `${t.reading} ${read[i++ % read.length].title}`; }; show(); timer = setInterval(show, 700); }
        if (s.step === "checking") { clearInterval(timer); label.textContent = t.checking; }
      },
      end(checked, quiet) {
        clearInterval(timer); line.remove(); if (!read.length || quiet) return;
        const d = el("details", "ask__read"); d.append(el("summary", "", (checked ? t.done : t.looked)(read.length))); const ul = el("ul"); read.forEach((p) => { const li = el("li"); li.append(anchor(p)); ul.append(li); }); d.append(ul); turn.append(d);
      },
    };
  }
  async function submit(q, spoken) {
    q = q.trim(); if (q.length < 2 || busy) return;
    const t = T(), me = ++run, ways = [{ title: t.contact, link: "#contact-rows" }, { title: t.upwork, link: "https://www.upwork.com/freelancers/~011fca57c867ae0152" }];
    input.value = ""; busy = true; grow(); const turn = ask(q), p = progress(turn), out = growing(turn), voice = spoken && CAN_SPEAK ? talking() : null; let r = { error: "error" };
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" }, body: JSON.stringify({ question: q, earlier }), signal: AbortSignal.timeout(30000) });
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader(); let rest = "";
      for (;;) {
        const { value, done } = await reader.read(); if (me !== run) { voice?.stop(); return p.end(); }
        const lines = (rest + (value || "")).split("\n"); rest = done ? "" : lines.pop();
        lines.filter((l) => l.trim()).forEach((l) => { const x = JSON.parse(l); if (x.step === "say") { if (!out.text) p.end(true); out.add(x.text); } else if (x.step) p.step(x); else r = x; });
        if (done) break;
      }
    } catch (e) { /* the message below says it */ }
    if (me !== run) return voice?.stop();
    if (out.text && r.error) r = { status: "answered", answer: out.text, pages: [] }; // the connection broke after a checked sentence
    if (!out.text) p.end(r.status === "answered", r.status === "chat");
    const near = r.status === "resting" || (r.error && !["slow", "long"].includes(r.error)) ? closest(q) : null;
    if (near) { asked.add(near[0]); write(turn, t.closest, "ask__soft"); write(turn, near[0], "ask__q"); finish(turn, write(turn, near[1]), [{ title: near[2], link: near[3] }], ""); }
    else if (r.error) finish(turn, write(turn, t[r.error] || t.error));
    else if (r.status === "answered") { if (!out.text) out.add(r.answer); else if (r.answer.length > out.text.length && r.answer.startsWith(out.text)) { const more = r.answer.slice(out.text.length).trim(); out.add(more); } finish(turn, out.left(), r.pages); earlier = q; }
    else if (r.status === "chat") finish(turn, write(turn, (TEXT[r.lang] || t).chat[r.kind]));
    else if (r.status === "not_found") finish(turn, write(turn, r.missing ? t.missing(r.missing) : t.none), ways);
    else finish(turn, write(turn, t[r.status] || t.error), r.pages.concat(ways.slice(0, 1)));
    busy = false; grow(); if (voice) voice.end(turn.querySelector(".ask__say"), spokenText(turn)); else if (!small.matches) input.focus({ preventScroll: true });
  }

  /* Speaking the answer: /api/speak sends the sound while the voice is still being made, and it is played as it comes in.
     The whole answer is one recording, because a voice made sentence by sentence sounds like a different person each time. */
  const CAN_SPEAK = !!(window.AudioContext && window.ReadableStream), PITCH = 24000;
  const clips = new Map(); let air = null, voiceNow = null, saying = null, heard = "";
  // Phones only allow sound after a tap, so this runs in the tap itself.
  function unlock() { if (!CAN_SPEAK) return; if (!air) air = new AudioContext({ sampleRate: PITCH }); if (air.state !== "running") air.resume().catch(() => {}); }
  // iPhones: "playback" is heard with the silent switch on, "auto" lets the microphone work.
  const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* not offered */ } };
  function hush() { if (!saying) return; calm(.3); voiceNow?.stop(); saying.classList.remove("is-on", "is-wait"); saying.querySelector("span").textContent = T().listen; saying = null; setTimeout(rest, 700); }
  // Silent again: switch the sound off, otherwise a phone goes on showing that this page is playing something.
  function rest() { if (saying || take || !air || air.state !== "running") return; air.suspend().catch(() => {}); session("auto"); }
  function clip(text, code) {
    const id = code + text; if (clips.has(id)) return clips.get(id);
    const c = { parts: [], length: 0, done: false, error: null, news: () => {} }; clips.set(id, c);
    (async () => {
      const r = await fetch("/api/speak", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, lang: code }), signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(r.status);
      const from = r.body.getReader(); let left = new Uint8Array(0);
      for (;;) {
        const { value, done } = await from.read(); if (done) break;
        const all = new Uint8Array(left.length + value.length); all.set(left); all.set(value, left.length); const n = all.length >> 1; left = all.slice(n * 2); if (!n) continue;
        const v = new DataView(all.buffer), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = v.getInt16(i * 2, true) / 32768;
        c.parts.push(x); c.length += n; c.news();
      }
      if (!c.length) throw new Error("empty");
    })().catch((e) => { c.error = e; clips.delete(id); }).finally(() => { c.done = true; c.news(); });
    return c;
  }
  // Plays a clip while it is still arriving. Resolves when the last word is spoken or when it is stopped.
  async function play(c, begin) {
    unlock(); session("playback");
    const out = air.createGain(), me = voiceNow = { live: true, stop() { if (!me.live) return; me.live = false; out.gain.setValueAtTime(1, air.currentTime); out.gain.linearRampToValueAtTime(0, air.currentTime + .08); setTimeout(() => out.disconnect(), 150); me.wake(); c.news(); }, wake() {} }; out.connect(air.destination);
    let at = 0, next = 0, last = null; const more = () => new Promise((ok) => { c.news = ok; });
    while (me.live) {
      if (at < air.currentTime + .02) { // the start, or the connection was too slow: collect a little first
        let ready = 0; for (let i = next; i < c.parts.length; i++) ready += c.parts[i].length;
        if (!c.done && ready < PITCH * .35) { await more(); continue; }
        if (!last && c.length) begin?.(); at = air.currentTime + (last ? .03 : .3);
      }
      if (next < c.parts.length) { const x = c.parts[next++], b = air.createBuffer(1, x.length, PITCH); b.copyToChannel(x, 0); last = air.createBufferSource(); last.buffer = b; last.connect(out); last.start(at); at += b.duration; continue; }
      if (c.done) break; await more();
    }
    if (me.live && !last) throw c.error || new Error("empty");
    if (me.live) await new Promise((ok) => { me.wake = ok; last.onended = ok; if (air.currentTime > at) ok(); });
    if (voiceNow === me) voiceNow = null;
  }
  async function say(b, text) {
    const on = saying === b; hush(); if (on) return; unlock(); note();
    saying = b; b.classList.add("is-on", "is-wait"); b.querySelector("span").textContent = T().quiet;
    try { await play(clip(text, tongue(text)), () => b.classList.remove("is-wait")); if (saying === b) hush(); } catch (e) { if (saying !== b) return; hush(); note(T().mute); }
  }
  /* One low, soft chord while it works. It starts from its quiet beginning, goes on without a break
     and fades away under the first word of the answer. Loaded when the microphone is tapped. */
  let chord = null, bed = null, wanted = false;
  function tune() { if (!chord) fetch("/assistant-thinking.wav").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => air.decodeAudioData(b)).then((b) => { chord = b; if (wanted) hum(); }).catch(() => {}); }
  function hum() {
    wanted = true; if (bed || !chord || !air) return; session("playback");
    const g = air.createGain(), s = air.createBufferSource(), t = air.currentTime; s.buffer = chord; s.loop = true; s.connect(g); g.connect(air.destination);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.85, t + .5); s.start(t); bed = { g, s };
  }
  function level(to, sec) { if (!bed) return; const p = bed.g.gain, t = air.currentTime, v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); p.linearRampToValueAtTime(to, t + sec); }
  function calm(sec) { wanted = false; if (!bed) return; level(0, sec); bed.s.stop(air.currentTime + sec + .05); bed = null; }
  /* A spoken question gets a spoken answer without a silence: the chord, then the answer. */
  function talking() {
    const me = { classList: { add() {}, remove() {} }, querySelector: () => ({}) }; let button = null;
    const on = () => saying === me || (button && saying === button);
    hush(); saying = me; hum();
    return {
      async end(b, text) {
        if (!on()) return; button = b; saying = b; b.classList.add("is-on", "is-wait"); b.querySelector("span").textContent = T().quiet;
        try { await play(clip(text, tongue(text)), () => { b.classList.remove("is-wait"); calm(.9); }); } catch (e) { /* the text is there to read */ } if (on()) hush();
      },
      stop() { if (on()) hush(); },
    };
  }
  // The language of the text itself, because a Spanish question on the English page gets a Spanish answer.
  // Every small word counts, so one short sentence is enough. What the microphone heard only decides when nothing else does.
  const SMALL = {
    en: "the and is are was were this that these with can you your he his him has have had for of to in it on at by from not do does did my me we what where how who which when so an any please here there yes will would should or if be been out about",
    es: "el los las y con una uno unos unas para por puede puedes pueden esta este esto estos del al que en es son ha han su sus se lo no mi mis muy como cuando donde cual tu te le les sin sobre tambien aqui si o hace tiene trabaja ese esa eso ya mas pero horas anos",
    fr: "le les et avec une un pour par peut peuvent cette ce ces cet des du est sont au aux dans sur il elle ils ne pas que qui ou vous votre vos nous je tu mon ma mes son sa ses en a ont oui non plus mais comme quand quel quelle ici chez comment pendant d l qu c n s j",
  };
  const little = Object.fromEntries(Object.entries(SMALL).map(([l, w]) => [l, new Set(w.split(" "))]));
  function tongue(text) {
    const t = text.toLowerCase(), words = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z]+/g) || [], c = { en: 0, es: (t.match(/[¿¡ñáíóú]/g) || []).length, fr: (t.match(/[çœèêàùîôû]/g) || []).length };
    words.forEach((w) => { for (const l in little) if (little[l].has(w)) c[l]++; });
    const [top, next] = Object.keys(c).sort((a, b) => c[b] - c[a]); return c[top] > c[next] ? top : heard || lang();
  }
  function speaker() {
    const b = el("button", "ask__say"); b.type = "button"; b.innerHTML = icon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.7 7.7 0 0 1 0 11"/>', 1.9) + "<span></span>"; b.querySelector("span").textContent = T().listen; return b;
  }
  const spokenText = (turn) => [...turn.querySelectorAll(".ask__text")].map((p) => p.textContent).join(" ").slice(0, 900);
  log.addEventListener("click", (e) => { const b = e.target.closest(".ask__say"); if (b) say(b, spokenText(b.closest(".ask__turn"))); });

  /* Listening: records until the visitor stops talking, at most 15 seconds, and sends a small WAV file to /api/voice.
     After half a second of silence it already sends what it has. If the visitor goes on talking, that draft is thrown away. */
  let take = null;
  function note(message) { const n = $(".ask__note"); n.textContent = message || T().note + " "; if (!message) n.append(Object.assign(document.createElement("a"), { href: "/privacy", textContent: T().policy })); n.classList.toggle("is-message", !!message); }
  const face = (on, text = "") => { root.classList.toggle("is-listening", on); $(".ask__rec").hidden = !on; $(".ask__hear").textContent = text; $("[data-do=stop]").hidden = !on || !take?.live; };
  const WAITING = { classList: { remove() {} }, querySelector: () => ({}) };
  function drop() { const t = take; if (!t) return; if (saying === WAITING) hush(); take = null; t.end(); face(false); }
  async function record() {
    if (busy || take) return; hush(); note();
    unlock(); session("auto");
    const me = take = { live: true, end() { me.live = false; clearInterval(me.timer); me.draft?.stop.abort(); if (me.rec?.state === "recording") me.rec.stop(); me.stream?.getTracks().forEach((t) => t.stop()); if (me.ctx?.state !== "closed") me.ctx?.close(); } };
    try { me.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { if (take === me) take = null; return note(T().blocked); }
    if (take !== me) return me.end();
    if (CAN_SPEAK) tune(); // ready by the time it is needed
    const chunks = []; let drafts = 0; const rec = me.rec = new MediaRecorder(me.stream), done = new Promise((ok) => { rec.onstop = ok; });
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); }; rec.start();
    face(true, T().hear); note(T().private); $("[data-do=stop]").focus({ preventScroll: true });
    // loudness, five times the resting noise counts as talking
    const ctx = me.ctx = new AudioContext(), ear = ctx.createAnalyser(), data = new Float32Array(1024), bars = [...root.querySelectorAll(".ask__bars i")]; ctx.createMediaStreamSource(me.stream).connect(ear); ear.fftSize = 1024;
    const heardIn = async (parts, stop) => { const res = await fetch("/api/voice?lang=" + lang(), { method: "POST", headers: { "Content-Type": "audio/wav" }, body: await wav(new Blob(parts, { type: rec.mimeType })), signal: AbortSignal.any ? AbortSignal.any([stop.signal, AbortSignal.timeout(25000)]) : stop.signal }); return res.json(); };
    const draft = (at) => {
      const d = me.draft = { at, stop: new AbortController(), text: "" }; drafts++;
      d.result = new Promise((ok) => { rec.addEventListener("dataavailable", ok, { once: true }); rec.requestData(); }).then(() => heardIn([...chunks], d.stop)).then((r) => { d.text = r.text || ""; return r; }); d.result.catch(() => {});
    };
    let floor = 1, last = 0, talked = 0; const start = performance.now(); me.stop = () => { if (rec.state === "recording") rec.stop(); };
    me.timer = setInterval(() => {
      ear.getFloatTimeDomainData(data); const loud = Math.sqrt(data.reduce((n, x) => n + x * x, 0) / data.length), now = performance.now() - start;
      floor = Math.min(floor, Math.max(loud, .0015)); if (loud > Math.max(floor * 4, .008)) { talked += 60; last = now; }
      bars.forEach((b, i) => { b.style.transform = `scaleY(${Math.min(1, .14 + loud * (7 - Math.abs(i - 2) * 1.6) * (.75 + Math.random() * .5))})`; });
      const quiet = now - last;
      if (me.draft && me.draft.at !== last) { me.draft.stop.abort(); me.draft = null; }
      if (talked > 240 && quiet > 500 && !me.draft && drafts < 4 && rec.state === "recording") draft(last);
      // A finished question needs no long wait.
      if (now > 15000 || (talked > 240 && quiet > (/[?？]\s*$/.test(me.draft?.text || "") ? 850 : 1300)) || (!talked && now > 7000)) { me.at = last; me.stop(); }
    }, 60);
    await done; if (take !== me) return; const early = me.at === me.draft?.at ? me.draft : null; if (early) me.draft = null; me.end();
    if (talked < 120) { drop(); return note(T().silent); }
    face(true, T().wait); if (CAN_SPEAK) { saying = WAITING; hum(); }
    let r = { error: "resting" };
    try { r = await (early ? early.result.then((x) => (x.text ? x : Promise.reject())).catch(() => heardIn(chunks, new AbortController())) : heardIn(chunks, new AbortController())); } catch (e) { /* the message below says it */ }
    if (take !== me) return; if (r.text?.trim().length > 1 && saying === WAITING) saying = null; // the chord goes on until the answer
    drop(); if (saying === WAITING) hush();
    if (r.text) { heard = r.lang; heard = tongue(r.text); submit(r.text, true); } else note(T()[r.error === "slow" ? "slow" : r.error === "silent" ? "silent" : "novoice"]);
  }
  async function wav(blob) {
    const ctx = new AudioContext(), sound = await ctx.decodeAudioData(await blob.arrayBuffer()); ctx.close();
    const off = new OfflineAudioContext(1, Math.ceil(Math.min(sound.duration, 15.8) * 16000), 16000), src = off.createBufferSource(); src.buffer = sound; src.connect(off.destination); src.start();
    return pcm((await off.startRendering()).getChannelData(0));
  }
  function pcm(x) {
    const v = new DataView(new ArrayBuffer(44 + x.length * 2)), put = (at, t) => [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
    put(0, "RIFF"); v.setUint32(4, 36 + x.length * 2, true); put(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, "data"); v.setUint32(40, x.length * 2, true);
    x.forEach((a, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, a)) * 32767, true)); return v.buffer;
  }

  // A request that was started on another page of the site is still there.
  const waiting = () => { try { return sessionStorage.getItem("ask-brief") === "1" && (JSON.parse(sessionStorage.getItem("brief") || "null")?.items.length || 0) > 2; } catch (e) { return false; } };
  function toggle(open) {
    if (!open) { hush(); drop(); note(); request?.pause(); }
    root.classList.toggle("is-open", open); opener.setAttribute("aria-expanded", String(open)); document.documentElement.classList.toggle("ask-full", open && small.matches);
    if (open) { labels(); grow(); if (window.sessionStorage && waiting()) needs(); if (!small.matches && !root.classList.contains("is-brief")) input.focus({ preventScroll: true }); else $("[data-do=close]").focus({ preventScroll: true }); } else opener.focus({ preventScroll: true });
  }
  /* The conversation stays in this browser tab while the visitor moves between the pages of the site. */
  function keep() { try { sessionStorage.setItem("ask-brief", request && !request.done ? "1" : "0"); if (asked.size && !busy) sessionStorage.setItem("ask", JSON.stringify({ html: log.innerHTML, earlier, asked: [...asked], lang: lang() })); else if (!asked.size) sessionStorage.removeItem("ask"); } catch (e) { /* private window */ } }
  function back() {
    try {
      const old = JSON.parse(sessionStorage.getItem("ask") || "null"); if (!old) return;
      log.innerHTML = old.html; log.querySelectorAll(".ask__next, .ask__step").forEach((e) => e.remove()); log.querySelectorAll(".ask__w, .ask__end").forEach((e) => { e.style.animation = "none"; e.style.opacity = 1; }); log.querySelectorAll(".ask__say").forEach((e) => e.classList.remove("is-on", "is-wait")); { const n = el("div", "ask__ideas ask__next"); n.append(offer()); log.lastChild?.querySelector(".ask__end")?.append(n); }
      earlier = old.earlier; asked = new Set(old.asked); root.classList.add("is-chat");
    } catch (e) { /* starts empty */ }
  }
  opener.onclick = () => toggle(true); $("[data-do=close]").onclick = () => toggle(false); $("[data-do=fresh]").onclick = fresh;
  talk.onclick = record; $("[data-do=stop]").onclick = () => take?.stop?.(); $("[data-do=cancel]").onclick = () => { drop(); note(); talk.focus({ preventScroll: true }); };
  addEventListener("pagehide", () => { hush(); drop(); keep(); });
  $("[data-do=size]").onclick = () => { box.classList.toggle("is-big"); labels(); };
  $("form").onsubmit = (e) => { e.preventDefault(); submit(input.value); }; input.oninput = grow;
  $("form").onclick = (e) => { if (e.target === e.currentTarget) input.focus(); };
  input.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(input.value); } };
  root.onkeydown = (e) => { if (e.key === "Escape") { if (take) { drop(); note(); } else toggle(false); } };
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-ask]"); if (a) { e.preventDefault(); toggle(true); if (a.dataset.ask === "need") needs(); } });
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  small.addEventListener("change", labels);
  document.body.append(root); back(); labels(); grow();
})();
