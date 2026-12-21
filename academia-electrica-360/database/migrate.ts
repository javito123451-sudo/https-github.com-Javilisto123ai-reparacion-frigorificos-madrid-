/**
 * Ejecutor de migraciones SQL. Aplica en orden los archivos de database/migrations
 * que aún no figuran en la tabla schema_migrations.
 *   npm run db:migrate            aplica pendientes
 *   tsx database/migrate.ts --reset   BORRA el esquema public y reaplica todo (solo desarrollo)
 */
import fs from "node:fs";
import path from "node:path";
import { Client } from "pg";
import { loadEnv } from "../lib/env-loader";

async function main() {
  loadEnv();
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL no definida");
  const client = new Client({ connectionString: url });
  await client.connect();
  if (process.argv.includes("--reset")) {
    if (process.env.NODE_ENV === "production") throw new Error("--reset prohibido en producción");
    await client.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
    console.log("Esquema reiniciado.");
  }
  await client.query("CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())");
  const dir = path.join(__dirname, "migrations");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  for (const f of files) {
    const done = await client.query("SELECT 1 FROM schema_migrations WHERE name=$1", [f]);
    if (done.rowCount) continue;
    await client.query("BEGIN");
    try {
      await client.query(fs.readFileSync(path.join(dir, f), "utf8"));
      await client.query("INSERT INTO schema_migrations(name) VALUES ($1)", [f]);
      await client.query("COMMIT");
      console.log("Aplicada:", f);
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    }
  }
  await client.end();
  console.log("Migraciones al día.");
}
main().catch((e) => { console.error(e); process.exit(1); });
