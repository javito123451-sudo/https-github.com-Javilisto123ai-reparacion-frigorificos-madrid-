import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';
import { encodeWav, synthVoice, levelFor } from '@vocalwar/dsp';
import { buildApp } from '../src/app';
import { createPool } from '../src/db';
import { migrate } from '../src/migrate';
import { LocalStorage } from '../src/storage';
import { levelFor as lf } from '../src/gamification';

const pool = createPool();
let app: Awaited<ReturnType<typeof buildApp>>, base = '';
const SR = 44100;

const mp = (title: string, data: Uint8Array) => {
  const b = '----vw' + Math.random().toString(16).slice(2);
  const payload = Buffer.concat([Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="title"\r\n\r\n${title}\r\n--${b}\r\nContent-Disposition: form-data; name="file"; filename="a.wav"\r\nContent-Type: audio/wav\r\n\r\n`), Buffer.from(data), Buffer.from(`\r\n--${b}--\r\n`)]);
  return { payload, headers: { 'content-type': `multipart/form-data; boundary=${b}` } };
};
const api = async (method: string, url: string, token?: string, payload?: any, extra: any = {}) =>
  app.inject({ method: method as any, url, payload, headers: { ...(token ? { authorization: 'Bearer ' + token } : {}), ...extra } });
const reg = async (n: string) => { const r = await api('POST', '/api/auth/register', undefined, { email: `${n}@x.com`, username: n, password: 'secreto123' }); return r.json().token as string; };
const upload = async (t: string, wav: Uint8Array) => { const m = mp('t', wav); const r = await api('POST', '/api/takes', t, m.payload, m.headers); return r.json(); };
const wavOf = (cents: number, midi = 57) => encodeWav([synthVoice([{ midi, cents, seconds: 2 }], SR)], SR);

beforeAll(async () => {
  await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;'); await migrate(pool);
  app = await buildApp({ pool, storage: new LocalStorage(mkdtempSync(join(tmpdir(), 'vw-'))), jwtSecret: 'test', rateLimitMax: 10000 });
  await app.listen({ port: 0 }); base = `ws://localhost:${(app.server.address() as any).port}`;
});
afterAll(async () => { await app.close(); await pool.end(); });

describe('gamificación', () => {
  it('niveles crecientes', () => { expect(lf(0)).toBe(1); expect(lf(100)).toBe(2); expect(lf(400)).toBe(3); expect(lf(1600)).toBe(5); expect(levelFor).toBeUndefined; });
});

describe('competición + puntuación + gamificación + tienda', () => {
  let a = '', b = '', compId = 0;
  it('solo gana XP y logro al subir una toma', async () => {
    a = await reg('alice'); b = await reg('bob');
    const t = await upload(a, wavOf(0));
    expect(t.unlocked.code).toBe('first_take'); expect(t.progress.xp).toBe(5);
  });
  it('puntúa: afinada > desafinada (A vs +45¢) y ranking ordenado', async () => {
    const cr = await api('POST', '/api/competitions', a, { mode: 'versus', title: 'Duelo 1', song_ref: 'A:minor' }); compId = cr.json().id;
    const good = (await api('GET', '/api/takes', a)).json()[0].id;
    const ra = await api('POST', `/api/competitions/${compId}/entries`, a, { take_id: good });
    expect(ra.statusCode).toBe(201); expect(ra.json().pitch_score).toBeGreaterThan(90);
    const bad = await upload(b, wavOf(45));
    const rb = await api('POST', `/api/competitions/${compId}/entries`, b, { take_id: bad.id });
    expect(rb.json().pitch_score).toBeLessThan(25);
    const lb = (await api('GET', `/api/competitions/${compId}/leaderboard`, a)).json();
    expect(lb.map((x: any) => x.username)).toEqual(['alice', 'bob']); expect(lb[0].rank).toBe(1);
    expect((await api('POST', `/api/competitions/${compId}/entries`, a, { take_id: good })).statusCode).toBe(409);
  });
  it('cierra el versus y premia al ganador; logros de puntuación', async () => {
    const c = (await api('POST', `/api/competitions/${compId}/close`, a)).json();
    expect(c.closed).toBe(true);
    const p = (await api('GET', '/api/me/progress', a)).json();
    expect(p.achievements.map((x: any) => x.code)).toEqual(expect.arrayContaining(['first_take', 'first_entry', 'score_80']));
    expect(p.coins).toBeGreaterThan(50); expect(p.level).toBeGreaterThanOrEqual(2);
    expect((await api('POST', `/api/competitions/${compId}/close`, a)).statusCode).toBe(404);
  });
  it('reto diario único por día y ranking global', async () => {
    const d1 = (await api('GET', '/api/challenges/daily', a)).json(), d2 = (await api('GET', '/api/challenges/daily', b)).json();
    expect(d1.id).toBe(d2.id); expect(d1.mode).toBe('daily');
    const g = (await api('GET', '/api/rankings/global', a)).json(); expect(g[0].username).toBe('alice');
  });
  it('tienda: compra con monedas, evita doble compra, saldo insuficiente y premium', async () => {
    const before = (await api('GET', '/api/me/progress', a)).json().coins;
    const buy = await api('POST', '/api/shop/fx_chipmunk/buy', a);
    expect(buy.statusCode).toBe(200); expect(buy.json().coins).toBe(before - 120);
    expect((await api('POST', '/api/shop/fx_chipmunk/buy', a)).statusCode).toBe(409);
    expect((await api('POST', '/api/shop/fx_cathedral/buy', b)).statusCode).toBe(402);
    expect((await api('POST', '/api/shop/fx_diamond/buy', a)).statusCode).toBe(403);
    expect((await api('GET', '/api/me/inventory', a)).json()[0].code).toBe('fx_chipmunk');
    // compras concurrentes no permiten saldo negativo
    await pool.query("UPDATE player_stats SET coins=200 WHERE user_id=(SELECT id FROM users WHERE username='alice')");
    const rs = await Promise.all([api('POST', '/api/shop/fx_deep_trap/buy', a), api('POST', '/api/shop/fx_robot_gold/buy', a)]);
    expect(rs.filter((r) => r.statusCode === 200).length).toBeLessThanOrEqual(2);
    expect((await pool.query('SELECT min(coins)::int m FROM player_stats')).rows[0].m).toBeGreaterThanOrEqual(0);
  });
  it('equipos: crear, unirse, ranking', async () => {
    const t = await api('POST', '/api/teams', a, { name: 'Los Afinados' }); expect(t.statusCode).toBe(201);
    expect((await api('POST', '/api/teams', b, { name: 'Los Afinados' })).statusCode).toBe(409);
    expect((await api('POST', `/api/teams/${t.json().id}/join`, b)).statusCode).toBe(200);
    expect((await api('GET', '/api/rankings/teams', a)).json()[0].name).toBe('Los Afinados');
  });
});

describe('red social', () => {
  let a = '', b = '', post = 0;
  it('publicar, feed, like, comentario, seguir', async () => {
    a = (await api('POST', '/api/auth/login', undefined, { email: 'alice@x.com', password: 'secreto123' })).json().token;
    b = (await api('POST', '/api/auth/login', undefined, { email: 'bob@x.com', password: 'secreto123' })).json().token;
    const take = (await api('GET', '/api/takes', a)).json()[0].id;
    const p = await api('POST', '/api/posts', a, { take_id: take, caption: '¡Mi primera!' }); expect(p.statusCode).toBe(201); post = p.json().id;
    expect((await api('POST', '/api/posts', b, { take_id: take })).statusCode).toBe(404); // toma ajena
    expect((await api('POST', `/api/posts/${post}/like`, b)).json().likes).toBe(1);
    expect((await api('POST', `/api/posts/${post}/like`, b)).json().likes).toBe(1); // idempotente
    expect((await api('POST', `/api/posts/${post}/comments`, b, { body: 'Qué voz' })).statusCode).toBe(201);
    expect((await api('POST', `/api/posts/${post}/comments`, b, { body: '   ' })).statusCode).toBe(400);
    const feed = (await api('GET', '/api/feed', b)).json().items[0];
    expect(feed).toMatchObject({ id: post, username: 'alice', likes: 1, comments: 1, liked_by_me: true });
    expect((await api('POST', '/api/users/alice/follow', b)).json().following).toBe(true);
    expect((await api('POST', '/api/users/bob/follow', b)).statusCode).toBe(400);
    expect((await api('GET', '/api/users/alice', b)).json()).toMatchObject({ followers: 1, posts: 1, followed_by_me: true });
    expect((await api('GET', '/api/feed?following=true', b)).json().items).toHaveLength(1);
    // regresión: following=false NO debe filtrar por seguidos (z.coerce.boolean('false') === true)
    expect((await api('GET', '/api/feed?following=false', a)).json().items).toHaveLength(1);
    expect((await api('DELETE', `/api/posts/${post}/like`, b)).json().likes).toBe(0);
  });
});

describe('WebSocket versus', () => {
  it('rechaza sin token y difunde presencia y puntuaciones entre dos jugadores', async () => {
    const bad = new WebSocket(`${base}/ws/room/r1?token=x`);
    const code = await new Promise<number>((res) => bad.on('close', (c) => res(c)));
    expect(code).toBe(4401);
    const tok = async (e: string) => (await api('POST', '/api/auth/login', undefined, { email: e, password: 'secreto123' })).json().token;
    const [ta, tb] = [await tok('alice@x.com'), await tok('bob@x.com')];
    const wa = new WebSocket(`${base}/ws/room/r1?token=${ta}`), wb = new WebSocket(`${base}/ws/room/r1?token=${tb}`);
    const got: any[] = [];
    wb.on('message', (d) => got.push(JSON.parse(d.toString())));
    const opened = [wa, wb].map((w) => new Promise<void>((r) => w.once('open', () => r())));
    await Promise.all(opened);
    await new Promise((r) => setTimeout(r, 200));
    wa.send(JSON.stringify({ type: 'score', data: '92' })); wa.send('no json'); wa.send(JSON.stringify({ type: 'hack' }));
    await new Promise((r) => setTimeout(r, 300));
    expect(got.some((m) => m.type === 'presence' && m.users.length === 2)).toBe(true);
    expect(got.filter((m) => m.type === 'score')).toEqual([{ type: 'score', from: 'alice', data: '92' }]);
    wa.close(); wb.close();
  });
});
