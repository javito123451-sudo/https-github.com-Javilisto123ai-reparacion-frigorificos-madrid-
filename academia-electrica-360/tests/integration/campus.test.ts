// Pruebas de integración contra PostgreSQL (requiere `npm run db:reset` previo).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { q, one } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { submitAttempt, questionsFor } from "@/lib/quiz";
import { lessonState, markClassViewed, issueLessonCertificate, issueCourseCertificate, totalXp, awardXp } from "@/lib/progress";
import { processHotmartEvent } from "@/lib/hotmart/process";
import type { SessionUser } from "@/lib/auth";

const EMAIL = `itest-${Date.now()}@academia360.test`;
let user: SessionUser; let lessonId: number; let courseId: number; let actId: number; let examId: number;

async function correctAnswers(quizId: number) {
  const out: Record<string, any> = {};
  for (const qq of await questionsFor(quizId)) {
    const s: any = qq.solution;
    out[String(qq.id)] = qq.type === "mcq" || qq.type === "case" || qq.type === "tf" ? s.correct
      : qq.type === "match" ? s.pairs : qq.type === "identify" ? s.answers
      : qq.type === "order" ? s.order : qq.type === "fill" ? s.answers : String(s.value);
  }
  return out;
}

beforeAll(async () => {
  const row = await one<any>("INSERT INTO users(name,email,password_hash,role,level) VALUES ('Alumno de pruebas',$1,$2,'alumno','principiante') RETURNING id,name,email,role", [EMAIL, await hashPassword("Prueba12345")]);
  user = { id: row.id, name: row.name, email: row.email, role: "alumno" } as SessionUser;
  const l = await one<any>("SELECT l.id, m.course_id FROM lessons l JOIN modules m ON m.id=l.module_id WHERE l.status='published' ORDER BY l.id LIMIT 1");
  lessonId = l.id; courseId = l.course_id;
  actId = (await one<any>("SELECT id FROM quizzes WHERE lesson_id=$1 AND kind='activity'", [lessonId]))!.id;
  examId = (await one<any>("SELECT id FROM quizzes WHERE lesson_id=$1 AND kind='exam'", [lessonId]))!.id;
});
afterAll(async () => { await q("DELETE FROM users WHERE email=$1", [EMAIL]); await q("DELETE FROM purchases WHERE email=$1", [EMAIL]); await q("DELETE FROM hotmart_events WHERE is_test AND payload::text LIKE '%itest-%'"); });

describe("acceso y evaluación", () => {
  it("sin matrícula no se puede entregar un examen", async () => {
    const r = await submitAttempt(user, examId, {});
    expect(r.ok).toBe(false);
  });
  it("la compra de prueba matricula al alumno (idempotente) y la devolución retira el acceso", async () => {
    await q("UPDATE courses SET hotmart_product_id='TEST-PRODUCT' WHERE id=$1 AND hotmart_product_id IS NULL", [courseId]);
    const pid = (await one<any>("SELECT hotmart_product_id AS p FROM courses WHERE id=$1", [courseId]))!.p;
    const ev = (type: string, id: string) => ({ id, event: type, data: { product: { id: pid }, buyer: { email: EMAIL, name: "Alumno" }, purchase: { transaction: "HPTEST-" + EMAIL, price: { value: 39, currency_value: "EUR" } } } });
    const a = await processHotmartEvent(ev("PURCHASE_APPROVED", "itest-1-" + EMAIL), { isTest: true });
    expect(a.status).toBe("processed");
    expect((await one<any>("SELECT status FROM enrollments WHERE user_id=$1 AND course_id=$2", [user.id, courseId]))?.status).toBe("active");
    expect((await processHotmartEvent(ev("PURCHASE_APPROVED", "itest-1-" + EMAIL), { isTest: true })).status).toBe("duplicate");
    expect((await processHotmartEvent(ev("PURCHASE_REFUNDED", "itest-2-" + EMAIL), { isTest: true })).status).toBe("processed");
    expect((await one<any>("SELECT status FROM enrollments WHERE user_id=$1 AND course_id=$2", [user.id, courseId]))?.status).toBe("revoked");
    await processHotmartEvent(ev("PURCHASE_APPROVED", "itest-3-" + EMAIL), { isTest: true });
    expect((await one<any>("SELECT status FROM enrollments WHERE user_id=$1 AND course_id=$2", [user.id, courseId]))?.status).toBe("active");
  });
  it("una compra no pisa una matrícula concedida por el administrador (ni un reembolso la revoca)", async () => {
    const other = await one<any>("INSERT INTO users(name,email,password_hash,role) VALUES ('Admin-enr',$1,'x','alumno') RETURNING id", ["adm-" + EMAIL]);
    await q("INSERT INTO enrollments(user_id,course_id,status,source) VALUES ($1,$2,'active','admin')", [other.id, courseId]);
    const ev = (t: string, id: string) => ({ id, event: t, data: { product: { id: "TEST-PRODUCT" }, buyer: { email: "adm-" + EMAIL, name: "X" }, purchase: { transaction: "HPADM-" + EMAIL, price: { value: 39, currency_value: "EUR" } } } });
    await processHotmartEvent(ev("PURCHASE_APPROVED", "itest-a1-" + EMAIL), { isTest: true });
    await processHotmartEvent(ev("PURCHASE_REFUNDED", "itest-a2-" + EMAIL), { isTest: true });
    expect((await one<any>("SELECT status, source FROM enrollments WHERE user_id=$1", [other.id]))).toMatchObject({ status: "active", source: "admin" });
    await q("DELETE FROM purchases WHERE email=$1", ["adm-" + EMAIL]); await q("DELETE FROM users WHERE id=$1", [other.id]);
  });
  it("un intento incorrecto se registra pero no completa la lección ni da certificado", async () => {
    const r = await submitAttempt(user, examId, {});
    expect(r.ok && r.result.passed).toBe(false);
    expect((await lessonState(user.id, lessonId)).completedAt).toBeNull();
    expect(await issueLessonCertificate(user.id, lessonId)).toBeNull();
  });
  it("abrir la lección no basta: faltan actividad y examen", async () => {
    await markClassViewed(user.id, lessonId);
    const st = await lessonState(user.id, lessonId);
    expect(st.classViewed).toBe(true);
    expect(st.completedAt).toBeNull();
  });
  it("actividad + examen correctos completan la lección y permiten certificado verificable", async () => {
    const act = await submitAttempt(user, actId, await correctAnswers(actId));
    expect(act.ok && act.result.passed).toBe(true);
    const ex = await submitAttempt(user, examId, await correctAnswers(examId));
    expect(ex.ok && ex.result.percent).toBe(100);
    expect((await lessonState(user.id, lessonId)).completedAt).not.toBeNull();
    const c = await issueLessonCertificate(user.id, lessonId);
    expect(c).toMatch(/^AE360-/);
    expect(await issueLessonCertificate(user.id, lessonId)).toBe(c);
    expect(await totalXp(user.id)).toBeGreaterThan(0);
  });
  it("los intentos tienen límite (3 en el examen)", async () => {
    const r = await submitAttempt(user, examId, {});
    expect(r.ok).toBe(true); // 3.er intento
    const r4 = await submitAttempt(user, examId, {});
    expect(r4.ok).toBe(false);
  });
  it("el certificado de curso no se concede con 1 de 26 lecciones publicadas", async () => {
    expect(await issueCourseCertificate(user.id, courseId)).toBeNull();
  });
  it("la XP es idempotente por referencia", async () => {
    expect(await awardXp(user.id, "x", "ref-unica", 5)).toBe(true);
    expect(await awardXp(user.id, "x", "ref-unica", 5)).toBe(false);
  });
});
