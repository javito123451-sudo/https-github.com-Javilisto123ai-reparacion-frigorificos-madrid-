import "./env";
import fs from "node:fs";
import path from "node:path";
import { pool } from "../lib/db";

async function main() {
  const sql = fs.readFileSync(path.join(__dirname, "../db/schema.sql"), "utf8");
  await pool().query(sql);
  console.log("Migración aplicada en", new URL(process.env.DATABASE_URL!).pathname);
  await pool().end();
}
main().catch((e) => { console.error(e); process.exit(1); });
