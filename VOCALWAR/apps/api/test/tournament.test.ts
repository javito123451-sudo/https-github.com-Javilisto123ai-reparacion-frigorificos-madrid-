import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { encodeWav, synthVoice } from '@vocalwar/dsp';
import { buildApp } from '../src/app';
import { createPool } from '../src/db';
import { migrate } from '../src/migrate';
import { LocalStorage } from '../src/storage';

const pool = createPool(); const SR = 44100;
let app: Awaited<ReturnType<typeof buildApp>>;
const call = (method: string, url: string, token?: string, payload?: any, headers: any = {}) =>
  app.inject({ method: method as any, url, payload, headers: { ...(token ? { authorization: 'Bearer ' + token } : {}), ...headers } });
const reg = async (n: string) => (await call('POST', '/api/auth/register', undefined, { email: `${n}@x.com`, username: n, password: 'secreto123' })).json().token as string;
const wav = (cents: number) => encodeWav([synthVoice([{ midi: 57, cents, seconds: 2 }], SR)], SR);
const upload = async (tok: string, cents: number) => {
  const b = '----vw' + Math.random().toString(16).slice(2);
  const payload = Buffer.concat([Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="file"; filename="a.wav"\r\nContent-Type: audio/wav\r\n\r\n`), Buffer.from(wav(cents)), Buffer.from(`\r\n--${b}--\r\n`)]);
  return (await call('POST', '/api/takes', tok, payload, { 'content-type': `multipart/form-data; boundary=${b}` })).json().id as number;
};
const T: Record<string, string> = {};
const detail = async (tid: number, who = 'ana') => (await call('GET', `/api/tournaments/${tid}`, T[who])).json();
const submit = async (tid: number, mid: number, who: string, cents: number) => call('POST', `/api/tournaments/${tid}/matches/${mid}/submit`, T[who], { take_id: await upload(T[who], cents) });
const matchOf = (d: any, user: string, status = 'open') => d.matches.find((m: any) => m.status === status && (m.a === user || m.b === user));

beforeAll(async () => {
  await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;'); await migrate(pool);
  app = await buildApp({ pool, storage: new LocalStorage(mkdtempSync(join(tmpdir(), 'vw-'))), jwtSecret: 't', rateLimitMax: 10000 });
  for (const n of ['ana', 'beto', 'cleo', 'dani', 'eli']) T[n] = await reg(n);
});
afterAll(async () => { await app.close(); await pool.end(); });

describe('torneo de 3 jugadores (con bye)', () => {
  let tid = 0;
  it('inscripción: crear, unirse, límites y permisos', async () => {
    const c = await call('POST', '/api/tournaments', T.ana, { title: 'Copa Afinados', song_ref: 'A:minor', max_players: 4, round_hours: 12 });
    expect(c.statusCode).toBe(201); tid = c.json().id;
    expect((await call('POST', '/api/tournaments', T.ana, { title: 'x', max_players: 5 })).statusCode).toBe(400);
    expect((await call('POST', `/api/tournaments/${tid}/start`, T.ana)).statusCode).toBe(422); // solo 1 jugador
    expect((await call('POST', `/api/tournaments/${tid}/join`, T.beto)).statusCode).toBe(200);
    expect((await call('POST', `/api/tournaments/${tid}/join`, T.beto)).statusCode).toBe(200); // idempotente
    expect((await call('POST', `/api/tournaments/${tid}/join`, T.cleo)).statusCode).toBe(200);
    expect((await call('POST', `/api/tournaments/${tid}/join`, T.dani)).statusCode).toBe(200);
    expect((await call('POST', `/api/tournaments/${tid}/join`, T.eli)).statusCode).toBe(409); // completo (4)
    expect((await call('POST', `/api/tournaments/${tid}/start`, T.beto)).statusCode).toBe(403); // no es el organizador
  });
  it('cuadro de 4: 2 rondas, 3 partidos; no se puede iniciar dos veces ni unirse tras empezar', async () => {
    expect((await call('POST', `/api/tournaments/${tid}/start`, T.ana)).statusCode).toBe(200);
    const d = await detail(tid);
    expect(d.status).toBe('running'); expect(d.rounds).toBe(2); expect(d.matches.length).toBe(3);
    expect(d.matches.filter((m: any) => m.round === 1 && m.status === 'open').length).toBe(2);
    expect(d.matches.find((m: any) => m.round === 2).status).toBe('waiting');
    expect((await call('POST', `/api/tournaments/${tid}/start`, T.ana)).statusCode).toBe(409);
    expect((await call('POST', `/api/tournaments/${tid}/join`, T.eli)).statusCode).toBe(409);
  });
  it('gana la mejor afinación, avanza a la final y se corona al campeón con premios', async () => {
    let d = await detail(tid);
    const m1 = d.matches.filter((m: any) => m.round === 1);
    const players = m1.flatMap((m: any) => [m.a, m.b]) as string[];
    // El primero de cada partido canta afinado (+2¢); el segundo desafinado (+40¢)
    const winners: string[] = [];
    for (const m of m1) {
      expect((await submit(tid, m.id, m.b, 40)).statusCode).toBe(200);
      // juego limpio: el rival NO puede ver la puntuación enviada mientras el partido siga abierto
      const mid = (await detail(tid, m.a)).matches.find((x: any) => x.id === m.id);
      expect(mid).toMatchObject({ status: 'open', score_a: null, score_b: null, sent_b: true });
      const r = await submit(tid, m.id, m.a, 2); expect(r.json()).toMatchObject({ matchDone: true, youWon: true });
      winners.push(m.a);
    }
    expect((await submit(tid, m1[0].id, m1[0].a, 2)).statusCode).toBe(409); // ya terminó
    d = await detail(tid);
    const final = d.matches.find((m: any) => m.round === 2);
    expect(final.status).toBe('open'); expect([final.a, final.b].sort()).toEqual([...winners].sort());
    const outsider = players.find((p) => !winners.includes(p))!;
    expect((await submit(tid, final.id, outsider, 2)).statusCode).toBe(403); // eliminado: no juega la final
    await submit(tid, final.id, final.a, 40); const fr = await submit(tid, final.id, final.b, 2);
    expect(fr.json().youWon).toBe(true);
    d = await detail(tid);
    expect(d).toMatchObject({ status: 'finished', champion: final.b });
    const prog = (await call('GET', '/api/me/progress', T[final.b])).json();
    expect(prog.achievements.map((a: any) => a.code)).toEqual(expect.arrayContaining(['tournament_win', 'match_win']));
    expect(prog.coins).toBeGreaterThanOrEqual(100 + 150);
  });
});

describe('byes y plazos', () => {
  it('con 3 jugadores uno pasa directo (bye) y el cuadro se completa', async () => {
    const tid = (await call('POST', '/api/tournaments', T.ana, { title: 'Trío', max_players: 4 })).json().id;
    await call('POST', `/api/tournaments/${tid}/join`, T.beto); await call('POST', `/api/tournaments/${tid}/join`, T.cleo);
    await call('POST', `/api/tournaments/${tid}/start`, T.ana);
    let d = await detail(tid);
    const bye = d.matches.find((m: any) => m.bye); expect(bye).toBeTruthy(); expect(bye.winner).toBe(bye.a);
    const open = d.matches.find((m: any) => m.round === 1 && m.status === 'open');
    await submit(tid, open.id, open.a, 3); await submit(tid, open.id, open.b, 40);
    d = await detail(tid); const final = d.matches.find((m: any) => m.round === 2);
    expect(final.status).toBe('open'); expect([final.a, final.b].sort()).toEqual([bye.a, open.a].sort());
  });
  it('plazo vencido: gana quien envió; sin envíos, el cabeza de serie; el torneo termina solo', async () => {
    const tid = (await call('POST', '/api/tournaments', T.ana, { title: 'Relámpago', max_players: 4 })).json().id;
    await call('POST', `/api/tournaments/${tid}/join`, T.beto); await call('POST', `/api/tournaments/${tid}/join`, T.cleo); await call('POST', `/api/tournaments/${tid}/join`, T.dani);
    await call('POST', `/api/tournaments/${tid}/start`, T.ana);
    let d = await detail(tid);
    const [m1, m2] = d.matches.filter((m: any) => m.round === 1);
    await submit(tid, m1.id, m1.b, 30); // solo el jugador B del primer partido envía
    await pool.query("UPDATE tournament_matches SET ends_at = now() - interval '1 minute' WHERE tournament_id=$1 AND round=1", [tid]);
    d = await detail(tid);
    expect(d.matches.find((m: any) => m.id === m1.id).winner).toBe(m1.b);
    expect(d.matches.find((m: any) => m.id === m2.id).winner).toBe(m2.a); // nadie envió -> cabeza de serie (a)
    await pool.query("UPDATE tournament_matches SET ends_at = now() - interval '1 minute' WHERE tournament_id=$1 AND round=2 AND status='open'", [tid]);
    d = await detail(tid);
    expect(d.status).toBe('finished'); expect(d.champion).toBeTruthy();
  });
  it('listado de torneos con campeón y nº de jugadores', async () => {
    const l = (await call('GET', '/api/tournaments', T.ana)).json();
    expect(l.length).toBe(3); expect(l.find((t: any) => t.title === 'Copa Afinados')).toMatchObject({ players: 4, status: 'finished' });
  });
});
