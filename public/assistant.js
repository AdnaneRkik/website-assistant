/* Website assistant. Adds the chat button to the page and talks to /api/assistant. No cookies, nothing is stored. */
(function () {
  const TEXT = {
    en: { short: "Ask", open: "Ask about my work", title: "Ask about Adnane's work", sub: "AI assistant, answers from this website", hello: "Hi! Ask me what Adnane builds, which tools he works with or how a project starts.", ideas: ["Has he connected Shopify to other tools?", "How does a project start?", "Can he build an AI voice agent?"], prepared: "Prepared answer from this website, not written by the AI.", answers: ["Yes. For an art store he built five n8n workflows: Shopify orders go into Airtable, the print suppliers' emails are read for status and tracking, and the customer gets the tracking number without anyone copying it.", "Small, on purpose. He scopes one first piece, like a diagnostic, a single workflow or one dashboard page, so you see how he works before you commit to more. Everything is agreed in writing.", "Yes, and you can hear one. In the Estimate Caller demo a voice agent follows up on an estimate, answers simple questions, refuses a discount and leaves the office a note. It is a demo with a made-up company, not a client project."], ph: "Your question", send: "Send", close: "Close", note: "Answers come from an AI and can be wrong. Conversations are not stored.",
      missing: (x) => `This website doesn't say anything about ${x}. The quickest way to find out is to ask Adnane, he usually replies within one business day.`, none: "I can't answer that from this website. The quickest way to find out is to ask Adnane, he usually replies within one business day.", unsure: "I'm not sure enough to answer that. These pages may help, or ask Adnane directly.", resting: "The assistant isn't available right now. These pages may help:", slow: "That's a lot of questions at once. Please wait a minute.", long: "Please keep the question under 300 characters.", error: "Something went wrong. Please try again.", contact: "Contact details", upwork: "Upwork profile" },
    es: { short: "Pregunta", open: "Pregunta por mi trabajo", title: "Pregunta por el trabajo de Adnane", sub: "Asistente de IA, responde con esta web", hello: "¡Hola! Pregúntame qué construye Adnane, con qué herramientas trabaja o cómo empieza un proyecto.", ideas: ["¿Ha conectado Shopify con otras herramientas?", "¿Cómo empieza un proyecto?", "¿Puede crear un agente de voz con IA?"], prepared: "Respuesta preparada con lo que dice esta web, no la escribió la IA.", answers: ["Sí. Para una tienda de arte creó cinco workflows en n8n: los pedidos de Shopify entran en Airtable, se leen los correos de las imprentas para saber el estado y el seguimiento, y el cliente recibe el número de envío sin que nadie lo copie.", "Con algo pequeño, a propósito. Define una primera parte, como un diagnóstico, un solo workflow o una página de un panel, para que veas cómo trabaja antes de comprometerte con más. Todo se acuerda por escrito.", "Sí, y puedes escuchar uno. En la demo de llamadas de seguimiento, un agente de voz llama por un presupuesto, contesta lo sencillo, no concede descuentos y deja una nota a la oficina. Es una demo en inglés con una empresa inventada, no un proyecto de cliente."], ph: "Tu pregunta", send: "Enviar", close: "Cerrar", note: "Las respuestas son de una IA y pueden contener errores. No se guardan las conversaciones.",
      missing: (x) => `Esta web no dice nada sobre ${x}. Lo más rápido es preguntarle a Adnane, suele responder en un día laborable.`, none: "No puedo responder a eso con esta web. Lo más rápido es preguntarle a Adnane, suele responder en un día laborable.", unsure: "No estoy lo bastante seguro para responder. Estas páginas pueden ayudar, o pregunta a Adnane directamente.", resting: "El asistente no está disponible ahora mismo. Estas páginas pueden ayudar:", slow: "Son muchas preguntas seguidas. Espera un minuto, por favor.", long: "La pregunta no puede pasar de 300 caracteres.", error: "Algo ha fallado. Inténtalo de nuevo.", contact: "Datos de contacto", upwork: "Perfil de Upwork" },
    fr: { short: "Question ?", open: "Une question sur mon travail ?", title: "Le travail d'Adnane en questions", sub: "Assistant IA, répond à partir de ce site", hello: "Bonjour ! Demandez-moi ce qu'Adnane construit, avec quels outils il travaille ou comment démarre un projet.", ideas: ["A-t-il déjà connecté Shopify à d'autres outils ?", "Comment démarre un projet ?", "Peut-il créer un agent vocal IA ?"], prepared: "Réponse préparée à partir de ce site, pas écrite par l'IA.", answers: ["Oui. Pour une boutique d'art, il a créé cinq workflows n8n : les commandes Shopify arrivent dans Airtable, les e-mails des imprimeurs sont lus pour connaître l'état et le suivi, et le client reçoit son numéro de suivi sans que personne ne le recopie.", "Petit, volontairement. Il définit une première étape, comme un diagnostic, un seul workflow ou une page de tableau de bord, pour que vous voyiez comment il travaille avant de vous engager davantage. Tout est convenu par écrit.", "Oui, et vous pouvez en écouter un. Dans la démo d'appels de relance, un agent vocal relance un client sur un devis, répond aux questions simples, refuse une remise et laisse une note au bureau. C'est une démo en anglais avec une entreprise inventée, pas un projet client."], ph: "Votre question", send: "Envoyer", close: "Fermer", note: "Les réponses viennent d'une IA et peuvent être fausses. Les conversations ne sont pas conservées.",
      missing: (x) => `Ce site ne dit rien sur ${x}. Le plus rapide est de demander à Adnane, il répond en général sous un jour ouvré.`, none: "Je ne peux pas répondre à cela à partir de ce site. Le plus rapide est de demander à Adnane, il répond en général sous un jour ouvré.", unsure: "Je ne suis pas assez sûr pour répondre. Ces pages peuvent aider, ou demandez directement à Adnane.", resting: "L'assistant n'est pas disponible pour le moment. Ces pages peuvent aider :", slow: "Cela fait beaucoup de questions d'un coup. Attendez une minute, s'il vous plaît.", long: "La question ne peut pas dépasser 300 caractères.", error: "Un problème est survenu. Réessayez.", contact: "Coordonnées", upwork: "Profil Upwork" },
  };
  // where the prepared answers to the three suggestions come from, in the same order
  const FROM = ["#project=shopify-supplier-pipeline", "#faq", "/demos/estimate-caller/"];
  const small = matchMedia("(max-width: 560px)");
  const T = () => TEXT[document.documentElement.lang] || TEXT.en;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const root = el("div", "ask");
  root.innerHTML = `<button type="button" class="ask__open" aria-expanded="false" aria-controls="ask-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l2-3.2A8 8 0 1 1 21 12z"/></svg><span></span></button>
    <div class="ask__box" id="ask-box" role="dialog" aria-labelledby="ask-title" data-lenis-prevent><div class="ask__head"><div><strong id="ask-title"></strong><span></span></div><button type="button" class="ask__close">✕</button></div>
    <div class="ask__log" role="log" aria-live="polite"></div>
    <form class="ask__form"><div class="ask__field"><textarea rows="1" maxlength="300"></textarea><button type="submit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" /></svg></button></div></form><p class="ask__note"></p></div>`;
  const $ = (s) => root.querySelector(s), log = $(".ask__log"), input = $("textarea"), send = $(".ask__form button"), opener = $(".ask__open");
  let earlier = "", busy = false, started = false;

  function labels() {
    const t = T();
    $(".ask__open span").textContent = small.matches ? t.short : t.open; opener.setAttribute("aria-label", t.open); $("#ask-title").textContent = t.title; $(".ask__head span").textContent = t.sub; $(".ask__note").textContent = t.note;
    send.setAttribute("aria-label", t.send); send.title = t.send; input.placeholder = t.ph; input.setAttribute("aria-label", t.ph); $(".ask__close").setAttribute("aria-label", t.close);
    if (!started) { log.textContent = ""; say(t.hello); const box = el("div", "ask__ideas"); t.ideas.forEach((q, i) => { const b = el("button", "", q); b.type = "button"; b.onclick = () => prepared(i); box.append(b); }); log.append(box); }
  }
  function say(text, links = [], me = false) {
    const m = el("div", "ask__msg" + (me ? " ask__msg--me" : "")); m.append(el("p", "", text));
    if (links.length) { const row = el("div", "ask__links"); links.forEach(({ title, link }) => { const a = el("a", "", title); a.href = link; if (/^https:/.test(link)) { a.target = "_blank"; a.rel = "noopener"; } a.onclick = () => { if (link[0] === "#" && small.matches) toggle(false); }; row.append(a); }); m.append(row); }
    log.append(m); log.scrollTop = me ? log.scrollHeight : Math.max(0, m.offsetTop - log.offsetTop - 60); return m;
  }
  function toggle(open) {
    root.classList.toggle("is-open", open); opener.setAttribute("aria-expanded", String(open));
    if (open) { if (!small.matches) input.focus(); else $(".ask__close").focus(); } else opener.focus();
  }
  // The suggestions have a fixed answer, so they also work when the free AI allowance is used up
  function prepared(i) {
    if (busy) return;
    const t = T(), title = { "#faq": "FAQ", "/demos/estimate-caller/": "Estimate Caller" }[FROM[i]] || "Shopify to Supplier Order Pipeline";
    started = true; $(".ask__ideas")?.remove(); say(t.ideas[i], [], true);
    say(t.answers[i], [{ title, link: FROM[i] }]).append(el("p", "ask__prep", t.prepared)); earlier = t.ideas[i];
  }
  async function submit(q) {
    q = q.trim(); if (!q || busy) return;
    const t = T(), ways = [{ title: t.contact, link: "#contact-rows" }, { title: t.upwork, link: "https://www.upwork.com/freelancers/~011fca57c867ae0152" }];
    started = true; busy = send.disabled = true; $(".ask__ideas")?.remove(); input.value = ""; say(q, [], true);
    const wait = say(""); wait.innerHTML = '<span class="ask__dots"><i></i><i></i><i></i></span>';
    let r;
    try { const res = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q, earlier }), signal: AbortSignal.timeout(30000) }); r = await res.json(); } catch (e) { r = { error: "network" }; }
    wait.remove();
    if (r.error) say(t[r.error] || t.error);
    else if (r.status === "answered") { say(r.answer, r.pages); earlier = q; }
    else if (r.status === "not_found") say(r.missing ? t.missing(r.missing) : t.none, ways);
    else say(t[r.status] || t.error, r.pages.concat(ways.slice(0, 1)));
    busy = send.disabled = false; if (!small.matches) input.focus();
  }
  opener.onclick = () => toggle(true); $(".ask__close").onclick = () => toggle(false);
  $("form").onsubmit = (e) => { e.preventDefault(); submit(input.value); };
  input.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(input.value); } };
  root.onkeydown = (e) => { if (e.key === "Escape") toggle(false); };
  document.addEventListener("click", (e) => { if (e.target.closest("[data-ask]")) { e.preventDefault(); toggle(true); } });
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  small.addEventListener("change", labels);
  document.body.append(root); labels();
})();
