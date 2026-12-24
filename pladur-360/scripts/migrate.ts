import "./env";
import fs from "node:fs";
import path from "node:path";
import { pool } from "../lib/db";

async function main() {
  const reset = process.argv.includes("--reset");
  const p = pool();
  if (reset) {
    await p.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
    console.log("Esquema reiniciado.");
  }
  const sql = fs.readFileSync(path.resolve(__dirname, "../database/schema.sql"), "utf8");
  await p.query(sql);
  console.log("Migración aplicada.");
  await p.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
