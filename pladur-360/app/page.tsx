import Link from "next/link";
import { Logo } from "@/components/brand/Brand";
import { getUser } from "@/lib/auth";
import { COURSE, MODULES } from "@/courses/curso";
import { Box, Calculator, Cuboid, ShieldCheck, Award, Layers } from "lucide-react";

export default async function Home() {
  const user = await getUser();
  return (
    <main id="main">
      <header className="bg-[#182B3A]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo height={40} inverse />
          <nav className="flex items-center gap-3">
            {user ? (<Link href="/campus" className="btn btn-primary">Ir al campus</Link>) : (<>
              <Link href="/login" className="text-white font-semibold hover:underline">Entrar</Link>
              <Link href="/registro" className="btn btn-primary">Crear cuenta</Link></>)}
          </nav>
        </div>
      </header>
      <section className="bg-[#182B3A] pb-16 pt-6 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#F29B38]">Formación en construcción en seco</p>
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">Aprende a montar sistemas de placa de yeso laminado <span className="text-[#F29B38]">desde cero</span></h1>
            <p className="mt-4 max-w-xl text-lg text-slate-200">Clases animadas, animaciones 3D técnicas, un laboratorio virtual donde montas tabiques, calculadora de materiales y exámenes con corrección inmediata.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/registro" className="btn btn-primary">Empezar el Módulo 1</Link>
              <Link href="#programa" className="btn btn-ghost">Ver programa</Link>
            </div>
            <p className="mt-4 text-sm text-slate-300">Curso «{COURSE.title}» · precio de referencia {COURSE.priceEur} € (compra a través de Hotmart cuando se publique).</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <ul className="space-y-4 text-slate-100">
              {[[Cuboid, "Animación 3D del montaje de un tabique, escena a escena"], [Box, "Laboratorio virtual: monta, corta y examina las capas"], [Calculator, "Calculadora de materiales con fichas de sistema documentadas"], [ShieldCheck, "Seguridad desde la primera lección"], [Award, "Puntos, insignias, niveles y certificado privado de finalización"]].map(([Icon, t]: any, i) => (
                <li key={i} className="flex items-start gap-3"><Icon className="mt-0.5 shrink-0 text-[#F29B38]" size={22} /><span>{t}</span></li>))}
            </ul>
          </div>
        </div>
      </section>
      <section id="programa" className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-3xl font-extrabold">Programa: 8 módulos</h2>
        <p className="mt-2 max-w-3xl text-slate-600">Publicamos los módulos a medida que se terminan. Ahora mismo están disponibles los módulos 1 a 4; el contenido está pendiente de revisión técnica profesional. Los demás muestran su estructura pero no están abiertos.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {MODULES.map((m, i) => (
            <div key={m.slug} className="card flex gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#182B3A] text-xl font-extrabold text-[#F29B38]">{i + 1}</div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold">{m.title}</h3>
                  <span className={`badge ${m.status === "disponible" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>{m.status === "disponible" ? "Disponible" : "Próximamente"}</span>
                </div>
                <p className="mt-1 text-sm text-slate-600">{m.summary}</p>
                <p className="mt-1 text-xs text-slate-500">{m.lessons.length} lecciones</p>
              </div>
            </div>))}
        </div>
      </section>
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-start gap-3 px-4 py-8 text-sm text-slate-600">
          <Layers className="mt-0.5 shrink-0" size={18} />
          <p>Los contenidos son didácticos y no sustituyen la documentación técnica del fabricante del sistema ni la normativa aplicable. Los certificados son privados de finalización y no constituyen títulos oficiales.</p>
        </div>
      </section>
      <footer className="bg-[#182B3A] py-6 text-center text-sm text-slate-300">© PLADUR 360 · Aprende a construir. Domina cada detalle.</footer>
    </main>
  );
}
