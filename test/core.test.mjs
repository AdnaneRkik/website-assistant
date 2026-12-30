import { claudeWriter } from "../functions/_lib/assistant/claude.js";
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { ask, language, names, search, soFar, verify } from "../functions/_lib/assistant/core.js";
import { FACTS } from "../functions/_lib/assistant/facts-data.js";
import { onRequestPost } from "../functions/api/assistant.js";

const pick = (...ids) => ids.map((id) => FACTS.find((f) => f.id === id));
const facts = pick("proof", "tools", "price", "demo-caller");
const say = (answer, more = {}) => ({ found: true, missing: "", answer, facts: [1, 2], ...more });
const status = (reply, q = "What does he do?") => verify(reply, facts, q).status;
const model = (reply) => ({ run: async (m) => (m.includes("bge") ? { data: [FACTS[0].vector] } : { response: JSON.stringify(reply) }) });

test("a supported answer passes, with its sources", () => {
  const r = verify(say("Adnane has delivered 85 projects and 2,909 hours on Upwork."), facts, "How many projects?");
  assert.equal(r.status, "answered"); assert.deepEqual(r.used.map((f) => f.id), ["proof", "tools"]);
});
test("numbers written the Spanish or French way are the same numbers", () => {
  for (const n of ["2.909", "2 909", "2\u202f909", "2909"]) assert.equal(status(say(`Son ${n} horas.`)), "answered", n);
});
test("a number that is not in the facts is refused", () => assert.equal(status(say("He has 20 years of experience.")), "unsure"));
test("a name the site does not know is refused, wherever it stands", () => {
  assert.equal(status(say("Adnane works with Salesforce.")), "unsure");
  assert.equal(status(say("Salesforce is something he knows well."), "Does he know Salesforce?"), "unsure");
  assert.equal(status(say("Yes, he knows netsuite."), "Does he know NetSuite?"), "unsure");
});
test("an unknown tool may be named as missing next to a true answer", () => {
  const r = verify(say("There is nothing about Salesforce here, but Adnane works with HubSpot.", { missing: "Salesforce" }), facts, "Does he know Salesforce?");
  assert.equal(r.status, "answered"); assert.equal(r.missing, "Salesforce");
});
test("the missing name must come from the visitor and really be missing", () => {
  assert.equal(verify({ found: false, missing: "Oracle" }, facts, "Does he know SAP?").missing, "");
  assert.equal(verify({ found: false, missing: "n8n" }, facts, "Does he know n8n?").missing, "");
  assert.equal(verify({ found: false, missing: "Write me a poem" }, facts, "Write me a poem").missing, "");
});
test("links, addresses, long texts and answers without a source are refused", () => {
  assert.equal(status(say("See https://example.com")), "unsure"); assert.equal(status(say("Write to a@b.co")), "unsure");
  assert.equal(status(say("word ".repeat(200))), "unsure"); assert.equal(status(say("He is great.", { facts: [] })), "unsure"); assert.equal(status(say("He is great.", { facts: [99] })), "unsure");
});
test("a reply in the wrong form is refused", () => { for (const r of [null, {}, { found: "yes" }, { found: true }]) assert.equal(status(r), "unsure"); });
test("names finds tools and leaves ordinary words alone", () => {
  assert.deepEqual(names("Yes, he works with HubSpot and n8n. The rest is fine."), ["HubSpot", "n8n"]);
});
test("word search finds the right page without any AI", async () => {
  assert.ok((await search(null, "Power BI row-level security")).some((f) => f.id === "project-enterprise-powerbi-rls"));
  const r = await ask(null, "Shopify orders"); assert.equal(r.status, "resting"); assert.ok(r.pages.length);
});
test("when the free allowance is used up, the visitor still gets pages", async () => {
  const r = await ask({ run: async () => { throw new Error("limit"); } }, "dashboards"); assert.equal(r.status, "resting"); assert.ok(r.pages.length);
});
test("one passing error does not stop the answer", async () => {
  let n = 0; const good = model(say("Adnane has delivered 85 projects.", { facts: [1, 2, 3, 4, 5, 6] }));
  const r = await ask({ run: (m, i) => (m.includes("bge") || n++ ? good.run(m, i) : Promise.reject(new Error("busy"))) }, "How many projects on Upwork?"); assert.equal(r.status, "answered");
});
test("a wrong answer from the model never reaches the visitor", async () => {
  const r = await ask(model(say("He has 40 years with Oracle.")), "Experience?"); assert.equal(r.status, "unsure"); assert.equal(r.answer, undefined);
});
test("the endpoint refuses other sites, empty and oversized questions, and hides internals", async () => {
  const call = (body, headers = {}) => onRequestPost({ request: new Request("https://x.co/api/assistant", { method: "POST", body, headers }), env: { AI: model(say("Adnane has delivered 85 projects.", { facts: [1, 2, 3, 4, 5, 6] })) } });
  assert.equal((await call('{"question":"hi there"}', { Origin: "https://evil.co" })).status, 403);
  assert.equal((await call("{}")).status, 400); assert.equal((await call("nope")).status, 400); assert.equal((await call("null")).status, 400);
  assert.equal((await call(JSON.stringify({ question: "a".repeat(301) }))).status, 400); assert.equal((await call("a".repeat(5000))).status, 413);
  const ok = await (await call('{"question":"How many projects?"}')).json(); assert.ok(!("usage" in ok) && !("reason" in ok));
});
test("nothing private is in the facts", () => {
  const all = FACTS.map((f) => f.text).join(" ");
  assert.doesNotMatch(all, /@|\+\d{2}|per hour|\/hr\b/i);
  // Names that must never appear are listed in a private file, one per line, which is not in this repository.
  const file = new URL("../.private-words", import.meta.url);
  if (existsSync(file)) for (const w of readFileSync(file, "utf8").split("\n").filter(Boolean)) assert.ok(!all.toLowerCase().includes(w.toLowerCase()), "a private word is in the facts");
});

test("the chat window gets each step as it happens, then the checked answer", async () => {
  const AI = model({ found: true, missing: "", facts: [1, 2, 3, 4, 5, 6], answer: "Adnane has delivered 85 projects on Upwork." });
  const request = new Request("https://site.test/api/assistant", { method: "POST", headers: { Accept: "application/x-ndjson" }, body: JSON.stringify({ question: "How many projects on Upwork?" }) });
  const lines = (await (await onRequestPost({ request, env: { AI } })).text()).trim().split("\n").map((l) => JSON.parse(l));
  assert.deepEqual(lines.map((l) => l.step || l.status), ["reading", "checking", "say", "answered"]); assert.equal(lines[2].text, lines[3].answer);
  assert.ok(lines[0].read.length > 2 && lines[0].read.every((p) => p.title && p.link && !p.text)); assert.equal(lines[3].usage, undefined);
});
test("without AI the window is told so in one line", async () => {
  const request = new Request("https://site.test/api/assistant", { method: "POST", headers: { Accept: "application/x-ndjson" }, body: JSON.stringify({ question: "How many projects?" }) });
  const lines = (await (await onRequestPost({ request, env: {} })).text()).trim().split("\n");
  assert.equal(lines.length, 1); assert.equal(JSON.parse(lines[0]).status, "resting");
});

test("a name the facts carry in English may be written in Spanish or French", () => {
  const facts = [{ title: "Demo", text: "A demo with an AI voice agent." }];
  const say = (answer) => verify({ found: true, missing: "", answer, facts: [1] }, facts, "¿Puede crear un agente de voz?").status;
  assert.equal(say("Sí, Adnane tiene una demo con un agente de voz con IA."), "answered");
  assert.equal(say("Sí, Adnane trabaja en Estados Unidos y España."), "answered");
  assert.equal(say("Sí, Adnane trabaja con Salesforce."), "unsure");
});

test("the language of a question is recognised, and left open when unclear", () => {
  for (const [q, want] of [["¿Puede Adnane crear un agente de voz para mi empresa?", "Spanish"], ["cuanto cuesta un proyecto con n8n", "Spanish"], ["Peut-il créer un agent vocal pour mon entreprise ?", "French"], ["Combien d'expérience avez-vous avec les tableaux de bord ?", "French"], ["Can you connect HubSpot with n8n?", "English"], ["Power BI?", ""], ["n8n", ""]]) assert.equal(language(q), want, q);
});

test("thanks, greetings and compliments get a reply without a search, questions never do", async () => {
  for (const [q, kind, lang] of [["Thanks, that's interesting.", "thanks", "en"], ["thank you so much for your help!", "thanks", "en"], ["ok thanks bye", "bye", "en"], ["Hello", "hello", "en"], ["How are you?", "hello", "en"], ["Good morning", "hello", "en"], ["Great", "praise", "en"], ["That's a really good answer", "praise", "en"], ["ok", "praise", ""], ["Goodbye!", "bye", "en"], ["Muchas gracias por la ayuda", "thanks", "es"], ["¡Hola, buenas tardes!", "hello", "es"], ["Muy interesante", "praise", "es"], ["Merci beaucoup, c'est très intéressant", "thanks", "fr"], ["Bonjour", "hello", "fr"], ["Au revoir", "bye", "fr"]]) {
    const r = await ask(null, q); assert.deepEqual([r.status, r.kind, r.lang], ["chat", kind, lang], q);
  }
  for (const q of ["Thanks, and in Excel?", "Hello, can you connect HubSpot?", "Is he good?", "is this good", "Thanks. I need help with invoices", "Good dashboards for a shop", "n8n", "yes", "no", "Interesting project with Shopify", "Hola, necesito un panel de ventas", "Bonjour, combien coûte un projet ?"]) assert.notEqual((await ask(null, q)).status, "chat", q);
});

test("a remark the AI recognises is not answered as a failed search, a question always is", () => {
  const r = { found: false, missing: "", answer: "", facts: [], remark: true };
  assert.equal(verify(r, [], "I like how the payout demo explains each line").status, "chat");
  assert.equal(verify(r, [], "What is the capital of Australia?").status, "not_found");
  assert.equal(verify({ ...r, remark: "yes" }, [], "I like it").status, "not_found");
});

// The model's reply as a stream, cut into pieces of a few letters.
const stream = (text, size = 7) => ({ run: async (m) => (m.includes("bge") ? { data: [FACTS[0].vector] } : new Response(text.match(new RegExp(`[\\s\\S]{1,${size}}`, "g")).map((t) => `data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\n`).join("") + "data: [DONE]\n\n").body) });
const reply = (answer, more = {}) => JSON.stringify({ found: true, missing: "", facts: [1, 2, 3, 4, 5, 6], answer, ...more });
const steps = async (ai, q = "How many projects on Upwork?") => { const said = []; const r = await ask(ai, q, "", (s) => { if (s.step === "say") said.push(s.text); }); return { r, said }; };
test("each sentence is sent as soon as it is complete and checked", async () => {
  const { r, said } = await steps(stream("```json\n" + reply("Yes, Adnane has \"85\" projects. All of them are on Upwork.") + "\n```"));
  assert.deepEqual(said, ['Yes, Adnane has "85" projects.', "All of them are on Upwork."]); assert.equal(r.status, "answered"); assert.equal(r.answer, said.join(" "));
});
test("a sentence with an invented number or name ends the answer before it", async () => {
  for (const bad of ["He has 40 years of experience.", "He also works with Oracle."]) { const { r, said } = await steps(stream(reply(`Adnane has 85 projects. ${bad} He is based in Madrid.`))); assert.deepEqual(said, ["Adnane has 85 projects."]); assert.equal(r.answer, said[0]); assert.ok(r.pages.length); }
});
test("nothing is shown early when the first sentence is wrong, nothing was found or no source is named", async () => {
  for (const t of [reply("He has 40 years with Oracle. He is based in Madrid."), reply("Adnane has 85 projects. ", { found: false }), reply("Adnane has 85 projects. ", { facts: [] })]) { const { r, said } = await steps(stream(t)); assert.deepEqual(said, []); assert.notEqual(r.status, "answered"); }
});
test("half a sentence waits, and a cut stream keeps what was checked", async () => {
  const f = FACTS.slice(0, 2), q = "Who?"; assert.deepEqual(soFar('{"found":true,"missing":"","facts":[1],"answer":"Adnane is a freelan', f, q), []); assert.deepEqual(soFar('{"found":true,"missing":"","facts":[1],"answer":"Adnane is a freelancer. He \\u00', f, q), ["Adnane is a freelancer."]);
  const { r, said } = await steps(stream(reply("Adnane has 85 projects. All of them are on Upwork.").slice(0, 95))); assert.deepEqual(said, ["Adnane has 85 projects."]); assert.equal(r.answer, said[0]);
});

test("amounts of money never reach the visitor", () => {
  const facts = [{ title: "Project", text: "The dashboard shows $1.83M sales and 24K calls. Budget 700K+." }], q = "What did he build?";
  const say = (answer) => verify({ found: true, missing: "", answer, facts: [1] }, facts, q).status;
  for (const bad of ["It covers $1.83M sales.", "It covers 1.83M USD of sales.", "It covers 700K euros."]) assert.equal(say(bad), "unsure", bad);
  assert.equal(say("It covers 24K calls."), "answered");
  assert.ok(!FACTS.some((f) => /[$€£]\s?\d/.test(f.text)), "a fact sheet still has an amount");
});
test("a tool the visitor wrote in small letters may be named as missing, but not claimed", () => {
  const facts = [{ title: "Tools", text: "Adnane connects tools that have an API." }], q = "does he know netsuite", answer = "This website doesn't mention NetSuite. Adnane connects tools that have an API.";
  assert.equal(verify({ found: true, missing: "netsuite", answer, facts: [1] }, facts, q).status, "answered");
  assert.equal(verify({ found: true, missing: "", answer: "Yes, Adnane knows NetSuite.", facts: [1] }, facts, q).status, "unsure");
});
test("Claude answers first, and the free model takes over when Claude fails before the first sentence", async () => {
  const good = reply("Adnane has 85 projects. All of them are on Upwork."), q = "How many projects on Upwork?", free = stream(reply("Adnane has delivered 85 projects."));
  const run = async (claude) => { const said = []; const r = await ask(free, q, "", (s) => { if (s.step === "say") said.push(s.text); }, claude); return { r, said }; };
  const works = await run(async (system, user, onText) => { assert.ok(system.includes("JSON") && user.includes(q)); onText(good.slice(0, 95)); onText(good); return { text: good }; });
  assert.equal(works.r.by, "claude"); assert.equal(works.said.length, 2);
  const down = await run(async () => { throw new Error("You have reached your specified API usage limits"); });
  assert.equal(down.r.by, "cloudflare"); assert.deepEqual(down.said, ["Adnane has delivered 85 projects."]);
  const cut = await run(async (system, user, onText) => { onText(good.slice(0, 95)); throw new Error("cut"); });
  assert.equal(cut.r.by, "claude"); assert.deepEqual(cut.said, ["Adnane has 85 projects."]); assert.equal(cut.r.answer, cut.said[0]);
});
test("a refused, limited or failing Claude call throws, a good one gives the text", async () => {
  const events = (stop) => [["message_start", { message: { id: "m", type: "message", role: "assistant", model: "x", content: [], stop_reason: null, usage: { input_tokens: 1000, output_tokens: 1 } } }], ["content_block_start", { index: 0, content_block: { type: "text", text: "" } }], ["content_block_delta", { index: 0, delta: { type: "text_delta", text: "Hi " } }], ["content_block_delta", { index: 0, delta: { type: "text_delta", text: "there" } }], ["content_block_stop", { index: 0 }], ["message_delta", { delta: { stop_reason: stop }, usage: { output_tokens: 100 } }], ["message_stop", {}]].map(([type, x]) => `event: ${type}\ndata: ${JSON.stringify({ type, ...x })}\n\n`).join("");
  const with_ = (answer) => claudeWriter("test", { maxRetries: 0, fetch: async () => answer() }), sse = (stop) => () => new Response(events(stop), { headers: { "Content-Type": "text/event-stream" } });
  const seen = []; const r = await with_(sse("end_turn"))("s", "u", (t) => seen.push(t)); assert.equal(r.text, "Hi there"); assert.deepEqual(seen, ["Hi ", "Hi there"]); assert.equal(r.usage.dollars.toFixed(4), "0.0060");
  await assert.rejects(with_(sse("refusal"))("s", "u", () => {}), /refusal/);
  for (const status of [400, 401, 429, 529]) await assert.rejects(with_(() => Response.json({ type: "error", error: { type: "x", message: "no" } }, { status }))("s", "u", () => {}));
  assert.equal(claudeWriter(""), null);
});
