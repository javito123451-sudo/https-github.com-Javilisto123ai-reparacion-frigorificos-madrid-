import Link from "next/link";
import { requirePageUser } from "@/lib/auth";
import { continueLesson, courseProgress, getCourse, getLesson } from "@/lib/data";
import { gamificationState } from "@/lib/gamification";
import { hasCourseAccess } from "@/lib/auth";
import { PlayCircle, Trophy, Flame, Target } from "lucide-react";

export const metadata = { title: "Inicio" };
export default async function CampusHome({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requirePageUser();
  const sp = await searchParams;
  const course = await getCourse();
  const access = course ? await hasCourseAccess(user, course.id) : false;
  const prog = course && access ? await courseProgress(course.id, user.id) : null;
  const next = course && access ? await continueLesson(course.id, user.id) : null;
  const lesson = next ? await getLesson(next) : null;
  const g = await gamificationState(user.id);
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {sp.error === "permiso" && <p role="alert" className="rounded bg-red-50 p-3 font-semibold text-red-700">No tienes permiso para acceder a esa sección.</p>}
      <h1 className="text-3xl font-extrabold">Hola, {user.name.split(" ")[0]} 👷</h1>
      {!access && (
        <div className="card border-[#F29B38] bg-amber-50">
          <h2 className="font-extrabold">Aún no tienes acceso al curso</h2>
          <p className="mt-1 text-sm text-slate-700">Tu cuenta está creada, pero no hay una matrícula activa. Si has comprado el curso en Hotmart con este mismo correo, el acceso se activa automáticamente al confirmarse la compra. Si crees que es un error, contacta con soporte.</p>
        </div>
      )}
      {access && course && (
        <section className="card bg-[#182B3A] text-white">
          <p className="text-sm font-bold uppercase tracking-widest text-[#F29B38]">Continuar aprendiendo</p>
          <h2 className="mt-1 text-2xl font-extrabold">{lesson ? lesson.title : "¡Has completado todas las lecciones disponibles!"}</h2>
          {lesson && <p className="text-sm text-slate-300">Módulo {lesson.module_position} · {lesson.module_title}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            {lesson && <Link href={`/campus/leccion/${lesson.id}`} className="btn btn-primary"><PlayCircle size={18} />Continuar</Link>}
            <div className="min-w-[220px] flex-1">
              <div className="flex justify-between text-xs text-slate-300"><span>Progreso del curso (lecciones publicadas)</span><span>{prog?.done}/{prog?.total} · {prog?.pct}%</span></div>
              <div className="mt-1 h-2.5 rounded-full bg-white/20"><div className="h-2.5 rounded-full bg-[#F29B38]" style={{ width: `${prog?.pct ?? 0}%` }} /></div>
            </div>
          </div>
        </section>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card"><Trophy className="text-[#F29B38]" /><p className="mt-2 text-3xl font-extrabold">{g.points}</p><p className="text-sm text-slate-600">puntos · nivel {g.level.n}: <b>{g.level.name}</b></p>{g.level.next && <p className="mt-1 text-xs text-slate-500">Te faltan {g.level.toNext} para «{g.level.next.name}»</p>}</div>
        <div className="card"><Flame className="text-[#F29B38]" /><p className="mt-2 text-3xl font-extrabold">{g.badges.filter((b) => b.earned).length}/{g.badges.length}</p><p className="text-sm text-slate-600">insignias conseguidas</p></div>
        <div className="card"><Target className="text-[#F29B38]" /><p className="mt-2 text-3xl font-extrabold">{g.challenges.filter((c) => c.done).length}/{g.challenges.length}</p><p className="text-sm text-slate-600">retos completados</p></div>
      </div>
      <section className="card">
        <h2 className="text-lg font-extrabold">Retos</h2>
        <ul className="mt-3 space-y-2">{g.challenges.map((c) => (<li key={c.key} className="flex items-center gap-2 text-sm"><span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${c.done ? "bg-emerald-500 text-white" : "bg-slate-200"}`}>{c.done ? "✓" : ""}</span><span className={c.done ? "line-through text-slate-500" : ""}>{c.title}</span></li>))}</ul>
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <Link href="/campus/laboratorio" className="card hover:border-[#F29B38]"><h3 className="font-extrabold">🧪 Laboratorio virtual</h3><p className="text-sm text-slate-600">Monta un tabique, compara trasdosados, estudia un techo y calcula materiales.</p></Link>
        <Link href="/campus/biblioteca" className="card hover:border-[#F29B38]"><h3 className="font-extrabold">📚 Biblioteca</h3><p className="text-sm text-slate-600">Manual, presentación, glosario y fichas de sistema.</p></Link>
      </section>
    </div>
  );
}
