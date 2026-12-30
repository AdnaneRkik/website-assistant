// Runs the request conversation with real Claude and prints it. ANTHROPIC_API_KEY=... node eval/briefs.mjs [id ...]
// The cases "file-..." open made-up files in eval/files and also need CF_ACCOUNT and CF_TOKEN for the free converter.
import fs from "node:fs"; import { step } from "../functions/_lib/assistant/brief.js"; import { claudeForm } from "../functions/_lib/assistant/claude.js"; import { opened } from "../functions/_lib/assistant/files.js"; import { restAi } from "../scripts/rest-ai.mjs";
const only = process.argv.slice(2), cases = JSON.parse(fs.readFileSync(new URL("./briefs.json", import.meta.url))).filter((c) => !only.length || only.includes(c.id));
const write = claudeForm(process.env.ANTHROPIC_API_KEY); let total = 0;
const out = await Promise.all(cases.map(async (c) => {
  const row = { asked: 0, drafts: 0, odd: 0 }, talk = [], log = []; let notes = []; const names = []; let dollars = 0, slow = 0, end = "";
  for (const [i, text] of c.say.entries()) {
    talk.push({ me: true, text }); log.push("  > " + text); const t = Date.now(), add = c.files?.[i] || []; names.push(...add);
    const fresh = add.length ? await opened(restAi(), add.map((name) => ({ name, blob: new Blob([fs.readFileSync(new URL("./files/" + name, import.meta.url))]) }))) : []; if (add.length) log.push(`  + ${fresh.map((f) => `${f.name} (${f.unread ? "not readable" : f.block ? f.block.type : f.text.length + " characters"})`).join(", ")}`);
    const r = await step({ talk, files: names, fresh, notes, lang: c.lang }, row, write); if (r.seen) { notes = [...notes, ...r.seen]; log.push(JSON.stringify(r.seen, null, 2)); } if (r.remark) { talk.push({ me: false, text: r.remark }); log.push("  < " + r.remark); } slow = Math.max(slow, Date.now() - t); dollars += r.dollars || 0;
    row.asked += r.asked || 0; row.drafts += r.drafts || 0; row.odd += r.odd || 0; if (r.reason) log.push("  ! " + r.reason);
    if (r.ask) { talk.push({ me: false, text: r.ask }); log.push("  < " + r.ask); end = "asking"; } if (r.other) { log.push("  < (not a request)"); end = "refused"; } if (r.brief) { log.push(JSON.stringify(r.brief, null, 2)); end = "draft"; break; } if (row.odd > 1) break;
  }
  total += dollars; return { id: c.id, end, asked: row.asked, dollars, slow, log };
}));
for (const o of out) console.log(`\n== ${o.id}: ${o.end}, ${o.asked} questions, $${o.dollars.toFixed(4)}, slowest step ${(o.slow / 1000).toFixed(1)} s\n${o.log.join("\n")}`);
console.log(`\ntotal $${total.toFixed(3)} for ${out.length} conversations`);
