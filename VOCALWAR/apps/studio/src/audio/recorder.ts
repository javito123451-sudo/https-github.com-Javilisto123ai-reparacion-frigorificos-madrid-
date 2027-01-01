/** Captura de micrófono en PCM float32 crudo mediante AudioWorklet. Sin AGC, eco ni supresión de ruido
 *  (destruyen el canto y confunden al detector de pitch). */
import workletSource from './recorder-worklet.js?raw';

export interface Take { pcm: Float32Array; sampleRate: number }

export class MicRecorder {
  private chunks: Float32Array[] = [];
  private total = 0;
  private constructor(
    private ctx: AudioContext, private stream: MediaStream, private node: AudioWorkletNode,
    private src: MediaStreamAudioSourceNode,
  ) {}

  static async start(
    ctx: AudioContext,
    onLevel: (rms: number, peak: number) => void,
    onChunk?: (chunk: Float32Array) => void,
  ): Promise<MicRecorder> {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Este navegador no permite acceder al micrófono (¿HTTPS?).');
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 },
    });
    // El worklet va embebido. Con http(s) sirve una URL blob:; al abrir el HTML desde el disco (origen "null")
    // el navegador rechaza blob:, así que se usa una URL data:.
    const blobUrl = URL.createObjectURL(new Blob([workletSource], { type: 'text/javascript' }));
    try { await ctx.audioWorklet.addModule(blobUrl); }
    catch { await ctx.audioWorklet.addModule('data:text/javascript;base64,' + btoa(unescape(encodeURIComponent(workletSource)))); }
    finally { URL.revokeObjectURL(blobUrl); }
    const src = ctx.createMediaStreamSource(stream);
    const node = new AudioWorkletNode(ctx, 'recorder-processor', { numberOfOutputs: 0 });
    const rec = new MicRecorder(ctx, stream, node, src);
    node.port.onmessage = (e: MessageEvent) => {
      const { pcm, rms, peak } = e.data as { pcm: Float32Array; rms: number; peak: number };
      rec.chunks.push(pcm); rec.total += pcm.length;
      onLevel(rms, peak); onChunk?.(pcm);
    };
    src.connect(node);
    return rec;
  }

  get seconds() { return this.total / this.ctx.sampleRate; }

  /** Últimas `n` muestras grabadas (para el afinador en vivo). */
  tail(n: number): Float32Array {
    const out = new Float32Array(Math.min(n, this.total));
    let w = out.length;
    for (let i = this.chunks.length - 1; i >= 0 && w > 0; i--) {
      const c = this.chunks[i], take = Math.min(c.length, w);
      out.set(c.subarray(c.length - take), w - take); w -= take;
    }
    return out;
  }

  stop(): Take {
    this.src.disconnect(); this.node.disconnect();
    this.stream.getTracks().forEach((t) => t.stop());
    const pcm = new Float32Array(this.total);
    let o = 0; for (const c of this.chunks) { pcm.set(c, o); o += c.length; }
    return { pcm, sampleRate: this.ctx.sampleRate };
  }
}

/** Decodifica un archivo de audio (wav/mp3/m4a…) a mono. */
export async function decodeFile(ctx: AudioContext, file: File): Promise<Take> {
  const buf = await ctx.decodeAudioData(await file.arrayBuffer());
  const mono = new Float32Array(buf.length);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) mono[i] += d[i] / buf.numberOfChannels;
  }
  return { pcm: mono, sampleRate: buf.sampleRate };
}
