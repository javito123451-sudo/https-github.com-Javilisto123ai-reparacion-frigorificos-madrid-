"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { simulateWithBurn, type Circuit, type CircuitComponent, type ComponentKind } from "@/simuladores/circuit";
import { fmt } from "@/simuladores/ohm";
import { SymbolInner, NAMES } from "./Symbols";
import { Challenge } from "./Challenge";
import { CHALLENGES } from "@/lib/challenges";
import { Icon } from "@/components/Icon";

interface Item extends CircuitComponent { x: number; y: number }
const W = 760, H = 440, HALF = 30;
const PREFIX: Record<ComponentKind, string> = { battery: "B", switch: "S", bulb: "L", resistor: "R" };
const BATT = [3, 6, 9, 12], OHMS = [6, 12, 24, 47, 100, 220];

const preset = (): { items: Item[]; wires: { from: string; to: string }[] } => ({
  items: [
    { id: "B1", kind: "battery", value: 6, x: 140, y: 230 },
    { id: "S1", kind: "switch", value: 0, closed: false, x: 380, y: 90 },
    { id: "L1", kind: "bulb", value: 6, watts: 3, x: 620, y: 230 },
  ],
  wires: [{ from: "B1.a", to: "S1.a" }, { from: "S1.b", to: "L1.a" }, { from: "L1.b", to: "B1.b" }],
});

const term = (it: Item, side: "a" | "b") => ({ x: it.x + (side === "a" ? -HALF : HALF), y: it.y + (it.kind === "switch" ? 2 : 0) });

export function CircuitLab({ completed }: { completed: string[] }) {
  const init = useMemo(preset, []);
  const [items, setItems] = useState<Item[]>(init.items);
  const [wires, setWires] = useState(init.wires);
  const [burnt, setBurnt] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<string | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const drag = useRef<{ id: string; dx: number; dy: number; moved: boolean } | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  const circuit: Circuit = useMemo(() => ({ components: items.map(({ x, y, ...c }) => c), wires }), [items, wires]);
  const { result, burnt: allBurnt } = useMemo(() => simulateWithBurn(circuit, burnt), [circuit, burnt]);
  // Las bombillas fundidas se recuerdan (hasta reponerlas) para que no "resuciten" al bajar la tensión
  useEffect(() => { if (allBurnt.size !== burnt.size) setBurnt(new Set(allBurnt)); }, [allBurnt, burnt]);

  const pt = (e: React.PointerEvent) => { const r = svg.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; };
  const add = (kind: ComponentKind, value: number) => {
    const n = items.filter((i) => i.kind === kind).length + 1;
    let id = `${PREFIX[kind]}${n}`; while (items.some((i) => i.id === id)) id = `${PREFIX[kind]}${Number(id.slice(1)) + 1}`;
    const slot = items.length; const x = 130 + (slot % 5) * 125, y = 160 + Math.floor(slot / 5) * 110;
    setItems([...items, { id, kind, value, watts: kind === "bulb" ? 3 : undefined, closed: kind === "switch" ? true : undefined, x, y }]);
  };
  const remove = (id: string) => { setItems(items.filter((i) => i.id !== id)); setWires(wires.filter((w) => !w.from.startsWith(id + ".") && !w.to.startsWith(id + "."))); setSel(null); };
  const clickTerminal = (t: string) => {
    if (!pending) return setPending(t);
    if (pending === t) return setPending(null);
    if (!wires.some((w) => (w.from === pending && w.to === t) || (w.from === t && w.to === pending))) setWires([...wires, { from: pending, to: t }]);
    setPending(null);
  };
  const onDown = (e: React.PointerEvent, it: Item) => { const p = pt(e); drag.current = { id: it.id, dx: p.x - it.x, dy: p.y - it.y, moved: false }; (e.target as Element).setPointerCapture?.(e.pointerId); };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return; const p = pt(e);
    const nx = Math.max(50, Math.min(W - 50, p.x - d.dx)), ny = Math.max(40, Math.min(H - 40, p.y - d.dy));
    if (Math.abs(nx - items.find((i) => i.id === d.id)!.x) + Math.abs(ny - items.find((i) => i.id === d.id)!.y) > 3) d.moved = true;
    setItems((arr) => arr.map((i) => (i.id === d.id ? { ...i, x: Math.round(nx / 10) * 10, y: Math.round(ny / 10) * 10 } : i)));
  };
  const onUp = (it: Item) => {
    const d = drag.current; drag.current = null;
    if (d && !d.moved) { if (it.kind === "switch") setItems((arr) => arr.map((i) => (i.id === it.id ? { ...i, closed: !i.closed } : i))); setSel(it.id); }
  };
  const setVal = (id: string, v: number) => setItems((arr) => arr.map((i) => (i.id === id ? { ...i, value: v } : i)));
  const flowing = (a: string, b: string) => { const ca = result.components[a.split(".")[0]], cb = result.components[b.split(".")[0]]; return !!ca && !!cb && Math.max(Math.abs(ca.current), Math.abs(cb.current)) > 1e-4 && ca.conducting !== false; };
  const selected = items.find((i) => i.id === sel);
  const bulbs = items.filter((i) => i.kind === "bulb");
  const lit = bulbs.some((b) => (result.components[b.id]?.brightness ?? 0) > 0.05);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Añadir componentes">
        <span className="text-sm font-semibold text-navy">Añadir:</span>
        <label className="flex items-center gap-1"><button className="btn-ghost" onClick={() => add("battery", Number((document.getElementById("bv") as HTMLSelectElement).value))}><Icon name="plus" size={14} />Batería</button>
          <select id="bv" aria-label="Tensión de la batería" className="input !w-auto !py-2" defaultValue={6}>{BATT.map((v) => <option key={v} value={v}>{v} V</option>)}</select></label>
        <button className="btn-ghost" onClick={() => add("switch", 0)}><Icon name="plus" size={14} />Interruptor</button>
        <button className="btn-ghost" onClick={() => add("bulb", 6)}><Icon name="plus" size={14} />Bombilla 6 V / 3 W</button>
        <label className="flex items-center gap-1"><button className="btn-ghost" onClick={() => add("resistor", Number((document.getElementById("rv") as HTMLSelectElement).value))}><Icon name="plus" size={14} />Resistencia</button>
          <select id="rv" aria-label="Valor de la resistencia" className="input !w-auto !py-2" defaultValue={12}>{OHMS.map((v) => <option key={v} value={v}>{v} Ω</option>)}</select></label>
        <span className="mx-1 hidden h-6 w-px bg-navy/20 sm:block" />
        <button className="btn-ghost" onClick={() => { const p = preset(); setItems(p.items); setWires(p.wires); setBurnt(new Set()); setPending(null); setSel(null); }}>Ejemplo básico</button>
        <button className="btn-ghost" onClick={() => { setItems([]); setWires([]); setBurnt(new Set()); setSel(null); setPending(null); }}>Vaciar</button>
        {burnt.size > 0 && <button className="btn-gold" onClick={() => setBurnt(new Set())}>Reponer bombillas</button>}
      </div>
      <p className="text-xs text-slate">Arrastra los componentes. Para conectar, pulsa un terminal (círculo) y luego otro. Pulsa un cable para borrarlo. Pulsa el interruptor para abrirlo o cerrarlo.</p>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-navy/15 bg-white" style={{ backgroundImage: "radial-gradient(#dfe7f2 1px, transparent 1px)", backgroundSize: "20px 20px" }}>
            <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="w-full touch-none select-none" role="application" aria-label="Lienzo del circuito" onPointerMove={onMove} onPointerUp={() => (drag.current = null)}>
              <style>{`@keyframes flow{to{stroke-dashoffset:-24}} .flow{animation:flow .6s linear infinite}`}</style>
              {wires.map((w, k) => {
                const ia = items.find((i) => i.id === w.from.split(".")[0]), ib = items.find((i) => i.id === w.to.split(".")[0]);
                if (!ia || !ib) return null;
                const a = term(ia, w.from.endsWith(".a") ? "a" : "b"), b = term(ib, w.to.endsWith(".a") ? "a" : "b");
                const on = flowing(w.from, w.to); const mx = (a.x + b.x) / 2;
                const d = `M${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
                return (<g key={k} onClick={() => setWires(wires.filter((_, j) => j !== k))} className="cursor-pointer" role="button" aria-label={`Borrar cable ${w.from} a ${w.to}`}>
                  <path d={d} stroke="transparent" strokeWidth="14" fill="none" /><path d={d} stroke={on ? "#E0A800" : "#102B4E"} strokeWidth="4" fill="none" strokeLinecap="round" />
                  {on && <path d={d} stroke="#fff" strokeWidth="2" fill="none" strokeDasharray="4 8" className="flow" />}</g>);
              })}
              {items.map((it) => {
                const r = result.components[it.id];
                return (<g key={it.id}>
                  <g transform={`translate(${it.x - 32} ${it.y - 32})`} onPointerDown={(e) => onDown(e, it)} onPointerUp={() => onUp(it)} className="cursor-grab active:cursor-grabbing" role="button" aria-label={`${NAMES[it.kind]} ${it.id}`}>
                    <rect x="-2" y="-8" width="68" height="76" rx="10" fill={sel === it.id ? "rgba(216,182,106,.25)" : "transparent"} stroke={sel === it.id ? "#D8B66A" : "transparent"} />
                    <SymbolInner kind={it.kind} lit={r?.brightness ?? 0} closed={it.closed} burnt={r?.burnt} /></g>
                  <text x={it.x} y={it.y + 52} textAnchor="middle" fontSize="12" fontWeight="700" fill="#102B4E">{it.id}{it.kind === "battery" ? ` · ${it.value} V` : it.kind === "resistor" ? ` · ${it.value} Ω` : it.kind === "bulb" ? " · 6 V/3 W" : it.closed ? " · cerrado" : " · abierto"}</text>
                  {r && it.kind !== "battery" && Math.abs(r.current) > 1e-4 && <text x={it.x} y={it.y - 42} textAnchor="middle" fontSize="11" fill="#65758B">{fmt(Math.abs(r.current))} A</text>}
                  {(["a", "b"] as const).map((s) => { const t = term(it, s); const id = `${it.id}.${s}`; return <circle key={s} cx={t.x} cy={t.y} r="8" fill={pending === id ? "#D8B66A" : "#fff"} stroke="#102B4E" strokeWidth="2.5" className="cursor-crosshair" role="button" aria-label={`Terminal ${s === "a" ? "izquierdo" : "derecho"} de ${it.id}`} onClick={(e) => { e.stopPropagation(); clickTerminal(id); }} />; })}
                </g>);
              })}
              {items.length === 0 && <text x={W / 2} y={H / 2} textAnchor="middle" fill="#65758B" fontSize="16">Lienzo vacío: añade componentes o carga el ejemplo básico</text>}
            </svg>
          </div>
        </div>
        <aside className="space-y-3" aria-live="polite">
          <div className={`rounded-xl p-4 text-white ${result.closedLoop ? "bg-ok" : "bg-slate"}`}><div className="text-xs uppercase tracking-widest opacity-80">Estado del circuito</div><div className="text-xl font-extrabold">{result.closedLoop ? "CERRADO · circula corriente" : "ABIERTO · sin corriente"}</div>
            <div className="mt-1 text-sm">{bulbs.length ? (lit ? "💡 La bombilla luce" : burnt.size ? "La bombilla está fundida (virtual)" : "La bombilla no luce") : "Sin bombillas"}</div></div>
          <div className="card !p-4 text-sm"><h3 className="mb-2 font-bold text-navy">Explicación</h3><ul className="list-disc space-y-1 pl-5 text-slate">{result.notes.map((n, i) => <li key={i}>{n}</li>)}</ul></div>
          <div className="card !p-4 text-sm"><h3 className="mb-2 font-bold text-navy">Medidas</h3>
            {items.length === 0 ? <p className="text-slate">—</p> : <table className="w-full text-xs"><thead><tr className="text-left text-slate"><th>Comp.</th><th>V</th><th>I</th><th>P</th></tr></thead><tbody>{items.map((i) => { const r = result.components[i.id]; return <tr key={i.id} className="border-t border-navy/10"><td className="py-1 font-semibold">{i.id}</td><td>{fmt(Math.abs(r?.voltage ?? 0), 3)} V</td><td>{fmt(Math.abs(r?.current ?? 0), 3)} A</td><td>{fmt(Math.abs(r?.power ?? 0), 3)} W</td></tr>; })}</tbody></table>}</div>
          {selected && <div className="card !p-4 text-sm"><h3 className="mb-2 font-bold text-navy">{NAMES[selected.kind]} {selected.id}</h3>
            {selected.kind === "battery" && <label className="block">Tensión<select className="input mt-1" value={selected.value} onChange={(e) => setVal(selected.id, Number(e.target.value))}>{BATT.map((v) => <option key={v} value={v}>{v} V</option>)}</select></label>}
            {selected.kind === "resistor" && <label className="block">Resistencia<select className="input mt-1" value={selected.value} onChange={(e) => setVal(selected.id, Number(e.target.value))}>{OHMS.map((v) => <option key={v} value={v}>{v} Ω</option>)}</select></label>}
            {selected.kind === "switch" && <button className="btn-ghost" onClick={() => setItems(items.map((i) => (i.id === selected.id ? { ...i, closed: !i.closed } : i)))}>{selected.closed ? "Abrir" : "Cerrar"} interruptor</button>}
            <button className="btn-danger mt-2" onClick={() => remove(selected.id)}><Icon name="trash" size={14} />Eliminar</button></div>}
        </aside>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        {CHALLENGES.filter((c) => c.sim === "basico").map((c) => <Challenge key={c.id} id={c.id} title={c.title} text={c.text} done={completed.includes(c.id)} getPayload={() => ({ circuit })} />)}
      </div>
    </div>
  );
}
