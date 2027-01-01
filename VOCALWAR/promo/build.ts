/** Renderiza la promo fotograma a fotograma (sincronía exacta con el audio) y la codifica con ffmpeg. Uso: npx tsx build.ts */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const FPS = 30, TOTAL = 26.4, dir = resolve('frames');
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const html = readFileSync('promo.html', 'utf8').replace('__PITCH__', readFileSync('assets/pitch.json', 'utf8'));
const { writeFileSync } = await import('node:fs'); writeFileSync('.promo.built.html', html);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium' });
const page = await (await browser.newContext({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1.5 })).newPage();
page.on('pageerror', (e) => { console.error('página:', e.message); process.exitCode = 1; });
await page.goto('file://' + resolve('.promo.built.html'));
await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
const frames = Math.round(TOTAL * FPS);
for (let f = 0; f < frames; f++) {
  await page.evaluate((t) => (window as any).setT(t), f / FPS);
  await page.screenshot({ path: `${dir}/f${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
  if (f % 100 === 0) console.log(`fotograma ${f}/${frames}`);
}
await browser.close();
execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', `${dir}/f%04d.jpg`, '-i', 'assets/promo-audio.wav',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'vocalwar-promo.mp4']);
rmSync(dir, { recursive: true, force: true }); rmSync('.promo.built.html');
console.log('OK → promo/vocalwar-promo.mp4');
