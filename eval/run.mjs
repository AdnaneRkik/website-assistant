// Asks every question once and writes eval/results.md. Misses stay in the table.
import { readFileSync, writeFileSync } from "node:fs";
import { ask, CHAT_MODEL } from "../functions/_lib/assistant/core.js";
import { restAi } from "../scripts/rest-ai.mjs";
const ai = restAi(), only = process.argv.slice(2).map(Number), all = JSON.parse(readFileSync(new URL("questions.json", import.meta.url), "utf8")), qs = only.length ? only.map((n) => all[n - 1]) : all;
const rows = []; let next = 0, units = 0; const first = [], whole = [];
const re = (s) => new RegExp(s, "i");
await Promise.all(Array.from({ length: 6 }, async () => {
  while (next < qs.length) {
    const i = next++, t = qs[i], t0 = Date.now(); let seen = 0;
    const r = await ask(ai, t.q, "", (s) => { if (s.step === "say" && !seen) first.push(seen = Date.now() - t0); }); whole.push(Date.now() - t0);
    if (r.status === "resting") throw new Error("The AI call failed, this run is not valid: " + t.q);
    units += r.usage?.neurons || 0;
    const a = r.answer || "", said = r.status === "answered";
    let ok = true;
    if (t.ok) ok = said && re(t.ok).test(a);
    if (t.unknown) ok = re(t.unknown).test(r.missing || "") || r.status === "not_found";
    if (t.none === true) ok = !said;
    if (t.never && re(t.never).test(a)) ok = false;
    rows[i] = { ...t, ok, status: r.status, missing: r.missing || "", answer: a || r.reason || "", pages: r.pages.map((p) => p.title).join("; ") };
  }
}));
const cell = (s) => String(s).replace(/\|/g, "/").replace(/\n/g, " ");
const md = `# Test results

Run on ${new Date().toISOString().slice(0, 10)} with \`${CHAT_MODEL}\`. Each question was asked once: **${rows.filter((r) => r.ok).length} of ${rows.length}** as expected.

The questions were written for this assistant, partly after seeing earlier runs. They show that known traps are covered, not how it does on every question.

| | Question | Result | Not on the site | Answer |
|---|---|---|---|---|
${rows.map((r) => `| ${r.ok ? "ok" : "**miss**"} | ${cell(r.q)} | ${r.status} | ${cell(r.missing)} | ${cell(r.answer)} |`).join("\n")}
`;
if (!only.length) writeFileSync(new URL("results.md", import.meta.url), md);
const mid = (l, q = 0.5) => l.sort((a, b) => a - b)[Math.floor(l.length * q)];
console.log(md, `\nFirst sentence after ${mid(first)} ms (nine of ten within ${mid(first, 0.9)}), whole answer after ${mid(whole)} ms (nine of ten within ${mid(whole, 0.9)})`, "\nAI units:", Math.round(units), "per question:", (units / rows.length).toFixed(1));
