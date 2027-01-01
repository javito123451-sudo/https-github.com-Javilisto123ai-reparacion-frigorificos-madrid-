import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
writeFileSync('.p.html', readFileSync('promo.html', 'utf8').replace('__PITCH__', readFileSync('assets/pitch.json', 'utf8')));
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await (await b.newContext({ viewport: { width: 720, height: 1280 } })).newPage();
p.on('pageerror', (e) => console.error('ERR', e.message));
await p.goto('file://' + resolve('.p.html')); await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
const ts = (process.argv[2] ?? '1.5,3.5,8.5,12.5,16,19.5,22.5,25').split(',').map(Number);
for (const t of ts) { await p.evaluate((x) => (window as any).setT(x), t); await p.screenshot({ path: `/tmp/claude-0/s/896033770038/scratchpad/pv-${t}.png` }); }
await b.close();
