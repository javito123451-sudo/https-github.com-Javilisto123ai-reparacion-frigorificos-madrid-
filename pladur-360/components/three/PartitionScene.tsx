"use client";
import * as THREE from "three";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { COLORS, D, Stage, Tag, cShape, clamp01, uShape, usePlane, CameraRig } from "./common";

export interface PartitionValues {
  room: number;        // 0..1 opacidad de la habitación
  replanteo: number;   // 0..1
  canales: number;     // 0..1
  montantes: number;   // 0..1 fracción de montantes colocados
  aislamiento: number; // 0..1
  placaA: number;      // 0..capas: capas completadas (cara A)
  placaB: number;      // 0..capas
  tornillosA: number;  // 0..1
  tornillosB: number;  // 0..1
  juntas: number;      // 0..1
  acabado: number;     // 0..1
  corte: number;       // 0..1 (0 = sin corte)
}
export const ZERO: PartitionValues = { room: 1, replanteo: 0, canales: 0, montantes: 0, aislamiento: 0, placaA: 0, placaB: 0, tornillosA: 0, tornillosB: 0, juntas: 0, acabado: 0, corte: 0 };

export interface PartitionGeom {
  L: number; H: number; sep: number; boardW: number; screwStep: number; capas: number; nMont: number;
}

export function makeGeom(opts: { L?: number; H?: number; sepMm?: number | null; boardWmm?: number | null; screwMm?: number | null; capas?: number }): PartitionGeom {
  const L = opts.L ?? 3, H = opts.H ?? 2.6;
  const sep = (opts.sepMm ?? 600) / 1000;
  const n = Math.max(2, Math.ceil((L - 0.04) / sep) + 1);
  return { L, H, sep, boardW: (opts.boardWmm ?? 1200) / 1000, screwStep: (opts.screwMm ?? 300) / 1000, capas: opts.capas ?? 1, nMont: n };
}

export function montanteX(g: PartitionGeom, i: number) {
  const x0 = -g.L / 2 + 0.03, x1 = g.L / 2 - 0.03;
  return g.nMont === 1 ? 0 : x0 + ((x1 - x0) * i) / (g.nMont - 1);
}

function Room({ g, opacity }: { g: PartitionGeom; opacity: number }) {
  const o = opacity, W = g.L, Dp = 4.6, H = g.H;
  // Planos de una sola cara orientados hacia el interior: desde fuera de la habitación no tapan la vista («casa de muñecas»).
  const wall = (color: string, a: number) => <meshStandardMaterial color={color} transparent opacity={a} side={THREE.FrontSide} />;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[W + 4, Dp + 2]} /><meshStandardMaterial color={COLORS.suelo} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0005, 0]}><planeGeometry args={[W, Dp]} /><meshStandardMaterial color="#d6d0c4" /></mesh>
      <mesh position={[-W / 2, H / 2, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[Dp, H]} />{wall(COLORS.muro, 0.35 + 0.65 * o)}</mesh>
      <mesh position={[W / 2, H / 2, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[Dp, H]} />{wall(COLORS.muro, 0.35 + 0.65 * o)}</mesh>
      <mesh position={[0, H / 2, -Dp / 2]}><planeGeometry args={[W, H]} />{wall("#e6e9ec", 0.3 + 0.7 * o)}</mesh>
      <mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W, Dp]} />{wall("#ffffff", 0.12 * o)}</mesh>
    </group>
  );
}

/**
 * Tabique PYL paramétrico. Las proporciones son visuales; las separaciones (montantes, tornillos) y el ancho de placa
 * proceden de la ficha del sistema seleccionada (o de valores por defecto de demostración).
 */
export function PartitionModel({ g, v, onPick, selected, labels = true }: {
  g: PartitionGeom; v: PartitionValues; onPick?: (id: string) => void; selected?: string | null; labels?: boolean;
}) {
  const half = D.canalW / 2;
  const cutX = v.corte > 0 ? montanteX(g, 1) / 2 + montanteX(g, 2) / 2 : null;
  const planes = usePlane(cutX);
  const sel = (id: string) => (selected === id ? 0.35 : 0);
  const emi = (id: string) => (selected === id ? COLORS.naranja : "#000000");

  const canalGeo = useMemo(() => new THREE.ExtrudeGeometry(uShape(D.canalW, D.chFlange, D.steel), { depth: g.L, bevelEnabled: false }), [g.L]);
  const canalGeoUp = useMemo(() => new THREE.ExtrudeGeometry(uShape(D.canalW, D.chFlange, D.steel, true), { depth: g.L, bevelEnabled: false }), [g.L]);
  const montGeo = useMemo(() => new THREE.ExtrudeGeometry(cShape(D.web, D.flange, D.lip, D.steel), { depth: g.H - 0.01, bevelEnabled: false }), [g.H]);

  const pick = (id: string) => (e: any) => { if (onPick) { e.stopPropagation(); onPick(id); } };

  // --- Montantes: aparecen uno a uno (crecen desde el canal inferior)
  const nVisible = v.montantes * g.nMont;
  const montantes = Array.from({ length: g.nMont }).map((_, i) => {
    const p = clamp01(nVisible - i);
    if (p <= 0) return null;
    const x = montanteX(g, i);
    return (
      <mesh key={i} geometry={montGeo} position={[x - D.flange / 2, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, Math.max(p, 0.001)]}
        onClick={pick("montante")} castShadow>
        <meshStandardMaterial color={COLORS.perfil} metalness={0.6} roughness={0.4} emissive={emi("montante")} emissiveIntensity={sel("montante")} clippingPlanes={planes} side={THREE.DoubleSide} />
      </mesh>
    );
  });

  // --- Aislamiento por vanos
  const bays = Array.from({ length: g.nMont - 1 }).map((_, i) => {
    const xa = montanteX(g, i) + D.flange / 2 + 0.002, xb = montanteX(g, i + 1) - D.flange / 2 - 0.002;
    const w = xb - xa;
    if (w <= 0 || v.aislamiento <= 0) return null;
    const hh = (g.H - 0.12) * v.aislamiento;
    return (
      <mesh key={i} position={[(xa + xb) / 2, 0.06 + hh / 2, 0]} onClick={pick("aislamiento")}>
        <boxGeometry args={[w, hh, D.web - 0.02]} />
        <meshStandardMaterial color={COLORS.aislamiento} roughness={1} transparent opacity={0.9} emissive={emi("aislamiento")} emissiveIntensity={sel("aislamiento")} clippingPlanes={planes} />
      </mesh>
    );
  });

  // --- Placas por cara y capa
  const boardsFor = (face: 1 | -1, progress: number, tag: string) => {
    const els: React.ReactNode[] = [];
    for (let layer = 0; layer < g.capas; layer++) {
      const lp = clamp01(progress - layer);
      if (lp <= 0) continue;
      const offset = layer % 2 === 1 ? g.boardW / 2 : 0; // despiece desfasado entre capas (esquema didáctico)
      const starts: number[] = [];
      for (let s = -g.L / 2 - offset; s < g.L / 2; s += g.boardW) starts.push(s);
      const n = starts.length;
      starts.forEach((s0, bi) => {
        const a = Math.max(s0, -g.L / 2), b = Math.min(s0 + g.boardW, g.L / 2);
        const w = b - a;
        if (w <= 0.001) return;
        const prog = clamp01(lp * n - bi);
        if (prog <= 0) return;
        const z = face * (half + D.boardT / 2 + layer * D.boardT);
        const slide = (1 - prog) * 0.6 * face; // desliza hacia su sitio
        els.push(
          <mesh key={`${tag}${layer}-${bi}`} position={[(a + b) / 2, g.H / 2, z + slide]} onClick={pick("placa")}>
            <boxGeometry args={[w - 0.003, g.H - 0.03, D.boardT - 0.0006]} />
            <meshStandardMaterial color={v.acabado > 0 ? "#faf9f5" : face === 1 ? COLORS.placa : COLORS.placaB} roughness={0.9}
              emissive={emi("placa")} emissiveIntensity={sel("placa")} transparent opacity={0.4 + 0.6 * prog} clippingPlanes={planes} side={THREE.DoubleSide} />
          </mesh>
        );
      });
    }
    return els;
  };

  // --- Tornillos (instanciados)
  const screwInst = useRef<THREE.InstancedMesh>(null);
  const screwPositions = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    const rowsN = Math.max(1, Math.floor((g.H - 0.1) / g.screwStep));
    for (const face of [1, -1] as const)
      for (let k = 0; k < g.capas; k++)
        for (let i = 0; i < g.nMont; i++)
          for (let r = 0; r <= rowsN; r++) {
            const y = 0.05 + (r * (g.H - 0.1)) / rowsN;
            pts.push([montanteX(g, i) + (k % 2 ? 0.012 : 0), y, face * (half + D.boardT * (k + 1) + 0.0015)]);
          }
    return pts;
  }, [g, half]);
  const faceCount = (f: 1 | -1) => screwPositions.filter((p) => Math.sign(p[2]) === f).length;
  useLayoutEffect(() => {
    const m = screwInst.current; if (!m) return;
    const dummy = new THREE.Object3D();
    let shown = 0;
    const cA = faceCount(1);
    const aMax = Math.floor(cA * v.tornillosA), bMax = Math.floor(faceCount(-1) * v.tornillosB);
    let a = 0, b = 0;
    screwPositions.forEach((p) => {
      const face = Math.sign(p[2]);
      const ok = face > 0 ? a++ < aMax : b++ < bMax;
      if (!ok || (cutX !== null && p[0] > cutX)) return;
      dummy.position.set(p[0], p[1], p[2]);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      m.setMatrixAt(shown++, dummy.matrix);
    });
    m.count = v.acabado > 0.5 ? 0 : shown; // el acabado cubre las cabezas de tornillo
    m.instanceMatrix.needsUpdate = true;
  }, [screwPositions, v.tornillosA, v.tornillosB, v.acabado > 0.5, cutX]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- Juntas: cinta + pasta en uniones de la capa vista
  const juntas: React.ReactNode[] = [];
  if (v.juntas > 0 && v.acabado < 1) {
    for (const face of [1, -1] as const) {
      const z = face * (half + D.boardT * g.capas + 0.0012);
      for (let s = -g.L / 2 + g.boardW; s < g.L / 2 - 0.01; s += g.boardW) {
        juntas.push(
          <mesh key={`j${face}-${s}`} position={[s, g.H / 2, z]} scale={[1, v.juntas, 1]} onClick={pick("junta")}>
            <boxGeometry args={[0.07, g.H - 0.04, 0.0018]} />
            <meshStandardMaterial color={COLORS.junta} roughness={1} emissive={emi("junta")} emissiveIntensity={sel("junta")} clippingPlanes={planes} />
          </mesh>
        );
      }
    }
  }

  // --- Cap de sección en el plano de corte
  const cap = cutX !== null && (
    <group position={[cutX + 0.001, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      {/* aislamiento */}
      {v.aislamiento > 0 && <mesh position={[0, (g.H - 0.12) / 2 * v.aislamiento + 0.06, 0]}><planeGeometry args={[D.web - 0.02, (g.H - 0.12) * v.aislamiento]} /><meshBasicMaterial color={COLORS.aislamiento} side={THREE.DoubleSide} /></mesh>}
      {([1, -1] as const).flatMap((face) =>
        Array.from({ length: g.capas }).map((_, k) => {
          const done = clamp01((face === 1 ? v.placaA : v.placaB) - k);
          return done > 0.99 ? (
            <mesh key={`${face}${k}`} position={[-face * (half + D.boardT / 2 + k * D.boardT), g.H / 2, 0]}>
              <planeGeometry args={[D.boardT - 0.0008, g.H - 0.03]} />
              <meshBasicMaterial color={k % 2 ? "#cfcdbf" : "#e4e0cf"} side={THREE.DoubleSide} />
            </mesh>
          ) : null;
        })
      )}
      {v.canales > 0.99 && (
        <>
          <mesh geometry={new THREE.ShapeGeometry(uShape(D.canalW, D.chFlange, D.steel))}><meshBasicMaterial color="#5d7080" side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, g.H, 0]} geometry={new THREE.ShapeGeometry(uShape(D.canalW, D.chFlange, D.steel, true))}><meshBasicMaterial color="#5d7080" side={THREE.DoubleSide} /></mesh>
        </>
      )}
    </group>
  );

  const labelX = montanteX(g, 0);
  return (
    <group>
      {/* replanteo */}
      {v.replanteo > 0 && (
        <group>
          <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[g.L * v.replanteo, 0.012]} /><meshBasicMaterial color={COLORS.naranja} /></mesh>
          <mesh position={[0, 0.003, half + 0.02]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[g.L * v.replanteo, 0.004]} /><meshBasicMaterial color={COLORS.naranja} /></mesh>
          <mesh position={[0, 0.003, -half - 0.02]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[g.L * v.replanteo, 0.004]} /><meshBasicMaterial color={COLORS.naranja} /></mesh>
        </group>
      )}
      {/* canales */}
      {v.canales > 0 && (
        <group>
          <mesh geometry={canalGeo} position={[-g.L / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, Math.max(v.canales, 0.001)]} onClick={pick("canal")}>
            <meshStandardMaterial color={COLORS.canal} metalness={0.6} roughness={0.4} emissive={emi("canal")} emissiveIntensity={sel("canal")} clippingPlanes={planes} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={canalGeoUp} position={[-g.L / 2, g.H, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, Math.max(v.canales, 0.001)]} onClick={pick("canal")}>
            <meshStandardMaterial color={COLORS.canal} metalness={0.6} roughness={0.4} emissive={emi("canal")} emissiveIntensity={sel("canal")} clippingPlanes={planes} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
      {montantes}
      {bays}
      {boardsFor(1, v.placaA, "A")}
      {boardsFor(-1, v.placaB, "B")}
      <instancedMesh ref={screwInst} args={[undefined as any, undefined as any, Math.max(screwPositions.length, 1)]} onClick={pick("tornillo")}>
        <cylinderGeometry args={[0.007, 0.007, 0.004, 10]} />
        <meshStandardMaterial color={COLORS.tornillo} metalness={0.5} roughness={0.4} />
      </instancedMesh>
      {juntas}
      {cap}
      {labels && (
        <>
          <Tag position={[-g.L / 2 + 0.2, 0.15, 0.5]} text="Replanteo" show={v.replanteo > 0.5 && v.canales < 0.1} strong />
          <Tag position={[-g.L / 4, 0.12, 0.35]} text="Canal inferior" show={v.canales > 0.8 && v.montantes < 0.2} />
          <Tag position={[-g.L / 4, g.H - 0.1, 0.35]} text="Canal superior" show={v.canales > 0.8 && v.montantes < 0.2} />
          <Tag position={[labelX + 0.55, g.H * 0.5, 0.2]} text="Montantes" show={v.montantes > 0.8 && v.aislamiento < 0.1 && v.placaA < 0.1} />
          <Tag position={[(montanteX(g, 1) + montanteX(g, 2)) / 2, g.H * 0.55, 0.1]} text="Aislamiento" show={v.aislamiento > 0.8 && v.placaA < 0.2} />
          <Tag position={[0, g.H * 0.75, half + 0.2]} text="Placa de yeso laminado" show={v.placaA > 0.3 && v.placaB < 0.1 && v.tornillosA < 0.05} />
          <Tag position={[montanteX(g, 1), g.H * 0.4, half + 0.18]} text="Tornillos" show={v.tornillosA > 0.3 && v.placaB < 0.1} />
          <Tag position={[g.boardW - g.L / 2, g.H * 0.6, half + 0.2]} text="Cinta y pasta de juntas" show={v.juntas > 0.5 && v.corte < 0.1 && v.acabado < 0.5} />
          <Tag position={[(montanteX(g, 1) + montanteX(g, 2)) / 2, g.H + 0.14, 0]} text="Sección transversal" show={v.corte > 0.8} strong />
          <Tag position={[(montanteX(g, 1) + montanteX(g, 2)) / 2 + 0.1, g.H - 0.35, 0.2]} text="Placa (cara A)" show={v.corte > 0.8 && v.placaA > 0.99} />
          <Tag position={[(montanteX(g, 1) + montanteX(g, 2)) / 2 + 0.1, g.H - 0.6, 0.0]} text="Aislamiento y montantes" show={v.corte > 0.8 && v.aislamiento > 0.99} />
          <Tag position={[(montanteX(g, 1) + montanteX(g, 2)) / 2 + 0.1, g.H - 0.85, -0.2]} text="Placa (cara B)" show={v.corte > 0.8 && v.placaB > 0.99} />
        </>
      )}
    </group>
  );
}

export function PartitionScene({ g, v, onPick, selected, cam, camToken, room = true, labels = true }: {
  g: PartitionGeom; v: PartitionValues; onPick?: (id: string) => void; selected?: string | null;
  cam: { pos: [number, number, number]; target: [number, number, number] }; camToken: string | number; room?: boolean; labels?: boolean;
}) {
  return (
    <Stage>
      {room && <Room g={g} opacity={v.room} />}
      <PartitionModel g={g} v={v} onPick={onPick} selected={selected} labels={labels} />
      <CameraRig pos={cam.pos} target={cam.target} token={camToken} />
    </Stage>
  );
}
