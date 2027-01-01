import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from '../src/app';
import { createPool } from '../src/db';
import { migrate } from '../src/migrate';
import { LocalStorage } from '../src/storage';

const pool = createPool();
let app: Awaited<ReturnType<typeof buildApp>>, token = '';
const dir = mkdtempSync(join(tmpdir(), 'vw-v-'));
const multipart = (type: string, data: Buffer) => {
  const b = '----vw' + Math.random().toString(16).slice(2);
  return { payload: Buffer.concat([Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="file"; filename="v"\r\nContent-Type: ${type}\r\n\r\n`), data, Buffer.from(`\r\n--${b}--\r\n`)]),
    headers: { 'content-type': `multipart/form-data; boundary=${b}`, authorization: 'Bearer ' + token } };
};
beforeAll(async () => {
  await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;'); await migrate(pool);
  app = await buildApp({ pool, storage: new LocalStorage(dir), jwtSecret: 't', rateLimitMax: 1000 });
  token = (await app.inject({ method: 'POST', url: '/api/auth/register', payload: { email: 'v@x.com', username: 'vidu', password: 'secreto123' } })).json().token;
});
afterAll(async () => { await app.close(); await pool.end(); });

describe('conversión a MP4', () => {
  it('convierte un WebM 9:16 con audio a MP4 H.264/AAC yuv420p', async () => {
    const webm = join(dir, 'in.webm');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'testsrc=size=360x640:rate=30:duration=2', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=2', '-c:v', 'libvpx', '-c:a', 'libopus', webm]);
    const m = multipart('video/webm', readFileSync(webm));
    const r = await app.inject({ method: 'POST', url: '/api/tools/to-mp4', payload: m.payload, headers: m.headers });
    expect(r.statusCode).toBe(200); expect(r.headers['content-type']).toBe('video/mp4');
    const out = join(dir, 'out.mp4'); writeFileSync(out, r.rawPayload);
    const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', out]).toString()).streams;
    const v = info.find((s: any) => s.codec_type === 'video'), a = info.find((s: any) => s.codec_type === 'audio');
    expect([v.codec_name, v.pix_fmt, v.width, v.height, a.codec_name]).toEqual(['h264', 'yuv420p', 360, 640, 'aac']);
  });
  it('rechaza sesión ausente, tipos no permitidos y vídeos corruptos', async () => {
    const m = multipart('video/webm', Buffer.from('no soy un video'));
    expect((await app.inject({ method: 'POST', url: '/api/tools/to-mp4', payload: m.payload, headers: { 'content-type': m.headers['content-type'] } })).statusCode).toBe(401);
    expect((await app.inject({ method: 'POST', url: '/api/tools/to-mp4', payload: m.payload, headers: m.headers })).statusCode).toBe(422);
    const x = multipart('application/pdf', Buffer.from('x'));
    expect((await app.inject({ method: 'POST', url: '/api/tools/to-mp4', payload: x.payload, headers: x.headers })).statusCode).toBe(415);
  });
});
