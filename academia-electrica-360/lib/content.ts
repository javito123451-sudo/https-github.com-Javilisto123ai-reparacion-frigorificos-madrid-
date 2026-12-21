import "server-only";
import { q, one } from "./db";

export interface CourseRow { id: number; slug: string; title: string; summary: string; level: string; price_cents: number; currency: string; published: boolean; department_id: number | null; hotmart_product_id: string | null; final_exam_pass_percent: number }
export interface ModuleRow { id: number; course_id: number; title: string; summary: string; position: number; published: boolean }
export interface LessonRow {
  id: number; module_id: number; slug: string; title: string; position: number; status: "pending" | "draft" | "published";
  duration_min: number; objectives: string[]; content_md: string; video_url: string | null; video_file: string | null;
  slides: any[]; glossary: { term: string; definition: string }[];
}

export const listDepartments = () => q("SELECT * FROM departments ORDER BY position");

export async function courseBySlug(slug: string): Promise<CourseRow | null> {
  return one<CourseRow>("SELECT * FROM courses WHERE slug=$1", [slug]);
}

export interface CourseTree extends CourseRow { modules: (ModuleRow & { lessons: LessonRow[] })[] }
export async function courseTree(courseId: number, includeUnpublished = false): Promise<CourseTree | null> {
  const c = await one<CourseRow>("SELECT * FROM courses WHERE id=$1", [courseId]);
  if (!c) return null;
  const mods = await q<ModuleRow>("SELECT * FROM modules WHERE course_id=$1 ORDER BY position", [courseId]);
  const lessons = await q<LessonRow>(
    `SELECT l.id,l.module_id,l.slug,l.title,l.position,l.status,l.duration_min,l.objectives,'' AS content_md,l.video_url,l.video_file,'[]'::jsonb AS slides,'[]'::jsonb AS glossary
     FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=$1 ORDER BY l.position`, [courseId]);
  return { ...c, modules: mods.filter((m) => includeUnpublished || m.published || true).map((m) => ({ ...m, lessons: lessons.filter((l) => l.module_id === m.id) })) };
}

export async function lessonFull(courseSlug: string, lessonSlug: string) {
  return one<LessonRow & { module_title: string; course_id: number; course_title: string; course_slug: string; module_position: number }>(
    `SELECT l.*, m.title AS module_title, m.position AS module_position, c.id AS course_id, c.title AS course_title, c.slug AS course_slug
     FROM lessons l JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id
     WHERE c.slug=$1 AND l.slug=$2`, [courseSlug, lessonSlug]);
}

/** Lección siguiente PUBLICADA dentro del mismo curso (orden módulo → posición). */
export async function nextPublishedLesson(courseId: number, lessonId: number) {
  const all = await q<{ id: number; slug: string; title: string; status: string }>(
    `SELECT l.id,l.slug,l.title,l.status FROM lessons l JOIN modules m ON m.id=l.module_id WHERE m.course_id=$1 ORDER BY m.position,l.position`, [courseId]);
  const i = all.findIndex((l) => l.id === lessonId);
  const next = all[i + 1];
  return { next: next ?? null, nextPublished: all.slice(i + 1).find((l) => l.status === "published") ?? null };
}

export async function isEnrolled(userId: number, courseId: number) {
  const r = await one("SELECT 1 FROM enrollments WHERE user_id=$1 AND course_id=$2 AND status='active'", [userId, courseId]);
  return !!r;
}

export async function lessonQuizzes(lessonId: number) {
  return q<{ id: number; kind: "activity" | "exam"; title: string; intro: string; pass_percent: number; max_attempts: number; published: boolean }>(
    "SELECT id,kind,title,intro,pass_percent,max_attempts,published FROM quizzes WHERE lesson_id=$1 ORDER BY kind", [lessonId]);
}
