/** E2E de torneos por UI: crear, inscribirse, iniciar, enviar tomas desde dos navegadores y coronar campeón. */
import { chromium, Page } from 'playwright';
import { spawn, execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { synthVoice, encodeWav } from '@vocalwar/dsp';

const OUT = '/tmp/claude-0/s/896033770038/scratchpad/e2e3'; mkdirSync(OUT, { recursive: true });
const SR = 44100, API = 'http://localhost:3001';
const killTree = (c: { pid?: number }) => { try { process.kill(-c.pid!, 'SIGKILL'); } catch { /* ya terminado */ } };
const ok = (c: boolean, m: string) => { if (!c) { console.error('✗', m); process.exitCode = 1; } else console.log('✓', m); };
const tid = (p: Page, id: string) => p.getByTestId(id);

execSync(`su postgres -c "psql -d vocalwar_test -c 'DROP SCHEMA public CASCADE; CREATE SCHEMA public; ALTER SCHEMA public OWNER TO vocalwar;'"`, { stdio: 'ignore' });
const api = spawn('npx', ['tsx', '../api/src/server.ts'], { stdio: 'ignore', detached: true, env: { ...process.env, PORT: '3001', STORAGE_DIR: `${OUT}/storage` } });
const web = spawn('npx', ['vite', 'preview', '--port', '4179', '--strictPort'], { stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 5000));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const errors: string[] = [];
try {
  // Siembra por API: dos usuarios con una toma WAV cada uno (ana afinada, beto desafinado)
  const seed = async (name: string, cents: number) => {
    const r = await (await fetch(`${API}/api/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: `${name}@t.com`, username: name, password: 'secreto123' }) })).json();
    const f = new FormData(); f.append('title', `Toma de ${name}`); f.append('duration_ms', '2000');
    f.append('file', new Blob([encodeWav([synthVoice([{ midi: 57, cents, seconds: 2 }], SR)], SR) as BlobPart], { type: 'audio/wav' }), 'a.wav');
    const up = await fetch(`${API}/api/takes`, { method: 'POST', headers: { authorization: `Bearer ${r.token}` }, body: f });
    if (up.status !== 201) throw new Error('siembra fallida');
    return r.token as string;
  };
  const tokens = { ana: await seed('ana', 3), beto: await seed('beto', 42) };
  const open = async (who: 'ana' | 'beto') => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    await ctx.addInitScript((t) => localStorage.setItem('vocalwar.token', t as string), tokens[who]);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !/40[0-9]/.test(m.text())) errors.push(m.text()); });
    await p.goto('http://localhost:4179/');
    await tid(p, 'tab-compete').click(); await tid(p, 'sec-tour').click();
    return p;
  };
  const a = await open('ana'), b = await open('beto');

  await tid(a, 'tour-title').fill('Copa de prueba'); await tid(a, 'tour-size').selectOption('4');
  await tid(a, 'tour-create').click(); await tid(a, 'tour-detail').waitFor();
  ok((await tid(a, 'tour-players').innerText()).includes('@ana'), 'Ana crea el torneo y queda inscrita');
  ok(await tid(a, 'tour-start').isDisabled(), 'Iniciar está desactivado con un solo jugador');

  await tid(b, 'tour-refresh').click(); await tid(b, 'tour-item').first().waitFor();
  await tid(b, 'tour-item').first().click(); await tid(b, 'tour-join').click();
  await b.getByText('@beto').first().waitFor();
  ok(true, 'Beto se inscribe desde su navegador');
  ok(await tid(b, 'tour-start').count() === 0, 'Solo el organizador ve el botón de iniciar');

  await tid(a, 'tour-back').click(); await tid(a, 'tour-item').first().click();
  await a.getByText('@beto').first().waitFor();
  await tid(a, 'tour-start').click(); await tid(a, 'bracket').waitFor();
  ok((await tid(a, 'match').count()) === 1 && (await tid(a, 'match').getAttribute('data-status')) === 'open', 'Torneo iniciado: cuadro con 1 partido abierto (final directa)');

  await tid(a, 'my-match').waitFor(); await tid(a, 'tour-submit').click();
  await tid(a, 'sent-ok').waitFor({ timeout: 30000 });
  ok(true, 'Ana envía su toma y queda esperando al rival');

  await tid(b, 'tour-back').click(); await tid(b, 'tour-item').first().click();
  await tid(b, 'my-match').waitFor();
  ok(await b.getByText('✓ enviada').count() >= 1, 'Beto ve que Ana ya envió (sin ver su puntuación todavía)');
  await tid(b, 'tour-submit').click();
  await tid(b, 'champion').waitFor({ timeout: 30000 });
  ok((await tid(b, 'champion').innerText()).includes('@ana'), 'Gana la mejor afinación: Ana es campeona');
  await b.screenshot({ path: `${OUT}/bracket-beto.png`, fullPage: true });

  await a.reload(); await tid(a, 'tab-compete').click(); await tid(a, 'sec-tour').click();
  await tid(a, 'tour-item').first().waitFor();
  ok((await tid(a, 'tour-item').first().innerText()).includes('👑 @ana'), 'El listado muestra al campeón');
  await tid(a, 'tour-item').first().click(); await tid(a, 'champion').waitFor();
  await a.screenshot({ path: `${OUT}/bracket-ana.png`, fullPage: true });
  const lvl = await fetch(`${API}/api/me/progress`, { headers: { authorization: `Bearer ${tokens.ana}` } }).then((r) => r.json());
  ok(lvl.achievements.some((x: any) => x.code === 'tournament_win') && lvl.coins >= 250, `Campeona recibe logro y monedas (${lvl.coins} 🪙)`);
  ok(errors.length === 0, `Sin errores de consola ${errors.length ? JSON.stringify(errors) : ''}`);
} finally { await browser.close(); killTree(api); killTree(web); }
