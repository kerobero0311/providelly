// Adaptateur minimal reproduisant l'API Cloudflare D1 au-dessus de node:sqlite (tests locaux, sans dépendance).
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

export function makeDB(...sqlFiles) {
  const db = new DatabaseSync(":memory:");
  for (const f of sqlFiles) db.exec(readFileSync(new URL(f, import.meta.url), "utf8"));
  const stmt = (sql, params = []) => ({
    bind: (...p) => stmt(sql, p),
    first: async () => db.prepare(sql).get(...params) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...params) }),
    run: async () => { const r = db.prepare(sql).run(...params); return { meta: { last_row_id: Number(r.lastInsertRowid), changes: Number(r.changes) } }; }
  });
  return { prepare: (sql) => stmt(sql), raw: db };
}
