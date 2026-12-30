/* The request conversation: email first, then a few short questions, a draft to check, and one button that sends it.
   Used by the chat window and by the audit page. The visitor types, or taps the microphone once and the whole conversation is spoken.
   Files are read when the visitor sends them with a message. The request goes to Adnane only when the visitor presses his Send button. */
(function () {
  "use strict";
  const TEXT = {
    en: {
      hello: "I'll ask you a few short questions and write a clear draft of your request. You check it, and only then it goes to Adnane. He reads it himself and answers you by email within a day.",
      email: "Which email address should he answer to?", badEmail: "I can't find that address. Could you check it for a typing mistake?", emailph: "Your email address",
      need: "Thanks. What would you like to automate, improve, fix or build? Tell it the way you would tell a colleague.{mic} You can add files and screenshots with the paperclip, I read those too.", mic: " Type it, or tap the microphone and we'll talk.", first: "Thanks. I'll start with what you wrote.", needph: "Describe it in your own words", replyph: "Your answer", changeph: "Change or add something",
      start: [["Copying data", "We copy data by hand from ... to ..."], ["Reports", "Every week someone builds a report about ... from ..."], ["Emails", "We get emails about ... and someone has to ..."], ["AI assistant", "I would like an AI assistant that ..."], ["Something broken", "We have a workflow in ... and it breaks when ..."]],
      draft: "This is your request as I understood it. If it is right, press the button at the end of it. If something is wrong or missing, write it below and I'll change it.", own: "This is your request, in your own words. If something is missing, write it below.", enough: "Of course, no more questions. Here is your request. Press the button at the end of it, and Adnane writes to you within a day.", changed: "Changed. Is it correct now?", added: "I've added that word for word.",
      other: "I can only take down what you need from Adnane. What would you like him to automate, improve, fix or build?", otherDraft: "All right. Press the button at the end of your request, and it goes to Adnane. If you want to change something, just tell me.", closed: "I can't help with that here. If you need something from Adnane, please use the short form.", off: "I can't take your request right now. The short form works, and your text is already in it.",
      form: "Open the short form", goal: "What you need", today: "How it works today", wanted: "What should happen", tools: "Tools", size: "How much and when", questions: "Your questions for Adnane", open: "Adnane may ask about this. You can answer now, below.", more: "Added by you", files: "Files",
      name: "Your name", opt: "optional", to: "Adnane answers to", send: "Send it to Adnane", calm: "Nothing is sent until you press this button.", sent: "Sent. Adnane reads it himself and writes to {email} within a day. If something is unclear, he asks by email.", proof: "If you want to know more about him meanwhile:", work: "His projects", up: "50 public reviews", back: "Ask another question",
      reading: "Reading your message", writing: "Writing your draft", moment: "One moment", tick: "Please tick the box below, then it goes on by itself.", sending: "Sending", attach: "Add files", remove: "Remove", submit: "Send", again: "New request", sure: "Start a new request? This conversation will be deleted.", change: "Remove or change the email address", keep: "Save the email address", note: "AI can make mistakes.", policy: "Privacy",
      talk: "Talk instead of typing", hear: "Listening", wait: "Writing down what you said", cancel: "Cancel the recording", done: "Finish the recording", private: "Tap the check mark when you are done. Your voice is turned into text and is not stored.", look: "Please check the text and correct it if needed, then press the arrow.", full: "That was the longest recording possible. Tap the microphone again to go on.", silent: "I didn't hear anything. Tap the microphone and try again.", blocked: "The microphone is blocked. Allow it in your browser, or type your text.", novoice: "Voice isn't available right now. Please type your text.", errVoice: "I couldn't write that down.", retry: "Try again", finish: "Please finish or cancel the recording first.",
      say: "Speaking", now: "Answer now", quit: "Stop the spoken conversation", pauses: "I answer when you pause. Your voice is turned into text and is not stored.", drafted: "I've written your request down. Please check it on the screen. If it is right, press the button at the end. If you want to change something, tap the microphone and tell me.",
      files2: "Reading your files", added2: "I've added: {files}", unread: "I couldn't read {files} here. Adnane gets it with your request.", fits: "Read", odd: "Is this the right file?", filenote: "I read your files when you press the arrow. Please leave out passwords and private data.",
      errFile: "That file can't be added. Use up to 3 files (PDF, image, Word, Excel, CSV or text), 8 MB in total.", refile: "Please add your files again, they are not kept when the page changes.", errEmail: "Please check the email address, that is where the answer goes.", errCheck: "The security check didn't finish. Please try again.", contact: "Contact details", errLong: "That is the limit for one message. A longer text fits into a file.", errSlow: "That was a lot at once. Please wait a minute and try again.", errSend: "That didn't go through. Your text is still here, please try again.",
    },
    es: {
      hello: "Te haré unas pocas preguntas cortas y escribiré un borrador claro de lo que necesitas. Tú lo revisas, y solo entonces le llega a Adnane. Él mismo lo lee y te responde por email en menos de 24 horas.",
      email: "¿A qué email debe responderte?", badEmail: "No encuentro esa dirección. ¿Puedes comprobar si hay un error al escribirla?", emailph: "Tu email",
      need: "Gracias. ¿Qué te gustaría automatizar, mejorar, arreglar o construir? Cuéntalo como se lo contarías a un compañero.{mic} Puedes añadir archivos y capturas con el clip, también los leo.", mic: " Escríbelo, o toca el micrófono y hablamos.", first: "Gracias. Empiezo con lo que has escrito.", needph: "Descríbelo con tus palabras", replyph: "Tu respuesta", changeph: "Cambia o añade algo",
      start: [["Copiar datos", "Copiamos datos a mano de ... a ..."], ["Informes", "Cada semana alguien prepara un informe de ... con datos de ..."], ["Correos", "Recibimos correos sobre ... y alguien tiene que ..."], ["Asistente de IA", "Me gustaría un asistente de IA que ..."], ["Algo falla", "Tenemos un flujo en ... que falla cuando ..."]],
      draft: "Esto es lo que he entendido. Si está bien, pulsa el botón que hay al final. Si algo no es correcto o falta, escríbelo abajo y lo cambio.", own: "Esta es tu petición, con tus propias palabras. Si falta algo, escríbelo abajo.", enough: "Claro, no hay más preguntas. Aquí tienes tu petición. Pulsa el botón que hay al final y Adnane te escribe en menos de 24 horas.", changed: "Cambiado. ¿Está bien ahora?", added: "Lo he añadido tal como lo has escrito.",
      other: "Aquí solo puedo anotar lo que necesitas de Adnane. ¿Qué te gustaría que automatizara, mejorara, arreglara o construyera?", otherDraft: "De acuerdo. Pulsa el botón que hay al final de tu petición y le llega a Adnane. Si quieres cambiar algo, dímelo.", closed: "Con eso no puedo ayudarte aquí. Si necesitas algo de Adnane, usa el formulario corto, por favor.", off: "Ahora mismo no puedo anotar tu petición. El formulario corto funciona, y tu texto ya está dentro.",
      form: "Abrir el formulario corto", goal: "Qué necesitas", today: "Cómo funciona hoy", wanted: "Qué debería pasar", tools: "Herramientas", size: "Cuánto y cuándo", questions: "Tus preguntas para Adnane", open: "Adnane quizá te pregunte esto. Puedes responder ya, abajo.", more: "Añadido por ti", files: "Archivos",
      name: "Tu nombre", opt: "opcional", to: "Adnane responde a", send: "Enviar a Adnane", calm: "No se envía nada hasta que pulses este botón.", sent: "Enviado. Adnane lo lee personalmente y escribe a {email} en menos de 24 horas. Si algo no está claro, te preguntará por email.", proof: "Si quieres saber más de él mientras tanto:", work: "Sus proyectos", up: "50 reseñas públicas", back: "Hacer otra pregunta",
      reading: "Leyendo tu mensaje", writing: "Escribiendo el borrador", moment: "Un momento", tick: "Marca la casilla de abajo, por favor. Después sigue solo.", sending: "Enviando", attach: "Añadir archivos", remove: "Quitar", submit: "Enviar", again: "Nueva petición", sure: "¿Empezar una petición nueva? Esta conversación se borrará.", change: "Quitar o cambiar el email", keep: "Guardar el email", note: "La IA puede equivocarse.", policy: "Privacidad",
      talk: "Hablar en vez de escribir", hear: "Escuchando", wait: "Escribiendo lo que has dicho", cancel: "Cancelar la grabación", done: "Terminar la grabación", private: "Toca la marca cuando termines. Tu voz se convierte en texto y no se guarda.", look: "Revisa el texto, corrígelo si hace falta y pulsa la flecha.", full: "Has llegado al máximo de una grabación. Toca otra vez el micrófono para seguir.", silent: "No he oído nada. Toca el micrófono y prueba otra vez.", blocked: "El micrófono está bloqueado. Permítelo en el navegador o escribe tu texto.", novoice: "La voz no está disponible ahora. Escribe tu texto, por favor.", errVoice: "No he podido escribir lo que has dicho.", retry: "Probar otra vez", finish: "Termina o cancela antes la grabación, por favor.",
      say: "Hablando", now: "Responder ya", quit: "Terminar la conversación hablada", pauses: "Contesto cuando haces una pausa. Tu voz se convierte en texto y no se guarda.", drafted: "He escrito tu petición. Revísala en la pantalla, por favor. Si está bien, pulsa el botón que hay al final. Si quieres cambiar algo, toca el micrófono y dímelo.",
      files2: "Leyendo tus archivos", added2: "He añadido: {files}", unread: "Aquí no he podido leer {files}. Adnane lo recibe con tu petición.", fits: "Leído", odd: "¿Es el archivo correcto?", filenote: "Leo tus archivos cuando pulsas la flecha. No incluyas contraseñas ni datos privados, por favor.",
      errFile: "Ese archivo no se puede añadir. Hasta 3 archivos (PDF, imagen, Word, Excel, CSV o texto), 8 MB en total.", refile: "Añade otra vez tus archivos, por favor. No se guardan al cambiar de página.", errEmail: "Revisa el email, por favor. Ahí te llegará la respuesta.", errCheck: "La comprobación de seguridad no ha terminado. Prueba otra vez.", contact: "Datos de contacto", errLong: "Ese es el límite de un mensaje. Un texto más largo cabe en un archivo.", errSlow: "Han sido muchos mensajes seguidos. Espera un minuto y prueba otra vez.", errSend: "No se ha podido enviar. Tu texto sigue aquí, prueba otra vez.",
    },
    fr: {
      hello: "Je vous pose quelques questions courtes et j'écris un brouillon clair de votre demande. Vous le vérifiez, et c'est seulement ensuite qu'il est envoyé à Adnane. Il le lit lui-même et vous répond par email sous 24 heures.",
      email: "À quelle adresse email doit-il vous répondre ?", badEmail: "Je ne trouve pas cette adresse. Pouvez-vous vérifier s'il y a une faute de frappe ?", emailph: "Votre adresse email",
      need: "Merci. Que voulez-vous automatiser, améliorer, réparer ou construire ? Dites-le comme à un collègue.{mic} Le trombone permet d'ajouter des fichiers et des captures, je les lis aussi.", mic: " Écrivez, ou touchez le micro et parlons.", first: "Merci. Je pars de ce que vous avez écrit.", needph: "Décrivez-le avec vos mots", replyph: "Votre réponse", changeph: "Modifier ou ajouter quelque chose",
      start: [["Copier des données", "Nous copions des données à la main de ... vers ..."], ["Rapports", "Chaque semaine, quelqu'un prépare un rapport sur ... à partir de ..."], ["Emails", "Nous recevons des emails sur ... et quelqu'un doit ..."], ["Assistant IA", "J'aimerais un assistant IA qui ..."], ["Une panne", "Nous avons un workflow dans ... qui tombe en panne quand ..."]],
      draft: "Voici votre demande telle que je l'ai comprise. Si tout est juste, appuyez sur le bouton à la fin. Si quelque chose est faux ou manque, écrivez-le ci-dessous et je le corrige.", own: "Voici votre demande, avec vos propres mots. S'il manque quelque chose, écrivez-le ci-dessous.", enough: "Bien sûr, plus de questions. Voici votre demande. Appuyez sur le bouton à la fin, et Adnane vous écrit sous 24 heures.", changed: "C'est corrigé. Est-ce juste maintenant ?", added: "Je l'ai ajouté mot pour mot.",
      other: "Ici, je peux seulement noter ce que vous attendez d'Adnane. Que doit-il automatiser, améliorer, réparer ou construire pour vous ?", otherDraft: "D'accord. Appuyez sur le bouton à la fin de votre demande, et elle part à Adnane. Pour changer quelque chose, dites-le-moi.", closed: "Je ne peux pas vous aider pour cela ici. Si vous avez besoin d'Adnane, utilisez le formulaire court.", off: "Je ne peux pas noter votre demande pour le moment. Le formulaire court fonctionne, et votre texte y est déjà.",
      form: "Ouvrir le formulaire court", goal: "Ce qu'il vous faut", today: "Comment cela se passe aujourd'hui", wanted: "Ce qui doit se passer", tools: "Outils", size: "Quantité et dates", questions: "Vos questions pour Adnane", open: "Adnane vous demandera peut-être ceci. Vous pouvez répondre dès maintenant, ci-dessous.", more: "Ajouté par vous", files: "Fichiers",
      name: "Votre nom", opt: "facultatif", to: "Adnane répond à", send: "Envoyer à Adnane", calm: "Rien n'est envoyé avant que vous appuyiez sur ce bouton.", sent: "C'est envoyé. Adnane le lit lui-même et écrit à {email} sous 24 heures. Si quelque chose n'est pas clair, il vous le demandera par email.", proof: "Pour en savoir plus sur lui en attendant :", work: "Ses projets", up: "50 avis publics", back: "Poser une autre question",
      reading: "Lecture de votre message", writing: "Rédaction du brouillon", moment: "Un instant", tick: "Cochez la case ci-dessous, la suite vient toute seule.", sending: "Envoi", attach: "Ajouter des fichiers", remove: "Retirer", submit: "Envoyer", again: "Nouvelle demande", sure: "Commencer une nouvelle demande ? Cette conversation sera effacée.", change: "Retirer ou changer l'adresse email", keep: "Enregistrer l'adresse email", note: "L'IA peut se tromper.", policy: "Confidentialité",
      talk: "Parler au lieu d'écrire", hear: "J'écoute", wait: "J'écris ce que vous avez dit", cancel: "Annuler l'enregistrement", done: "Terminer l'enregistrement", private: "Touchez la coche quand vous avez fini. Votre voix est transformée en texte et n'est pas conservée.", look: "Vérifiez le texte, corrigez-le si besoin, puis appuyez sur la flèche.", full: "C'est la durée maximale d'un enregistrement. Touchez à nouveau le micro pour continuer.", silent: "Je n'ai rien entendu. Touchez le micro et réessayez.", blocked: "Le micro est bloqué. Autorisez-le dans le navigateur, ou écrivez votre texte.", novoice: "La voix n'est pas disponible pour le moment. Écrivez votre texte.", errVoice: "Je n'ai pas pu écrire ce que vous avez dit.", retry: "Réessayer", finish: "Terminez ou annulez d'abord l'enregistrement.",
      say: "Je parle", now: "Répondre maintenant", quit: "Arrêter la conversation parlée", pauses: "Je réponds quand vous faites une pause. Votre voix est transformée en texte et n'est pas conservée.", drafted: "J'ai écrit votre demande. Vérifiez-la à l'écran. Si tout est juste, appuyez sur le bouton à la fin. Pour changer quelque chose, touchez le micro et dites-le-moi.",
      files2: "Lecture de vos fichiers", added2: "J'ai ajouté : {files}", unread: "Je n'ai pas pu lire {files} ici. Adnane le reçoit avec votre demande.", fits: "Lu", odd: "Est-ce le bon fichier ?", filenote: "Je lis vos fichiers quand vous appuyez sur la flèche. N'ajoutez ni mots de passe ni données privées.",
      errFile: "Ce fichier ne peut pas être ajouté. 3 fichiers au maximum (PDF, image, Word, Excel, CSV ou texte), 8 Mo au total.", refile: "Ajoutez vos fichiers à nouveau, ils ne sont pas gardés quand la page change.", errEmail: "Vérifiez l'adresse email, c'est là que la réponse arrivera.", errCheck: "La vérification de sécurité n'est pas terminée. Réessayez.", contact: "Coordonnées", errLong: "C'est la limite d'un message. Un texte plus long peut aller dans un fichier.", errSlow: "Cela fait beaucoup de messages d'un coup. Attendez une minute et réessayez.", errSend: "L'envoi a échoué. Votre texte est toujours là, réessayez.",
    },
  };
  const KEEP = "brief", WHO = "brief-who", SITEKEY = "0x4AAAAAAD_BXhF3E1JNU4jE", UPWORK = "https://www.upwork.com/freelancers/~011fca57c867ae0152", OK_FILE = /\.(pdf|png|jpe?g|webp|csv|xlsx?|docx?|txt)$/i, OK_EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const icon = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const V = window.Voice || {}, CAN_HEAR = !!V.canHear, LONGEST = 90;
  const MIC = icon('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', 1.9);
  const read = () => { try { return JSON.parse(sessionStorage.getItem(KEEP) || "null"); } catch (e) { return null; } };
  // A new request keeps the email address and the name of the last one, in this browser tab only, until the visitor removes them.
  const blank = () => {
    let who = {}; try { who = JSON.parse(sessionStorage.getItem(WHO)) || {}; } catch (e) { /* private window */ } const known = OK_EMAIL.test(who.email || "");
    return { id: "", email: known ? who.email : "", name: known ? who.name || "" : "", phase: known ? "need" : "email", items: [{ k: "hello" }, { k: "email" }, ...(known ? [{ me: true, mail: true, text: who.email }, { k: "need" }] : [])], brief: null, files: [], seen: [], first: "", typed: "" };
  };
  let files = []; // the files themselves stay in memory only

  /* host: an empty element. opts: mark (html of the sign), first (text the visitor already wrote), from ("chat" or "audit"), onForm(text), onDone() */
  function open(host, opts = {}) {
    let tape = null, spoken = null, kept = null, tongue = "", resume = false; // kept: a recording that could not be written down yet
    const lang = () => (TEXT[document.documentElement.lang] ? document.documentElement.lang : "en"), T = () => TEXT[lang()];
    let S = read(), busy = false, live = true; if (!S || S.phase === "closed") { S = blank(); files = []; } const lost = S.files.length > files.length;
    if (lost) S.files = files.map((f) => f.name); S.seen = (S.seen || []).filter((x) => S.files.includes(x.name));
    if (opts.first && S.phase === "email" && !S.first) S.first = opts.first; else if (opts.first && S.phase === "need" && !S.typed) S.typed = opts.first; if (S.phase !== "email") { const m = S.items.find((x) => x.mail || (x.me && !x.to && x.text === S.email)); if (m) m.mail = true; }
    host.classList.add("brief"); host.innerHTML = `<div class="brief__log" role="group" tabindex="-1"></div><p class="brief__live" aria-live="polite"></p><div class="brief__foot"><div class="brief__check"></div><ul class="brief__files"></ul>
      <form class="ask__form" novalidate><input type="file" multiple hidden accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.xlsx,.xls,.docx,.doc,.txt"><button type="button" class="brief__clip">${icon('<path d="M20.5 11.5 12 20a5.6 5.6 0 0 1-8-8l8.800-8.800a3.700 3.700 0 0 1 5.300 5.300l-8.600 8.600a1.900 1.900 0 0 1-2.700-2.700l7.700-7.700"/>', 1.9)}</button>
        <input type="email" class="brief__email" autocomplete="email" inputmode="email" maxlength="200"><textarea rows="1" maxlength="5000"></textarea>
        <div class="brief__rec"><span class="ask__bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="ask__hear" role="status"></span><span class="brief__clock" aria-hidden="true"></span><button type="button" class="brief__cancel">${icon('<path d="M6 6l12 12M18 6L6 18"/>')}</button><button type="button" class="brief__done">${icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.4)}</button><button type="button" class="brief__now">${MIC}</button></div>
        <button type="button" class="brief__mic">${MIC}</button><button type="submit">${icon('<path d="M12 19V5M5.500 11.500 12 5l6.500 6.500"/>', 2.2)}</button></form>
      <input class="brief__fax" name="fax" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="brief__base"><p class="ask__note" role="status"></p><button type="button" class="brief__again">${icon('<path d="M12 5v14M5 12h14"/>', 2.2)}<span></span></button></div></div>`;
    const $ = (s) => host.querySelector(s), log = $(".brief__log"), form = $("form"), mail = $(".brief__email"), area = $("textarea"), pick = $("[type=file]"), clip = $(".brief__clip"), go = $("[type=submit]"), mic = $(".brief__mic");
    const save = () => { try { S.phase === "sent" ? sessionStorage.removeItem(KEEP) : sessionStorage.setItem(KEEP, JSON.stringify(S)); if (S.phase !== "email") sessionStorage.setItem(WHO, JSON.stringify({ email: S.email, name: S.name })); } catch (e) { /* private window */ } };
    const line = (k) => T()[k].replace("{email}", S.email).replace("{mic}", CAN_HEAR ? T().mic : "");
    const field = () => (S.phase === "email" ? mail : area), touch = matchMedia("(pointer: coarse)");

    /* drawing */
    const say = (text, fresh) => { const p = el("p", "ask__text"); if (!fresh) p.textContent = text; else text.split(/(\s+)/).forEach((w, k) => { if (!w.trim()) return p.append(w); const s = el("span", "ask__w", w); s.style.animationDelay = Math.min(k * 9, 900) + "ms"; p.append(s); }); return p; };
    const link = (text, href) => { const a = el("a", "", text); a.href = href; if (/^https:/.test(href)) { a.target = "_blank"; a.rel = "noopener"; } return a; };
    function item(x, fresh, last) {
      const t = T(); if (x.mail) return address(); if (x.me) return el("div", "ask__me", x.text);
      if (x.draft) return last ? card() : null;
      const turn = el("div", "ask__turn"); turn.append(say(x.k ? line(x.k) : x.text, fresh));
      if (x.k === "need" && S.phase === "need") { const row = el("div", "brief__start"); t.start.forEach(([name, words]) => { const b = el("button", "", name); b.type = "button"; b.onclick = () => { area.value = words; area.focus(); const at = words.indexOf("..."); area.setSelectionRange(at, at + 3); grow(); }; row.append(b); }); turn.append(row); }
      if (x.k === "closed" || x.k === "off") { const b = el("button", "brief__alt", t.form); b.type = "button"; b.onclick = () => toForm(); turn.append(b); }
      if (x.k === "sent") { turn.append(say(t.proof)); const row = el("div", "ask__links"); row.append(link(t.work, "/work"), link(t.up, UPWORK)); if (opts.onDone) { const b = el("button", "brief__alt", t.back); b.type = "button"; b.onclick = opts.onDone; row.append(b); } turn.append(row); }
      return turn;
    }
    // The email address with an x next to it. Without one the bubble is a field, and nothing goes on until there is one again.
    function address() {
      const set = (v) => { S.email = v; S.items.forEach((x) => { if (x.mail) x.text = v; }); save(); draw(); };
      const t = T(), box = el("div", "ask__me brief__mail"), end = ["sent", "closed"].includes(S.phase), b = el("button"); b.type = "button";
      if (S.email || end) { box.append(el("span", "", S.email)); if (end) return box; b.innerHTML = icon('<path d="M7 7l10 10M17 7L7 17"/>', 2.2); b.title = t.change; b.setAttribute("aria-label", `${t.change}: ${S.email}`); b.onclick = () => { if (busy) return; pause(); set(""); askMail(); }; box.append(b); return box; }
      const i = el("input"); i.type = "email"; i.autocomplete = "email"; i.inputMode = "email"; i.maxLength = 200; i.placeholder = t.emailph; i.setAttribute("aria-label", t.email); b.innerHTML = icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.4); b.title = t.keep; b.setAttribute("aria-label", t.keep);
      b.onclick = () => { const v = i.value.trim(); if (!OK_EMAIL.test(v)) { note(T().errEmail); return i.focus(); } set(v); field().focus({ preventScroll: true }); }; i.onkeydown = (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); b.click(); } };
      box.classList.add("is-open"); box.append(i, b); return box;
    }
    function askMail() { const i = log.querySelector(".brief__mail input"); if (!i) return; i.focus({ preventScroll: true }); i.scrollIntoView({ block: "nearest" }); }
    function card() {
      const t = T(), b = S.brief, done = S.phase === "sent", c = el("form", "brief__card"); c.noValidate = true;
      const part = (h, x, cls) => { if (!x || !x.length) return; c.append(el("h4", "", h)); if (Array.isArray(x)) { const ul = el("ul", cls); x.forEach((s) => ul.append(el("li", "", s))); c.append(ul); } else c.append(el("p", "", x)); };
      if (b.own) b.own.forEach((o) => part(o.q || t.goal, o.a)); else { if (b.title) c.append(el("h3", "", b.title)); part(t.goal, b.goal); part(t.today, b.today); part(t.wanted, b.wanted); part(t.tools, b.tools, "brief__tags"); part(t.size, b.size); part(t.questions, b.questions); }
      part(t.more, b.added); part(t.files, S.files, "brief__tags"); if (!done) part(t.open, b.open, "brief__open");
      if (done) return c;
      const row = el("div", "brief__who"), input = (label, key, type, extra = "") => { const l = el("label"), i = el("input"); const s = el("span", "", label); if (extra) s.append(" ", el("em", "", extra)); i.type = type; i.value = S[key]; i.autocomplete = key; i.maxLength = 200; i.oninput = () => { S[key] = i.value.trim(); save(); }; l.append(s, i); row.append(l); };
      input(t.to, "email", "email"); input(t.name, "name", "text", t.opt); const send = el("button", "brief__send", t.send); send.type = "submit"; c.append(row, el("p", "brief__err"), send, el("small", "", t.calm)); c.querySelector(".brief__err").setAttribute("role", "alert");
      c.onsubmit = (e) => { e.preventDefault(); deliver(c, send); }; return c;
    }
    function draw(from = Infinity) {
      const last = S.items.findLastIndex((x) => x.draft); log.textContent = "";
      const drawn = S.items.map((x, i) => { const e = item(x, i >= from, i === last); if (e) log.append(e); return e; });
      foot(); const more = from === Infinity ? [] : drawn.slice(from).filter(Boolean); see(more[0]);
      if (more.length) $(".brief__live").textContent = S.items.slice(from).map((x) => (x.me || spoken ? "" : x.draft ? S.brief.title || "" : x.k ? line(x.k) : x.text)).join(" "); // read aloud once, only what is new
    }
    // The chat window scrolls inside, the audit page scrolls as a whole.
    function see(e) { if (log.scrollHeight > log.clientHeight + 2 && getComputedStyle(log).overflowY === "auto") log.scrollTop = e ? Math.max(0, e.offsetTop - log.offsetTop - 14) : log.scrollHeight; else if (e) (e.classList.contains("brief__card") || e.nextSibling?.classList?.contains("brief__card") ? e : $(".brief__foot")).scrollIntoView({ block: e.nextSibling?.classList?.contains("brief__card") ? "start" : "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
    function foot() {
      const t = T(), end = ["sent", "closed"].includes(S.phase); form.hidden = end; mail.hidden = S.phase !== "email"; area.hidden = clip.hidden = S.phase === "email"; mic.hidden = !CAN_HEAR || S.phase === "email"; $(".brief__check").hidden = end;
      mail.placeholder = t.emailph; mail.setAttribute("aria-label", t.email); area.placeholder = { need: t.needph, draft: t.changeph }[S.phase] || t.replyph; area.setAttribute("aria-label", area.placeholder); clip.title = t.attach; clip.setAttribute("aria-label", t.attach); go.title = t.submit; go.setAttribute("aria-label", t.submit); [[mic, t.talk], [$(".brief__cancel"), spoken ? t.quit : t.cancel], [$(".brief__done"), t.done], [$(".brief__now"), t.now]].forEach(([b, x]) => { b.title = x; b.setAttribute("aria-label", x); });
      const ul = $(".brief__files"); ul.textContent = ""; if (!end) files.forEach((f, i) => { const li = el("li", "", f.name), x = el("button", "", "✕"), known = S.seen.find((n) => n.name === f.name); if (known) { li.title = known.what; li.className = known.fits === "no" ? "is-odd" : "is-read"; const m = el("i", "", known.fits === "no" ? "?" : "✓"); m.setAttribute("role", "img"); m.setAttribute("aria-label", known.fits === "no" ? t.odd : t.fits); li.prepend(m); } x.type = "button"; x.setAttribute("aria-label", `${t.remove}: ${f.name}`); x.onclick = () => { if (busy) return; files.splice(i, 1); S.files.splice(i, 1); S.seen = S.seen.filter((n) => n.name !== f.name); save(); S.phase === "draft" ? draw() : foot(); }; li.append(x); ul.append(li); });
      const more = $(".brief__again"); more.hidden = !end && !S.items.some((x) => x.to); more.lastChild.textContent = t.again; note(); grow();
    }
    function note(message, name, run) {
      if (!run && kept && !tape && !busy) { const old = kept; run = () => { if (kept === old && !busy && !tape) writeDown(kept); }; name = T().retry; message = message || T().errVoice; } // a recording is not lost because of another message
      const n = $(".ask__note"), t = T(); n.textContent = message || t.note + " "; n.classList.toggle("is-message", !!message); if (run) { const b = el("button", "", name); b.type = "button"; b.onclick = run; n.append(" ", b); } if (message) return;
      n.append(link(t.policy, "/privacy"));
    }
    function grow() { const empty = !field().value.trim() && !(S.phase !== "email" && files.some((f) => !f.told)); form.classList.toggle("is-rec", !!(tape || spoken)); form.classList.toggle("is-talk", !!spoken); form.classList.toggle("is-empty", empty && !mic.hidden); form.classList.remove("is-tall"); area.style.height = "auto"; form.classList.toggle("is-tall", !tape && !spoken && S.phase !== "email" && area.scrollHeight > 64); /* from the third line on the buttons go below the text */ area.style.height = Math.min(area.scrollHeight, S.phase === "need" ? 220 : 150) + "px"; go.disabled = busy || empty; clip.disabled = mic.disabled = $(".brief__again").disabled = busy; }
    function restart() { drop(); hush(); kept = null; resume = false; tongue = ""; files = []; S = blank(); area.value = mail.value = ""; save(); draw(0); opts.onFresh?.(); field().focus({ preventScroll: true }); }
    $(".brief__again").onclick = () => { if (!busy && (S.phase === "sent" || confirm(T().sure))) restart(); };
    const add = (...more) => { const from = S.items.length; S.items.push(...more); save(); draw(from); };
    function working(label) { busy = true; if (spoken) show(T().moment); grow(); if (!spoken) note(); const w = el("div", "ask__step"); w.innerHTML = opts.mark || ""; w.append(el("span", "", label)); log.append(w); see(w); return () => { busy = false; w.remove(); grow(); }; }
    const carry = () => ({ need: [S.first, ...S.items.filter((x) => x.me && x.to).map((x) => x.text), S.phase === "email" ? "" : area.value.trim()].filter(Boolean).join("\n").slice(0, 3000), name: S.name, email: S.email || mail.value.trim() });
    function toForm() { try { sessionStorage.setItem("audit", JSON.stringify({ tools: "", ...carry() })); sessionStorage.removeItem(KEEP); } catch (e) { /* private window */ } opts.onForm ? opts.onForm() : (location.href = "/audit?form"); }

    /* the check that a person is there (Cloudflare Turnstile). It shows itself only when it needs a click. */
    let widget = null, token = "", asks = false, heard = () => {};
    function check() {
      const mount = () => { if (live && widget === null) widget = turnstile.render($(".brief__check"), { sitekey: window.BRIEF_SITEKEY || SITEKEY, theme: "light", language: lang(), size: "flexible", appearance: "interaction-only", callback: (x) => { token = x; asks = false; heard(); }, "before-interactive-callback": () => { asks = true; tick(); }, "expired-callback": () => { token = ""; } }); };
      if (window.turnstile) return mount(); const old = window.briefCheck; window.briefCheck = () => { old?.(); mount(); };
      if (!document.getElementById("ts-brief")) { const s = el("script"); s.id = "ts-brief"; s.async = true; s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=briefCheck"; document.head.append(s); }
    }
    const tick = () => { const l = log.querySelector(".ask__step > span:last-child"); if (asks && busy && l) l.textContent = T().tick; };
    async function person() { check(); tick(); for (let i = 0; !token && i < (asks ? 360 : 60); i++) await new Promise((ok) => { heard = ok; setTimeout(ok, 500); }); const x = token; token = ""; if (widget !== null) turnstile.reset(widget); if (!x) throw new Error("check"); return x; }

    async function post(body, wait = 45000, read = []) {
      let text = JSON.stringify({ lang: lang(), ...body }); if (read.length) { const f = new FormData(); f.append("json", text); read.forEach((x) => f.append("file", x.blob, x.name)); text = f; }
      const r = await fetch("/api/brief", { method: "POST", headers: read.length ? {} : { "Content-Type": "application/json" }, body: text, signal: AbortSignal.timeout(wait) }); const x = await r.json(); if (x.error) throw new Error(x.error); return x;
    }
    async function begin() { S.id = (await post({ do: "start", email: S.email, ts: await person(), fax: $(".brief__fax").value })).id; save(); }
    // A conversation number lasts a day. When it is gone, a new one is taken and the same step runs again.
    async function again(run) { if (!S.id) await begin(); try { return await run(); } catch (e) { if (e.message !== "gone") throw e; await begin(); return run(); } }
    const talk = () => S.items.filter((x) => x.to).map((x) => ({ me: !!x.me, text: x.text }));
    const why = (e) => { const t = T(); return { check: t.errCheck, slow: t.errSlow, long: t.errLong, email: t.errEmail, file: t.errFile }[e.message] || t.errSend; };
    const shut = (e) => ["full", "off"].includes(e.message);

    async function submit(text) {
      const fresh = S.phase === "email" ? [] : files.filter((f) => !f.told), bare = !text.trim();
      text = text.trim() || (fresh.length ? T().added2.replace("{files}", fresh.map((f) => f.name).join(", ")) : ""); if (!text || busy || tape) return; kept = null;
      if (S.phase !== "email" && !OK_EMAIL.test(S.email)) { hush(); if (!bare) { area.value = S.typed = text; save(); } draw(); note(T().errEmail); return askMail(); }
      if (S.phase === "email") {
        if (!OK_EMAIL.test(text)) return note(T().errEmail);
        S.email = text; mail.value = S.typed = ""; add({ me: true, text }); const end = working(T().moment);
        try { await begin(); end(); } catch (e) { end(); if (!live) return; if (e.message === "email") return add({ k: "badEmail" }), field().focus(); if (shut(e)) { S.phase = "closed"; return add({ k: "off" }); } S.items.pop(); S.typed = text; save(); draw(); mail.value = text; grow(); return note(why(e)); }
        if (!live) return; S.items.at(-1).mail = true; S.phase = "need"; const first = S.first; S.first = ""; add({ k: first ? "first" : "need" }); if (first) return submit(first); return ready();
      }
      area.value = S.typed = ""; add({ me: true, text, to: true, bare }); const asked = S.items.filter((x) => x.to && !x.me && !x.remark).length, end = working(fresh.length ? T().files2 : asked >= 2 || S.phase === "draft" ? T().writing : T().reading); let r;
      try {
        const small = []; for (const f of fresh) { const blob = await copy(f.file); if (blob) small.push({ name: f.name, blob }); }
        r = await again(() => post({ do: "next", id: S.id, talk: talk(), files: S.files, seen: S.seen, draft: S.brief }, small.length ? 120000 : 45000, small));
        const missed = fresh.map((f) => f.name).filter((n) => !small.some((x) => x.name === n)).concat(r.unread || []); if (missed.length) r.missed = missed; end();
      } catch (e) { hush(); end(); if (!live) return; if (shut(e)) { S.phase = "closed"; return add({ k: "off" }); } S.items.pop(); S.typed = bare ? "" : text; save(); draw(); area.value = S.typed; grow(); return note(why(e)); }
      if (!live) return; const had = !!S.brief; fresh.forEach((f) => { f.told = true; });
      if (r.seen) S.seen = S.seen.filter((x) => !r.seen.some((n) => n.name === x.name)).concat(r.seen);
      const from = S.items.length; if (r.remark && !r.closed) S.items.push({ text: r.remark, to: true, remark: true }); if (r.missed && !r.closed) S.items.push({ text: T().unread.replace("{files}", r.missed.join(", ")), remark: true }); const tell = (...more) => { S.items.push(...more); save(); draw(from); };
      if (r.ask) { S.phase = "talk"; tell({ text: r.ask, to: true }); }
      else if (r.brief) { S.brief = r.brief; S.phase = "draft"; tell({ k: had ? "changed" : r.stop ? "enough" : r.brief.own ? "own" : "draft" }, { draft: true }); }
      else if (r.added && S.brief) { S.brief.added = [...(S.brief.added || []), text]; tell({ k: "added" }, { draft: true }); }
      else if (r.closed) { S.phase = "closed"; tell({ k: "closed" }); }
      else tell({ k: had ? "otherDraft" : "other" }, ...(had ? [{ draft: true }] : []));
      if (spoken) return aloud(S.items.slice(from).filter((x) => !x.draft).map((x) => (["draft", "own"].includes(x.k) ? T().drafted : x.k ? line(x.k) : x.text)).join(" "), S.phase !== "draft" && S.phase !== "closed");
      ready();
    }
    const ready = () => { if (!touch.matches && !form.hidden && S.phase !== "draft") field().focus({ preventScroll: true }); };
    async function deliver(c, button) {
      const err = c.querySelector(".brief__err"), t = T(); err.textContent = ""; if (busy) return; if (tape) { err.textContent = t.finish; return err.scrollIntoView({ block: "center" }); } hush(); if (!OK_EMAIL.test(S.email)) { err.textContent = t.errEmail; return c.querySelector("[type=email]").focus(); }
      // Text that is still in the field belongs to the request too.
      const late = area.value.trim(); if (late) { S.items.push({ me: true, text: late, to: true }); S.brief.added = [...(S.brief.added || []), late]; area.value = S.typed = ""; save(); }
      busy = true; button.disabled = true; button.textContent = t.sending + "..."; grow();
      try { await Promise.all(files.map((f) => f.ready)); await again(() => post({ do: "send", id: S.id, seen: S.seen, email: S.email, name: S.name, brief: S.brief, talk: talk(), from: opts.from || "chat", attachments: files.map((f) => ({ filename: f.name, content: f.b64 })) }, 90000)); }
      catch (e) { busy = false; button.disabled = false; button.textContent = t.send; grow(); err.textContent = why(e); if (["send", "full", "error", "off"].includes(e.message)) { const b = el("button", "", t.form); b.type = "button"; b.onclick = toForm; err.append(b, link(t.contact, "/#contact")); } err.scrollIntoView({ block: "center" }); return; }
      busy = false; files = []; S.phase = "sent"; opts.onSent?.(); if (live) { add({ k: "sent" }); log.focus({ preventScroll: true }); } else save();
    }

    /* Talking. With an empty field one tap starts a spoken conversation: it listens until the visitor pauses, answers aloud and listens again, up to the draft.
       With words already in the field it only writes down: the text is added there to be checked. Sending the request always needs the button. */
    const awake = V.inUse?.(() => tape || spoken), show = (text, kind = "") => { const r = $(".brief__rec"); r.className = "brief__rec" + (kind === "hear" ? "" : " is-wait"); $(".ask__hear").textContent = text; $(".brief__done").hidden = $(".ask__bars").hidden = $(".brief__clock").hidden = kind !== "hear"; $(".brief__now").hidden = kind !== "say"; };
    function rest(me) { clearInterval(me.timer); if (me.rec?.state === "recording") me.rec.stop(); me.stream?.getTracks().forEach((t) => t.stop()); if (me.ctx && me.ctx.state !== "closed") me.ctx.close(); }
    function drop() { const me = tape; tape = null; if (me) rest(me); grow(); }
    // Ends the spoken conversation. What is written stays, and typing goes on from there.
    function hush() { if (!spoken) return; spoken = null; V.calm(.3); V.quiet(); setTimeout(V.sleep, 700); if (live) foot(); }
    async function aloud(text, more) {
      const me = spoken; show(T().say, "say"); grow(); note(); $(".brief__now").focus({ preventScroll: true });
      try { if (text.length > 900) text = text.slice(-900).replace(/^[^.!?]*[.!?]\s+/, ""); /* the question stands at the end */ await V.play(V.clip(text, V.tongue(text, tongue || lang()), false), () => { if (spoken === me) V.calm(.9); }); } catch (e) { more = false; /* the text is there to read */ }
      if (spoken !== me || tape) return; if (more) return record(); hush(); ready();
    }
    function speak() {
      if (busy || tape) return; if (!OK_EMAIL.test(S.email)) { note(T().errEmail); return askMail(); } if (T().start.some(([, x]) => x === area.value)) area.value = S.typed = "";
      if (!area.value.trim() && V.canSpeak) { V.unlock(); V.tune(); spoken = {}; foot(); } record();
    }
    async function record() {
      if (busy || tape) return; kept = null; if (!spoken) note(); const me = tape = { auto: !!spoken }, stop = (text) => { tape = null; hush(); grow(); note(text); };
      V.session("auto"); if (spoken) { show(T().moment); grow(); }
      try { me.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { if (tape === me) stop(T().blocked); return; }
      if (tape !== me) return rest(me);
      try { await listen(me); } catch (e) { rest(me); if (tape === me) stop(T().novoice); }
    }
    async function listen(me) {
      const parts = [], rec = me.rec = new MediaRecorder(me.stream), over = new Promise((ok) => { rec.onstop = ok; }); rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      me.finish = () => { if (rec.state === "recording") rec.stop(); }; me.stream.getTracks().forEach((t) => { t.onended = () => { me.auto = false; me.finish(); }; }); rec.start(); // a call or a locked phone ends the recording, what was said until then is kept
      const ctx = me.ctx = new AudioContext(), ear = ctx.createAnalyser(), data = new Float32Array(1024), bars = [...host.querySelectorAll(".ask__bars i")], clock = $(".brief__clock"), start = performance.now(); ctx.createMediaStreamSource(me.stream).connect(ear); ear.fftSize = 1024;
      const time = (n) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, "0")}`, pause = S.phase === "need" ? 3 : 2; let floor = 1, last = 0, talked = 0, before = 0; // a first description has longer pauses for thinking
      const beat = () => {
        ear.getFloatTimeDomainData(data); const loud = Math.sqrt(data.reduce((n, x) => n + x * x, 0) / data.length), now = (performance.now() - start) / 1000;
        bars.forEach((b, i) => { b.style.transform = `scaleY(${Math.min(1, .14 + loud * (7 - Math.abs(i - 2) * 1.6) * (.75 + Math.random() * .5))})`; });
        floor = Math.min(floor, Math.max(loud, .0015)); if (loud > Math.max(floor * 4, .008)) { talked += now - before; last = now; } before = now;
        clock.textContent = `${time(Math.min(now, LONGEST))} / ${time(LONGEST)}`; if (now >= LONGEST) { me.full = true; me.auto = false; me.finish(); } // in the middle of a sentence: into the field, to go on from there
        if (me.auto && (talked > .24 ? now - last > pause : now > 8)) { me.none = talked <= .24; me.finish(); }
      };
      show(T().hear, "hear"); grow(); note(me.auto ? T().pauses : T().private); beat(); me.timer = setInterval(beat, 60); $(".brief__done").focus({ preventScroll: true });
      await over; if (tape !== me) return; rest(me); if (me.none) { tape = null; hush(); grow(); return note(T().silent); } writeDown(new Blob(parts, { type: rec.mimeType }), me.full, me.auto);
    }
    async function writeDown(blob, full, auto) {
      const me = tape = { writing: true }; if (auto) V.hum(); else hush(); show(T().wait); grow(); note(); let r, sound;
      try {
        sound = await V.wav(blob, LONGEST); if (tape !== me) return; if (!sound) throw new Error("silent");
        r = await again(async () => { const res = await fetch(`/api/voice?lang=${lang()}&id=${encodeURIComponent(S.id)}`, { method: "POST", headers: { "Content-Type": "audio/wav" }, body: sound, signal: AbortSignal.timeout(60000) }), x = await res.json(); if (x.error) throw new Error(x.error); return x; });
      } catch (e) {
        if (tape !== me) return; tape = kept = null; hush(); grow(); const t = T(); mic.focus({ preventScroll: true });
        if (e.message === "silent") return note(t.silent); if (["enough", "off"].includes(e.message)) return note(t.novoice);
        kept = blob; return note({ slow: t.errSlow, check: t.errCheck, email: t.errEmail }[e.message] || t.errVoice);
      }
      if (tape !== me) return; tape = kept = null; tongue = r.lang || ""; if (auto && spoken && !area.value.trim()) return submit(r.text); hush();
      const old = area.value.trimEnd(), all = (old ? old + " " : "") + r.text;
      area.value = S.typed = all.slice(0, 5000); save(); grow(); area.scrollTop = area.scrollHeight; note(all.length > 5000 ? T().errLong : full ? T().full : T().look); $(".brief__foot").scrollIntoView({ block: "nearest" });
      if (touch.matches) return; area.focus({ preventScroll: true }); area.setSelectionRange(area.value.length, area.value.length);
    }
    // Closing the window or leaving the tab: nothing listens or speaks in the background, words already said go into the field.
    function pause() { if (tape && !tape.writing) { tape.auto = false; tape.finish ? tape.finish() : drop(); } hush(); }
    const away = () => { if (document.hidden && (spoken || tape)) pause(); }; document.addEventListener("visibilitychange", away);
    mic.onclick = speak; $(".brief__done").onclick = () => tape?.finish?.(); $(".brief__now").onclick = () => { if (!spoken || tape || busy) return; V.calm(.2); V.quiet(); record(); };
    $(".brief__cancel").onclick = () => { drop(); hush(); note(); ready(); if (!busy) mic.focus({ preventScroll: true }); };

    /* files */
    // The same spelling as on the server: one kind of space, no quotes, at most 100 characters.
    const tidy = (x) => { const s = x.normalize("NFC").replace(/["<>/\\]/g, "").replace(/\s+/g, " ").trim(), end = s.match(/\.\w{1,5}$/)?.[0] || ""; return s.length > 94 ? s.slice(0, 94 - end.length) + end : s; };
    function take(all) {
      let bad = false; [...all].forEach((f) => {
        if (files.length >= 3 || files.reduce((n, x) => n + x.size, 0) + f.size > 8 * 1048576 || !f.size || !OK_FILE.test(f.name)) return (bad = true);
        const own = tidy(f.name); let name = own; for (let i = 2; S.files.includes(name); i++) name = own.replace(/(\.[^.]+)$/, ` (${i})$1`); // phones call every picture "image.jpg"
        const one = { name, file: f, size: f.size, b64: "" }; files.push(one); S.files.push(name); one.ready = new Promise((ok) => { const r = new FileReader(); r.onload = r.onerror = () => { one.b64 = String(r.result || "").split(",")[1] || ""; ok(); }; r.readAsDataURL(f); });
      });
      save(); S.phase === "draft" ? draw() : foot(); if (bad) note(T().errFile); else if (files.some((f) => !f.told)) note(T().filenote);
    }
    // What the assistant gets to read: pictures made smaller, of a long list only the beginning. The file itself goes to Adnane unchanged.
    async function copy(f) {
      if (/\.(png|jpe?g|webp)$/i.test(f.name)) try {
        const p = await createImageBitmap(f), k = Math.min(1, 1568 / Math.max(p.width, p.height)), c = el("canvas"); c.width = Math.max(1, Math.round(p.width * k)); c.height = Math.max(1, Math.round(p.height * k));
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(p, 0, 0, c.width, c.height); p.close(); const b = await new Promise((ok) => c.toBlob(ok, "image/jpeg", .85)); if (b) return b;
      } catch (e) { /* not a picture the browser knows */ }
      return /\.(csv|txt)$/i.test(f.name) ? f.slice(0, 40000) : f.size <= 3e6 ? f : null;
    }
    clip.onclick = () => { if (busy) return; resume = !!spoken; pause(); pick.click(); /* after adding a file the spoken conversation goes on */ }; pick.onchange = () => { take(pick.files); pick.value = ""; };
    host.ondragover = (e) => { if (!["email", "sent", "closed"].includes(S.phase)) e.preventDefault(); }; host.ondrop = (e) => { if (["email", "sent", "closed"].includes(S.phase) || busy) return; e.preventDefault(); take(e.dataTransfer.files); };
    form.onsubmit = (e) => { e.preventDefault(); if (busy || tape) return; if (resume && V.canSpeak && !go.disabled) { resume = false; V.unlock(); spoken = {}; V.hum(); } submit(field().value); }; form.onclick = (e) => { if (e.target === form && !tape && !spoken) field().focus(); };
    area.oninput = mail.oninput = () => { resume = false; S.typed = field().value; save(); if (field().value.length >= field().maxLength) { grow(); return note(T().errLong); } if ($(".ask__note").classList.contains("is-message")) note(); grow(); };
    area.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && !touch.matches) { e.preventDefault(); submit(area.value); } };
    const words = new MutationObserver(() => { if (!busy && !tape && !spoken) draw(); }); words.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    // Reloaded while an answer was on its way: the last text goes back into the field.
    const end = S.items.at(-1); if (end.me) { S.items.pop(); S.typed = end.bare ? "" : end.text; }
    if (end.k === "first" || (S.phase === "need" && end.k !== "need" && !S.items.some((x) => x.to))) S.items.splice(-1, 1, { k: "need" });
    field().value = S.typed || ""; save(); draw(S.items.length > 2 ? Infinity : 0); if (lost) note(T().refile);
    host.addEventListener("focusin", check, { once: true });
    return { focus: () => field().focus({ preventScroll: true }), carry, get done() { return S.phase === "sent"; }, pause, stop() { live = false; drop(); hush(); awake?.(); words.disconnect(); document.removeEventListener("visibilitychange", away); if (widget !== null) try { turnstile.remove(widget); } catch (e) { /* gone */ } host.textContent = ""; host.classList.remove("brief"); } };
  }
  window.Brief = { open, hears: CAN_HEAR, waiting: () => { const s = read(); return !!s && s.items.length > 2 && s.phase !== "closed"; } };
})();
