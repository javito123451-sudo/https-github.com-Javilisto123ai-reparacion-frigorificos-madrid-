export interface CreditsInput { monthly: number; perClip: number; attempts: number; clips: number }
export interface CreditsResult {
  ok: true; costPerVideo: number; videos: number; leftover: number; formula: string; steps: string[];
}
export function calcCredits(i: CreditsInput): CreditsResult | { ok: false; error: string } {
  const vals = [i.monthly, i.perClip, i.attempts, i.clips];
  if (vals.some((v) => typeof v !== "number" || !Number.isFinite(v) || !Number.isInteger(v) || v < 0))
    return { ok: false, error: "Usa números enteros iguales o mayores que 0." };
  if (i.perClip < 1 || i.attempts < 1 || i.clips < 1)
    return { ok: false, error: "Los créditos por clip, los intentos y los clips por vídeo deben ser al menos 1." };
  if (vals.some((v) => v > 1_000_000)) return { ok: false, error: "Usa cifras más pequeñas (máximo 1.000.000)." };
  const costPerVideo = i.perClip * i.attempts * i.clips;
  const videos = Math.floor(i.monthly / costPerVideo);
  const leftover = i.monthly - videos * costPerVideo;
  return {
    ok: true, costPerVideo, videos, leftover,
    formula: "Coste por vídeo = créditos por clip × intentos × clips · Vídeos al mes = créditos al mes ÷ coste por vídeo (hacia abajo)",
    steps: [
      `Coste por vídeo = ${i.perClip} × ${i.attempts} × ${i.clips} = ${costPerVideo} créditos`,
      `Vídeos al mes = ${i.monthly} ÷ ${costPerVideo} = ${(i.monthly / costPerVideo).toLocaleString("es-ES", { maximumFractionDigits: 2 })} → ${videos} vídeos (redondeado hacia abajo)`,
      `Sobrantes = ${i.monthly} − ${videos} × ${costPerVideo} = ${leftover} créditos`,
    ],
  };
}
