/**
 * Arranque seguro para despliegues (staging/producción). Idempotente y NO destructivo:
 *  1. aplica el esquema (CREATE IF NOT EXISTS);
 *  2. siembra/actualiza el curso SIN usuarios de prueba solo cuando cambia CONTENT_VERSION (no pisa ediciones del admin entre versiones);
 *  3. copia a STORAGE_DIR/uploads los materiales del repositorio que falten (PDF, PPTX, vídeo);
 *  4. si existen ADMIN_EMAIL y ADMIN_PASSWORD (≥ 12 caracteres) y no existe ese usuario, lo crea como administrador.
 */
import "./env";
import fs from "node:fs";
import path from "node:path";
import { pool, one } from "../lib/db";
import { hashPassword } from "../lib/auth-hash";
import { seed } from "./seed";
import { CONTENT_VERSION } from "../courses/curso";

const root = path.resolve(__dirname, "..");

async function main() {
  const p = pool();
  await p.query(fs.readFileSync(path.join(root, "database/schema.sql"), "utf8"));
  console.log("Esquema aplicado.");
  await p.query("CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)");
  const cur = await one<{ value: string }>("SELECT value FROM app_meta WHERE key='content_version'");
  if (cur?.value !== CONTENT_VERSION) {
    await seed({ users: false });
    await p.query("INSERT INTO app_meta(key,value) VALUES('content_version',$1) ON CONFLICT (key) DO UPDATE SET value=$1", [CONTENT_VERSION]);
    console.log(`Contenido del curso sembrado/actualizado a la versión ${CONTENT_VERSION} (sin usuarios de prueba).`);
  } else console.log(`Contenido ya en la versión ${CONTENT_VERSION}: no se vuelve a sembrar.`);

  const uploads = path.resolve(root, process.env.STORAGE_DIR ?? "./storage", "uploads");
  fs.mkdirSync(uploads, { recursive: true });
  const rows = (await p.query("SELECT storage_path FROM lesson_assets")).rows as { storage_path: string }[];
  for (const r of rows) {
    const dest = path.join(uploads, r.storage_path);
    if (fs.existsSync(dest)) continue;
    const src = ["manuales", "presentaciones", "animaciones"].map((d) => path.join(root, d, r.storage_path)).find((f) => fs.existsSync(f));
    if (src) { fs.copyFileSync(src, dest); console.log("Material copiado:", r.storage_path); } else console.warn("Aviso: falta el material", r.storage_path);
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), pw = process.env.ADMIN_PASSWORD;
  if (email && pw) {
    if (pw.length < 12) console.warn("ADMIN_PASSWORD debe tener ≥ 12 caracteres: administrador NO creado.");
    else if (!(await one("SELECT 1 FROM users WHERE email=$1", [email]))) {
      await p.query("INSERT INTO users(email,name,role,password_hash) VALUES($1,'Administrador','administrador',$2)", [email, await hashPassword(pw)]);
      console.log("Administrador creado.");
    }
  }
  await p.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
