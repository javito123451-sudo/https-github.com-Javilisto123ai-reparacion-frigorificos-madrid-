/** Reproductor con posición de reproducción para PCM en memoria. */
export class Player {
  private source: AudioBufferSourceNode | null = null;
  private startedAt = 0; private offset = 0; private dur = 0;
  onEnded: (() => void) | null = null;
  constructor(private ctx: AudioContext) {}

  play(channels: Float32Array[], sampleRate: number, from = 0) {
    this.stop();
    const buf = this.ctx.createBuffer(channels.length, channels[0].length, sampleRate);
    channels.forEach((c, i) => buf.copyToChannel(c as Float32Array<ArrayBuffer>, i));
    const src = this.ctx.createBufferSource();
    src.buffer = buf; src.connect(this.ctx.destination);
    this.dur = buf.duration; this.offset = Math.min(from, buf.duration - 0.01);
    src.onended = () => { if (this.source === src) { this.source = null; this.onEnded?.(); } };
    this.ctx.resume();
    src.start(0, this.offset);
    this.startedAt = this.ctx.currentTime; this.source = src;
  }
  stop() {
    const s = this.source; this.source = null;
    if (s) { s.onended = null; try { s.stop(); } catch { /* ya parado */ } s.disconnect(); }
  }
  get playing() { return this.source !== null; }
  /** Segundos desde el inicio del audio. */
  get position() { return this.source ? Math.min(this.dur, this.offset + (this.ctx.currentTime - this.startedAt)) : 0; }
}
