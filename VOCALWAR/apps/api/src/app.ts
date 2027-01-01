import Fastify from 'fastify';
import jwt from '@fastify/jwt';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import type { Pool } from './db';
import type { Storage } from './storage';
import { socialRoutes } from './routes/social';
import { competitionRoutes } from './routes/competition';
import { gameRoutes } from './routes/game';
import { realtimeRoutes } from './routes/realtime';
import { videoRoutes } from './routes/video';
import { tournamentRoutes } from './routes/tournaments';
import { awardXp, unlock } from './gamification';

const ALLOWED_MIME = new Set(['audio/wav', 'audio/x-wav', 'audio/mpeg', 'audio/mp4', 'audio/webm', 'audio/ogg']);
const MAX_BYTES = 50 * 1024 * 1024;

export async function buildApp(opts: { pool: Pool; storage: Storage; jwtSecret: string; rateLimitMax?: number }) {
  const { pool, storage } = opts;
  const app = Fastify({ logger: false });
  app.setErrorHandler((e, _q, r) => { if (process.env.VW_DEBUG) console.error(e); r.code((e as any).statusCode ?? 500).send({ error: 'Error interno' }); });
  await app.register(cors, { origin: true });
  await app.register(rateLimit, { max: opts.rateLimitMax ?? 300, timeWindow: '1 minute' });
  await app.register(jwt, { secret: opts.jwtSecret, sign: { expiresIn: '30d' } });
  await app.register(multipart, { limits: { fileSize: MAX_BYTES, files: 1 } });

  const auth = async (req: any, reply: any) => { try { await req.jwtVerify(); } catch { reply.code(401).send({ error: 'No autenticado' }); } };

  app.decorate('authenticate', auth);
  app.get('/api/health', async () => ({ ok: true, db: (await pool.query('SELECT 1 AS x')).rows[0].x === 1 }));

  const credentials = z.object({
    email: z.string().email(), username: z.string().regex(/^[A-Za-z0-9_]{3,20}$/), password: z.string().min(8).max(128),
  });
  app.post('/api/auth/register', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (req, reply) => {
    const p = credentials.safeParse(req.body);
    if (!p.success) return reply.code(400).send({ error: 'Datos inválidos', details: p.error.flatten().fieldErrors });
    const hash = await bcrypt.hash(p.data.password, 11);
    try {
      const r = await pool.query(
        'INSERT INTO users(email,username,password_hash,display_name) VALUES($1,$2,$3,$4) RETURNING id,email,username,display_name,plan',
        [p.data.email, p.data.username, hash, p.data.username]);
      await pool.query('INSERT INTO player_stats(user_id) VALUES($1)', [r.rows[0].id]);
      return reply.code(201).send({ token: app.jwt.sign({ id: r.rows[0].id, username: r.rows[0].username }), user: r.rows[0] });
    } catch (e: any) {
      if (e.code === '23505') return reply.code(409).send({ error: 'Email o usuario ya existe' });
      throw e;
    }
  });
  app.post('/api/auth/login', { config: { rateLimit: { max: 20, timeWindow: '1 minute' } } }, async (req, reply) => {
    const p = z.object({ email: z.string(), password: z.string() }).safeParse(req.body);
    if (!p.success) return reply.code(400).send({ error: 'Datos inválidos' });
    const r = await pool.query('SELECT id,email,username,display_name,plan,password_hash FROM users WHERE email=$1', [p.data.email]);
    const u = r.rows[0];
    // comparación siempre ejecutada para no filtrar si el usuario existe por tiempo
    const ok = await bcrypt.compare(p.data.password, u?.password_hash ?? '$2a$11$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali');
    if (!u || !ok) return reply.code(401).send({ error: 'Credenciales incorrectas' });
    delete u.password_hash;
    return { token: app.jwt.sign({ id: u.id, username: u.username }), user: u };
  });
  app.get('/api/me', { preHandler: auth }, async (req: any) =>
    (await pool.query('SELECT id,email,username,display_name,bio,plan,created_at FROM users WHERE id=$1', [req.user.id])).rows[0]);

  // Tomas (grabaciones del Vocal Studio)
  app.post('/api/takes', { preHandler: auth }, async (req: any, reply) => {
    const file = await req.file();
    if (!file) return reply.code(400).send({ error: 'Falta el archivo de audio' });
    const mime = file.mimetype.split(';')[0];
    if (!ALLOWED_MIME.has(mime)) return reply.code(415).send({ error: 'Formato de audio no permitido' });
    const buf = await file.toBuffer();
    if (file.file.truncated) return reply.code(413).send({ error: 'Archivo demasiado grande (máx. 50 MB)' });
    const fields = (n: string) => (file.fields[n] as any)?.value as string | undefined;
    let settings = {}; try { settings = JSON.parse(fields('settings') ?? '{}'); } catch { /* ignora */ }
    const key = await storage.put(buf, mime.split('/')[1].replace('x-', '').replace('mpeg', 'mp3'));
    const r = await pool.query(
      `INSERT INTO takes(user_id,title,storage_key,mime,bytes,duration_ms,settings,is_public)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id,title,mime,bytes,duration_ms,is_public,created_at`,
      [req.user.id, (fields('title') ?? 'Sin título').slice(0, 80), key, mime, buf.length, parseInt(fields('duration_ms') ?? '') || null, settings, fields('is_public') === 'true']);
    const unlocked = await unlock(pool, req.user.id, 'first_take');
    const progress = await awardXp(pool, req.user.id, 'take', 5);
    return reply.code(201).send({ ...r.rows[0], progress, unlocked });
  });
  app.get('/api/takes', { preHandler: auth }, async (req: any) =>
    (await pool.query('SELECT id,title,mime,bytes,duration_ms,is_public,created_at FROM takes WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100', [req.user.id])).rows);
  app.get('/api/takes/:id/audio', { preHandler: auth }, async (req: any, reply) => {
    const id = z.coerce.number().int().safeParse(req.params.id);
    if (!id.success) return reply.code(400).send({ error: 'id inválido' });
    const r = await pool.query('SELECT storage_key,mime,user_id,is_public FROM takes WHERE id=$1', [id.data]);
    const t = r.rows[0];
    if (!t || (t.user_id !== req.user.id && !t.is_public)) return reply.code(404).send({ error: 'No encontrada' });
    return reply.type(t.mime).send(await storage.get(t.storage_key));
  });
  app.delete('/api/takes/:id', { preHandler: auth }, async (req: any, reply) => {
    const id = z.coerce.number().int().safeParse(req.params.id);
    if (!id.success) return reply.code(400).send({ error: 'id inválido' });
    const r = await pool.query('DELETE FROM takes WHERE id=$1 AND user_id=$2 RETURNING storage_key', [id.data, req.user.id]);
    if (!r.rows[0]) return reply.code(404).send({ error: 'No encontrada' });
    await storage.remove(r.rows[0].storage_key);
    return reply.code(204).send();
  });
  await app.register(socialRoutes, { pool });
  await app.register(competitionRoutes, { pool, storage });
  await app.register(gameRoutes, { pool });
  await app.register(realtimeRoutes);
  await app.register(videoRoutes);
  await app.register(tournamentRoutes, { pool, storage });
  return app;
}
