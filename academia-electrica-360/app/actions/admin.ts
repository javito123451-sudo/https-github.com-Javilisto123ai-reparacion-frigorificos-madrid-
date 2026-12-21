"use server";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { q, one } from "@/lib/db";
import { requirePermission, hashPassword, passwordProblem } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { questionInput, validateQuestion } from "@/evaluaciones/schemas";
import { processHotmartEvent } from "@/lib/hotmart/process";
import type { FormState } from "./auth";

const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item";
const int = z.coerce.number().int();
const UPLOADS = path.join(process.cwd(), "storage/uploads");

// ---------------- Cursos / módulos / lecciones ----------------
export async function saveCourseAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requirePermission("content.manage");
  const p = z.object({ id: int.optional(), title: z.string().trim().min(3).max(120), summary: z.string().max(1000), level: z.enum(["principiante", "intermedio", "profesional"]),
    price: z.coerce.number().min(0).max(5000), published: z.string().optional(), hotmart: z.string().trim().max(60).optional(), pass: int.min(1).max(100).default(70) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  if (d.id) {
    await q("UPDATE courses SET title=$2,summary=$3,level=$4,price_cents=$5,published=$6,hotmart_product_id=NULLIF($7,''),final_exam_pass_percent=$8 WHERE id=$1", [d.id, d.title, d.summary, d.level, Math.round(d.price * 100), d.published === "on", d.hotmart ?? "", d.pass]);
    await audit(u.id, "course.update", String(d.id));
    revalidatePath("/admin/cursos"); return { ok: "Curso guardado." };
  }
  const slug = slugify(d.title);
  if (await one("SELECT 1 FROM courses WHERE slug=$1", [slug])) return { error: "Ya existe un curso con un título equivalente." };
  const r = await one<{ id: number }>("INSERT INTO courses(slug,title,summary,level,price_cents,published,hotmart_product_id) VALUES ($1,$2,$3,$4,$5,false,NULLIF($6,'')) RETURNING id", [slug, d.title, d.summary, d.level, Math.round(d.price * 100), d.hotmart ?? ""]);
  await audit(u.id, "course.create", String(r!.id));
  redirect(`/admin/cursos/${r!.id}`);
}

export async function saveModuleAction(fd: FormData) {
  const u = await requirePermission("content.manage");
  const p = z.object({ id: int.optional(), course_id: int, title: z.string().trim().min(2).max(120), summary: z.string().max(500).default(""), published: z.string().optional() }).parse(Object.fromEntries(fd));
  if (p.id) await q("UPDATE modules SET title=$2, summary=$3, published=$4 WHERE id=$1", [p.id, p.title, p.summary, p.published === "on"]);
  else await q("INSERT INTO modules(course_id,title,summary,position,published) VALUES ($1,$2,$3,(SELECT COALESCE(max(position),0)+1 FROM modules WHERE course_id=$1),true)", [p.course_id, p.title, p.summary]);
  await audit(u.id, p.id ? "module.update" : "module.create", String(p.id ?? p.course_id));
  revalidatePath(`/admin/cursos/${p.course_id}`);
}
export async function deleteModuleAction(fd: FormData) {
  const u = await requirePermission("content.manage");
  const { id, course_id } = z.object({ id: int, course_id: int }).parse(Object.fromEntries(fd));
  const n = await one<{ n: number }>("SELECT count(*)::int AS n FROM lesson_progress p JOIN lessons l ON l.id=p.lesson_id WHERE l.module_id=$1", [id]);
  if (n && n.n > 0) throw new Error("No se puede eliminar un módulo con progreso de alumnos. Despublícalo en su lugar.");
  await q("DELETE FROM modules WHERE id=$1", [id]);
  await audit(u.id, "module.delete", String(id)); revalidatePath(`/admin/cursos/${course_id}`);
}
export async function addLessonAction(fd: FormData) {
  const u = await requirePermission("content.manage");
  const p = z.object({ module_id: int, course_id: int, title: z.string().trim().min(2).max(140) }).parse(Object.fromEntries(fd));
  let slug = slugify(p.title); let k = 1;
  while (await one("SELECT 1 FROM lessons WHERE module_id=$1 AND slug=$2", [p.module_id, slug])) slug = `${slugify(p.title)}-${++k}`;
  const r = await one<{ id: number }>("INSERT INTO lessons(module_id,slug,title,position,status) VALUES ($1,$2,$3,(SELECT COALESCE(max(position),0)+1 FROM lessons WHERE module_id=$1),'pending') RETURNING id", [p.module_id, slug, p.title]);
  await audit(u.id, "lesson.create", String(r!.id));
  redirect(`/admin/lecciones/${r!.id}`);
}

export async function saveLessonAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requirePermission("content.manage");
  const p = z.object({ id: int, title: z.string().trim().min(2).max(140), status: z.enum(["pending", "draft", "published"]), duration: int.min(0).max(600), objectives: z.string().max(4000), content: z.string().max(200000), video_url: z.string().trim().max(500), glossary: z.string().max(20000), slides: z.string().max(200000) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  if (d.video_url && !/^https:\/\//.test(d.video_url)) return { error: "La URL de vídeo debe comenzar por https://" };
  let slides: unknown, glossary: { term: string; definition: string }[];
  try { slides = JSON.parse(d.slides || "[]"); if (!Array.isArray(slides)) throw new Error(); } catch { return { error: "Las diapositivas deben ser un JSON válido (lista)." }; }
  glossary = d.glossary.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.indexOf(":"); return { term: l.slice(0, i).trim(), definition: l.slice(i + 1).trim() }; }).filter((g) => g.term && g.definition);
  if (d.status === "published") {
    const hasExam = await one("SELECT 1 FROM quizzes z JOIN questions qq ON qq.quiz_id=z.id WHERE z.lesson_id=$1 AND z.kind='exam' AND z.published", [d.id]);
    if (!hasExam) return { error: "Para publicar la lección debe existir un examen publicado con preguntas (criterio de finalización verificable)." };
    if (!d.content.trim()) return { error: "No se puede publicar una lección sin contenido." };
  }
  await q("UPDATE lessons SET title=$2,status=$3,duration_min=$4,objectives=$5,content_md=$6,video_url=NULLIF($7,''),glossary=$8,slides=$9 WHERE id=$1",
    [d.id, d.title, d.status, d.duration, JSON.stringify(d.objectives.split("\n").map((x) => x.trim()).filter(Boolean)), d.content, d.video_url, JSON.stringify(glossary), JSON.stringify(slides)]);
  await audit(u.id, "lesson.update", String(d.id), { status: d.status });
  revalidatePath("/admin", "layout"); revalidatePath("/campus", "layout");
  return { ok: "Lección guardada." };
}

// ---------------- Archivos ----------------
function sniff(buf: Buffer, kind: "video" | "pdf" | "pptx"): string | null {
  if (kind === "pdf") return buf.subarray(0, 5).toString() === "%PDF-" ? ".pdf" : null;
  if (kind === "pptx") return buf.subarray(0, 2).toString() === "PK" ? ".pptx" : null;
  if (buf.subarray(4, 8).toString() === "ftyp") return ".mp4";
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return ".webm";
  return null;
}
async function saveUpload(file: File, kind: "video" | "pdf" | "pptx", maxMb: number) {
  if (!file || file.size === 0) throw new Error("Selecciona un archivo.");
  if (file.size > maxMb * 1024 * 1024) throw new Error(`El archivo supera ${maxMb} MB.`);
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buf, kind);
  if (!ext) throw new Error(kind === "video" ? "Formato de vídeo no válido (usa MP4 o WebM)." : kind === "pdf" ? "El archivo no es un PDF válido." : "El archivo no es una presentación .pptx válida.");
  fs.mkdirSync(UPLOADS, { recursive: true });
  const name = crypto.randomBytes(12).toString("hex") + ext;
  fs.writeFileSync(path.join(UPLOADS, name), buf);
  return { name, ext };
}

export async function uploadVideoAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requirePermission("content.manage");
  const id = int.parse(fd.get("lesson_id"));
  try {
    const { name } = await saveUpload(fd.get("file") as File, "video", 200);
    await q("UPDATE lessons SET video_file=$2 WHERE id=$1", [id, name]);
    await audit(u.id, "lesson.video_upload", String(id));
  } catch (e: any) { return { error: e.message }; }
  revalidatePath(`/admin/lecciones/${id}`); return { ok: "Vídeo subido." };
}
export async function removeVideoAction(fd: FormData) {
  const u = await requirePermission("content.manage"); const id = int.parse(fd.get("lesson_id"));
  await q("UPDATE lessons SET video_file=NULL WHERE id=$1", [id]); await audit(u.id, "lesson.video_remove", String(id)); revalidatePath(`/admin/lecciones/${id}`);
}
export async function uploadResourceAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requirePermission("content.manage");
  const p = z.object({ lesson_id: int, title: z.string().trim().min(2).max(120), kind: z.enum(["pdf", "pptx"]), library: z.string().optional(), staff_only: z.string().optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Indica un título y el tipo de archivo." };
  try {
    const { name } = await saveUpload(fd.get("file") as File, p.data.kind, 40);
    const l = await one<{ course_id: number }>("SELECT m.course_id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.id=$1", [p.data.lesson_id]);
    await q("INSERT INTO resources(lesson_id,course_id,title,kind,file_path,mime,library,staff_only) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
      [p.data.lesson_id, l!.course_id, p.data.title, p.data.kind, `storage/uploads/${name}`, p.data.kind === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.presentationml.presentation", p.data.library === "on", p.data.staff_only === "on"]);
    await audit(u.id, "resource.upload", String(p.data.lesson_id));
  } catch (e: any) { return { error: e.message }; }
  revalidatePath(`/admin/lecciones/${p.data.lesson_id}`); return { ok: "Recurso incorporado." };
}
export async function deleteResourceAction(fd: FormData) {
  const u = await requirePermission("content.manage"); const { id, lesson_id } = z.object({ id: int, lesson_id: int }).parse(Object.fromEntries(fd));
  const r = await one<{ file_path: string }>("DELETE FROM resources WHERE id=$1 RETURNING file_path", [id]);
  if (r?.file_path.startsWith("storage/uploads/")) fs.rmSync(path.join(process.cwd(), r.file_path), { force: true });
  await audit(u.id, "resource.delete", String(id)); revalidatePath(`/admin/lecciones/${lesson_id}`);
}

// ---------------- Cuestionarios y preguntas ----------------
export async function createQuizAction(fd: FormData) {
  const u = await requirePermission("content.manage");
  const p = z.object({ lesson_id: int, kind: z.enum(["activity", "exam"]) }).parse(Object.fromEntries(fd));
  if (await one("SELECT 1 FROM quizzes WHERE lesson_id=$1 AND kind=$2", [p.lesson_id, p.kind])) redirect(`/admin/lecciones/${p.lesson_id}`);
  const r = await one<{ id: number }>("INSERT INTO quizzes(lesson_id,kind,title,intro,pass_percent,max_attempts,published) VALUES ($1,$2,$3,'',$4,$5,false) RETURNING id", [p.lesson_id, p.kind, p.kind === "exam" ? "Examen de la lección" : "Actividad de la lección", p.kind === "exam" ? 70 : 60, p.kind === "exam" ? 3 : 0]);
  await audit(u.id, "quiz.create", String(r!.id)); redirect(`/admin/cuestionarios/${r!.id}`);
}
export async function saveQuizAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requirePermission("content.manage");
  const p = z.object({ id: int, title: z.string().trim().min(2).max(140), intro: z.string().max(1000), pass: int.min(1).max(100), attempts: int.min(0).max(50), published: z.string().optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  if (p.data.published === "on" && !(await one("SELECT 1 FROM questions WHERE quiz_id=$1", [p.data.id]))) return { error: "No puedes publicar un cuestionario sin preguntas." };
  await q("UPDATE quizzes SET title=$2,intro=$3,pass_percent=$4,max_attempts=$5,published=$6 WHERE id=$1", [p.data.id, p.data.title, p.data.intro, p.data.pass, p.data.attempts, p.data.published === "on"]);
  await audit(u.id, "quiz.update", String(p.data.id)); revalidatePath("/campus", "layout"); return { ok: "Configuración guardada." };
}
export async function saveQuestionAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requirePermission("content.manage");
  const quiz_id = int.parse(fd.get("quiz_id")); const qid = fd.get("id") ? int.parse(fd.get("id")) : null;
  let data: unknown, solution: unknown;
  try { data = JSON.parse(String(fd.get("data") || "{}")); solution = JSON.parse(String(fd.get("solution") || "{}")); } catch { return { error: "Los campos «datos» y «solución» deben ser JSON válido." }; }
  const p = questionInput.safeParse({ type: fd.get("type"), prompt: fd.get("prompt"), data, solution, explanation: fd.get("explanation") ?? "", points: Number(fd.get("points") || 1), review_topic: fd.get("review_topic") ?? "" });
  if (!p.success) return { error: p.error.issues[0].path.join(".") + ": " + p.error.issues[0].message };
  const errs = validateQuestion(p.data);
  if (errs.length) return { error: errs.join(" ") };
  if (qid) await q("UPDATE questions SET type=$2,prompt=$3,data=$4,solution=$5,explanation=$6,points=$7,review_topic=$8 WHERE id=$1 AND quiz_id=$9", [qid, p.data.type, p.data.prompt, JSON.stringify(p.data.data), JSON.stringify(p.data.solution), p.data.explanation, p.data.points, p.data.review_topic, quiz_id]);
  else await q("INSERT INTO questions(quiz_id,position,type,prompt,data,solution,explanation,points,review_topic) VALUES ($1,(SELECT COALESCE(max(position),0)+1 FROM questions WHERE quiz_id=$1),$2,$3,$4,$5,$6,$7,$8)", [quiz_id, p.data.type, p.data.prompt, JSON.stringify(p.data.data), JSON.stringify(p.data.solution), p.data.explanation, p.data.points, p.data.review_topic]);
  await audit(u.id, qid ? "question.update" : "question.create", String(quiz_id));
  revalidatePath(`/admin/cuestionarios/${quiz_id}`); return { ok: "Pregunta guardada." };
}
export async function deleteQuestionAction(fd: FormData) {
  const u = await requirePermission("content.manage"); const { id, quiz_id } = z.object({ id: int, quiz_id: int }).parse(Object.fromEntries(fd));
  await q("DELETE FROM questions WHERE id=$1 AND quiz_id=$2", [id, quiz_id]); await audit(u.id, "question.delete", String(id)); revalidatePath(`/admin/cuestionarios/${quiz_id}`);
}

// ---------------- Alumnos, usuarios, certificados ----------------
export async function setEnrollmentAction(fd: FormData) {
  const u = await requirePermission("users.manage");
  const p = z.object({ user_id: int, course_id: int, op: z.enum(["grant", "revoke"]) }).parse(Object.fromEntries(fd));
  if (p.op === "grant") await q("INSERT INTO enrollments(user_id,course_id,status,source) VALUES ($1,$2,'active','admin') ON CONFLICT (user_id,course_id) DO UPDATE SET status='active', updated_at=now()", [p.user_id, p.course_id]);
  else await q("UPDATE enrollments SET status='revoked', updated_at=now() WHERE user_id=$1 AND course_id=$2", [p.user_id, p.course_id]);
  await audit(u.id, `enrollment.${p.op}`, String(p.user_id), { course: p.course_id }); revalidatePath("/admin/alumnos", "layout");
}
export async function setUserRoleAction(fd: FormData) {
  const u = await requirePermission("users.manage");
  const p = z.object({ user_id: int, role: z.enum(["admin", "profesor", "alumno"]), active: z.enum(["1", "0"]) }).parse(Object.fromEntries(fd));
  if (p.user_id === u.id && (p.role !== "admin" || p.active === "0")) throw new Error("No puedes quitarte tus propios permisos.");
  await q("UPDATE users SET role=$2, active=$3 WHERE id=$1", [p.user_id, p.role, p.active === "1"]);
  if (p.active === "0") await q("DELETE FROM sessions WHERE user_id=$1", [p.user_id]);
  await audit(u.id, "user.role_change", String(p.user_id), { role: p.role, active: p.active }); revalidatePath("/admin/usuarios");
}
export async function createStaffAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requirePermission("users.manage");
  const p = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email(), role: z.enum(["profesor", "admin"]), password: z.string() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Revisa nombre, correo y rol." };
  const prob = passwordProblem(p.data.password); if (prob) return { error: prob };
  if (await one("SELECT 1 FROM users WHERE email=$1", [p.data.email])) return { error: "Ese correo ya existe." };
  await q("INSERT INTO users(email,name,password_hash,role) VALUES ($1,$2,$3,$4)", [p.data.email, p.data.name, await hashPassword(p.data.password), p.data.role]);
  await audit(u.id, "user.create_staff", p.data.email); revalidatePath("/admin/usuarios"); return { ok: "Cuenta creada. Comunica la contraseña por un canal seguro." };
}
export async function revokeCertificateAction(fd: FormData) {
  const u = await requirePermission("certificates.manage");
  const p = z.object({ id: int, reason: z.string().trim().min(3).max(300) }).parse(Object.fromEntries(fd));
  await q("UPDATE certificates SET revoked_at=now(), revoked_reason=$2 WHERE id=$1 AND revoked_at IS NULL", [p.id, p.reason]);
  await audit(u.id, "certificate.revoke", String(p.id), { reason: p.reason }); revalidatePath("/admin/certificados");
}

// ---------------- Hotmart (solo modo prueba) ----------------
export async function hotmartTestEventAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await requirePermission("hotmart.manage");
  if ((process.env.HOTMART_MODE ?? "test") !== "test") return { error: "Los eventos de prueba solo están disponibles con HOTMART_MODE=test." };
  const p = z.object({ email: z.string().trim().toLowerCase().email(), type: z.enum(["PURCHASE_APPROVED", "PURCHASE_REFUNDED", "PURCHASE_CANCELED", "PURCHASE_DELAYED"]), course_id: int, repeat: z.string().optional(), txn: z.string().trim().max(40).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Datos inválidos." };
  const c = await one<{ hotmart_product_id: string | null }>("SELECT hotmart_product_id FROM courses WHERE id=$1", [p.data.course_id]);
  const product = c?.hotmart_product_id ?? "TEST-PRODUCT";
  if (!c?.hotmart_product_id) await q("UPDATE courses SET hotmart_product_id='TEST-PRODUCT' WHERE id=$1 AND hotmart_product_id IS NULL", [p.data.course_id]);
  const txn = p.data.txn || `TEST-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const payload = { id: p.data.repeat === "on" ? `test-${txn}-${p.data.type}` : crypto.randomUUID(), creation_date: Date.now(), event: p.data.type, version: "2.0.0",
    data: { product: { id: product, name: "TEST" }, buyer: { email: p.data.email, name: "Comprador de prueba" }, purchase: { transaction: txn, status: p.data.type, price: { value: 39, currency_value: "EUR" } } } };
  const r = await processHotmartEvent(payload, { isTest: true });
  await audit(u.id, "hotmart.test_event", txn, { type: p.data.type });
  revalidatePath("/admin/hotmart");
  return { ok: `[PRUEBA] ${r.status}: ${r.detail} (transacción ${txn})` };
}
