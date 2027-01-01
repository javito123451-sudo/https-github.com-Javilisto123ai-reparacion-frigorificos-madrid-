// AudioWorklet de captura: envía bloques PCM float32 crudos (sin compresión) y el nivel RMS/pico.
class RecorderProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (ch && ch.length) {
      let sum = 0, peak = 0;
      for (let i = 0; i < ch.length; i++) { const a = Math.abs(ch[i]); sum += ch[i] * ch[i]; if (a > peak) peak = a; }
      this.port.postMessage({ pcm: ch.slice(0), rms: Math.sqrt(sum / ch.length), peak });
    }
    return true;
  }
}
registerProcessor('recorder-processor', RecorderProcessor);
