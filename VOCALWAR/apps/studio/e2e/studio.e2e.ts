/** E2E real: Chromium headless con micrófono falso (WAV desafinado) -> grabar -> AutoTune -> exportar -> medir. */
import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { synthVoice, encodeWav, decodeWav, detectPitch, hzToMidi } from '@vocalwar/dsp';

const SR = 48000, OUT = '/tmp/claude-0/s/896033770038/scratchpad/e2e';
mkdirSync(OUT, { recursive: true });
// Melodía cantada DESAFINADA: Do4 +35c, Mi4 -30c, Sol4 +28c, Mi4 -38c (1 s cada una, con huecos)
const notes = [{ midi: 60, cents: 35 }, { midi: 64, cents: -30 }, { midi: 67, cents: 28 }, { midi: 64, cents: -38 }].map((n) => ({ ...n, seconds: 1 }));
const micWav = `${OUT}/mic.wav`;
writeFileSync(micWav, encodeWav([synthVoice(notes, SR, 0.15)], SR, 16));

const killTree = (c: { pid?: number }) => { try { process.kill(-c.pid!, 'SIGKILL'); } catch { /* ya terminado */ } };
const ok = (c: boolean, m: string) => { if (!c) { console.error('✗', m); process.exitCode = 1; } else console.log('✓', m); };
/** Desviación mediana (cents) respecto a la nota cromática más cercana. */
const offPitch = (x: Float32Array, sr: number) => {
  const t = detectPitch(x, sr);
  const d = Array.from(t.f0).filter((f) => f > 0).map((f) => { const m = hzToMidi(f); return Math.abs((m - Math.round(m)) * 100); }).sort((a, b) => a - b);
  return { median: d[d.length >> 1] ?? NaN, n: d.length };
};

const STUDIO_URL = process.env.STUDIO_URL; // p. ej. file:///…/index.standalone.html (versión de un solo archivo)
const server = STUDIO_URL ? { pid: undefined } : spawn('npx', ['vite', 'preview', '--port', '4179', '--strictPort'], { stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, STUDIO_URL ? 0 : 2500));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${micWav}`, '--autoplay-policy=no-user-gesture-required'] });
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, permissions: ['microphone'], acceptDownloads: true });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text() + ' @ ' + m.location().url); });
  await page.goto(STUDIO_URL ?? 'http://localhost:4179/');

  ok(await page.getByTestId('export16').isDisabled(), 'Exportar está desactivado sin toma');
  await page.getByTestId('rec').click();
  await page.waitForTimeout(5200);
  const liveNote = await page.getByTestId('live-note').innerText();
  ok(/Nota:/.test(liveNote), `Afinador en vivo funciona durante la grabación ("${liveNote}")`);
  await page.getByTestId('rec').click();
  await page.waitForFunction(() => !document.querySelector<HTMLButtonElement>('[data-testid=play-wet]')!.disabled, null, { timeout: 30000 });
  await page.waitForFunction(() => document.querySelector('[data-testid=busy]')!.textContent === 'Listo', null, { timeout: 30000 });
  ok(true, 'Toma grabada del micrófono y procesada en el worker');

  // Modo cromático + retune instantáneo => cada nota debe caer en un semitono exacto
  await page.getByTestId('scale').selectOption('chromatic');
  await page.getByTestId('retune').fill('0');
  await page.getByTestId('humanize').fill('0');
  await page.waitForTimeout(400);
  await page.waitForFunction(() => document.querySelector('[data-testid=busy]')!.textContent === 'Listo', null, { timeout: 30000 });
  await page.screenshot({ path: `${OUT}/studio-mobile.png`, fullPage: true });

  const exp = async (testid: string) => {
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId(testid).click()]);
    const p = `${OUT}/${dl.suggestedFilename()}`; await dl.saveAs(p); return p;
  };
  const wavPath = await exp('export16');
  const wav = decodeWav(new Uint8Array(readFileSync(wavPath)));
  ok(wav.channels.length === 2 && wav.channels[0].length > wav.sampleRate * 3, `WAV exportado estéreo válido (${(wav.channels[0].length / wav.sampleRate).toFixed(1)} s @ ${wav.sampleRate} Hz)`);
  const dry = offPitch(decodeWav(new Uint8Array(readFileSync(micWav))).channels[0], SR);
  const wet = offPitch(wav.channels[0], wav.sampleRate);
  console.log(`   desviación mediana del semitono: original ${dry.median.toFixed(1)}¢ -> exportado ${wet.median.toFixed(1)}¢`);
  ok(dry.median > 20, 'La entrada estaba realmente desafinada (>20¢)');
  ok(wet.median < 8 && wet.n > 100, 'Tras AutoTune cada nota cae en el semitono exacto (<8¢)');

  // Desactivar AutoTune => el audio exportado conserva la desafinación
  await page.getByTestId('at-enabled').click();
  await page.waitForTimeout(400);
  await page.waitForFunction(() => document.querySelector('[data-testid=busy]')!.textContent === 'Listo', null, { timeout: 30000 });
  const wavOff = decodeWav(new Uint8Array(readFileSync(await exp('export16'))));
  ok(offPitch(wavOff.channels[0], wavOff.sampleRate).median > 20, 'Con AutoTune desactivado NO se corrige (control negativo)');
  await page.getByTestId('at-enabled').click();

  // Reverb + Delay alargan la cola
  await page.getByTestId('reverb-enabled').click(); await page.getByTestId('delay-enabled').click();
  await page.waitForTimeout(400);
  await page.waitForFunction(() => document.querySelector('[data-testid=busy]')!.textContent === 'Listo', null, { timeout: 30000 });
  const wavFx = decodeWav(new Uint8Array(readFileSync(await exp('export24'))));
  ok(wavFx.channels[0].length > wav.channels[0].length + 0.5 * wav.sampleRate, 'Reverb+Delay añaden cola de audio; exporta WAV 24 bit');

  // Reproducción
  await page.getByTestId('play-wet').click();
  await page.waitForTimeout(600);
  ok(/Procesada/.test(await page.getByTestId('play-wet').innerText()) && (await page.getByTestId('play-wet').innerText()).includes('■'), 'Reproduce el resultado (botón en modo stop)');
  await page.getByTestId('play-wet').click();

  // Pista de fondo: 14 s de acorde; se mezcla al exportar solo si la casilla está marcada
  const bk = Float32Array.from({ length: 14 * SR }, (_, i) => 0.2 * (Math.sin((2 * Math.PI * 130.8 * i) / SR) + Math.sin((2 * Math.PI * 196 * i) / SR)));
  writeFileSync(`${OUT}/backing.wav`, encodeWav([bk], SR, 16));
  await page.getByTestId('backing-file').setInputFiles(`${OUT}/backing.wav`);
  await page.getByTestId('with-backing').waitFor();
  const withB = decodeWav(new Uint8Array(readFileSync(await exp('export16'))));
  await page.getByTestId('with-backing').uncheck();
  const noB = decodeWav(new Uint8Array(readFileSync(await exp('export16'))));
  ok(withB.channels[0].length >= 14 * withB.sampleRate - 5 && noB.channels[0].length < 12 * noB.sampleRate, `Pista de fondo se mezcla solo si está marcada (${(withB.channels[0].length / withB.sampleRate).toFixed(1)} s vs ${(noB.channels[0].length / noB.sampleRate).toFixed(1)} s)`);

  // Vídeo vertical 9:16 generado en el navegador
  await page.getByTestId('with-backing').check();
  await page.getByTestId('backing-remove').click();
  await page.waitForFunction(() => document.querySelector('[data-testid=busy]')!.textContent === 'Listo', null, { timeout: 30000 });
  await page.getByTestId('make-video').click();
  await page.getByTestId('video-progress').waitFor();
  await page.getByTestId('video-preview').waitFor({ timeout: 60000 });
  const [vdl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('video-dl-webm').or(page.getByTestId('video-dl-mp4')).first().click()]);
  const vpath = `${OUT}/${vdl.suggestedFilename()}`; await vdl.saveAs(vpath);
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', vpath]).toString());
  const vs = probe.streams.find((x: any) => x.codec_type === 'video'), as = probe.streams.find((x: any) => x.codec_type === 'audio');
  const secs = +probe.format.duration;
  console.log(`   vídeo: ${vs.codec_name} ${vs.width}x${vs.height}, audio ${as?.codec_name}, ${secs.toFixed(1)} s, ${(+probe.format.size / 1024).toFixed(0)} KB`);
  ok(vs.width === 720 && vs.height === 1280 && !!as, 'Vídeo 9:16 (720x1280) con pista de audio');
  ok(secs > 8 && secs < 12, 'Duración del vídeo = duración del audio con efectos');
  // El fotograma no es negro: extraemos uno a mitad del vídeo y medimos su brillo
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '3', '-i', vpath, '-frames:v', '1', `${OUT}/frame.png`]);
  const lum = +execFileSync('ffmpeg', ['-v', 'error', '-i', `${OUT}/frame.png`, '-vf', 'scale=1:1,format=gray', '-f', 'rawvideo', '-'], { encoding: 'buffer' })[0];
  ok(lum > 8, `El fotograma tiene contenido visual (luminancia ${lum})`);

  // Detección de tonalidad (botón real)
  const det = page.getByTestId('detect-key');
  ok(await det.isEnabled(), `Botón de detección de tonalidad activo: "${await det.innerText()}"`);
  await page.screenshot({ path: `${OUT}/studio-fx.png`, fullPage: true });
  ok(errors.length === 0, `Sin errores de consola/página ${errors.length ? JSON.stringify(errors) : ''}`);
} finally { await browser.close(); if (!STUDIO_URL) killTree(server as any); }
