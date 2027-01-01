import { detectPitch, renderVocal, estimateKey, pitchClassHistogram, VocalSettings, PitchTrack } from '@vocalwar/dsp';

let pcm: Float32Array | null = null, sr = 44100, track: PitchTrack | null = null;

self.onmessage = (e: MessageEvent) => {
  const m = e.data;
  try {
    if (m.type === 'load') {
      pcm = m.pcm; sr = m.sampleRate;
      track = detectPitch(pcm!, sr);
      const voiced = Array.from(track.f0).filter((f) => f > 0).length;
      const key = estimateKey(pitchClassHistogram(track));
      (self as unknown as Worker).postMessage({
        type: 'loaded', voicedRatio: voiced / Math.max(1, track.f0.length), key,
      });
    } else if (m.type === 'render') {
      if (!pcm || !track) throw new Error('No hay toma cargada');
      const r = renderVocal(pcm, sr, m.settings as VocalSettings, track);
      const a = r.analysis;
      (self as unknown as Worker).postMessage({
        type: 'rendered', reqId: m.reqId, left: r.left, right: r.right, sampleRate: r.sampleRate, peak: r.peak,
        analysis: a && { hop: a.hop, sampleRate: a.sampleRate, inputMidi: a.inputMidi, targetMidi: a.targetMidi, outputMidi: a.outputMidi },
      }, [r.left.buffer, r.right.buffer]);
    }
  } catch (err) {
    (self as unknown as Worker).postMessage({ type: 'error', reqId: m.reqId, message: String((err as Error).message ?? err) });
  }
};
