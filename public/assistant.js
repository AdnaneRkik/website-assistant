/* Website assistant. Adds the chat to the page and talks to /api/assistant. No cookies, nothing is stored. */
(function () {
  const TEXT = {
    en: { short: "Ask", open: "Ask about my work", under: "AI assistant, answers in seconds", title: "Adnane's assistant", hello: "What would you like to know about Adnane's work?", ph: "Ask a question", reply: "Ask another question", send: "Send", close: "Close", fresh: "New chat", big: "Larger window", less: "Smaller window", note: "AI can make mistakes. Conversations are not stored.",
      searching: "Searching this website", reading: "Reading", checking: "Checking the answer against the website", done: (n) => `Read ${n} sources and checked the answer`, looked: (n) => `Read ${n} sources`, own: "Prepared answer from this website, not written by the AI", closest: "The AI isn't available right now. This is the closest prepared answer on this website:",
      missing: (x) => `This website doesn't say anything about ${x}. The quickest way to find out is to ask Adnane, he usually replies within one business day.`, none: "I can't answer that from this website. The quickest way to find out is to ask Adnane, he usually replies within one business day.", unsure: "I'm not sure enough to answer that. These pages may help, or ask Adnane directly.", resting: "The assistant isn't available right now. These pages may help:", slow: "That's a lot of questions at once. Please wait a minute.", long: "Please keep the question under 300 characters.", error: "Something went wrong. Please try again.", contact: "Contact details", upwork: "Upwork profile",
      ready: [
        ["Have you connected Shopify to other tools?", "Yes. For an art store I built five n8n workflows: Shopify orders go into Airtable, the print suppliers' emails are read for status and tracking, and the customer gets the tracking number without anyone copying it.", "Shopify to Supplier Order Pipeline", "#project=shopify-supplier-pipeline"],
        ["Can you build an AI voice agent?", "Yes, and you can hear one. In the Estimate Caller demo a voice agent follows up on an estimate, answers simple questions, refuses a discount and leaves the office a note. It is a demo with a made-up company, not a client project.", "Estimate Caller", "/demos/estimate-caller/"],
        ["Which AI agents and demos can I try?", "There are 13 working demos on this site, all with made-up data. Good ones to start with: the HubSpot Lead Desk, where AI reads an enquiry and drafts the reply, Ask Your Numbers, which answers questions about sales data, and the Estimate Caller, a voice agent you can listen to.", "Demos", "#demos"],
        ["How much does a project cost?", "It depends on the scope, so there is no price list here. Projects are hourly or fixed price with milestones. Describe what you need, and I answer in writing with a price.", "Contact", "#contact"],
        ["Which tools do you work with?", "Mostly n8n, Make, Zapier, Claude and OpenAI for automation and AI, BigQuery, SQL and Python for data, and Looker Studio, Power BI and Tableau for dashboards. I also connect tools like HubSpot, Shopify, Stripe, Airtable and Google Sheets. If your tool has an API or an export, I can work with it.", "Services", "#services"],
        ["How much experience do you have?", "On Upwork I have delivered 85 projects and 2,909 hours, with 100% Job Success and the Top Rated Plus badge. The 50 public reviews are there for you to read.", "Upwork", "https://www.upwork.com/freelancers/~011fca57c867ae0152"],
      ] },
    es: { short: "Pregunta", open: "Pregunta por mi trabajo", under: "Asistente de IA, responde en segundos", title: "Asistente de Adnane", hello: "¿Qué te gustaría saber del trabajo de Adnane?", ph: "Haz una pregunta", reply: "Haz otra pregunta", send: "Enviar", close: "Cerrar", fresh: "Nueva conversación", big: "Ventana más grande", less: "Ventana más pequeña", note: "La IA puede equivocarse. No se guardan las conversaciones.",
      searching: "Buscando en esta web", reading: "Leyendo", checking: "Comprobando la respuesta con la web", done: (n) => `${n} fuentes leídas y respuesta comprobada`, looked: (n) => `${n} fuentes leídas`, own: "Respuesta preparada de esta web, no la escribió la IA", closest: "La IA no está disponible ahora mismo. Esta es la respuesta preparada más cercana de esta web:",
      missing: (x) => `Esta web no dice nada sobre ${x}. Lo más rápido es preguntarle a Adnane, suele responder en un día laborable.`, none: "No puedo responder a eso con esta web. Lo más rápido es preguntarle a Adnane, suele responder en un día laborable.", unsure: "No estoy lo bastante seguro para responder. Estas páginas pueden ayudar, o pregunta a Adnane directamente.", resting: "El asistente no está disponible ahora mismo. Estas páginas pueden ayudar:", slow: "Son muchas preguntas seguidas. Espera un minuto, por favor.", long: "La pregunta no puede pasar de 300 caracteres.", error: "Algo ha fallado. Inténtalo de nuevo.", contact: "Datos de contacto", upwork: "Perfil de Upwork",
      ready: [
        ["¿Has conectado Shopify con otras herramientas?", "Sí. Para una tienda de arte creé cinco workflows en n8n: los pedidos de Shopify entran en Airtable, se leen los correos de las imprentas para saber el estado y el seguimiento, y el cliente recibe el número de envío sin que nadie lo copie.", "Shopify to Supplier Order Pipeline", "#project=shopify-supplier-pipeline"],
        ["¿Puedes crear un agente de voz con IA?", "Sí, y puedes escuchar uno. En la demo de llamadas de seguimiento, un agente de voz llama por un presupuesto, contesta lo sencillo, no concede descuentos y deja una nota a la oficina. Es una demo en inglés con una empresa inventada, no un proyecto de cliente.", "Estimate Caller", "/demos/estimate-caller/"],
        ["¿Qué agentes de IA y demos puedo probar?", "En esta web hay 13 demos que funcionan, todas con datos inventados. Para empezar: HubSpot Lead Desk, donde la IA lee una consulta y prepara la respuesta, Ask Your Numbers, que contesta preguntas sobre ventas, y Estimate Caller, un agente de voz que puedes escuchar.", "Demos", "#demos"],
        ["¿Cuánto cuesta un proyecto?", "Depende del alcance, así que aquí no hay lista de precios. Trabajo por horas o a precio fijo con hitos. Cuéntame qué necesitas y te respondo por escrito con un precio.", "Contact", "#contact"],
        ["¿Con qué herramientas trabajas?", "Sobre todo n8n, Make, Zapier, Claude y OpenAI para automatización e IA, BigQuery, SQL y Python para datos, y Looker Studio, Power BI y Tableau para dashboards. También conecto HubSpot, Shopify, Stripe, Airtable o Google Sheets. Si tu herramienta tiene API o exportación, puedo trabajar con ella.", "Services", "#services"],
        ["¿Cuánta experiencia tienes?", "En Upwork he entregado 85 proyectos y 2.909 horas, con un 100% de Job Success y la insignia Top Rated Plus. Hay 50 reseñas públicas que puedes leer.", "Upwork", "https://www.upwork.com/freelancers/~011fca57c867ae0152"],
      ] },
    fr: { short: "Question ?", open: "Une question sur mon travail ?", under: "Assistant IA, répond en quelques secondes", title: "L'assistant d'Adnane", hello: "Que voulez-vous savoir sur le travail d'Adnane ?", ph: "Posez une question", reply: "Posez une autre question", send: "Envoyer", close: "Fermer", fresh: "Nouvelle conversation", big: "Agrandir la fenêtre", less: "Réduire la fenêtre", note: "L'IA peut se tromper. Les conversations ne sont pas conservées.",
      searching: "Recherche sur ce site", reading: "Lecture de", checking: "Vérification de la réponse avec le site", done: (n) => `${n} sources lues et réponse vérifiée`, looked: (n) => `${n} sources lues`, own: "Réponse préparée de ce site, pas écrite par l'IA", closest: "L'IA n'est pas disponible pour le moment. Voici la réponse préparée la plus proche sur ce site :",
      missing: (x) => `Ce site ne dit rien sur ${x}. Le plus rapide est de demander à Adnane, il répond en général sous un jour ouvré.`, none: "Je ne peux pas répondre à cela à partir de ce site. Le plus rapide est de demander à Adnane, il répond en général sous un jour ouvré.", unsure: "Je ne suis pas assez sûr pour répondre. Ces pages peuvent aider, ou demandez directement à Adnane.", resting: "L'assistant n'est pas disponible pour le moment. Ces pages peuvent aider :", slow: "Cela fait beaucoup de questions d'un coup. Attendez une minute, s'il vous plaît.", long: "La question ne peut pas dépasser 300 caractères.", error: "Un problème est survenu. Réessayez.", contact: "Coordonnées", upwork: "Profil Upwork",
      ready: [
        ["Avez-vous déjà connecté Shopify à d'autres outils ?", "Oui. Pour une boutique d'art, j'ai créé cinq workflows n8n : les commandes Shopify arrivent dans Airtable, les e-mails des imprimeurs sont lus pour connaître l'état et le suivi, et le client reçoit son numéro de suivi sans que personne ne le recopie.", "Shopify to Supplier Order Pipeline", "#project=shopify-supplier-pipeline"],
        ["Pouvez-vous créer un agent vocal IA ?", "Oui, et vous pouvez en écouter un. Dans la démo d'appels de relance, un agent vocal relance un client sur un devis, répond aux questions simples, refuse une remise et laisse une note au bureau. C'est une démo en anglais avec une entreprise inventée, pas un projet client.", "Estimate Caller", "/demos/estimate-caller/"],
        ["Quels agents IA et démos puis-je essayer ?", "Ce site propose 13 démos qui fonctionnent, toutes avec des données inventées. Pour commencer : HubSpot Lead Desk, où l'IA lit une demande et prépare la réponse, Ask Your Numbers, qui répond à des questions sur les ventes, et Estimate Caller, un agent vocal à écouter.", "Demos", "#demos"],
        ["Combien coûte un projet ?", "Cela dépend du périmètre, il n'y a donc pas de tarifs ici. Je travaille à l'heure ou au forfait par jalons. Décrivez votre besoin et je vous réponds par écrit avec un prix.", "Contact", "#contact"],
        ["Avec quels outils travaillez-vous ?", "Surtout n8n, Make, Zapier, Claude et OpenAI pour l'automatisation et l'IA, BigQuery, SQL et Python pour les données, et Looker Studio, Power BI et Tableau pour les tableaux de bord. Je connecte aussi HubSpot, Shopify, Stripe, Airtable ou Google Sheets. Si votre outil a une API ou un export, je peux travailler avec.", "Services", "#services"],
        ["Quelle est votre expérience ?", "Sur Upwork, j'ai livré 85 projets et 2 909 heures, avec 100 % de Job Success et le badge Top Rated Plus. Les 50 avis publics sont consultables.", "Upwork", "https://www.upwork.com/freelancers/~011fca57c867ae0152"],
      ] },
  };
  const small = matchMedia("(max-width: 560px)");
  const lang = () => (TEXT[document.documentElement.lang] ? document.documentElement.lang : "en"), T = () => TEXT[lang()];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const icon = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  // The mark: an A built from three connected steps. While the assistant works, the steps light up one after the other.
  const MARK = '<span class="ask__mark" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M12.5 11.5h14.5a4.5 4.5 0 0 1 4.5 4.5v6.5a4.5 4.5 0 0 1-4.5 4.5H20l-5 4c-.6.5-1.5 0-1.5-.8V27h-1A4.5 4.5 0 0 1 8 22.5V16a4.5 4.5 0 0 1 4.5-4.5z" fill="#fff"/><path class="ask__star" d="M19.8 13.7C20.7 17.6 21.5 18.4 25.4 19.3C21.5 20.2 20.7 21 19.8 24.9C18.9 21 18.1 20.2 14.2 19.3C18.1 18.4 18.9 17.6 19.8 13.7z" fill="#2B5F92"/><path class="ask__star" d="M30.6 5.4C31.4 8.9 32.1 9.6 35.6 10.4C32.1 11.2 31.4 11.9 30.6 15.4C29.8 11.9 29.1 11.2 25.6 10.4C29.1 9.6 29.8 8.9 30.6 5.4z" fill="#F3C46B"/></svg></span>';
  const root = el("div", "ask");
  root.innerHTML = `<button type="button" class="ask__open" aria-expanded="false" aria-controls="ask-box">${MARK}<span class="ask__label"><b></b><small></small></span></button>
    <div class="ask__box" id="ask-box" role="dialog" aria-labelledby="ask-title" data-lenis-prevent>
      <div class="ask__head">${MARK}<strong id="ask-title"></strong><span class="ask__tag">AI</span>
        <button type="button" data-do="fresh">${icon('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', 1.8)}</button><button type="button" data-do="size">${icon('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', 1.8)}</button><button type="button" data-do="close">${icon('<path d="M6 6l12 12M18 6L6 18"/>', 1.8)}</button></div>
      <div class="ask__log" role="log" aria-live="polite" tabindex="-1"></div>
      <div class="ask__hello">${MARK}<p></p></div>
      <form class="ask__form"><textarea rows="1" maxlength="300"></textarea><button type="submit">${icon('<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>', 2.2)}</button></form>
      <div class="ask__ideas"></div>
      <p class="ask__note"></p></div>`;
  const $ = (s) => root.querySelector(s), log = $(".ask__log"), input = $("textarea"), send = $("form button"), opener = $(".ask__open"), box = $(".ask__box");
  let earlier = "", busy = false, asked = new Set(), run = 0;

  /* Ready answers: the FAQ of the page plus the ones above. They need no AI, so they always work. */
  function ready() {
    const faq = (window.I18N?.[lang()]?.["faq.items"] || []).map((f) => [f.q, f.a, "FAQ", "#faq"]);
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
    $(".ask__open b").textContent = small.matches ? t.short : t.open; $(".ask__open small").textContent = t.under; opener.setAttribute("aria-label", t.open);
    $("#ask-title").textContent = t.title; $(".ask__hello p").textContent = t.hello; $(".ask__note").textContent = t.note;
    name("[data-do=fresh]", t.fresh); name("[data-do=close]", t.close); name("[data-do=size]", box.classList.contains("is-big") ? t.less : t.big); name("form button", t.send);
    input.placeholder = asked.size ? t.reply : t.ph; input.setAttribute("aria-label", t.ph);
    if (!asked.size) ideas($(".ask__ideas"), [0, 1, 2]);
  }
  function ideas(where, picks) {
    const list = ready(); where.textContent = "";
    picks.forEach((i) => { const r = list[i], b = el("button", "", r[0]); b.type = "button"; b.onclick = () => prepared(r); where.append(b); });
  }
  function grow() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 132) + "px"; send.disabled = busy || !input.value.trim(); }
  function fresh() { run++; busy = false; earlier = ""; asked.clear(); log.textContent = ""; input.value = ""; root.classList.remove("is-chat"); labels(); grow(); if (!small.matches) input.focus(); }

  function ask(q) {
    asked.add(q); root.classList.add("is-chat"); log.querySelectorAll(".ask__next").forEach((e) => e.remove()); input.placeholder = T().reply;
    log.append(el("div", "ask__me", q)); const turn = el("div", "ask__turn"); log.append(turn); log.scrollTop = log.scrollHeight; return turn;
  }
  // The checked answer is complete at once, for screen readers too. The words only fade in one after the other.
  function write(turn, text, cls = "") {
    const p = el("p", "ask__text " + cls); let n = turn.querySelectorAll(".ask__w").length;
    text.split(/(\s+)/).forEach((w) => { if (!w.trim()) return p.append(w); const s = el("span", "ask__w", w); s.style.animationDelay = Math.min(n++ * 28, 2600) + "ms"; p.append(s); });
    turn.append(p); return Math.min(n * 28, 2600);
  }
  const anchor = ({ title, link }) => { const a = el("a", "", title); a.href = link; if (/^https:/.test(link)) { a.target = "_blank"; a.rel = "noopener"; } a.addEventListener("click", () => { if (link[0] === "#" && (small.matches || box.classList.contains("is-big"))) toggle(false); }); return a; };
  function finish(turn, wait, links = [], footer = "") {
    const end = el("div", "ask__end"); end.style.animationDelay = wait + "ms";
    if (footer) end.append(el("p", "ask__own", footer));
    if (links.length) { const row = el("div", "ask__links"); links.forEach((l) => { const a = anchor(l); a.insertAdjacentHTML("beforeend", icon('<path d="M7 17 17 7M9 7h8v8"/>')); row.append(a); }); end.append(row); }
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
      end(checked) {
        clearInterval(timer); line.remove(); if (!read.length) return;
        const d = el("details", "ask__read"); d.append(el("summary", "", (checked ? t.done : t.looked)(read.length))); const ul = el("ul"); read.forEach((p) => { const li = el("li"); li.append(anchor(p)); ul.append(li); }); d.append(ul); turn.append(d);
      },
    };
  }
  async function submit(q) {
    q = q.trim(); if (q.length < 2 || busy) return;
    const t = T(), me = ++run, ways = [{ title: t.contact, link: "#contact-rows" }, { title: t.upwork, link: "https://www.upwork.com/freelancers/~011fca57c867ae0152" }];
    input.value = ""; busy = true; grow(); const turn = ask(q), p = progress(turn); let r = { error: "error" };
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" }, body: JSON.stringify({ question: q, earlier }), signal: AbortSignal.timeout(30000) });
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader(); let rest = "";
      for (;;) {
        const { value, done } = await reader.read(); if (me !== run) return p.end();
        const lines = (rest + (value || "")).split("\n"); rest = done ? "" : lines.pop();
        lines.filter((l) => l.trim()).forEach((l) => { const x = JSON.parse(l); if (x.step) p.step(x); else r = x; });
        if (done) break;
      }
    } catch (e) { /* the message below says it */ }
    if (me !== run) return;
    p.end(r.status === "answered");
    const near = r.status === "resting" || (r.error && !["slow", "long"].includes(r.error)) ? closest(q) : null;
    if (near) { asked.add(near[0]); write(turn, t.closest, "ask__soft"); write(turn, near[0], "ask__q"); finish(turn, write(turn, near[1]), [{ title: near[2], link: near[3] }], ""); }
    else if (r.error) finish(turn, write(turn, t[r.error] || t.error));
    else if (r.status === "answered") { finish(turn, write(turn, r.answer), r.pages); earlier = q; }
    else if (r.status === "not_found") finish(turn, write(turn, r.missing ? t.missing(r.missing) : t.none), ways);
    else finish(turn, write(turn, t[r.status] || t.error), r.pages.concat(ways.slice(0, 1)));
    busy = false; grow(); if (!small.matches) input.focus({ preventScroll: true });
  }

  function toggle(open) {
    root.classList.toggle("is-open", open); opener.setAttribute("aria-expanded", String(open)); document.documentElement.classList.toggle("ask-full", open && small.matches);
    if (open) { labels(); grow(); if (!small.matches) input.focus({ preventScroll: true }); else $("[data-do=close]").focus({ preventScroll: true }); } else opener.focus({ preventScroll: true });
  }
  opener.onclick = () => toggle(true); $("[data-do=close]").onclick = () => toggle(false); $("[data-do=fresh]").onclick = fresh;
  $("[data-do=size]").onclick = () => { box.classList.toggle("is-big"); labels(); };
  $("form").onsubmit = (e) => { e.preventDefault(); submit(input.value); }; input.oninput = grow;
  $("form").onclick = (e) => { if (e.target === e.currentTarget) input.focus(); };
  input.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(input.value); } };
  root.onkeydown = (e) => { if (e.key === "Escape") toggle(false); };
  document.addEventListener("click", (e) => { if (e.target.closest("[data-ask]")) { e.preventDefault(); toggle(true); } });
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  small.addEventListener("change", labels);
  document.body.append(root); labels(); grow();
})();
