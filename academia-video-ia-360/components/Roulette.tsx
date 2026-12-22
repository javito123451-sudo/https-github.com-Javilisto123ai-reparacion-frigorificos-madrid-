"use client";
import { useEffect, useRef, useState } from "react";
import { call } from "@/lib/client";
import { QuestionInput, initialValue, isAnswered } from "./QuestionInput";
import { SceneSketch } from "./SceneSketch";
import { RANKS } from "@/lib/scoring";

const SLOTS = ["Pregunta rápida", "Verdad o mentira", "Caza el fallo", "Adivina la toma", "Cuentas claras", "Completa el prompt", "Pon en orden", "Premio doble"];
const GRADE: Record<string, any> = { quick: "mcq", truefalse: "tf", gap: "mcq", shot: "mcq", complete: "mcq", credits: "number", order: "order" };

type State = { points: number; streak: number; bestStreak: number; correctTotal: number; answeredTotal: number; rank: { name: string; index: number; next: { name: string; missing: number } | null }; cards: { id: number; position: number; title: string; unlocked: boolean; secret_prompt?: string }[]; nextCardIn: number | null };
type Spin = { spinId: number; slot: number; double: boolean; label: string; resumed: boolean; challenge: { type: string; prompt: string; data: any; extra?: { scene: any } } };
type Result = { correct: boolean; explanation: string; correctAnswer: string; seconds: number; score: { base: number; chain: number; speed: number; multiplier: number; total: number }; points: number; streak: number; rank: { name: string }; rankUp: boolean; unlockedCards: { title: string; secret_prompt: string }[]; double: boolean };

// --- sonido (WebAudio) y confeti ---
let actx: AudioContext | null = null;
function beep(freqs: number[], dur = 0.11, type: OscillatorType = "triangle") {
  try {
    actx ??= new (window.AudioContext || (window as any).webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = actx!.createOscillator(), g = actx!.createGain(); const t = actx!.currentTime + i * dur;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx!.destination); o.start(t); o.stop(t + dur + 0.02);
    });
  } catch { /* sin audio */ }
}
function confetti(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!; canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
  const cols = ["#2DE2E6", "#1F6FD1", "#FF3D5A", "#EAF4FB"];
  const ps = Array.from({ length: 90 }, () => ({ x: canvas.width / 2, y: canvas.height * 0.35, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 11 - 3, s: 4 + Math.random() * 5, c: cols[(Math.random() * 4) | 0], r: Math.random() * 6 }));
  let f = 0;
  const step = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); ps.forEach((p) => { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += 0.2; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }); if (++f < 110) requestAnimationFrame(step); else ctx.clearRect(0, 0, canvas.width, canvas.height); };
  step();
}

function Wheel({ rot, spinning, ms }: { rot: number; spinning: boolean; ms: number }) {
  const R = 150, cx = 160, cy = 160;
  const pt = (a: number, r: number) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      <svg viewBox="0 0 320 320" className="w-full" role="img" aria-label="Ruleta de ocho casillas">
        <g style={{ transform: `rotate(${rot}deg)`, transformOrigin: "160px 160px", transition: spinning ? `transform ${ms}ms cubic-bezier(.12,.7,.1,1)` : "none" }}>
          {SLOTS.map((label, i) => {
            const a0 = i * 45, a1 = a0 + 45; const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R); const [tx, ty] = pt(a0 + 22.5, R * 0.64);
            const dbl = i === 7;
            return (
              <g key={i}>
                <path d={`M${cx} ${cy} L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}Z`} fill={dbl ? "#FF3D5A" : i % 2 ? "#101C2E" : "#0C1626"} stroke="#2B4260" strokeWidth="1.5" />
                <text x={tx} y={ty} fill={dbl ? "#fff" : "#EAF4FB"} fontSize="10.5" fontFamily="Chakra Petch" fontWeight="700" textAnchor="middle" transform={`rotate(${a0 + 22.5 - (a0 + 22.5 > 90 && a0 + 22.5 < 270 ? 180 : 0)} ${tx} ${ty})`}>
                  {label.split(" ").length > 2 ? [label.split(" ").slice(0, 2).join(" "), label.split(" ").slice(2).join(" ")].map((t, j) => <tspan key={j} x={tx} dy={j ? 12 : -4}>{t}</tspan>) : <tspan x={tx}>{label}</tspan>}
                </text>
              </g>
            );
          })}
        </g>
        <circle cx={cx} cy={cy} r={R + 5} fill="none" stroke="#2DE2E6" strokeWidth="2" />
        <circle cx={cx} cy={cy} r="20" fill="#070C15" stroke="#2DE2E6" strokeWidth="2" />
        <path d="M150 168 V152 L170 160Z" transform="translate(-1 0)" fill="#fff" />
        <path d="M160 2 L148 -12 L172 -12Z" transform="translate(0 20)" fill="#FF3D5A" stroke="#fff" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

export function Roulette({ initial }: { initial: State }) {
  const [st, setSt] = useState<State>(initial);
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [spin, setSpin] = useState<Spin | null>(null);
  const [val, setVal] = useState<any>(null);
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [sound, setSound] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const cv = useRef<HTMLCanvasElement>(null);
  const t0 = useRef(0);
  const MS = 4200;

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setSound(localStorage.getItem("avia_sound") !== "off");
  }, []);
  useEffect(() => {
    if (!spin || res || spinning) return;
    t0.current = Date.now(); setElapsed(0);
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - t0.current) / 1000)), 500);
    return () => clearInterval(id);
  }, [spin, res, spinning]);

  const toggleSound = () => { const n = !sound; setSound(n); localStorage.setItem("avia_sound", n ? "on" : "off"); };
  const play = (f: number[], d?: number, t?: OscillatorType) => { if (sound) beep(f, d, t); };

  async function doSpin() {
    setErr(""); setRes(null); setSpin(null); setBusy(true);
    const r = await call<Spin>("/api/roulette/spin", "POST", {});
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "No se pudo girar");
    const sp = r.data as Spin;
    const ch = sp.challenge; const g = GRADE[ch.type];
    const show = () => { setSpin(sp); setVal(initialValue(g, ch.data)); setSpinning(false); };
    if (reduced || sp.resumed) { show(); return; }
    // El servidor decide la casilla; el navegador solo la anima.
    const target = 360 - (sp.slot * 45 + 22.5);
    setRot((prev) => { const base = Math.ceil(prev / 360) * 360; return base + 360 * 5 + target; });
    setSpinning(true); play([330, 392, 523], 0.09, "square");
    setTimeout(() => { show(); play([660], 0.12); }, MS + 100);
  }

  async function submit() {
    if (!spin) return;
    setBusy(true);
    const r = await call<Result>("/api/roulette/answer", "POST", { spinId: spin.spinId, response: val });
    setBusy(false);
    if (!r.ok) return setErr(r.data.error ?? "No se pudo corregir");
    const d = r.data as Result;
    setRes(d);
    setSt((s) => ({ ...s, points: d.points, streak: d.streak, bestStreak: Math.max(s.bestStreak, d.streak), correctTotal: s.correctTotal + (d.correct ? 1 : 0), answeredTotal: s.answeredTotal + 1, rank: { ...s.rank, name: d.rank.name }, cards: s.cards.map((c) => { const u = d.unlockedCards.find((x) => x.title === c.title); return u ? { ...c, unlocked: true, secret_prompt: u.secret_prompt } : c; }) }));
    if (d.correct) { play([523, 659, 784, 1047], 0.1); if (!reduced && cv.current) confetti(cv.current); } else play([220, 175], 0.18, "sawtooth");
    if (d.unlockedCards.length) setTimeout(() => play([784, 988, 1175, 1568], 0.12), 600);
    // refrescar rango y siguiente carta desde el servidor
    call<State>("/api/roulette/state", "GET").then((s) => { if (s.ok) setSt(s.data as State); });
  }

  const rankIdx = st.rank.index ?? RANKS.findIndex((r) => r.name === st.rank.name);
  const cur = RANKS[Math.max(0, RANKS.findIndex((r) => r.name === st.rank.name))], nxt = RANKS[RANKS.findIndex((r) => r.name === st.rank.name) + 1];
  const pct = nxt ? Math.min(100, ((st.points - cur.min) / (nxt.min - cur.min)) * 100) : 100;
  void rankIdx;
  const ch = spin?.challenge;

  return (
    <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <canvas ref={cv} className="pointer-events-none absolute inset-0 z-20 h-full w-full" aria-hidden />
      {/* Panel de estado */}
      <section className="panel vf p-4 sm:p-5 lg:col-start-2 lg:row-start-1" aria-label="Tu marcador">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold text-cyan">Tu marcador</h2>
          <button className="btn btn-sm" onClick={toggleSound} aria-pressed={!sound} data-testid="sound-toggle">{sound ? "🔊 Sonido: sí" : "🔇 Sonido: no"}</button></div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="panel2 p-3"><p className="text-xs uppercase text-ink2">Puntos</p><p className="font-display text-3xl text-cyan" data-testid="points">{st.points}</p></div>
          <div className="panel2 p-3"><p className="text-xs uppercase text-ink2">Racha</p><p className="font-display text-3xl text-coral" data-testid="streak">{st.streak}</p></div>
          <div className="panel2 p-3"><p className="text-xs uppercase text-ink2">Rango</p><p className="font-display text-xl" data-testid="rank">{st.rank.name}</p></div>
        </div>
        <div className="mt-3" aria-label="Progreso hacia el siguiente rango">
          <div className="h-2 bg-panel2"><div className="h-2 bg-cyan transition-all" style={{ width: `${pct}%` }} /></div>
          <p className="mt-1 text-xs text-ink2">{nxt ? `${nxt.min - st.points} puntos para ${nxt.name}` : "Has llegado al rango máximo"} · Mejor racha: {st.bestStreak}</p>
        </div>
        <p className="mt-3 text-xs text-ink2">{st.nextCardIn !== null ? `Te faltan ${st.nextCardIn} aciertos para la próxima carta.` : "Has conseguido las seis cartas."}</p>
      </section>

      {/* Ruleta y reto */}
      <section className="lg:col-start-1 lg:row-span-2 lg:row-start-1" aria-label="Ruleta de retos">
        <Wheel rot={rot} spinning={spinning} ms={MS} />
        <div className="mt-4 text-center">
          <button className="btn btn-primary" onClick={doSpin} disabled={busy || spinning || (!!spin && !res)} data-testid="spin">{spinning ? "Girando…" : spin && !res ? "Contesta el reto" : "Girar la ruleta"}</button>
          <p className="mt-2 text-xs text-ink2">Tiradas gratis e ilimitadas · Sin apuestas ni premios en dinero · Voluntaria (no hace falta para el certificado)</p>
        </div>
        {err && <p role="alert" className="mt-3 text-center text-coral">{err}</p>}

        {spin && ch && !spinning && (
          <div className="panel anim-pop mt-5 p-4 sm:p-5" data-testid="challenge" aria-live="polite">
            <div className="mb-2 flex flex-wrap items-center gap-2"><span className="chip chip-cyan">{spin.label}</span>{spin.double && <span className="chip chip-coral">Vale el doble ×2</span>}
              {!res && <span className="chip ml-auto" aria-label="Tiempo">{elapsed < 15 ? `⏱ ${15 - elapsed}s para +10` : "⏱ sin bonus de rapidez"}</span>}</div>
            <p className="mb-3 text-lg font-semibold">{ch.prompt}</p>
            {ch.extra?.scene && <div className="mb-4 max-w-md"><SceneSketch sujeto={ch.extra.scene.subject} escenario={ch.extra.scene.escenario} luz={ch.extra.scene.luz} plano={ch.extra.scene.plano} animate={false} hud={false} id="shot" /></div>}
            <QuestionInput name="rl" type={GRADE[ch.type]} data={ch.data} value={val} onChange={setVal} disabled={!!res} />
            {!res && <button className="btn btn-primary mt-4" onClick={submit} disabled={busy || !isAnswered(GRADE[ch.type], val)} data-testid="answer">{busy ? "Corrigiendo…" : "Responder"}</button>}
            {res && (
              <div className="mt-4 border-t border-line pt-4" data-testid="roulette-result" role="status">
                <p className={`font-display text-2xl ${res.correct ? "text-ok" : "text-coral"}`}>{res.correct ? "¡Acierto!" : "No ha sido esta vez"}</p>
                {!res.correct && <p className="mt-1 text-sm"><b>Respuesta correcta:</b> {res.correctAnswer}</p>}
                <p className="mt-1 text-ink2">{res.explanation}</p>
                {res.correct ? (
                  <p className="mt-3 text-sm" data-testid="score-detail">
                    <b className="text-cyan">+{res.score.total} puntos</b> = ({res.score.base} base{res.score.chain ? ` + ${res.score.chain} racha` : ""}{res.score.speed ? ` + ${res.score.speed} rapidez (${res.seconds}s)` : ""}){res.score.multiplier > 1 ? " × 2 premio doble" : ""}
                  </p>
                ) : <p className="mt-3 text-sm text-ink2">Fallar no resta puntos: solo reinicia la racha. ¡Gira otra vez!</p>}
                {res.rankUp && <p className="mt-2 font-display text-coral">¡Subes de rango: {res.rank.name}!</p>}
                {res.unlockedCards.map((k) => (
                  <div key={k.title} className="panel2 vf mt-3 p-3" style={{ ["--c" as any]: "#ff3d5a" }}><p className="font-display text-coral">🃏 ¡Carta desbloqueada: {k.title}!</p><p className="mt-1 text-sm">{k.secret_prompt}</p></div>
                ))}
                <button className="btn mt-4" onClick={() => { setSpin(null); setRes(null); }}>Cerrar</button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Cartas */}
      <section className="panel p-4 sm:p-5 lg:col-start-2" aria-label="Colección de cartas">
        <h2 className="mb-1 text-lg font-semibold text-cyan">Colección de cartas</h2>
        <p className="mb-3 text-sm text-ink2">Cada cinco aciertos se abre una carta con un prompt secreto. Hay seis.</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {st.cards.map((c) => (
            <li key={c.id} className={`border p-3 text-sm ${c.unlocked ? "border-cyan/60 bg-panel2" : "border-line opacity-60"}`}>
              <p className="font-display">{c.unlocked ? "🃏 " + c.title : `🔒 Carta ${c.position}`}</p>
              {c.unlocked ? <><p className="mt-1 text-ink2">{c.secret_prompt}</p><button className="btn btn-sm mt-2" onClick={() => navigator.clipboard?.writeText(c.secret_prompt!)}>Copiar</button></> : <p className="mt-1 text-ink2">Se abre a los {c.position * 5} aciertos.</p>}
            </li>
          ))}
        </ul>
        <details className="mt-4 text-sm text-ink2"><summary className="cursor-pointer text-ink">Reglas de puntuación</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5"><li>20 puntos por acierto.</li><li>+5 por cada acierto encadenado (máximo +25).</li><li>+10 si respondes en menos de 15 segundos.</li><li>El premio doble multiplica el total por 2.</li><li>Fallar no resta: solo pone la racha a cero.</li><li>Rangos: Becario 0 · Cámara 150 · Guionista 350 · Director 700 · Productor 1.200.</li><li>Puntos, tiempos y respuestas los decide siempre el servidor.</li></ul></details>
      </section>
    </div>
  );
}
