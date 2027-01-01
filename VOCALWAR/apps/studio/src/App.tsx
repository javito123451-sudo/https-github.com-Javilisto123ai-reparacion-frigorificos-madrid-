import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS, NOTE_NAMES, SCALES, ScaleName, VocalSettings, encodeWav, detectPitch, hzToMidi, midiName,
} from '@vocalwar/dsp';
import { MicRecorder, Take, decodeFile } from './audio/recorder';
import { Player } from './audio/player';
import { Card, Slider, Switch } from './components/Controls';
import { PitchData, PitchView } from './components/PitchView';
import { PRESETS } from './presets';

type Rendered = { left: Float32Array; right: Float32Array; sampleRate: number; peak: number; analysis: PitchData | null };
type View = 'wet' | 'dry';

const fmtSec = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

export function App() {
  const ctxRef = useRef<AudioContext | null>(null);
  const getCtx = () => (ctxRef.current ??= new AudioContext({ latencyHint: 'interactive' }));
  const playerRef = useRef<Player | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const recRef = useRef<MicRecorder | null>(null);
  const reqId = useRef(0);

  const [settings, setSettings] = useState<VocalSettings>(DEFAULT_SETTINGS);
  const [take, setTake] = useState<Take | null>(null);
  const [rendered, setRendered] = useState<Rendered | null>(null);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recSecs, setRecSecs] = useState(0);
  const [level, setLevel] = useState(0);
  const [liveNote, setLiveNote] = useState('—');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('Graba tu voz o importa un audio para empezar.');
  const [playing, setPlaying] = useState<View | null>(null);
  const [voicedRatio, setVoicedRatio] = useState<number | null>(null);
  const [preset, setPreset] = useState('');

  const at = settings.autotune;
  const patchAT = (p: Partial<typeof at>) => { setPreset(''); setSettings((s) => ({ ...s, autotune: { ...s.autotune, ...p } })); };
  const patch = (p: Partial<VocalSettings>) => { setPreset(''); setSettings((s) => ({ ...s, ...p })); };

  // Worker DSP
  useEffect(() => {
    const w = new Worker(new URL('./dsp.worker.ts', import.meta.url), { type: 'module' });
    workerRef.current = w;
    w.onmessage = (e: MessageEvent) => {
      const m = e.data;
      if (m.type === 'loaded') {
        setVoicedRatio(m.voicedRatio);
        setStatus(m.voicedRatio < 0.05 ? 'No se detecta voz cantada: acércate al micrófono o canta más fuerte.' : 'Toma lista. Ajusta los controles; se procesa automáticamente.');
        setSuggest(m.key);
      } else if (m.type === 'rendered') {
        if (m.reqId !== reqId.current) return;
        setRendered({ left: m.left, right: m.right, sampleRate: m.sampleRate, peak: m.peak, analysis: m.analysis });
        setBusy(false);
      } else if (m.type === 'error') { setError(m.message); setBusy(false); }
    };
    return () => w.terminate();
  }, []);
  const [suggest, setSuggest] = useState<{ root: number; scale: 'major' | 'minor'; score: number } | null>(null);

  const loadTake = useCallback((t: Take) => {
    playerRef.current?.stop(); setPlaying(null);
    setTake(t); setRendered(null); setSuggest(null); setError('');
    setStatus('Analizando afinación…'); setBusy(true);
    workerRef.current!.postMessage({ type: 'load', pcm: t.pcm, sampleRate: t.sampleRate });
  }, []);

  // Render automático (debounce) cuando cambian los ajustes
  useEffect(() => {
    if (!take) return;
    const h = setTimeout(() => {
      const id = ++reqId.current;
      setBusy(true);
      workerRef.current!.postMessage({ type: 'render', reqId: id, settings });
    }, 220);
    return () => clearTimeout(h);
  }, [settings, take]);

  // Grabación
  const toggleRec = async () => {
    setError('');
    if (recording) {
      const t = recRef.current!.stop(); recRef.current = null; setRecording(false); setLevel(0); setLiveNote('—');
      if (t.pcm.length < t.sampleRate * 0.3) { setError('Grabación demasiado corta.'); return; }
      loadTake(t); return;
    }
    try {
      const ctx = getCtx(); await ctx.resume();
      playerRef.current?.stop(); setPlaying(null);
      let lastLive = 0;
      const rec = await MicRecorder.start(ctx, (rms) => setLevel(Math.min(1, rms * 6)), () => {
        const now = performance.now();
        if (now - lastLive < 120 || !recRef.current) return;
        lastLive = now;
        setRecSecs(recRef.current.seconds);
        const tr = detectPitch(recRef.current.tail(4096), ctx.sampleRate, { hopMs: 20 });
        const v = Array.from(tr.f0).filter((f) => f > 0);
        if (v.length > 1) {
          const f = v.sort((a, b) => a - b)[v.length >> 1], m = hzToMidi(f), c = Math.round((m - Math.round(m)) * 100);
          setLiveNote(`${midiName(m)} ${c >= 0 ? '+' : ''}${c}¢`);
        } else setLiveNote('—');
      });
      recRef.current = rec; setRecording(true); setRecSecs(0); setStatus('Grabando… pulsa de nuevo para parar.');
    } catch (e) {
      const err = e as Error;
      setError(err.name === 'NotAllowedError' ? 'Permiso de micrófono denegado. Actívalo en los ajustes del navegador/sistema.' :
        err.name === 'NotFoundError' ? 'No se encontró ningún micrófono.' : err.message);
    }
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try { loadTake(await decodeFile(getCtx(), f)); } catch { setError('No se pudo leer ese archivo de audio.'); }
  };

  // Reproducción
  useEffect(() => { playerRef.current = new Player(getCtx()); return () => playerRef.current?.stop(); }, []);
  const duration = take ? take.pcm.length / take.sampleRate : 0;
  const play = (v: View, from = 0) => {
    const p = playerRef.current!;
    if (v === 'dry' && take) p.play([take.pcm], take.sampleRate, from);
    else if (v === 'wet' && rendered) p.play([rendered.left, rendered.right], rendered.sampleRate, from);
    else return;
    p.onEnded = () => setPlaying(null);
    setPlaying(v);
  };
  const stop = () => { playerRef.current?.stop(); setPlaying(null); };
  const getPos = useCallback(() => playerRef.current?.position ?? 0, []);

  // Exportar
  const exportWav = (bits: 16 | 24) => {
    if (!rendered) return;
    const bytes = encodeWav([rendered.left, rendered.right], rendered.sampleRate, bits);
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'audio/wav' }));
    const a = document.createElement('a');
    a.href = url; a.download = `vocalwar-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}-${bits}bit.wav`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    setStatus(`Exportado WAV ${bits} bit · ${(bytes.length / 1048576).toFixed(1)} MB`);
  };

  const pitchData = useMemo(() => (settings.autotuneEnabled ? rendered?.analysis ?? null : null), [rendered, settings.autotuneEnabled]);
  const busyLabel = busy ? 'Procesando…' : rendered ? 'Listo' : '';

  return (
    <div className="app">
      <header className="top">
        <div className="logo"><span>VOCAL</span><b>WAR</b></div>
        <div className="sub">VOCAL STUDIO</div>
      </header>

      <Card title="1 · Captura" className="capture">
        <div className="rec-row">
          <button data-testid="rec" className={`rec ${recording ? 'on' : ''}`} onClick={toggleRec} aria-label={recording ? 'Parar grabación' : 'Grabar'}>
            <span className="dot" />
          </button>
          <div className="rec-info">
            <div className="time" data-testid="rec-time">{recording ? fmtSec(recSecs) : take ? fmtSec(duration) : '0:00.0'}</div>
            <div className="meter"><i style={{ width: `${level * 100}%` }} /></div>
            <div className="live" data-testid="live-note">{recording ? `Nota: ${liveNote}` : status}</div>
          </div>
        </div>
        <label className="ghost file">
          Importar audio
          <input type="file" accept="audio/*" data-testid="file" onChange={(e) => onFile(e.target.files?.[0])} hidden />
        </label>
        {error && <div className="error" role="alert" data-testid="error">{error}</div>}
      </Card>

      <Card title="2 · Afinación" right={<span className="badge" data-testid="busy">{busyLabel}</span>} className="tune">
        <PitchView data={pitchData} keyRoot={at.key} scale={at.scale} duration={duration} getPosition={getPos}
          onSeek={(s) => { if (playing) play(playing, s); }} />
        <div className="legend"><i className="m" /> Tu voz <i className="c" /> Corregida <i className="t" /> Nota objetivo</div>
        <div className="transport">
          <button data-testid="play-dry" className={playing === 'dry' ? 'active' : ''} disabled={!take} onClick={() => (playing === 'dry' ? stop() : play('dry'))}>
            {playing === 'dry' ? '■ Original' : '▶ Original'}
          </button>
          <button data-testid="play-wet" className={`primary ${playing === 'wet' ? 'active' : ''}`} disabled={!rendered} onClick={() => (playing === 'wet' ? stop() : play('wet'))}>
            {playing === 'wet' ? '■ Procesada' : '▶ Procesada'}
          </button>
        </div>

        <div className="presets" role="group" aria-label="Presets">
          {PRESETS.map((p) => (
            <button key={p.id} data-testid={`preset-${p.id}`} title={p.desc} className={preset === p.id ? 'chip on' : 'chip'}
              onClick={() => { setSettings((s) => p.apply(s)); setPreset(p.id); }}>{p.name}</button>
          ))}
        </div>

        <div className="row between">
          <b>AutoTune</b>
          <Switch id="at-enabled" label="AutoTune activado" on={settings.autotuneEnabled} onChange={(v) => patch({ autotuneEnabled: v })} />
        </div>

        <div className={settings.autotuneEnabled ? '' : 'off'}>
          <div className="keyrow">
            <label>Tonalidad
              <select data-testid="key" value={at.key} onChange={(e) => patchAT({ key: +e.target.value })}>
                {NOTE_NAMES.map((n, i) => <option key={n} value={i}>{n}</option>)}
              </select>
            </label>
            <label>Escala
              <select data-testid="scale" value={at.scale} onChange={(e) => patchAT({ scale: e.target.value as ScaleName })}>
                {(Object.keys(SCALES) as ScaleName[]).map((k) => <option key={k} value={k}>{SCALES[k].label}</option>)}
              </select>
            </label>
            <button data-testid="detect-key" className="ghost" disabled={!suggest}
              onClick={() => suggest && patchAT({ key: suggest.root, scale: suggest.scale })}>
              {suggest ? `Detectar: ${NOTE_NAMES[suggest.root]} ${suggest.scale === 'major' ? 'mayor' : 'menor'}` : 'Detectar tonalidad'}
            </button>
          </div>
          <Slider id="retune" label="Retune Speed" value={at.retuneMs} min={0} max={400} step={1} onChange={(v) => patchAT({ retuneMs: v })}
            fmt={(v) => (v === 0 ? '0 ms · instantáneo' : `${v} ms`)} hint="0 = efecto robot; más alto = corrección más natural" />
          <Slider id="humanize" label="Humanize" value={at.humanize} min={0} max={1} step={0.01} onChange={(v) => patchAT({ humanize: v })}
            fmt={(v) => `${Math.round(v * 100)}%`} hint="Conserva el vibrato y la expresión naturales" />
          <Slider id="amount" label="Intensidad" value={at.amount} min={0} max={1} step={0.01} onChange={(v) => patchAT({ amount: v })}
            fmt={(v) => `${Math.round(v * 100)}%`} />
          <Slider id="formant" label="Formant" value={at.formantSemitones} min={-8} max={8} step={0.1} onChange={(v) => patchAT({ formantSemitones: v })}
            fmt={(v) => `${v > 0 ? '+' : ''}${v.toFixed(1)} st`} hint="Cambia el timbre (más grande/pequeño) sin cambiar la nota" />
        </div>
      </Card>

      <Card title="3 · Efectos" className="fx">
        <div className="row between"><b>Delay</b>
          <Switch id="delay-enabled" label="Delay activado" on={settings.delay.enabled} onChange={(v) => patch({ delay: { ...settings.delay, enabled: v } })} /></div>
        <div className={settings.delay.enabled ? '' : 'off'}>
          <Slider id="delay-time" label="Tiempo" value={settings.delay.timeMs} min={60} max={900} step={5} fmt={(v) => `${v} ms`}
            onChange={(v) => patch({ delay: { ...settings.delay, timeMs: v } })} />
          <Slider id="delay-fb" label="Repeticiones" value={settings.delay.feedback} min={0} max={0.9} step={0.01} fmt={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => patch({ delay: { ...settings.delay, feedback: v } })} />
          <Slider id="delay-mix" label="Mezcla" value={settings.delay.mix} min={0} max={1} step={0.01} fmt={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => patch({ delay: { ...settings.delay, mix: v } })} />
        </div>
        <div className="row between"><b>Reverb</b>
          <Switch id="reverb-enabled" label="Reverb activada" on={settings.reverb.enabled} onChange={(v) => patch({ reverb: { ...settings.reverb, enabled: v } })} /></div>
        <div className={settings.reverb.enabled ? '' : 'off'}>
          <Slider id="reverb-room" label="Tamaño de sala" value={settings.reverb.room} min={0} max={1} step={0.01} fmt={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => patch({ reverb: { ...settings.reverb, room: v } })} />
          <Slider id="reverb-damp" label="Absorción (agudos)" value={settings.reverb.damping} min={0} max={1} step={0.01} fmt={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => patch({ reverb: { ...settings.reverb, damping: v } })} />
          <Slider id="reverb-mix" label="Mezcla" value={settings.reverb.mix} min={0} max={1} step={0.01} fmt={(v) => `${Math.round(v * 100)}%`}
            onChange={(v) => patch({ reverb: { ...settings.reverb, mix: v } })} />
        </div>
        <Slider id="gain" label="Volumen de salida" value={settings.gainDb} min={-12} max={6} step={0.5} fmt={(v) => `${v > 0 ? '+' : ''}${v} dB`}
          onChange={(v) => patch({ gainDb: v })} hint="Se aplica un limitador para evitar distorsión digital" />
      </Card>

      <Card title="4 · Exportar" className="export">
        <div className="export-row">
          <button data-testid="export16" className="primary" disabled={!rendered || busy} onClick={() => exportWav(16)}>WAV 16 bit</button>
          <button data-testid="export24" disabled={!rendered || busy} onClick={() => exportWav(24)}>WAV 24 bit</button>
        </div>
        {voicedRatio !== null && <small className="muted">Voz detectada en el {(voicedRatio * 100).toFixed(0)}% de la toma.</small>}
      </Card>
    </div>
  );
}
