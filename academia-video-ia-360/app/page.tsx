import Link from "next/link";
import { Logo } from "@/components/Logo";
import { NoiseHero } from "@/components/NoiseHero";
import { SceneSketch } from "@/components/SceneSketch";
import { Cover } from "@/components/Cover";
import { ELEMENTS } from "@/lib/elements";
import { q } from "@/lib/db";
import { getUser } from "@/lib/session";
import { isTestMode, hotmartConfig } from "@/lib/hotmart";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getUser();
  const courses = await q("SELECT slug, title, level_label, summary, status, price_eur, price_note FROM courses ORDER BY position");
  const first = courses[0];
  const cfg = hotmartConfig();
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
        <Link href="/" aria-label="Academia Vídeo IA 360, inicio"><Logo size={32} /></Link>
        <nav className="flex items-center gap-2" aria-label="Principal">
          {user ? <Link href="/campus" className="btn btn-primary btn-sm">Ir al campus</Link> : <><Link href="/entrar" className="btn btn-sm">Entrar</Link><Link href="/registro" className="btn btn-primary btn-sm">Crear cuenta</Link></>}
        </nav>
      </header>
      <main id="main">
        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-6 lg:grid-cols-2 lg:pt-12">
          <div>
            <p className="chip chip-cyan mb-4"><span className="rec">Nuevo</span> Campus de vídeo con IA</p>
            <h1 className="text-4xl font-bold leading-tight sm:text-6xl">Imagina.<br /><span className="text-cyan">Describe.</span><br />Crea vídeo con IA.</h1>
            <p className="mt-5 max-w-xl text-lg text-ink2">Aprende el método para pedirle a una IA el vídeo que imaginas. Sin tecnicismos, con un laboratorio donde practicas de verdad y una ruleta de retos para entrenar jugando.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={user ? "/campus" : "/registro"} className="btn btn-primary">{user ? "Ir al campus" : "Empezar ahora"}</Link>
              <a href="#temario" className="btn">Ver el temario</a>
            </div>
            {isTestMode() && <p className="mt-4 text-sm text-ink2"><span className="chip chip-coral mr-2">Modo de pruebas</span>Todavía no hay venta activa: el registro da acceso de prueba a la lección 1.</p>}
          </div>
          <NoiseHero />
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10" aria-labelledby="metodo">
          <h2 id="metodo" className="text-3xl font-bold">El método: siete elementos</h2>
          <p className="mt-2 max-w-2xl text-ink2">Las herramientas cambian cada pocos meses; el método no. Con estos siete elementos escribirás prompts que funcionan en cualquiera.</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {ELEMENTS.map((e, i) => <li key={e.id} className="panel p-3"><span className="font-display text-cyan">{String(i + 1).padStart(2, "0")}</span><p className="font-display text-lg font-semibold">{e.label}</p><p className="text-xs text-ink2">{e.help}</p></li>)}
          </ul>
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-2">
          <SceneSketch sujeto="zorro" accion="caminar" escenario="bosque" luz="amanecer" plano="medio" movimiento="travelling" estilo="animacion3d" sonido="ambiente" id="home" />
          <div>
            <h2 className="text-3xl font-bold">Un laboratorio, no una presentación</h2>
            <ul className="mt-4 space-y-3 text-ink2">
              <li><b className="text-ink">Constructor de prompts:</b> eliges las piezas y un boceto animado cambia al instante.</li>
              <li><b className="text-ink">Revisor:</b> pega tu prompt y te dice qué elementos faltan.</li>
              <li><b className="text-ink">Calculadora de créditos:</b> cuántos vídeos salen con tu plan.</li>
              <li><b className="text-ink">Guion por clips:</b> tu personaje se añade solo a todos los prompts.</li>
              <li><b className="text-ink">Ruleta de retos:</b> ocho casillas, puntos, rachas, rangos y cartas con prompts secretos.</li>
            </ul>
            <p className="mt-3 text-xs text-ink2">El boceto es un dibujo animado para entender cada decisión; no es un vídeo generado con IA.</p>
          </div>
        </section>

        <section id="temario" className="mx-auto max-w-6xl px-4 py-10" aria-labelledby="temario-h">
          <h2 id="temario-h" className="text-3xl font-bold">Temario</h2>
          <p className="mt-2 text-ink2">Cinco niveles y un proyecto final. Se publican a medida que se producen; lo que aún no está listo se marca como «Pendiente de producción».</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <li key={c.slug} className="panel overflow-hidden">
                <Cover seed={c.slug} label={c.level_label} pending={c.status !== "active"} className="aspect-video w-full" />
                <div className="p-4"><div className="mb-2 flex items-center gap-2"><span className={`chip ${c.status === "active" ? "chip-ok" : ""}`}>{c.status === "active" ? "Disponible" : "Pendiente de producción"}</span></div>
                  <h3 className="text-lg font-semibold">{c.title}</h3><p className="mt-1 text-sm text-ink2">{c.summary}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="panel vf grid items-center gap-6 p-6 sm:grid-cols-[1fr_auto]">
            <div><h2 className="text-2xl font-bold">{first.title}</h2><p className="text-ink2">{first.summary}</p>
              <p className="mt-2 text-sm text-ink2">{first.price_eur !== null ? <>Precio de referencia: <b className="text-ink">{Number(first.price_eur).toLocaleString("es-ES")} €</b> (provisional). </> : null}{isTestMode() ? "Aún sin pasarela de pago activa: modo de pruebas." : "Compra a través de Hotmart."}</p></div>
            {isTestMode() || !cfg.checkoutUrl ? <Link href={user ? "/campus" : "/registro"} className="btn btn-primary">Probar la lección 1</Link> : <a href={cfg.checkoutUrl} className="btn btn-primary" rel="noopener">Comprar en Hotmart</a>}
          </div>
        </section>
      </main>
      <footer className="mx-auto max-w-6xl px-4 py-10 text-sm text-ink2">
        <p>Academia Vídeo IA 360 · Formación privada. Los certificados son privados y no tienen validez oficial. No se prometen ingresos ni visitas.</p>
        <p className="mt-1">Los datos de herramientas (precios, créditos, duraciones) se publican con su fuente y fecha de revisión.</p>
      </footer>
    </>
  );
}
