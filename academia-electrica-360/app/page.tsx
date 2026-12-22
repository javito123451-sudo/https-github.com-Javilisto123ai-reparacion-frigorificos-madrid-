import Link from "next/link";
import { getUser } from "@/lib/auth";
import { listDepartments } from "@/lib/content";
import { Logo } from "@/components/ui";
import { Icon } from "@/components/Icon";

export default async function Home() {
  const user = await getUser();
  const deps = await listDepartments();
  return (
    <div>
      <header className="sticky top-0 z-30 border-b border-navy/10 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/"><Logo height={36} /></Link>
          <nav className="flex items-center gap-2" aria-label="Principal">
            <a href="#cursos" className="hidden px-3 text-sm font-medium text-navy sm:block">Cursos</a>
            <a href="#laboratorio" className="hidden px-3 text-sm font-medium text-navy sm:block">Laboratorio</a>
            {user ? <Link href={user.role === "alumno" ? "/campus" : "/admin"} className="btn-primary">Ir a mi campus</Link> : <>
              <Link href="/login" className="btn-ghost">Entrar</Link>
              <Link href="/registro" className="btn-gold">Crear cuenta</Link></>}
          </nav>
        </div>
      </header>

      <main id="contenido">
        <section className="bg-navy text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:py-24">
            <div>
              <p className="mb-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-widest text-gold">CAMPUS VIRTUAL DE ELECTRICIDAD</p>
              <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">Comprende. Aprende.<br /><span className="text-gold">Domina la electricidad.</span></h1>
              <p className="mt-5 max-w-xl text-lg text-white/75">Aprende desde cero con clases claras, apuntes, manuales, un laboratorio virtual donde experimentar sin riesgo y evaluaciones que se corrigen al instante.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={user ? "/campus" : "/registro"} className="btn-gold px-6 py-3 text-base">{user ? "Continuar aprendiendo" : "Empezar ahora"}<Icon name="arrow" size={18} /></Link>
                <a href="#cursos" className="btn border border-white/30 px-6 py-3 text-base text-white hover:bg-white/10">Ver el curso</a>
              </div>
              <p className="mt-6 text-xs text-white/50">Formación teórica y educativa. No es un centro acreditado ni habilita para trabajar en instalaciones eléctricas.</p>
            </div>
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/illustrations/04-corriente.svg" alt="Circuito eléctrico animado: electrones circulando entre una batería y una bombilla" className="w-full rounded-2xl shadow-2xl ring-1 ring-white/10" />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[["play", "Clases guiadas", "Presentación narrada con ilustraciones y animaciones, apuntes y manual en PDF."],
              ["flask", "Laboratorio virtual", "Monta circuitos, aplica la ley de Ohm y usa un polímetro virtual."],
              ["exam", "Evaluación real", "Ejercicios variados con corrección inmediata, explicaciones y repaso."],
              ["chart", "Progreso verificable", "Avance, notas, insignias y certificado privado al cumplir criterios."]].map(([i, t, d]) => (
              <div key={t} className="card"><div className="mb-3 w-fit rounded-xl bg-navy p-2.5 text-gold"><Icon name={i} /></div><h3 className="font-bold text-navy">{t}</h3><p className="mt-1 text-sm text-slate">{d}</p></div>
            ))}
          </div>
        </section>

        <section id="cursos" className="bg-white py-14">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-3xl font-extrabold text-navy">Primer curso: Electricidad desde cero</h2>
            <div className="mt-2 h-1 w-16 rounded bg-gold" />
            <div className="mt-8 grid gap-8 lg:grid-cols-5">
              <div className="card lg:col-span-3">
                <div className="flex flex-wrap items-center gap-2"><span className="chip">Principiantes absolutos</span><span className="chip">8 módulos · 26 lecciones planificadas</span></div>
                <p className="mt-4 text-slate">Un recorrido del átomo al circuito: qué es la electricidad, magnitudes, ley de Ohm, circuitos en serie y paralelo, corriente continua y alterna, simbología, medición y seguridad básica.</p>
                <div role="note" className="mt-4 rounded-xl border border-gold bg-gold-100 p-4 text-sm text-navy"><strong>Estado de producción (MVP):</strong> el <strong>Módulo 1 «Fundamentos» (4 lecciones)</strong> está completo y es jugable de principio a fin. Las otras 22 lecciones figuran en el temario como <em>pendientes de producción</em> y se irán publicando; el certificado del curso completo se podrá obtener cuando estén todas.</div>
                <div className="mt-5 flex items-end justify-between"><div><div className="text-3xl font-extrabold text-navy">39 €</div><div className="text-xs text-slate">Precio de referencia · acceso vía Hotmart</div></div><Link href="/registro" className="btn-primary">Probar el Módulo 1</Link></div>
              </div>
              <ul className="space-y-2 lg:col-span-2" aria-label="Qué incluye">
                {["Vídeo/clase narrada de 12-15 minutos", "Apuntes y manual descargable en PDF", "Presentación en PowerPoint", "Actividad interactiva de 8 ejercicios", "Examen de 10 preguntas con solucionario docente", "4 simuladores virtuales y retos del laboratorio"].map((t) => (
                  <li key={t} className="flex items-start gap-2 text-sm"><span className="mt-0.5 rounded-full bg-ok p-0.5 text-white"><Icon name="check" size={14} /></span>{t}</li>))}
              </ul>
            </div>
          </div>
        </section>

        <section id="laboratorio" className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-3xl font-extrabold text-navy">Laboratorio virtual</h2>
          <div className="mt-2 h-1 w-16 rounded bg-gold" />
          <p className="mt-4 max-w-3xl text-slate">Cuatro simuladores interactivos con cálculos físicos validados: circuito básico, ley de Ohm, serie y paralelo, y polímetro virtual. Son exclusivamente virtuales y educativos: no enseñan a intervenir instalaciones reales ni sustituyen prácticas supervisadas.</p>
        </section>

        <section className="bg-white py-14">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-3xl font-extrabold text-navy">Los seis departamentos</h2>
            <div className="mt-2 h-1 w-16 rounded bg-gold" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {deps.map((d: any) => (
                <div key={d.id} className={`card ${d.status === "pending" ? "opacity-90" : "ring-2 ring-gold"}`}>
                  <div className="flex items-start justify-between gap-2"><h3 className="font-bold text-navy">{d.title}</h3>
                    <span className={`chip shrink-0 ${d.status === "available" ? "!bg-gold !text-navy" : ""}`}>{d.status === "available" ? "En producción" : "Pendiente de producción"}</span></div>
                  <p className="mt-1 text-sm text-slate">{d.summary}</p>
                </div>))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-navy-800 py-8 text-center text-xs text-white/60">
        <Logo white height={30} />
        <p className="mx-auto mt-4 max-w-2xl px-4">Academia Eléctrica 360 ofrece formación teórica y educativa. No es un centro de formación acreditado, no emite títulos oficiales y no habilita para ejercer profesiones reguladas. · <Link href="/aviso-legal" className="underline">Aviso legal</Link> · <Link href="/privacidad" className="underline">Privacidad</Link> · <Link href="/condiciones" className="underline">Condiciones</Link> · <Link href="/cookies" className="underline">Cookies</Link> · <Link href="/acceso" className="underline">Ya he comprado</Link></p>
      </footer>
    </div>
  );
}
