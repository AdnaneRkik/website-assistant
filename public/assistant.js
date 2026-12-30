/* Website assistant. Adds the chat to the page and talks to /api/assistant. No cookies, nothing is stored. */
(function () {
  const TEXT = {
    en: { open: "Ask AI",  title: "Adnane's assistant", hello: "What would you like to know about Adnane's work?", ph: "Type or talk", reply: "Ask another question", talk: "Talk", hear: "Listening...", wait: "Writing down your question", stop: "Done", cancel: "Cancel", listen: "Listen", quiet: "Stop", private: "Your voice is turned into text and is not stored.", mute: "Reading aloud isn't available right now.", moment: ["Sure, let me have a look.", "Okay, one moment please.", "Let me check that for you."],
      silent: "I didn't hear a question. Tap the microphone and try again.", blocked: "The microphone is blocked. Allow it in your browser, or type your question.", novoice: "Voice isn't available right now. Please type your question.", send: "Send", close: "Close", fresh: "New chat", big: "Larger window", less: "Smaller window", note: "AI can make mistakes.", policy: "Privacy",
      searching: "Searching this website", reading: "Reading", checking: "Checking the answer against the website", done: (n) => `Read ${n} sources and checked the answer`, looked: (n) => `Read ${n} sources`, own: "Prepared answer from this website, not written by the AI", closest: "The AI isn't available right now. This is the closest prepared answer on this website:",
      missing: (x) => `I couldn't find anything about ${x} on this website. The quickest way to find out is to ask Adnane, he usually replies within one business day.`, none: "I'm sorry, I couldn't find that on this website. The quickest way to find out is to ask Adnane, he usually replies within one business day.", unsure: "Good question, but I'm not sure enough to answer it. These pages may help, or ask Adnane directly.", resting: "The assistant isn't available right now. These pages may help:", slow: "That's a lot of questions at once. Please wait a minute.", long: "Please keep the question under 300 characters.", error: "Something went wrong. Please try again.",
      chat: { thanks: "You're welcome! If you have a task in mind, describe it, and I'll look for something similar Adnane has built.", praise: "Glad you like it! If you have a task in mind, describe it, and I'll look for something similar Adnane has built.", hello: "Hello! Ask me what Adnane builds, which tools he works with, or how a project starts.", bye: "Goodbye, and thanks for stopping by. If you need Adnane later, his contact details are at the bottom of the page." }, contact: "Contact details", upwork: "Upwork profile",
      ready: [
        ["Have you connected Shopify to other tools?", "Yes. For an art store I built five n8n workflows: Shopify orders go into Airtable, the print suppliers' emails are read for status and tracking, and the customer gets the tracking number without anyone copying it.", "Shopify to Supplier Order Pipeline", "#project=shopify-supplier-pipeline"],
        ["Can you build an AI voice agent?", "Yes, and you can hear one. In the Estimate Caller demo a voice agent follows up on an estimate, answers simple questions, refuses a discount and leaves the office a note. It is a demo with a made-up company, not a client project. You can also talk to me: tap the microphone below.", "Estimate Caller", "/demos/estimate-caller/"],
        ["Which AI agents and demos can I try?", "There are 13 working demos on this site, all with made-up data. Good ones to start with: the HubSpot Lead Desk, where AI reads an enquiry and drafts the reply, Ask Your Numbers, which answers questions about sales data, and the Estimate Caller, a voice agent you can listen to.", "Demos", "/demos/"],
        ["How much does a project cost?", "It depends on the scope, so there is no price list here. Projects are hourly or fixed price with milestones. Describe what you need, and I answer in writing with a price.", "Contact", "#contact"],
        ["Which tools do you work with?", "Mostly n8n, Make, Zapier, Claude and OpenAI for automation and AI, BigQuery, SQL and Python for data, and Looker Studio, Power BI and Tableau for dashboards. I also connect tools like HubSpot, Shopify, Stripe, Airtable and Google Sheets. If your tool has an API or an export, I can work with it.", "Services", "/#services"],
        ["How much experience do you have?", "On Upwork I have delivered 85 projects and 2,909 hours, with 100% Job Success and the Top Rated Plus badge. The 50 public reviews are there for you to read.", "Upwork", "https://www.upwork.com/freelancers/~011fca57c867ae0152"],
      ] },
    es: { open: "Pregunta a la IA",  title: "Asistente de Adnane", hello: "¿Qué te gustaría saber del trabajo de Adnane?", ph: "Escribe o habla", reply: "Haz otra pregunta", talk: "Hablar", hear: "Te escucho...", wait: "Escribiendo tu pregunta", stop: "Listo", cancel: "Cancelar", listen: "Escuchar", quiet: "Parar", private: "Tu voz se convierte en texto y no se guarda.", mute: "Ahora mismo no puedo leerlo en voz alta.", moment: ["Claro, déjame mirar.", "Vale, un momento, por favor.", "Ahora mismo lo miro."],
      silent: "No he oído ninguna pregunta. Toca el micrófono y prueba otra vez.", blocked: "El micrófono está bloqueado. Permítelo en el navegador o escribe tu pregunta.", novoice: "La voz no está disponible ahora. Escribe tu pregunta, por favor.", send: "Enviar", close: "Cerrar", fresh: "Nueva conversación", big: "Ventana más grande", less: "Ventana más pequeña", note: "La IA puede equivocarse.", policy: "Privacidad",
      searching: "Buscando en esta web", reading: "Leyendo", checking: "Comprobando la respuesta con la web", done: (n) => `${n} fuentes leídas y respuesta comprobada`, looked: (n) => `${n} fuentes leídas`, own: "Respuesta preparada de esta web, no la escribió la IA", closest: "La IA no está disponible ahora mismo. Esta es la respuesta preparada más cercana de esta web:",
      missing: (x) => `No he encontrado nada sobre ${x} en esta web. Lo más rápido es preguntarle a Adnane, suele responder en un día laborable.`, none: "Lo siento, eso no lo encuentro en esta web. Lo más rápido es preguntarle a Adnane, suele responder en un día laborable.", unsure: "Buena pregunta, pero no estoy lo bastante seguro para responder. Estas páginas pueden ayudar, o pregunta a Adnane directamente.", resting: "El asistente no está disponible ahora mismo. Estas páginas pueden ayudar:", slow: "Son muchas preguntas seguidas. Espera un minuto, por favor.", long: "La pregunta no puede pasar de 300 caracteres.", error: "Algo ha fallado. Inténtalo de nuevo.",
      chat: { thanks: "¡De nada! Si tienes una tarea en mente, cuéntamela y busco algo parecido que haya hecho Adnane.", praise: "¡Me alegro de que te guste! Si tienes una tarea en mente, cuéntamela y busco algo parecido que haya hecho Adnane.", hello: "¡Hola! Pregúntame qué construye Adnane, con qué herramientas trabaja o cómo empieza un proyecto.", bye: "¡Hasta luego, y gracias por tu visita! Si más adelante necesitas a Adnane, sus datos de contacto están al final de la página." }, contact: "Datos de contacto", upwork: "Perfil de Upwork",
      ready: [
        ["¿Has conectado Shopify con otras herramientas?", "Sí. Para una tienda de arte creé cinco workflows en n8n: los pedidos de Shopify entran en Airtable, se leen los correos de las imprentas para saber el estado y el seguimiento, y el cliente recibe el número de envío sin que nadie lo copie.", "Shopify to Supplier Order Pipeline", "#project=shopify-supplier-pipeline"],
        ["¿Puedes crear un agente de voz con IA?", "Sí, y puedes escuchar uno. En la demo de llamadas de seguimiento, un agente de voz llama por un presupuesto, contesta lo sencillo, no concede descuentos y deja una nota a la oficina. Es una demo en inglés con una empresa inventada, no un proyecto de cliente. También puedes hablar conmigo: toca el micrófono de abajo.", "Estimate Caller", "/demos/estimate-caller/"],
        ["¿Qué agentes de IA y demos puedo probar?", "En esta web hay 13 demos que funcionan, todas con datos inventados. Para empezar: HubSpot Lead Desk, donde la IA lee una consulta y prepara la respuesta, Ask Your Numbers, que contesta preguntas sobre ventas, y Estimate Caller, un agente de voz que puedes escuchar.", "Demos", "/demos/"],
        ["¿Cuánto cuesta un proyecto?", "Depende del alcance, así que aquí no hay lista de precios. Trabajo por horas o a precio fijo con hitos. Cuéntame qué necesitas y te respondo por escrito con un precio.", "Contact", "#contact"],
        ["¿Con qué herramientas trabajas?", "Sobre todo n8n, Make, Zapier, Claude y OpenAI para automatización e IA, BigQuery, SQL y Python para datos, y Looker Studio, Power BI y Tableau para dashboards. También conecto HubSpot, Shopify, Stripe, Airtable o Google Sheets. Si tu herramienta tiene API o exportación, puedo trabajar con ella.", "Services", "/#services"],
        ["¿Cuánta experiencia tienes?", "En Upwork he entregado 85 proyectos y 2.909 horas, con un 100% de Job Success y la insignia Top Rated Plus. Hay 50 reseñas públicas que puedes leer.", "Upwork", "https://www.upwork.com/freelancers/~011fca57c867ae0152"],
      ] },
    fr: { open: "Demander à l'IA",  title: "L'assistant d'Adnane", hello: "Que voulez-vous savoir sur le travail d'Adnane ?", ph: "Écrivez ou parlez", reply: "Posez une autre question", talk: "Parler", hear: "Je vous écoute...", wait: "J'écris votre question", stop: "Terminé", cancel: "Annuler", listen: "Écouter", quiet: "Arrêter", private: "Votre voix est transformée en texte et n'est pas conservée.", mute: "La lecture à voix haute n'est pas disponible pour le moment.", moment: ["Bien sûr, je regarde.", "D'accord, un petit instant.", "Je vérifie cela pour vous."],
      silent: "Je n'ai pas entendu de question. Touchez le micro et réessayez.", blocked: "Le micro est bloqué. Autorisez-le dans le navigateur, ou écrivez votre question.", novoice: "La voix n'est pas disponible pour le moment. Écrivez votre question.", send: "Envoyer", close: "Fermer", fresh: "Nouvelle conversation", big: "Agrandir la fenêtre", less: "Réduire la fenêtre", note: "L'IA peut se tromper.", policy: "Confidentialité",
      searching: "Recherche sur ce site", reading: "Lecture de", checking: "Vérification de la réponse avec le site", done: (n) => `${n} sources lues et réponse vérifiée`, looked: (n) => `${n} sources lues`, own: "Réponse préparée de ce site, pas écrite par l'IA", closest: "L'IA n'est pas disponible pour le moment. Voici la réponse préparée la plus proche sur ce site :",
      missing: (x) => `Je n'ai rien trouvé sur ${x} sur ce site. Le plus rapide est de demander à Adnane, il répond en général sous un jour ouvré.`, none: "Désolé, je n'ai pas trouvé cela sur ce site. Le plus rapide est de demander à Adnane, il répond en général sous un jour ouvré.", unsure: "Bonne question, mais je ne suis pas assez sûr pour répondre. Ces pages peuvent aider, ou demandez directement à Adnane.", resting: "L'assistant n'est pas disponible pour le moment. Ces pages peuvent aider :", slow: "Cela fait beaucoup de questions d'un coup. Attendez une minute, s'il vous plaît.", long: "La question ne peut pas dépasser 300 caractères.", error: "Un problème est survenu. Réessayez.",
      chat: { thanks: "Avec plaisir ! Si vous avez une tâche en tête, décrivez-la et je chercherai quelque chose de semblable qu'Adnane a construit.", praise: "Content que ça vous plaise ! Si vous avez une tâche en tête, décrivez-la et je chercherai quelque chose de semblable qu'Adnane a construit.", hello: "Bonjour ! Demandez-moi ce que construit Adnane, avec quels outils il travaille ou comment commence un projet.", bye: "Au revoir, et merci de votre visite ! Si vous avez besoin d'Adnane plus tard, ses coordonnées sont en bas de la page." }, contact: "Coordonnées", upwork: "Profil Upwork",
      ready: [
        ["Avez-vous déjà connecté Shopify à d'autres outils ?", "Oui. Pour une boutique d'art, j'ai créé cinq workflows n8n : les commandes Shopify arrivent dans Airtable, les e-mails des imprimeurs sont lus pour connaître l'état et le suivi, et le client reçoit son numéro de suivi sans que personne ne le recopie.", "Shopify to Supplier Order Pipeline", "#project=shopify-supplier-pipeline"],
        ["Pouvez-vous créer un agent vocal IA ?", "Oui, et vous pouvez en écouter un. Dans la démo d'appels de relance, un agent vocal relance un client sur un devis, répond aux questions simples, refuse une remise et laisse une note au bureau. C'est une démo en anglais avec une entreprise inventée, pas un projet client. Vous pouvez aussi me parler : touchez le micro ci-dessous.", "Estimate Caller", "/demos/estimate-caller/"],
        ["Quels agents IA et démos puis-je essayer ?", "Ce site propose 13 démos qui fonctionnent, toutes avec des données inventées. Pour commencer : HubSpot Lead Desk, où l'IA lit une demande et prépare la réponse, Ask Your Numbers, qui répond à des questions sur les ventes, et Estimate Caller, un agent vocal à écouter.", "Demos", "/demos/"],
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
      <div class="ask__ideas"></div>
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
    picks.forEach((i) => { const r = list[i], b = el("button", "", r[0]); b.type = "button"; b.onclick = () => prepared(r); where.append(b); });
  }
  function grow() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 132) + "px"; const empty = !input.value.trim(); send.disabled = busy || empty; talk.disabled = busy; root.classList.toggle("can-talk", CAN_HEAR && empty); }
  function fresh() { hush(); drop(); run++; busy = false; earlier = ""; asked.clear(); log.textContent = ""; input.value = ""; root.classList.remove("is-chat"); labels(); grow(); if (!small.matches) input.focus(); }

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
    if (left.length) { const next = el("div", "ask__ideas ask__next"); ideas(next, [...new Set([left[from], left[(from + 4) % left.length]])]); end.append(next); }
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
        lines.filter((l) => l.trim()).forEach((l) => { const x = JSON.parse(l); if (x.step === "say") { if (!out.text) p.end(true); out.add(x.text); voice?.add(x.text); } else if (x.step) { p.step(x); if (x.step === "reading") voice?.moment(); } else r = x; });
        if (done) break;
      }
    } catch (e) { /* the message below says it */ }
    if (me !== run) return voice?.stop();
    if (out.text && r.error) r = { status: "answered", answer: out.text, pages: [] }; // the connection broke after a checked sentence
    if (!out.text) p.end(r.status === "answered", r.status === "chat");
    const near = r.status === "resting" || (r.error && !["slow", "long"].includes(r.error)) ? closest(q) : null;
    if (near) { asked.add(near[0]); write(turn, t.closest, "ask__soft"); write(turn, near[0], "ask__q"); finish(turn, write(turn, near[1]), [{ title: near[2], link: near[3] }], ""); }
    else if (r.error) finish(turn, write(turn, t[r.error] || t.error));
    else if (r.status === "answered") { if (!out.text) out.add(r.answer); else if (r.answer.length > out.text.length && r.answer.startsWith(out.text)) { const more = r.answer.slice(out.text.length).trim(); out.add(more); voice?.add(more); } finish(turn, out.left(), r.pages); earlier = q; }
    else if (r.status === "chat") finish(turn, write(turn, (TEXT[r.lang] || t).chat[r.kind]));
    else if (r.status === "not_found") finish(turn, write(turn, r.missing ? t.missing(r.missing) : t.none), ways);
    else finish(turn, write(turn, t[r.status] || t.error), r.pages.concat(ways.slice(0, 1)));
    busy = false; grow(); if (voice) voice.end(turn.querySelector(".ask__say"), spokenText(turn)); else if (!small.matches) input.focus({ preventScroll: true });
  }

  /* Speaking the answer: /api/speak turns the text into a natural voice. The first sentence and the rest are made at the same time, so it starts sooner. */
  const CAN_SPEAK = !!(window.Audio && window.URL?.createObjectURL);
  const player = CAN_SPEAK ? new Audio() : null, clips = new Map(); let saying = null, heard = "", unlocked = false;
  // Phones only allow sound from a player that was started by a tap, so the tap plays a moment of silence.
  function unlock() { if (!CAN_SPEAK || unlocked) return; unlocked = true; player.src = URL.createObjectURL(new Blob([pcm(new Float32Array(160))], { type: "audio/wav" })); player.play().catch(() => { unlocked = false; }); }
  function hush() { if (player && saying) { player.pause(); player.loop = false; player.onended = player.onerror = null; } if (saying) { saying.classList.remove("is-on", "is-wait"); saying.querySelector("span").textContent = T().listen; saying = null; } }
  function clip(text, code) {
    const id = code + text;
    if (!clips.has(id)) clips.set(id, fetch("/api/speak", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, lang: code }), signal: AbortSignal.timeout(20000) }).then(async (r) => { if (!r.ok) throw new Error(r.status); return URL.createObjectURL(await r.blob()); }).catch((e) => { clips.delete(id); throw e; }));
    return clips.get(id);
  }
  // One short first piece, then pieces of at most 500 characters (the server takes 600), cut between sentences.
  function split(text) {
    const out = []; let max = 25;
    for (const s of text.match(/[^.!?]+[.!?]+(?=\s|$)\s*|.+$/g) || [text]) for (const t of s.match(/.{1,500}(\s|$)|.{1,500}/g) || []) {
      const last = out.length - 1; if (last >= 0 && (out[last].length < max || (last > 0 && out[last].length + t.length <= 500))) out[last] += t; else out.push(t);
      if (out.length > 1) max = 0;
    }
    return out.map((t) => t.trim()).filter(Boolean);
  }
  async function say(b, text) {
    const on = saying === b; hush(); if (on) return; unlock(); note();
    const code = tongue(text), pieces = split(text);
    saying = b; b.classList.add("is-on", "is-wait"); b.querySelector("span").textContent = T().quiet;
    const files = pieces.map((t) => clip(t, code)); files.forEach((f) => f.catch(() => {}));
    try {
      for (const f of files) {
        const url = await f; if (saying !== b) return;
        b.classList.remove("is-wait"); await play(url); if (saying !== b) return;
      }
      hush();
    } catch (e) { if (saying !== b) return; hush(); note(T().mute); }
  }
  const play = (url, loop = false) => new Promise((ok, no) => { player.loop = loop; player.src = url; player.onended = ok; player.onerror = no; player.play().catch(no); });
  // One low, soft chord that slowly rises and falls while it works. Loaded when the microphone is tapped.
  let chord = "";
  const humming = () => chord && player.src === chord && !player.paused;
  function hum() { if (chord && !humming()) play(chord, true).catch(() => {}); }
  // A short fade before the voice, so the chord is not cut off.
  async function calm() { if (!humming()) return; for (let v = .8; v > 0; v -= .2) { player.volume = v; await new Promise((ok) => setTimeout(ok, 35)); } if (humming()) player.pause(); player.volume = 1; }
  const tune = () => { if (!chord) fetch("/assistant-thinking.wav").then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => { chord = URL.createObjectURL(b); }).catch(() => {}); };
  let turnNo = 0; const moments = (code) => TEXT[code].moment[turnNo % 3];
  /* A spoken question gets a spoken answer without a silence: a soft chord, "let me have a look", then the sentences as they arrive. */
  function talking() {
    const code = TEXT[heard] ? heard : lang(), me = { classList: { add() {}, remove() {} }, querySelector: () => ({}) }, queue = []; let button = null, over = false, any = false, wake = () => {}, started = false, polite = null, idle;
    const on = () => saying === me || (button && saying === button);
    hush(); saying = me; hum();
    const put = (text) => { any = true; const f = clip(text, tongue(text)); f.catch(() => {}); queue.push(f); wake(); };
    (async () => {
      try {
        for (;;) {
          if (!queue.length) { if (over) break; await new Promise((ok) => { wake = ok; }); if (!on()) return; continue; }
          const url = await queue.shift(); if (!on()) return; started = true; await polite; clearTimeout(idle); await calm(); if (!on()) return;
          button?.classList.remove("is-wait"); await play(url); if (!on()) return; idle = setTimeout(() => { if (on()) hum(); }, 600);
        }
        clearTimeout(idle); hush();
      } catch (e) { clearTimeout(idle); if (on()) hush(); }
    })();
    return {
      moment() { clip(moments(code), code).then((url) => { if (on() && !started && !polite) polite = calm().then(() => on() && play(url)).catch(() => {}).then(() => { if (on() && !started) hum(); }); }).catch(() => {}); },
      add: put,
      end(b, text) { if (!on()) return; if (!any) split(text).forEach(put); over = true; button = b; saying = b; b.classList.add("is-on"); if (!started) b.classList.add("is-wait"); b.querySelector("span").textContent = T().quiet; wake(); },
      stop() { if (on()) hush(); over = true; wake(); },
    };
  }
  // The language of the text itself, because a Spanish question on the English page gets a Spanish answer.
  function tongue(text) {
    const n = (r) => (text.toLowerCase().match(r) || []).length;
    const c = { en: n(/\b(the|and|is|this|with|can|you|has|for|to|of)\b/g), es: n(/[¿¡ñ]|\b(el|los|las|y|con|una|para|puede|esta|del|que)\b/g), fr: n(/[çœ]|\b(le|les|et|avec|une|pour|peut|cette|des|du|est|vous)\b/g) };
    const top = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; return c[top] > 1 ? top : heard || lang();
  }
  function speaker() {
    const b = el("button", "ask__say"); b.type = "button"; b.innerHTML = icon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.7 7.7 0 0 1 0 11"/>', 1.9) + "<span></span>"; b.querySelector("span").textContent = T().listen; return b;
  }
  const spokenText = (turn) => [...turn.querySelectorAll(".ask__text")].map((p) => p.textContent).join(" ").slice(0, 900);
  log.addEventListener("click", (e) => { const b = e.target.closest(".ask__say"); if (b) say(b, spokenText(b.closest(".ask__turn"))); });

  /* Listening: records until the visitor stops talking, at most 15 seconds, and sends a small WAV file to /api/voice. */
  let take = null;
  function note(message) { const n = $(".ask__note"); n.textContent = message || T().note + " "; if (!message) n.append(Object.assign(document.createElement("a"), { href: "/privacy", textContent: T().policy })); n.classList.toggle("is-message", !!message); }
  const face = (on, text = "") => { root.classList.toggle("is-listening", on); $(".ask__rec").hidden = !on; $(".ask__hear").textContent = text; $("[data-do=stop]").hidden = !on || !take?.live; };
  const WAITING = { classList: { remove() {} }, querySelector: () => ({}) };
  function drop() { const t = take; if (!t) return; if (saying === WAITING) hush(); take = null; t.end(); face(false); }
  async function record() {
    if (busy || take) return; hush(); note();
    unlock();
    const me = take = { live: true, end() { me.live = false; clearInterval(me.timer); if (me.rec?.state === "recording") me.rec.stop(); me.stream?.getTracks().forEach((t) => t.stop()); if (me.ctx?.state !== "closed") me.ctx?.close(); } };
    try { me.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { if (take === me) take = null; return note(T().blocked); }
    if (take !== me) return me.end();
    turnNo++; if (CAN_SPEAK) tune(); if (CAN_SPEAK) clip(moments(lang()), lang()).catch(() => {}); // ready by the time it is needed
    const chunks = [], rec = me.rec = new MediaRecorder(me.stream), done = new Promise((ok) => { rec.onstop = ok; });
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); }; rec.start();
    face(true, T().hear); note(T().private); $("[data-do=stop]").focus({ preventScroll: true });
    // loudness, five times the resting noise counts as talking
    const ctx = me.ctx = new AudioContext(), ear = ctx.createAnalyser(), data = new Float32Array(1024), bars = [...root.querySelectorAll(".ask__bars i")]; ctx.createMediaStreamSource(me.stream).connect(ear); ear.fftSize = 1024;
    let floor = 1, last = 0, talked = 0; const start = performance.now(); me.stop = () => { if (rec.state === "recording") rec.stop(); };
    me.timer = setInterval(() => {
      ear.getFloatTimeDomainData(data); const loud = Math.sqrt(data.reduce((n, x) => n + x * x, 0) / data.length), now = performance.now() - start;
      floor = Math.min(floor, Math.max(loud, .0015)); if (loud > Math.max(floor * 4, .008)) { talked += 60; last = now; }
      bars.forEach((b, i) => { b.style.transform = `scaleY(${Math.min(1, .14 + loud * (7 - Math.abs(i - 2) * 1.6) * (.75 + Math.random() * .5))})`; });
      if (now > 15000 || (talked > 240 && now - last > 1300) || (!talked && now > 7000)) me.stop();
    }, 60);
    await done; if (take !== me) return; me.end();
    if (talked < 120) { drop(); return note(T().silent); }
    face(true, T().wait); if (CAN_SPEAK) { saying = WAITING; hum(); }
    let r = { error: "resting" };
    try { const res = await fetch("/api/voice?lang=" + lang(), { method: "POST", headers: { "Content-Type": "audio/wav" }, body: await wav(new Blob(chunks, { type: rec.mimeType })), signal: AbortSignal.timeout(25000) }); r = await res.json(); } catch (e) { /* the message below says it */ }
    if (take !== me) return; if (r.text?.trim().length > 1 && saying === WAITING) saying = null; // the chord goes on until the answer
    drop(); if (saying === WAITING) hush();
    if (r.text) { heard = r.lang; submit(r.text, true); } else note(T()[r.error === "slow" ? "slow" : r.error === "silent" ? "silent" : "novoice"]);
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

  function toggle(open) {
    if (!open) { hush(); drop(); note(); }
    root.classList.toggle("is-open", open); opener.setAttribute("aria-expanded", String(open)); document.documentElement.classList.toggle("ask-full", open && small.matches);
    if (open) { labels(); grow(); if (!small.matches) input.focus({ preventScroll: true }); else $("[data-do=close]").focus({ preventScroll: true }); } else opener.focus({ preventScroll: true });
  }
  /* The conversation stays in this browser tab while the visitor moves between the pages of the site. */
  function keep() { try { if (asked.size && !busy) sessionStorage.setItem("ask", JSON.stringify({ html: log.innerHTML, earlier, asked: [...asked], lang: lang() })); else if (!asked.size) sessionStorage.removeItem("ask"); } catch (e) { /* private window */ } }
  function back() {
    try {
      const old = JSON.parse(sessionStorage.getItem("ask") || "null"); if (!old) return;
      log.innerHTML = old.html; log.querySelectorAll(".ask__next, .ask__step").forEach((e) => e.remove()); log.querySelectorAll(".ask__w, .ask__end").forEach((e) => { e.style.animation = "none"; e.style.opacity = 1; }); log.querySelectorAll(".ask__say").forEach((e) => e.classList.remove("is-on", "is-wait"));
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
  document.addEventListener("click", (e) => { if (e.target.closest("[data-ask]")) { e.preventDefault(); toggle(true); } });
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  small.addEventListener("change", labels);
  document.body.append(root); back(); labels(); grow();
})();
