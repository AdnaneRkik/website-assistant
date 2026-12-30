// Collects what the website already says, one fact sheet per topic, and stores it with its embedding.
// Run again after changing the site: node scripts/build-facts.mjs "../../04 Portfolio Website"
import { readFileSync, writeFileSync } from "node:fs";
import { restAi } from "./rest-ai.mjs";
const site = process.argv[2]; if (!site) throw new Error("Give the folder of the website.");
globalThis.window = {};
for (const f of ["i18n-data.js", "projects-data.js", "reviews-data.js"]) (0, eval)(readFileSync(`${site}/${f}`, "utf8"));
const { I18N: { en }, PORTFOLIO_DATA: { projects }, UPWORK: { stats }, REVIEWS } = window;
const clean = (s) => String(s).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tools = readFileSync(`${site}/app.js`, "utf8").match(/BAND_TOOLS = (\[[^\]]+\])/)[1];
// Amounts of a client's sales stay out of the assistant.
const noMoney = (m) => m.split(", ").filter((x) => !/[$€£]/.test(x)).join(", ");
const facts = [];
const add = (id, title, link, text) => facts.push({ id, title, link, text: clean(text) });

add("services", "Services", "/#services", `Services Adnane offers: ${[1, 2, 3, 4].map((n) => `${en[`svc.${n}t`]}: ${en[`svc.${n}p`]}`).join(" ")} Typical results: dashboards, data pipelines, AI workflows and internal tools that replace manual work.`);
add("industries", "Industries", "/#services", `Adnane has shipped production systems for teams in these industries: ${en["ind.items"].join(", ")}.`);
add("tools", "Tools", "/#services", `Tools Adnane works with: ${JSON.parse(tools).join(", ")}. If a tool is not on this list but has an API or an export, he can work with it.`);
add("proof", "Track record", "/#reviews", `On Upwork, Adnane has delivered ${stats.jobs} projects and ${stats.hours.toLocaleString("en-US")} hours, with ${stats.jss} Job Success and the ${stats.badge} badge. There are ${stats.publicReviews} public reviews.`);
const quotes = REVIEWS.filter((r) => r.q && r.q.length < 260).slice(0, 5);
add("reviews", "Client reviews", "/#reviews", `What clients wrote on Upwork: ${quotes.map((r) => `"${r.q}" (${r.t})`).join(" ")}`);
add("about", "About Adnane", "/about", `In Adnane's own words: "${en["about.p1"]} ${en["about.atos"]} ${en["about.p2"]}" Lives and works in ${en["about.basedv"]} (based there). Serves clients in: ${en["about.servingv"]}. Languages: English, French, Spanish. Education: ${en["edu.degs"].join("; ")}.`);
const courses = [...readFileSync(`${site}/pages/about.html`, "utf8").matchAll(/<li class="badge">[\s\S]*?edu__deg"[^>]*>([^<]+)<[\s\S]*?edu__school">([^<]+)<[\s\S]*?data-i18n="([^"]+)"/g)].map(([, name, by, date]) => `${name} (${by}, ${en[date].replace(/^I/, "i")})`);
if (!courses.length) throw new Error("No course found on the About page.");
add("courses", "Courses and badges", "/about", `Courses Adnane completed, each with a completion badge anyone can check on the About page: ${courses.join("; ")}. Adnane earned these course badges from Anthropic, the company that makes Claude.`);
add("audit", "Free automation audit", "/audit", `The automation audit is free and there is no obligation. The visitor describes what they would like to automate, improve, fix or build and can add files. The assistant asks a few short questions and writes a clear request, the visitor checks it, and then it goes to Adnane. He reads it himself and answers by email within a day. The same works in the chat, with the button Tell Adnane what you need. Everything is in writing. The page is in English, Spanish and French.`);
add("price", "Prices", "#contact", `Prices, rates and quotes are not published on this website. The cost depends on the scope. Projects are hourly or fixed price with milestones. To get a price, describe the project to Adnane through the contact details at the bottom of the page or on Upwork, and he answers in writing.`);
add("contact", "Contact", "#contact", `To contact or hire Adnane, use the email, phone or WhatsApp details at the bottom of the page, or his Upwork profile. He usually replies within a day. If you do not know what to automate yet, start with the free audit.`);
en["faq.items"].forEach((f, i) => add(`faq-${i + 1}`, f.q, "/about#faq", `Question: ${f.q} Answer from Adnane: ${f.a}`));
const demo = (id, n, path, more) => add(id, en[`demo.${n}t`], `/demos/${path}/`, `Project to try "${en[`demo.${n}t`]}", built by Adnane: ${en[`demo.${n}p`]} ${more} It is his own project with sample data. The code is public on GitHub.`);
demo("demo-health", 1, "workflow-health-check", "It checks n8n and Make workflows for missing error handling and similar risks.");
demo("demo-handbook", 2, "ask-the-handbook", "It is a question and answer assistant over documents (RAG) with an MCP server.");
demo("demo-inbox", 3, "inbox-to-record", "It is an example of AI document and invoice extraction with a human check.");
demo("demo-desk", 4, "follow-up-desk", "Built in Retool with a Postgres database. It is an example of follow-ups with approval by a person.");
demo("demo-caller", 5, "estimate-caller", "Built with Retell. It is an example of an AI voice agent for phone calls. The company in it, Tallow Creek Heating and Air, is an example, and no real customer is called.");
demo("demo-zoho", 7, "zoho-project-template", "Built with the Zoho Projects API and Deluge, in a Zoho trial account. It also has an automation that stops a task from starting too early. The company in it, Larkfield Conveyor, is an example.");
demo("demo-hubspot", 8, "hubspot-lead-desk", "Built with the HubSpot CRM API in a free HubSpot account and with Cloudflare Workers AI. It is an example of AI lead handling in a CRM: finding duplicates, lead scoring and reply drafts with approval by a person. The company in it, Pennybrook Signs, is an example.");
demo("demo-numbers", 9, "ask-your-numbers", "Built with Google BigQuery and Cloudflare Workers AI. It is an example of chat with your data, also called text to SQL or AI analytics: the AI writes the query, fixed rules check it, and every number comes from BigQuery. The shop in it, Quillbrook Coffee Gear, is an example.");
demo("demo-payouts", 10, "payout-check", "Built with the QuickBooks Online API in a QuickBooks test company, with Stripe payout data. It is an example of bank reconciliation and bookkeeping automation: fixed rules compare payouts, bank and books, AI only suggests an account for payments nobody entered, and a person approves every fix. The shop in it, Ottermere Candles, is an example.");
demo("demo-office", 11, "cowork-office-assistant", "Built as a Claude Cowork plugin with skills and small Python scripts. It is an example of AI office work by a company's own rules: a weekly report as a Word file, emails for late invoices and customer replies. A person sends everything. The company in it, Quarrywick, is an example.");
demo("demo-paperwork", 12, "cowork-paperwork-assistant", "Built as a Claude Cowork plugin with Python. It is an example of reading receipts, invoices and contracts from photos, scans and PDFs into Excel, with checks against the card statement. The shop in it, Saddlewick Cycles, is an example.");
demo("demo-connector", 13, "company-connector", "Built as an MCP server with OAuth sign-in on Cloudflare Workers. It is an example of connecting Claude or ChatGPT to company data: each person sees only what they may see, and a manager approves every change. It was tested in Claude Code. The company in it, Ostlebridge Supply, is an example.");
demo("demo-safety", 14, "app-safety-check", "Built with PostgreSQL and row level security rules in the style of Supabase. It is an example of a security check for an app that was built fast, for example with an AI app builder: 15 real attacks before and after the repair, and a sample report.");
demo("demo-permits", 15, "permit-leads", "Built with n8n, data tables and the public building permit data of Chicago. It is an example of lead generation from public data: fixed rules choose the jobs, no job is sent twice, and the office gets a warning when the data is late or broken. The flooring company in it, Brackwell Floors, is an example.");
demo("demo-clickup", 16, "clickup-workspace-tune-up", "Built with the ClickUp API, webhooks, JavaScript and Cloudflare Workers, and tested in a real ClickUp workspace with 108 sample tasks. It is an example of a ClickUp audit and cleanup: it finds duplicate tasks, tasks in the wrong list, missing owners and dates and mixed tags. A person approves each change, and every change can be undone. The web design studio in it, Marrowby Studio, is an example.");
add("assistant", "This assistant", "/work", `This assistant is an AI program made by Adnane. It answers from the text of this website only, and its answers are written by Claude, an AI model by Anthropic, with a free model on Cloudflare Workers AI as backup. This website does not store conversations. Anthropic keeps the questions for up to 30 days, as the privacy policy explains. Visitors can type or talk to it: tap the microphone, ask in English, Spanish or French, and it reads the answer aloud. It is an example of a website chatbot and of an AI voice assistant that Adnane built, so visitors can see what a chatbot for their own website could do. It cannot book, promise or price anything.`);
for (const p of projects) add(`project-${p.slug}`, p.title, `/#project=${p.slug}`, `Client project "${p.title}" (${p.category}). ${p.hook} Built with ${p.stack.join(", ")}. Results: ${p.metrics.map(noMoney).filter(Boolean).join("; ")}. In Adnane's own words: "${p.summary}"`.slice(0, 1150));

const { data } = await restAi().run("@cf/baai/bge-m3", { text: facts.map((f) => `${f.title}. ${f.text}`) });
facts.forEach((f, i) => { const n = Math.hypot(...data[i]); f.vector = data[i].map((x) => Math.round((x / n) * 1e4) / 1e4); });
writeFileSync(new URL("../functions/_lib/assistant/facts-data.js", import.meta.url), "// Built by scripts/build-facts.mjs from the website. Do not edit.\nexport const FACTS = [\n" + facts.map((f) => JSON.stringify(f)).join(",\n") + "\n];\n");
console.log(`${facts.length} fact sheets, ${facts.reduce((n, f) => n + f.text.length, 0)} characters`);
