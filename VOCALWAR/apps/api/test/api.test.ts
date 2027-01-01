import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { encodeWav } from '@vocalwar/dsp';
import { buildApp } from '../src/app';
import { createPool } from '../src/db';
import { migrate } from '../src/migrate';
import { LocalStorage } from '../src/storage';

const pool = createPool();
let app: Awaited<ReturnType<typeof buildApp>>;
const uname = 'u' + Date.now().toString(36);

beforeAll(async () => {
  await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
  const applied = await migrate(pool);
  expect(applied.length).toBe(6);
  app = await buildApp({ pool, storage: new LocalStorage(mkdtempSync(join(tmpdir(), 'vw-'))), jwtSecret: 'test', rateLimitMax: 1000 });
});
afterAll(async () => { await app.close(); await pool.end(); });

const multipart = (fields: Record<string, string>, file: { name: string; type: string; data: Uint8Array }) => {
  const b = '----vw' + Math.random().toString(16).slice(2);
  const parts: Buffer[] = [];
  for (const [k, v] of Object.entries(fields)) parts.push(Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
  parts.push(Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="file"; filename="${file.name}"\r\nContent-Type: ${file.type}\r\n\r\n`), Buffer.from(file.data), Buffer.from(`\r\n--${b}--\r\n`));
  return { payload: Buffer.concat(parts), headers: { 'content-type': `multipart/form-data; boundary=${b}` } };
};

describe('API', () => {
  let token = '', takeId = 0;
  it('health + migraciones idempotentes', async () => {
    expect((await app.inject('/api/health')).json()).toEqual({ ok: true, db: true });
    expect(await migrate(pool)).toEqual([]);
  });
  it('registro, duplicado, validación', async () => {
    const r = await app.inject({ method: 'POST', url: '/api/auth/register', payload: { email: `${uname}@x.com`, username: uname, password: 'secreto123' } });
    expect(r.statusCode).toBe(201); token = r.json().token;
    expect((await app.inject({ method: 'POST', url: '/api/auth/register', payload: { email: `${uname}@x.com`, username: uname + 'b', password: 'secreto123' } })).statusCode).toBe(409);
    expect((await app.inject({ method: 'POST', url: '/api/auth/register', payload: { email: 'no', username: 'a', password: '1' } })).statusCode).toBe(400);
    expect((await pool.query('SELECT count(*)::int c FROM player_stats')).rows[0].c).toBe(1);
  });
  it('login correcto/incorrecto y /me protegido', async () => {
    expect((await app.inject({ method: 'POST', url: '/api/auth/login', payload: { email: `${uname}@x.com`, password: 'mala' } })).statusCode).toBe(401);
    const l = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { email: `${uname}@x.com`, password: 'secreto123' } });
    expect(l.statusCode).toBe(200); expect(l.json().user.password_hash).toBeUndefined();
    expect((await app.inject('/api/me')).statusCode).toBe(401);
    expect((await app.inject({ url: '/api/me', headers: { authorization: 'Bearer ' + token } })).json().username).toBe(uname);
  });
  it('sube, lista, descarga y borra una toma WAV real', async () => {
    const wav = encodeWav([Float32Array.from({ length: 4410 }, (_, i) => Math.sin(i / 10))], 44100);
    const m = multipart({ title: 'Mi toma', duration_ms: '100', settings: '{"retuneMs":20}' }, { name: 'a.wav', type: 'audio/wav', data: wav });
    const up = await app.inject({ method: 'POST', url: '/api/takes', payload: m.payload, headers: { ...m.headers, authorization: 'Bearer ' + token } });
    expect(up.statusCode).toBe(201); takeId = up.json().id;
    const list = await app.inject({ url: '/api/takes', headers: { authorization: 'Bearer ' + token } });
    expect(list.json()).toHaveLength(1);
    const dl = await app.inject({ url: `/api/takes/${takeId}/audio`, headers: { authorization: 'Bearer ' + token } });
    expect(dl.rawPayload.equals(Buffer.from(wav))).toBe(true);
    // otro usuario no puede leerla (privada)
    const o = await app.inject({ method: 'POST', url: '/api/auth/register', payload: { email: `o${uname}@x.com`, username: 'o' + uname, password: 'secreto123' } });
    expect((await app.inject({ url: `/api/takes/${takeId}/audio`, headers: { authorization: 'Bearer ' + o.json().token } })).statusCode).toBe(404);
    expect((await app.inject({ method: 'DELETE', url: `/api/takes/${takeId}`, headers: { authorization: 'Bearer ' + o.json().token } })).statusCode).toBe(404);
    expect((await app.inject({ method: 'DELETE', url: `/api/takes/${takeId}`, headers: { authorization: 'Bearer ' + token } })).statusCode).toBe(204);
  });
  it('rechaza formatos no permitidos y subidas sin sesión', async () => {
    const m = multipart({}, { name: 'x.exe', type: 'application/octet-stream', data: new Uint8Array(10) });
    expect((await app.inject({ method: 'POST', url: '/api/takes', payload: m.payload, headers: { ...m.headers, authorization: 'Bearer ' + token } })).statusCode).toBe(415);
    expect((await app.inject({ method: 'POST', url: '/api/takes', payload: m.payload, headers: m.headers })).statusCode).toBe(401);
  });
});
