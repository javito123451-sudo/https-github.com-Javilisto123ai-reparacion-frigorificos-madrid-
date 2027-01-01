/** Genera un vídeo vertical 9:16 (audio + visualización neón) íntegramente en el navegador, sin servicios externos.
 *  Técnica: canvas.captureStream + MediaStreamAudioDestinationNode -> MediaRecorder (grabación en tiempo real). */
export interface VideoAnalysis { hop: number; sampleRate: number; inputMidi: Float32Array; outputMidi: Float32Array }
export interface VideoOptions {
  ctx: AudioContext; channels: Float32Array[]; sampleRate: number; analysis: VideoAnalysis | null;
  title: string; username: string; width?: number; height?: number; onProgress?: (p: number) => void; signal?: AbortSignal;
}
export interface VideoResult { blob: Blob; mime: string; ext: 'mp4' | 'webm'; seconds: number }

const CANDIDATES = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
export const pickVideoMime = () => (typeof MediaRecorder === 'undefined' ? null : CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m)) ?? null);

export async function renderVideo(o: VideoOptions): Promise<VideoResult> {
  const mime = pickVideoMime();
  if (!mime) throw new Error('Este navegador no puede grabar vídeo (MediaRecorder).');
  const W = o.width ?? 720, H = o.height ?? 1280;
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d')!;
  const buf = o.ctx.createBuffer(o.channels.length, o.channels[0].length, o.sampleRate);
  o.channels.forEach((c, i) => buf.copyToChannel(c as Float32Array<ArrayBuffer>, i));
  const dur = buf.duration;

  await o.ctx.resume();
  const src = o.ctx.createBufferSource(); src.buffer = buf;
  const an = o.ctx.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = 0.75;
  const dest = o.ctx.createMediaStreamDestination();
  src.connect(an); an.connect(dest); // no se conecta a los altavoces: el render es silencioso
  const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3_500_000, audioBitsPerSecond: 160_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const done = new Promise<void>((res, rej) => { rec.onstop = () => res(); rec.onerror = () => rej(new Error('Error al grabar el vídeo')); });

  const bins = new Uint8Array(an.frequencyBinCount);
  const a = o.analysis, hopSec = a ? a.hop / a.sampleRate : 0;
  const WINDOW = 6; // segundos visibles de curva de pitch
  let lo = 48, hi = 72;
  if (a) {
    let mn = Infinity, mx = -Infinity;
    for (let i = 0; i < a.inputMidi.length; i++) { const v = a.inputMidi[i]; if (!Number.isNaN(v)) { mn = Math.min(mn, v, a.outputMidi[i]); mx = Math.max(mx, v, a.outputMidi[i]); } }
    if (mn < Infinity) { lo = Math.floor(mn) - 2; hi = Math.max(Math.ceil(mx) + 2, lo + 12); }
  }
  const yOf = (m: number, top: number, h: number) => top + h - ((m - lo) / (hi - lo)) * h;

  const frame = (t: number) => {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#12052b'); bg.addColorStop(0.6, '#07050f'); bg.addColorStop(1, '#1a0630');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    an.getByteFrequencyData(bins);
    let energy = 0; for (let i = 0; i < 24; i++) energy += bins[i] / 255; energy /= 24;
    // halo pulsante
    const rad = g.createRadialGradient(W / 2, H * 0.38, 20, W / 2, H * 0.38, W * (0.5 + energy * 0.4));
    rad.addColorStop(0, `rgba(255,61,242,${0.25 + energy * 0.35})`); rad.addColorStop(1, 'rgba(255,61,242,0)');
    g.fillStyle = rad; g.fillRect(0, 0, W, H);
    // logo
    g.textAlign = 'center'; g.font = '900 64px system-ui, sans-serif';
    const vocal = g.measureText('VOCAL').width, war = g.measureText('WAR').width, x0 = W / 2 - (vocal + war) / 2;
    g.textAlign = 'left'; g.fillStyle = '#f1ecff'; g.fillText('VOCAL', x0, 140);
    const lg = g.createLinearGradient(x0 + vocal, 0, x0 + vocal + war, 0); lg.addColorStop(0, '#ff3df2'); lg.addColorStop(1, '#00f0ff');
    g.fillStyle = lg; g.shadowColor = '#ff3df2'; g.shadowBlur = 24; g.fillText('WAR', x0 + vocal, 140); g.shadowBlur = 0;
    // espectro radial
    const cx = W / 2, cy = H * 0.38, r0 = 150 + energy * 20, n = 56;
    for (let i = 0; i < n; i++) {
      const v = bins[Math.floor((i / n) * 90)] / 255, ang = (i / n) * Math.PI * 2 - Math.PI / 2, len = 14 + v * 150;
      g.strokeStyle = i % 2 ? '#00f0ff' : '#ff3df2'; g.lineWidth = 7; g.lineCap = 'round'; g.shadowColor = g.strokeStyle; g.shadowBlur = 14;
      g.beginPath(); g.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); g.lineTo(cx + Math.cos(ang) * (r0 + len), cy + Math.sin(ang) * (r0 + len)); g.stroke();
    }
    g.shadowBlur = 0;
    g.fillStyle = '#f1ecff'; g.textAlign = 'center'; g.font = '700 44px system-ui, sans-serif';
    g.fillText(o.title.slice(0, 26), cx, cy + 10);
    g.font = '500 30px system-ui, sans-serif'; g.fillStyle = '#8f84b8'; g.fillText(`@${o.username}`, cx, cy + 56);
    // curva de pitch deslizante
    const top = H * 0.66, h = H * 0.2;
    g.fillStyle = 'rgba(139,92,246,0.10)'; g.fillRect(40, top, W - 80, h);
    if (a) {
      const t0 = t - WINDOW / 2, xOf = (s: number) => 40 + ((s - t0) / WINDOW) * (W - 80);
      const line = (arr: Float32Array, col: string, lw: number) => {
        g.strokeStyle = col; g.lineWidth = lw; g.shadowColor = col; g.shadowBlur = 10; g.beginPath(); let pen = false;
        const i0 = Math.max(0, Math.floor(t0 / hopSec)), i1 = Math.min(arr.length - 1, Math.ceil((t + WINDOW / 2) / hopSec));
        for (let i = i0; i <= i1; i++) {
          const v = arr[i]; if (Number.isNaN(v) || i * hopSec > t) { pen = false; continue; }
          const x = xOf(i * hopSec), y = yOf(v, top, h);
          if (!pen) { g.moveTo(x, y); pen = true; } else g.lineTo(x, y);
        }
        g.stroke(); g.shadowBlur = 0;
      };
      g.save(); g.beginPath(); g.rect(40, top - 6, W - 80, h + 12); g.clip();
      line(a.inputMidi, '#ff3df2aa', 3); line(a.outputMidi, '#00f0ff', 5);
      g.restore();
      g.fillStyle = '#ffffffcc'; g.fillRect(xOf(t) - 1.5, top, 3, h);
      g.font = '600 22px system-ui'; g.textAlign = 'left'; g.fillStyle = '#ff3df2'; g.fillText('● tu voz', 44, top + h + 34); g.fillStyle = '#00f0ff'; g.fillText('● corregida', 190, top + h + 34);
    } else {
      // sin AutoTune: forma de onda del espectro
      g.strokeStyle = '#00f0ff'; g.lineWidth = 4; g.beginPath();
      for (let i = 0; i < 64; i++) { const x = 40 + (i / 63) * (W - 80), y = top + h - (bins[i * 2] / 255) * h; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    // progreso
    g.fillStyle = '#ffffff22'; g.fillRect(60, H - 110, W - 120, 8);
    const pg = g.createLinearGradient(60, 0, W - 60, 0); pg.addColorStop(0, '#ff3df2'); pg.addColorStop(1, '#00f0ff');
    g.fillStyle = pg; g.fillRect(60, H - 110, (W - 120) * Math.min(1, t / dur), 8);
    g.fillStyle = '#8f84b8'; g.font = '500 24px system-ui'; g.textAlign = 'center'; g.fillText('Hecho con VOCALWAR', W / 2, H - 50);
  };

  const t0 = o.ctx.currentTime;
  rec.start(500); src.start();
  let raf = 0, aborted = false;
  const finished = new Promise<void>((resolve) => {
    const tick = () => {
      const t = Math.min(dur, o.ctx.currentTime - t0);
      frame(t); o.onProgress?.(t / dur);
      if (o.signal?.aborted) { aborted = true; try { src.stop(); } catch { /* ok */ } resolve(); return; }
      if (t >= dur) { resolve(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  });
  await finished; cancelAnimationFrame(raf);
  frame(dur);
  await new Promise((r) => setTimeout(r, 350)); // deja vaciar los últimos fotogramas/audio
  rec.stop(); await done;
  stream.getTracks().forEach((t) => t.stop()); src.disconnect(); an.disconnect();
  if (aborted) throw new Error('Cancelado');
  const base = mime.split(';')[0];
  return { blob: new Blob(chunks, { type: base }), mime: base, ext: base.includes('mp4') ? 'mp4' : 'webm', seconds: dur };
}
