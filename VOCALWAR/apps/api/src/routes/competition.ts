import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { SCALES, ScaleName } from '@vocalwar/dsp';
import type { Pool } from '../db';
import type { Storage } from '../storage';
import { awardXp, checkStateAchievements, unlock } from '../gamification';
import { scoreWav } from '../scoring';

const MODES = ['solo', 'versus', 'battle', 'duet', 'team', 'daily', 'tournament'] as const;
const KEYS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
/** song_ref: "<tónica>:<escala>", p. ej. "A:minor". Define con qué notas se puntúa la toma. */
const parseRef = (ref: string | null): [number, ScaleName] => {
  const [k, s] = (ref ?? 'C:major').split(':');
  return [Math.max(0, KEYS.indexOf(k)), (s in SCALES ? s : 'major') as ScaleName];
};

export async function competitionRoutes(app: FastifyInstance, { pool, storage }: { pool: Pool; storage: Storage }) {
  const auth = (app as any).authenticate;
  const id = z.coerce.number().int().positive();

  app.post('/api/competitions', { preHandler: auth }, async (req: any, reply) => {
    const p = z.object({
      mode: z.enum(MODES), title: z.string().min(3).max(80), song_ref: z.string().regex(/^[A-G]#?:\w+$/).default('C:major'),
      hours: z.number().min(1).max(24 * 30).default(48), parent_id: z.number().int().optional(),
    }).safeParse(req.body);
    if (!p.success) return reply.code(400).send({ error: 'Datos inválidos' });
    const r = await pool.query(
      `INSERT INTO competitions(mode,title,song_ref,ends_at,parent_id) VALUES($1,$2,$3, now() + make_interval(hours => $4::int), $5) RETURNING *`,
      [p.data.mode, p.data.title, p.data.song_ref, p.data.hours, p.data.parent_id ?? null]);
    return reply.code(201).send(r.rows[0]);
  });

  app.get('/api/competitions', { preHandler: auth }, async (req: any) => {
    const mode = z.enum(MODES).optional().parse(req.query.mode);
    return (await pool.query(
      `SELECT c.*, (SELECT count(*)::int FROM entries e WHERE e.competition_id=c.id) entries FROM competitions c
       WHERE ($1::text IS NULL OR mode=$1) AND status<>'closed' AND (ends_at IS NULL OR ends_at>now()) ORDER BY id DESC LIMIT 50`, [mode ?? null])).rows;
  });

  /** Reto diario: uno por fecha UTC, tonalidad determinista. Se crea al primer acceso del día. */
  app.get('/api/challenges/daily', { preHandler: auth }, async () => {
    const day = new Date().toISOString().slice(0, 10);
    const n = [...day].reduce((s, ch) => s + ch.charCodeAt(0), 0);
    const ref = `${KEYS[n % 12]}:${n % 2 ? 'major' : 'minor'}`;
    const title = `Reto diario ${day}`;
    await pool.query(
      `INSERT INTO competitions(mode,title,song_ref,ends_at) SELECT 'daily',$1,$2,(date_trunc('day', now() AT TIME ZONE 'UTC') + interval '1 day') AT TIME ZONE 'UTC'
       WHERE NOT EXISTS (SELECT 1 FROM competitions WHERE mode='daily' AND title=$1)`, [title, ref]);
    return (await pool.query("SELECT * FROM competitions WHERE mode='daily' AND title=$1", [title])).rows[0];
  });

  app.post('/api/competitions/:id/entries', { preHandler: auth }, async (req: any, reply) => {
    const cid = id.safeParse(req.params.id); const b = z.object({ take_id: z.number().int(), team_id: z.number().int().optional() }).safeParse(req.body);
    if (!cid.success || !b.success) return reply.code(400).send({ error: 'Datos inválidos' });
    const comp = (await pool.query('SELECT * FROM competitions WHERE id=$1', [cid.data])).rows[0];
    if (!comp) return reply.code(404).send({ error: 'Competición no encontrada' });
    if (comp.status === 'closed' || (comp.ends_at && new Date(comp.ends_at) < new Date())) return reply.code(409).send({ error: 'Competición cerrada' });
    const take = (await pool.query('SELECT * FROM takes WHERE id=$1 AND user_id=$2', [b.data.take_id, req.user.id])).rows[0];
    if (!take) return reply.code(404).send({ error: 'Toma no encontrada' });
    if (!/wav/.test(take.mime)) return reply.code(415).send({ error: 'Para puntuar, sube la toma en WAV' });
    if (b.data.team_id && !(await pool.query('SELECT 1 FROM team_members WHERE team_id=$1 AND user_id=$2', [b.data.team_id, req.user.id])).rows[0])
      return reply.code(403).send({ error: 'No perteneces a ese equipo' });
    const [key, scale] = parseRef(comp.song_ref);
    const s = scoreWav(new Uint8Array(await storage.get(take.storage_key)), key, scale);
    if (s.voicedSeconds < 1) return reply.code(422).send({ error: 'No se detecta suficiente voz cantada (mín. 1 s)' });
    try {
      const r = await pool.query('INSERT INTO entries(competition_id,user_id,team_id,take_id,pitch_score) VALUES($1,$2,$3,$4,$5) RETURNING id,pitch_score', [cid.data, req.user.id, b.data.team_id ?? null, take.id, s.score]);
      const unlocked = [await unlock(pool, req.user.id, 'first_entry'), s.score >= 80 ? await unlock(pool, req.user.id, 'score_80') : null, s.score >= 95 ? await unlock(pool, req.user.id, 'score_95') : null].filter(Boolean);
      const prog = await awardXp(pool, req.user.id, `entry:${comp.mode}`, 20 + Math.round(s.score / 2), comp.mode === 'daily' ? 15 : 5);
      unlocked.push(...(await checkStateAchievements(pool, req.user.id)));
      return reply.code(201).send({ ...r.rows[0], meanCentsOff: s.meanCentsOff, progress: prog, unlocked });
    } catch (e: any) {
      if (e.code === '23505') return reply.code(409).send({ error: 'Ya participas en esta competición' });
      throw e;
    }
  });

  app.get('/api/competitions/:id/leaderboard', { preHandler: auth }, async (req: any, reply) => {
    const cid = id.safeParse(req.params.id); if (!cid.success) return reply.code(400).send({ error: 'id inválido' });
    const rows = (await pool.query(
      `SELECT rank() OVER (ORDER BY e.pitch_score DESC NULLS LAST, e.votes DESC) AS rank, u.username, e.pitch_score, e.votes, e.take_id
       FROM entries e JOIN users u ON u.id=e.user_id WHERE e.competition_id=$1 ORDER BY rank, e.id LIMIT 100`, [cid.data])).rows;
    return rows.map((r) => ({ ...r, rank: Number(r.rank) }));
  });

  // Versus 1v1: cierra la competición y declara ganador
  app.post('/api/competitions/:id/close', { preHandler: auth }, async (req: any, reply) => {
    const cid = id.parse(req.params.id);
    const c = (await pool.query("UPDATE competitions SET status='closed' WHERE id=$1 AND status<>'closed' RETURNING id,mode", [cid])).rows[0];
    if (!c) return reply.code(404).send({ error: 'No encontrada o ya cerrada' });
    const w = (await pool.query('SELECT user_id FROM entries WHERE competition_id=$1 ORDER BY pitch_score DESC NULLS LAST, votes DESC LIMIT 1', [cid])).rows[0];
    if (w) await awardXp(pool, w.user_id, `win:${c.mode}`, 50, 25);
    return { closed: true, winner_user_id: w?.user_id ?? null };
  });

  // Equipos
  app.post('/api/teams', { preHandler: auth }, async (req: any, reply) => {
    const p = z.object({ name: z.string().min(3).max(30) }).safeParse(req.body);
    if (!p.success) return reply.code(400).send({ error: 'Datos inválidos' });
    try {
      const t = (await pool.query('INSERT INTO teams(name,owner_id) VALUES($1,$2) RETURNING id,name', [p.data.name, req.user.id])).rows[0];
      await pool.query("INSERT INTO team_members(team_id,user_id,role) VALUES($1,$2,'owner')", [t.id, req.user.id]);
      return reply.code(201).send(t);
    } catch (e: any) { if (e.code === '23505') return reply.code(409).send({ error: 'Nombre de equipo en uso' }); throw e; }
  });
  app.post('/api/teams/:id/join', { preHandler: auth }, async (req: any) => {
    await pool.query('INSERT INTO team_members(team_id,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [id.parse(req.params.id), req.user.id]);
    return { joined: true };
  });
  app.get('/api/rankings/teams', { preHandler: auth }, async () =>
    (await pool.query(`SELECT t.name, COALESCE(round(avg(e.pitch_score),2),0) avg_score, count(e.id)::int entries FROM teams t LEFT JOIN entries e ON e.team_id=t.id GROUP BY t.id ORDER BY avg_score DESC, entries DESC LIMIT 50`)).rows);

  app.get('/api/rankings/global', { preHandler: auth }, async () =>
    (await pool.query('SELECT u.username, s.xp::int xp FROM player_stats s JOIN users u ON u.id=s.user_id ORDER BY s.xp DESC, u.id LIMIT 100')).rows);
}
