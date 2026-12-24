"use client";
import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import type { ReactNode } from "react";

/** Dimensiones VISUALES (metros) para que la geometría sea coherente. No son valores técnicos de ningún sistema. */
export const D = {
  boardT: 0.0125, web: 0.07, flange: 0.035, lip: 0.011, steel: 0.004, chFlange: 0.035,
  get canalW() { return this.web + 2 * this.steel + 0.002; },
};

export const COLORS = {
  placa: "#f1efe6", placaB: "#e7e5da", perfil: "#9fb0bd", canal: "#7f93a3", aislamiento: "#e9c74b", tornillo: "#1f2a33",
  junta: "#ffffff", acabado: "#f8f8f6", suelo: "#c7cdd1", muro: "#d9dde0", muroExistente: "#b9bfc4", forjado: "#aab2b8",
  naranja: "#F29B38", grafito: "#182B3A", adhesivo: "#d9c9a3",
};

export const ease = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function uShape(w: number, f: number, t: number, flip = false) {
  const s = new THREE.Shape();
  const pts: Array<[number, number]> = [[-w / 2, f], [-w / 2, 0], [w / 2, 0], [w / 2, f], [w / 2 - t, f], [w / 2 - t, t], [-w / 2 + t, t], [-w / 2 + t, f]];
  pts.forEach(([x, y], i) => { const yy = flip ? -y : y; i === 0 ? s.moveTo(x, yy) : s.lineTo(x, yy); });
  s.closePath();
  return s;
}

/** Sección C del montante en el plano local (x = dirección a lo largo del tabique, y = espesor del tabique). */
export function cShape(web: number, flange: number, lip: number, t: number) {
  const s = new THREE.Shape();
  const h = web / 2;
  const pts: Array<[number, number]> = [
    [flange, h], [0, h], [0, -h], [flange, -h], [flange, -h + lip], [flange - t, -h + lip], [flange - t, -h + t], [t, -h + t], [t, h - t], [flange - t, h - t], [flange - t, h - lip], [flange, h - lip],
  ];
  pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return s;
}

export type PartId = "canal" | "montante" | "aislamiento" | "placa" | "tornillo" | "junta" | "anclaje" | "muro" | "adhesivo" | "cuelgue" | "perfil-primario" | "perfil-secundario" | "forjado";

export const PART_INFO: Record<string, { name: string; text: string }> = {
  canal: { name: "Canal (perfil en U)", text: "Perfil de acero galvanizado en U que se fija a suelo y techo. Aloja los extremos de los montantes y marca el trazado del tabique." },
  montante: { name: "Montante (perfil en C)", text: "Perfil vertical de acero galvanizado en C, insertado en los canales. Recibe los tornillos de las placas. Su separación la fija el sistema elegido." },
  aislamiento: { name: "Aislamiento", text: "Panel o manta (p. ej. lana mineral) alojado en la cámara, entre montantes. Mejora el comportamiento acústico y/o térmico cuando el sistema lo prevé." },
  placa: { name: "Placa de yeso laminado", text: "Núcleo de yeso con cartón en ambas caras. Forma la superficie vista y se atornilla a los montantes. El tipo de placa lo define el sistema." },
  tornillo: { name: "Tornillo autoperforante", text: "Une la placa al perfil metálico. La distancia entre tornillos y el tipo salen de la documentación del sistema." },
  junta: { name: "Cinta y pasta de juntas", text: "La cinta refuerza la unión entre placas y la pasta cubre juntas y cabezas de tornillo para obtener una superficie continua lista para pintar." },
  anclaje: { name: "Anclaje al soporte", text: "Fijación adecuada al soporte (forjado, suelo, pared) para sujetar el canal." },
  muro: { name: "Muro existente", text: "Soporte sobre el que se trasdosa. Su estado (planeidad, humedad, estabilidad) condiciona el tipo de trasdosado." },
  adhesivo: { name: "Pasta adhesiva", text: "En el trasdosado directo, las placas se pegan al muro con pelladas de adhesivo; no hay perfilería." },
  cuelgue: { name: "Cuelgue / suspensión", text: "Elemento que suspende la perfilería del forjado. Tipo y separación según el sistema." },
  "perfil-primario": { name: "Perfil primario", text: "Perfil que se cuelga del forjado mediante los cuelgues y sostiene a los secundarios." },
  "perfil-secundario": { name: "Perfil secundario", text: "Perfil al que se atornillan las placas del techo; se dispone perpendicular al primario en este esquema." },
  forjado: { name: "Forjado", text: "Elemento estructural del edificio del que se suspende el techo." },
};

/** Cámara: se mueve suavemente hacia un preset salvo que el usuario haya tomado el control. */
export function CameraRig({ pos, target, token }: { pos: [number, number, number]; target: [number, number, number]; token: string | number }) {
  const controls = useRef<any>(null);
  const { camera } = useThree();
  const auto = useRef(true);
  const tgt = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => { auto.current = true; }, [token]);
  useFrame((_, dt) => {
    if (!auto.current || !controls.current) return;
    const k = 1 - Math.pow(0.001, dt);
    camera.position.lerp(new THREE.Vector3(...pos), k * 0.6);
    tgt.set(...target);
    controls.current.target.lerp(tgt, k * 0.6);
    controls.current.update();
  });
  return (
    <OrbitControls ref={controls} enableDamping dampingFactor={0.08} maxPolarAngle={Math.PI / 2 - 0.02} minDistance={1} maxDistance={14}
      onStart={() => { auto.current = false; }} />
  );
}

export function Tag({ position, text, show = true, strong = false }: { position: [number, number, number]; text: string; show?: boolean; strong?: boolean }) {
  if (!show) return null;
  return (
    <Html position={position} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
      <div style={{
        background: strong ? "#F29B38" : "#182B3A", color: strong ? "#182B3A" : "#fff", padding: "2px 8px", borderRadius: 6, fontSize: 12, fontWeight: 700,
        whiteSpace: "nowrap", fontFamily: "Inter, Arial, sans-serif", boxShadow: "0 2px 6px rgba(0,0,0,.3)", border: "1px solid rgba(255,255,255,.4)",
      }}>{text}</div>
    </Html>
  );
}

export function Stage({ children, floorSize = [9, 9] as [number, number] }: { children: ReactNode; floorSize?: [number, number] }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => { gl.localClippingEnabled = true; }, [gl]);
  return (
    <>
      <color attach="background" args={["#dfe5e9"]} />
      <hemisphereLight args={["#ffffff", "#9aa6ae", 1.1]} />
      <directionalLight position={[4, 7, 5]} intensity={1.4} />
      <directionalLight position={[-5, 4, -3]} intensity={0.7} />
      {children}
    </>
  );
}

export function SceneCanvas({ children, className = "", height = 480 }: { children: ReactNode; className?: string; height?: number | string }) {
  return (
    <div className={className} style={{ height, width: "100%", position: "relative", borderRadius: 12, overflow: "hidden" }}>
      <Canvas flat dpr={[1, 2]} camera={{ position: [4.2, 2.4, 5.2], fov: 45, near: 0.05, far: 60 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        {children}
      </Canvas>
    </div>
  );
}

/** Material de placa con soporte de plano de corte. */
export function usePlane(cutX: number | null) {
  return useMemo(() => (cutX === null ? [] : [new THREE.Plane(new THREE.Vector3(-1, 0, 0), cutX)]), [cutX]);
}
