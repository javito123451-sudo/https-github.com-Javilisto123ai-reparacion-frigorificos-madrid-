"use client";
import * as THREE from "three";
import { useMemo } from "react";
import { CameraRig, COLORS, D, Stage, Tag, uShape, usePlane } from "./common";

export interface TrasLayers { muro: boolean; estructura: boolean; aislamiento: boolean; placa: boolean }
export interface TechoLayers { forjado: boolean; cuelgues: boolean; primarios: boolean; secundarios: boolean; placas: boolean }

const pickWrap = (onPick?: (id: string) => void) => (id: string) => (e: any) => { if (onPick) { e.stopPropagation(); onPick(id); } };

/** Un trasdosado (directo o autoportante) con el muro existente a su espalda. */
function Trasdosado({ mode, x0, L, H, layers, cut, onPick, selected }: {
  mode: "directo" | "autoportante"; x0: number; L: number; H: number; layers: TrasLayers; cut: boolean; onPick?: (id: string) => void; selected?: string | null;
}) {
  const pick = pickWrap(onPick);
  const cutX = cut ? x0 + 0.15 : null;
  const planes = usePlane(cutX);
  const wallT = 0.25;
  const gapDirecto = 0.012;   // pellada de adhesivo (visual)
  const cavity = D.web + 0.03; // autoportante: cámara visual
  const boardZ = mode === "directo" ? gapDirecto + D.boardT / 2 : cavity + D.boardT / 2;
  const canalGeo = useMemo(() => new THREE.ExtrudeGeometry(uShape(D.web + 0.02, D.chFlange, D.steel), { depth: L, bevelEnabled: false }), [L]);
  const canalGeoUp = useMemo(() => new THREE.ExtrudeGeometry(uShape(D.web + 0.02, D.chFlange, D.steel, true), { depth: L, bevelEnabled: false }), [L]);
  const emi = (id: string) => (selected === id ? COLORS.naranja : "#000");
  const ei = (id: string) => (selected === id ? 0.35 : 0);
  const nM = Math.ceil(L / 0.6) + 1;
  const blobs: Array<[number, number]> = [];
  if (mode === "directo") for (let i = 0; i < Math.floor(L / 0.4); i++) for (let j = 1; j < Math.floor(H / 0.4); j++) blobs.push([x0 - L / 2 + 0.2 + i * 0.4, j * 0.4]);
  return (
    <group>
      {layers.muro && (
        <mesh position={[x0, H / 2, -wallT / 2]} onClick={pick("muro")}>
          <boxGeometry args={[L, H, wallT]} /><meshStandardMaterial color={COLORS.muroExistente} roughness={1} emissive={emi("muro")} emissiveIntensity={ei("muro")} clippingPlanes={planes} />
        </mesh>
      )}
      {layers.estructura && mode === "directo" && blobs.map(([x, y], i) => (
        <mesh key={i} position={[x, y, gapDirecto / 2]} scale={[1, 1, 0.35]} onClick={pick("adhesivo")}>
          <sphereGeometry args={[0.05, 12, 8]} /><meshStandardMaterial color={COLORS.adhesivo} emissive={emi("adhesivo")} emissiveIntensity={ei("adhesivo")} clippingPlanes={planes} />
        </mesh>
      ))}
      {layers.estructura && mode === "autoportante" && (
        <group>
          <mesh geometry={canalGeo} position={[x0 - L / 2, 0, cavity / 2 + 0.01]} rotation={[0, Math.PI / 2, 0]} onClick={pick("canal")}>
            <meshStandardMaterial color={COLORS.canal} metalness={0.6} roughness={0.4} emissive={emi("canal")} emissiveIntensity={ei("canal")} clippingPlanes={planes} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={canalGeoUp} position={[x0 - L / 2, H, cavity / 2 + 0.01]} rotation={[0, Math.PI / 2, 0]} onClick={pick("canal")}>
            <meshStandardMaterial color={COLORS.canal} metalness={0.6} roughness={0.4} emissive={emi("canal")} emissiveIntensity={ei("canal")} clippingPlanes={planes} side={THREE.DoubleSide} />
          </mesh>
          {Array.from({ length: nM }).map((_, i) => {
            const x = x0 - L / 2 + 0.03 + ((L - 0.06) * i) / (nM - 1);
            return (
              <mesh key={i} position={[x, H / 2, cavity / 2 + 0.01]} onClick={pick("montante")}>
                <boxGeometry args={[0.035, H - 0.02, D.web]} /><meshStandardMaterial color={COLORS.perfil} metalness={0.6} roughness={0.4} emissive={emi("montante")} emissiveIntensity={ei("montante")} clippingPlanes={planes} />
              </mesh>
            );
          })}
        </group>
      )}
      {layers.aislamiento && mode === "autoportante" && (
        <mesh position={[x0, H / 2, 0.02 + 0.025]} onClick={pick("aislamiento")}>
          <boxGeometry args={[L - 0.04, H - 0.1, 0.05]} /><meshStandardMaterial color={COLORS.aislamiento} transparent opacity={0.85} roughness={1} emissive={emi("aislamiento")} emissiveIntensity={ei("aislamiento")} clippingPlanes={planes} />
        </mesh>
      )}
      {layers.placa && (
        <mesh position={[x0, H / 2, boardZ + (mode === "autoportante" ? 0.02 : 0)]} onClick={pick("placa")}>
          <boxGeometry args={[L - 0.02, H - 0.03, D.boardT]} /><meshStandardMaterial color={COLORS.placa} roughness={0.9} emissive={emi("placa")} emissiveIntensity={ei("placa")} clippingPlanes={planes} side={THREE.DoubleSide} />
        </mesh>
      )}
      {cutX !== null && (
        <group position={[cutX + 0.001, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          {layers.muro && <mesh position={[wallT / 2, H / 2, 0]}><planeGeometry args={[wallT, H]} /><meshBasicMaterial color="#8a9298" side={THREE.DoubleSide} /></mesh>}
          {layers.aislamiento && mode === "autoportante" && <mesh position={[-(0.02 + 0.025), H / 2, 0]}><planeGeometry args={[0.05, H - 0.1]} /><meshBasicMaterial color={COLORS.aislamiento} side={THREE.DoubleSide} /></mesh>}
          {layers.placa && <mesh position={[-(boardZ + (mode === "autoportante" ? 0.02 : 0)), H / 2, 0]}><planeGeometry args={[D.boardT, H - 0.03]} /><meshBasicMaterial color="#e4e0cf" side={THREE.DoubleSide} /></mesh>}
          {layers.estructura && mode === "directo" && <mesh position={[-gapDirecto / 2, 1.2, 0]}><planeGeometry args={[gapDirecto, 0.1]} /><meshBasicMaterial color={COLORS.adhesivo} side={THREE.DoubleSide} /></mesh>}
        </group>
      )}
      <Tag position={[x0, H + 0.25, 0.1]} text={mode === "directo" ? "TRASDOSADO DIRECTO" : "TRASDOSADO AUTOPORTANTE"} strong />
      <Tag position={[x0 - L / 2 + 0.2, 0.4, -0.2]} text="Muro existente" show={layers.muro} />
      <Tag position={[x0, 1.7, gapDirecto + 0.18]} text="Pelladas de adhesivo" show={mode === "directo" && layers.estructura && !layers.placa} />
      <Tag position={[x0, 1.7, cavity + 0.25]} text="Placa" show={layers.placa} />
      <Tag position={[x0, 0.3, cavity + 0.2]} text="Perfilería propia" show={mode === "autoportante" && layers.estructura && !layers.placa} />
    </group>
  );
}

export function TrasdosadoScene({ modo, layers, cut, onPick, selected }: { modo: "directo" | "autoportante" | "comparar"; layers: TrasLayers; cut: boolean; onPick?: (id: string) => void; selected?: string | null }) {
  const H = 2.6;
  const cam = modo === "comparar" ? { pos: [0.5, 2.2, 7.2] as [number, number, number], target: [0, 1.2, 0] as [number, number, number] } : { pos: [modo === "directo" ? 2.6 : 2.6, 1.8, 4.4] as [number, number, number], target: [0, 1.2, 0] as [number, number, number] };
  return (
    <Stage>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[14, 8]} /><meshStandardMaterial color={COLORS.suelo} /></mesh>
      {modo === "comparar" ? (
        <>
          <Trasdosado mode="directo" x0={-1.65} L={2.9} H={H} layers={layers} cut={cut} onPick={onPick} selected={selected} />
          <Trasdosado mode="autoportante" x0={1.65} L={2.9} H={H} layers={layers} cut={cut} onPick={onPick} selected={selected} />
        </>
      ) : (
        <Trasdosado mode={modo} x0={0} L={3} H={H} layers={layers} cut={cut} onPick={onPick} selected={selected} />
      )}
      <CameraRig pos={cam.pos} target={cam.target} token={modo + (cut ? "c" : "")} />
    </Stage>
  );
}

export function TechoScene({ layers, cut, onPick, selected }: { layers: TechoLayers; cut: boolean; onPick?: (id: string) => void; selected?: string | null }) {
  const pick = pickWrap(onPick);
  const Lx = 3.6, Lz = 3.0, Y = 2.6;
  const cutX = cut ? 0.2 : null;
  const planes = usePlane(cutX);
  const emi = (id: string) => (selected === id ? COLORS.naranja : "#000");
  const ei = (id: string) => (selected === id ? 0.35 : 0);
  const yPrim = Y - 0.22, ySec = Y - 0.27, yBoard = Y - 0.3 - D.boardT / 2;
  const primZ = [-1.0, 0, 1.0];
  const hangX = [-1.4, -0.4, 0.6, 1.4];
  const secX = Array.from({ length: 10 }).map((_, i) => -1.62 + i * 0.36);
  const boardsX = [-1.2, 0, 1.2].map((c) => c);
  return (
    <Stage>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}><planeGeometry args={[12, 9]} /><meshStandardMaterial color={COLORS.suelo} /></mesh>
      {layers.forjado && (
        <mesh position={[0, Y + 0.12, 0]} onClick={pick("forjado")}>
          <boxGeometry args={[Lx, 0.24, Lz]} /><meshStandardMaterial color={COLORS.forjado} roughness={1} emissive={emi("forjado")} emissiveIntensity={ei("forjado")} clippingPlanes={planes} />
        </mesh>
      )}
      {layers.cuelgues && primZ.flatMap((z) => hangX.map((x) => (
        <mesh key={`${z}${x}`} position={[x, (Y + yPrim) / 2, z]} onClick={pick("cuelgue")}>
          <cylinderGeometry args={[0.008, 0.008, Y - yPrim, 8]} /><meshStandardMaterial color="#555e66" metalness={0.7} roughness={0.4} emissive={emi("cuelgue")} emissiveIntensity={ei("cuelgue")} clippingPlanes={planes} />
        </mesh>
      )))}
      {layers.primarios && primZ.map((z) => (
        <mesh key={z} position={[0, yPrim, z]} onClick={pick("perfil-primario")}>
          <boxGeometry args={[Lx - 0.1, 0.027, 0.06]} /><meshStandardMaterial color={COLORS.canal} metalness={0.6} roughness={0.4} emissive={emi("perfil-primario")} emissiveIntensity={ei("perfil-primario")} clippingPlanes={planes} />
        </mesh>
      ))}
      {layers.secundarios && secX.map((x) => (
        <mesh key={x} position={[x, ySec, 0]} onClick={pick("perfil-secundario")}>
          <boxGeometry args={[0.05, 0.027, Lz - 0.1]} /><meshStandardMaterial color={COLORS.perfil} metalness={0.6} roughness={0.4} emissive={emi("perfil-secundario")} emissiveIntensity={ei("perfil-secundario")} clippingPlanes={planes} />
        </mesh>
      ))}
      {layers.placas && boardsX.map((x) => (
        <mesh key={x} position={[x, yBoard, 0]} onClick={pick("placa")}>
          <boxGeometry args={[1.18, D.boardT, Lz - 0.06]} /><meshStandardMaterial color={COLORS.placa} roughness={0.9} emissive={emi("placa")} emissiveIntensity={ei("placa")} clippingPlanes={planes} />
        </mesh>
      ))}
      {cutX !== null && (
        <group position={[cutX + 0.001, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          {layers.forjado && <mesh position={[0, Y + 0.12, 0]}><planeGeometry args={[Lz, 0.24]} /><meshBasicMaterial color="#8a9298" side={THREE.DoubleSide} /></mesh>}
          {layers.placas && <mesh position={[0, yBoard, 0]}><planeGeometry args={[Lz - 0.06, D.boardT]} /><meshBasicMaterial color="#e4e0cf" side={THREE.DoubleSide} /></mesh>}
          {layers.secundarios && <mesh position={[0, ySec, 0]}><planeGeometry args={[Lz - 0.1, 0.027]} /><meshBasicMaterial color="#5d7080" side={THREE.DoubleSide} /></mesh>}
        </group>
      )}
      <Tag position={[-Lx / 2 - 0.1, Y + 0.12, 0]} text="Forjado" show={layers.forjado} />
      <Tag position={[-1.4, Y - 0.1, 1.3]} text="Cuelgues" show={layers.cuelgues} />
      <Tag position={[1.4, yPrim + 0.05, 1.45]} text="Perfiles primarios" show={layers.primarios} />
      <Tag position={[-1.62, ySec - 0.12, 1.45]} text="Perfiles secundarios" show={layers.secundarios} />
      <Tag position={[0, yBoard - 0.15, 1.7]} text="Placas" show={layers.placas} />
      <CameraRig pos={[2.4, 0.9, 3.0]} target={[0, Y - 0.3, 0]} token={cut ? "c" : "n"} />
    </Stage>
  );
}
