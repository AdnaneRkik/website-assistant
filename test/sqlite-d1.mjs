import { DatabaseSync } from "node:sqlite"; import fs from "node:fs";
// A D1 database on SQLite, with the real schema
export function d1() {
  const db = new DatabaseSync(":memory:"); db.exec(fs.readFileSync(new URL("../schema/brief.sql", import.meta.url), "utf8"));
  const prepare = (sql) => { const st = (args) => ({ bind: (...a) => st(a), first: async () => run(args).get() ?? null, run: async () => run(args).run() }); const run = (args) => { const s = db.prepare(sql.replace(/\?(\d)/g, ":p$1")); const named = /\?\d/.test(sql), list = named ? [Object.fromEntries(args.map((a, i) => ["p" + (i + 1), a]).filter(([k]) => sql.includes("?" + k.slice(1))))] : args; return { get: () => s.get(...list), run: () => s.run(...list) }; }; return st([]); };
  return { prepare, batch: async (all) => { for (const s of all) await s.run(); }, raw: db };
}
