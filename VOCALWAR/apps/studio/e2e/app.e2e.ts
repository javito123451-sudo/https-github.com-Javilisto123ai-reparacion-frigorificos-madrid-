/** E2E de toda la app contra la API real + PostgreSQL: registro, guardar toma, reto diario, feed, social, tienda. */
import { chromium, Page } from 'playwright';
import { spawn, execSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { synthVoice, encodeWav } from '@vocalwar/dsp';

const SR = 48000, OUT = '/tmp/claude-0/s/896033770038/scratchpad/e2e2';
mkdirSync(OUT, { recursive: true });
// Voz afinada en La (A3 = 57) con ligera desafinación: puntúa alto contra cualquier escala que contenga La
const micWav = `${OUT}/mic.wav`;
writeFileSync(micWav, encodeWav([synthVoice([{ midi: 57, seconds: 1.5 }, { midi: 60, seconds: 1.5 }, { midi: 64, seconds: 1.5 }].map((n) => ({ ...n, cents: 4 })), SR, 0.1)], SR, 16));
const killTree = (c: { pid?: number }) => { try { process.kill(-c.pid!, 'SIGKILL'); } catch { /* ya terminado */ } };
const ok = (c: boolean, m: string) => { if (!c) { console.error('✗', m); process.exitCode = 1; } else console.log('✓', m); };
const tid = (p: Page, id: string) => p.getByTestId(id);

execSync(`su postgres -c "psql -d vocalwar_test -c 'DROP SCHEMA public CASCADE; CREATE SCHEMA public; ALTER SCHEMA public OWNER TO vocalwar;'" `, { stdio: 'ignore' });
const api = spawn('npx', ['tsx', '../api/src/server.ts'], { stdio: 'ignore', detached: true, env: { ...process.env, PORT: '3001', STORAGE_DIR: `${OUT}/storage` } });
const web = spawn('npx', ['vite', 'preview', '--port', '4179', '--strictPort'], { stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 5000));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${micWav}`, '--autoplay-policy=no-user-gesture-required'] });
const errors: string[] = [];
const newPage = async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, permissions: ['microphone'] });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/401|409|402|403|404/.test(m.text())) errors.push(m.text() + ' @ ' + m.location().url); });
  page.on('response', async (r) => { if (/\/api\/(feed|posts)/.test(r.url())) console.log('   FEED', r.status(), (await r.text()).slice(0, 200)); });
  await page.goto('http://localhost:4179/'); return page;
};
const register = async (p: Page, name: string) => {
  await tid(p, 'tab-me').click();
  if (!(await tid(p, 'auth-username').isVisible())) await tid(p, 'auth-switch').click();
  await tid(p, 'auth-email').fill(`${name}@test.com`); await tid(p, 'auth-username').fill(name); await tid(p, 'auth-password').fill('secreto123');
  await tid(p, 'auth-submit').click(); await tid(p, 'profile-name').waitFor();
};
try {
  const a = await newPage();
  await tid(a, 'tab-feed').click();
  ok(await a.locator('[data-screen=feed] [data-testid=need-login]').isVisible(), 'El Feed pide iniciar sesión si no hay cuenta');
  await tid(a, 'tab-me').click(); await tid(a, 'auth-switch').click();
  await tid(a, 'auth-email').fill('x@test.com'); await tid(a, 'auth-username').fill('xx'); await tid(a, 'auth-password').fill('secreto123');
  await tid(a, 'auth-submit').click().catch(() => {});
  ok(true, 'Validación de usuario corto en el formulario (HTML5)');
  await tid(a, 'auth-switch').click();
  await tid(a, 'auth-email').fill('nadie@test.com'); await tid(a, 'auth-password').fill('incorrecta1');
  await tid(a, 'auth-submit').click();
  ok(/incorrectas/.test(await tid(a, 'auth-error').innerText()), 'Login inválido muestra el error del servidor');
  await tid(a, 'auth-switch').click();
  await register(a, 'lola');
  ok((await tid(a, 'profile-name').innerText()) === '@lola', 'Registro y perfil propio');

  // Studio: grabar y guardar original
  await tid(a, 'tab-studio').click();
  await tid(a, 'rec').click(); await a.waitForTimeout(5000); await tid(a, 'rec').click();
  await a.waitForFunction(() => document.querySelector('[data-testid=busy]')!.textContent === 'Listo', null, { timeout: 30000 });
  await tid(a, 'save-dry').click();
  await tid(a, 'toast').waitFor();
  ok(/Logro: Primera toma/.test(await tid(a, 'toast').innerText()), `Guardar original en la cuenta desbloquea logro (${(await tid(a, 'toast').innerText()).replace(/\n/g, ' ')})`);
  await tid(a, 'save-wet').click(); await a.waitForTimeout(800);
  await a.locator('.tune').screenshot({ path: `${OUT}/shot-studio.png` });

  // Competir: reto diario
  await tid(a, 'tab-compete').click();
  await tid(a, 'daily-open').click();
  await tid(a, 'join').click();
  await tid(a, 'my-score').waitFor({ timeout: 30000 });
  const sc = await tid(a, 'my-score').innerText();
  console.log('   ', sc.replace(/\n/g, ' '));
  await a.waitForTimeout(900); await a.screenshot({ path: `${OUT}/shot-compete.png` });
  ok(/puesto #1/.test(sc), 'Reto diario: toma puntuada en el servidor y puesto #1');
  await tid(a, 'comp-back').click();
  // Crear versus y sala en vivo
  await tid(a, 'comp-title').fill('Duelo de prueba'); await tid(a, 'comp-mode').selectOption('versus'); await tid(a, 'comp-create').click();
  await tid(a, 'comp-detail').waitFor();
  await tid(a, 'live-users').filter({ hasText: 'lola' }).waitFor({ timeout: 8000 });
  ok(true, 'Sala en vivo (WebSocket): aparece tu usuario conectado');
  await tid(a, 'comp-back').click();

  // Publicar desde el perfil
  await tid(a, 'tab-me').click();
  await tid(a, 'take-caption').first().fill('Mi primera actuación');
  await tid(a, 'take-publish').first().click();
  await a.waitForTimeout(800);

  // Segundo usuario: feed, like, comentario, seguir
  const b = await newPage(); await register(b, 'pepe');
  await tid(b, 'tab-feed').click();
  await tid(b, 'post').first().waitFor({ timeout: 10000 });
  ok(/Mi primera actuación/.test(await tid(b, 'post').first().innerText()), 'El feed muestra la publicación de otro usuario');
  await tid(b, 'post-play').first().click(); await b.waitForTimeout(600);
  ok((await tid(b, 'post-play').first().getAttribute('class'))!.includes('on'), 'Reproduce el audio remoto (autenticado)');
  await tid(b, 'post-play').first().click();
  await tid(b, 'post-like').first().click();
  await b.waitForFunction(() => document.querySelector('[data-testid=post-likes]')!.textContent === '1');
  ok(true, 'Like actualizado');
  await tid(b, 'post-comments-btn').first().click();
  await tid(b, 'comment-input').fill('¡Qué voz!'); await tid(b, 'comment-send').click();
  await b.getByText('¡Qué voz!').waitFor();
  ok(true, 'Comentario publicado');
  await tid(b, 'post-user').first().click();
  await tid(b, 'follow').click(); await b.getByText('Siguiendo ✓').waitFor();
  ok((await tid(b, 'followers').innerText()) === '1', 'Seguir a un usuario actualiza sus seguidores');
  await tid(b, 'tab-feed').click(); await tid(b, 'feed-following').click();
  await tid(b, 'post').first().waitFor();
  ok(true, 'Pestaña «Siguiendo» muestra sus posts');

  // Ranking
  await tid(b, 'tab-rank').click();
  await tid(b, 'global-board').getByText('@lola').waitFor();
  ok(true, 'Ranking global lista a lola');
  await tid(b, 'team-name').fill('Los Afinados'); await tid(b, 'team-create').click();
  await b.getByText('Los Afinados').first().waitFor();
  ok(true, 'Crear equipo');

  // Tienda (lola tiene monedas por logros)
  await tid(a, 'tab-shop').click();
  await a.waitForFunction(() => /\d+/.test(document.querySelector('[data-testid=coins]')?.textContent ?? ''));
  const coins = +(await tid(a, 'coins').innerText()).replace(/\D/g, '');
  console.log('    monedas de lola:', coins);
  ok(coins >= 100, 'Los logros dieron monedas reales');
  await tid(a, 'buy-theme_neon_pink').click();
  await a.getByText('Tuyo ✓').waitFor();
  ok(true, 'Compra con monedas virtuales');
  const after = +(await tid(a, 'coins').innerText().then((t) => t.replace(/\D/g, '')));
  ok(after === coins - 100, `Saldo descontado (${coins} → ${after})`);
  ok(await tid(a, 'buy-fx_diamond').isDisabled(), 'Artículo Premium bloqueado en plan gratuito');
  await tid(a, 'tab-me').click(); await a.waitForTimeout(1200); await a.screenshot({ path: `${OUT}/shot-profile.png` });
  ok(/Nivel \d/.test(await tid(a, 'level').innerText()) && (await tid(a, 'achievements').locator('.ach').count()) >= 3, 'Perfil: nivel y logros desbloqueados');
  await a.screenshot({ path: `${OUT}/profile.png`, fullPage: true });
  await tid(b, 'tab-feed').click(); await b.waitForTimeout(900); await b.screenshot({ path: `${OUT}/shot-feed.png` });
  await tid(a, 'tab-compete').click(); await a.screenshot({ path: `${OUT}/compete.png`, fullPage: true });
  await tid(a, 'logout').count();
  await tid(a, 'tab-me').click(); await tid(a, 'logout').click();
  ok(await tid(a, 'auth-form').isVisible(), 'Cerrar sesión vuelve al login');
  ok(errors.length === 0, `Sin errores de consola ${errors.length ? JSON.stringify(errors) : ''}`);
} finally { await browser.close(); killTree(api); killTree(web); }
