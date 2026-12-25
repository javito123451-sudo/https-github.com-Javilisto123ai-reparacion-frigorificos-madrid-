import { q, q1 } from "./db";
import { rankFor } from "./scoring";
import { getStats } from "./roulette";

export async function coursesWithProgress(userId: number) {
  const courses = await q("SELECT * FROM courses ORDER BY position");
  const lessons = await q(`SELECT l.*, lp.opened_at, lp.activity_passed_at, lp.completed_at,
      (SELECT max(score)::float FROM exam_attempts ea WHERE ea.user_id=$1 AND ea.lesson_id=l.id) AS best_exam
      FROM lessons l LEFT JOIN lesson_progress lp ON lp.lesson_id=l.id AND lp.user_id=$1 ORDER BY l.course_id, l.position`, [userId]);
  const enr = await q("SELECT course_id FROM enrollments WHERE user_id=$1", [userId]);
  return courses.map((c) => ({ ...c, enrolled: enr.some((e) => e.course_id === c.id), lessons: lessons.filter((l) => l.course_id === c.id) }));
}

export async function summary(userId: number) {
  const cs = await coursesWithProgress(userId);
  const dev = cs.flatMap((c) => c.lessons).filter((l) => l.status === "developed");
  const done = dev.filter((l) => l.completed_at).length;
  const stats = await getStats(userId);
  const lab = !!(await q1("SELECT 1 FROM lab_results WHERE user_id=$1 AND kind='builder_complete' LIMIT 1", [userId]));
  return { courses: cs, developed: dev.length, done, pct: dev.length ? Math.round((done / dev.length) * 100) : 0, stats, rank: rankFor(stats.points), lab };
}
