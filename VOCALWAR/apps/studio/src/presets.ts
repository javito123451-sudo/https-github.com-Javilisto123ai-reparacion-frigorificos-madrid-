import { VocalSettings, DEFAULT_SETTINGS } from '@vocalwar/dsp';

export interface Preset { id: string; name: string; desc: string; apply: (s: VocalSettings) => VocalSettings }
const base = (s: VocalSettings) => s;

export const PRESETS: Preset[] = [
  { id: 'natural', name: 'Natural', desc: 'Corrección sutil e invisible',
    apply: (s) => ({ ...base(s), autotuneEnabled: true, autotune: { ...s.autotune, retuneMs: 180, humanize: 0.8, amount: 0.85, formantSemitones: 0 },
      reverb: { ...s.reverb, enabled: true, room: 0.45, mix: 0.12, damping: 0.6 }, delay: { ...s.delay, enabled: false } }) },
  { id: 'pop', name: 'Pop', desc: 'Pulido moderno con brillo',
    apply: (s) => ({ ...s, autotuneEnabled: true, autotune: { ...s.autotune, retuneMs: 45, humanize: 0.35, amount: 1, formantSemitones: 0.5 },
      reverb: { ...s.reverb, enabled: true, room: 0.6, mix: 0.2, damping: 0.5 }, delay: { ...s.delay, enabled: true, timeMs: 280, feedback: 0.25, mix: 0.15 } }) },
  { id: 'hard', name: 'Robot', desc: 'Salto instantáneo de nota (efecto T-Pain)',
    apply: (s) => ({ ...s, autotuneEnabled: true, autotune: { ...s.autotune, retuneMs: 0, humanize: 0, amount: 1, formantSemitones: 0 },
      reverb: { ...s.reverb, enabled: true, room: 0.35, mix: 0.12 }, delay: { ...s.delay, enabled: false } }) },
  { id: 'trap', name: 'Trap', desc: 'Voz grave, eco y espacio',
    apply: (s) => ({ ...s, autotuneEnabled: true, autotune: { ...s.autotune, retuneMs: 8, humanize: 0.1, amount: 1, formantSemitones: -2 },
      reverb: { ...s.reverb, enabled: true, room: 0.8, mix: 0.3, damping: 0.4 }, delay: { ...s.delay, enabled: true, timeMs: 375, feedback: 0.45, mix: 0.3 } }) },
  { id: 'dry', name: 'Seca', desc: 'Sin procesar',
    apply: () => ({ ...DEFAULT_SETTINGS, autotuneEnabled: false, autotune: { ...DEFAULT_SETTINGS.autotune }, reverb: { ...DEFAULT_SETTINGS.reverb }, delay: { ...DEFAULT_SETTINGS.delay } }) },
];
