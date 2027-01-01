import type { FastifyInstance } from 'fastify';
import { randomInt } from 'node:crypto';
import { z } from 'zod';
import { SCALES, ScaleName } from '@vocalwar/dsp';
import type { Pool } from '../db';
import type { Storage } from '../storage';
import { awardXp, unlock } from '../gamification';
import { scoreWav } from '../scoring';
import { decide, feedsInto, firstRound, roundsFor } from '../bracket';

const KEYS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const parseRef = (ref: string): [number, ScaleName] => { const [k, s] = ref.split(':'); return [Math.max(0, KEYS.indexOf(k)), (s in SCALES ? s : 'major') as ScaleName]; };
const shuffle = <T,>(a: T[]) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = randomInt(i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };

type Tx = import('pg').PoolClient;

/** Cierra un partido, avanza al ganador y, si era la final, corona al campeón. Debe llamarse dentro de una transacción con el torneo bloqueado. */
async function settle(c: Tx, m: any, t: any, pool: Pool, rewards: Array<() => Promise<unknown>>) {
  const side = decide({ scoreA: m.score_a === null ? null : +m.score_a, scoreB: m.score_b === null ? null : +m.score_b, subA: m.submitted_a, subB: m.submitted_b });
  const winner = side === 'a' ? m.player_a : m.player_b;
  await c.query("UPDATE tournament_matches SET winner_id=$2, status='done' WHERE id=$1", [m.id, winner]);
  if (m.player_a && m.player_b) rewards.push(async () => { await awardXp(pool, winner, 'tournament:match_win', 30, 10); await unlock(pool, winner, 'match_win'); });
  if (m.round === t.rounds) {
    await c.query("UPDATE tournaments SET status='finished', champion_id=$2 WHERE id=$1", [t.id, winner]);
    rewards.push(async () => { await awardXp(pool, winner, 'tournament:champion', 150, 100); await unlock(pool, winner, 'tournament_win'); });
    return;
  }
  const f = feedsInto(m.round, m.slot);
  await c.query(`UPDATE tournament_matches SET player_${f.side}=$1 WHERE tournament_id=$2 AND round=$3 AND slot=$4`, [winner, t.id, f.round, f.slot]);
  const nxt = (await c.query('SELECT * FROM tournament_matches WHERE tournament_id=$1 AND round=$2 AND slot=$3', [t.id, f.round, f.slot])).rows[0];
  if (nxt.player_a && nxt.player_b) await c.query("UPDATE tournament_matches SET status='open', ends_at=now() + make_interval(hours => $2::int) WHERE id=$1", [nxt.id, t.round_hours]);
}

/** Resuelve los partidos con plazo vencido (evaluación perezosa: no hace falta un cron). */
async function resolveExpired(pool: Pool, tid: number) {
  const c = await pool.connect(); const rewards: Array<() => Promise<unknown>> = [];
  try {
    await c.query('BEGIN');
    const t = (await c.query('SELECT * FROM tournaments WHERE id=$1 FOR UPDATE', [tid])).rows[0];
    if (t?.status === 'running') {
      for (let guard = 0; guard < 20; guard++) {
        const m = (await c.query("SELECT * FROM tournament_matches WHERE tournament_id=$1 AND status='open' AND ends_at < now() ORDER BY round, slot LIMIT 1", [tid])).rows[0];
        if (!m) break;
        await settle(c, m, (await c.query('SELECT * FROM tournaments WHERE id=$1', [tid])).rows[0], pool, rewards);
      }
    }
    await c.query('COMMIT');
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
  for (const r of rewards) await r();
}

export async function tournamentRoutes(app: FastifyInstance, { pool, storage }: { pool: Pool; storage: Storage }) {
  const auth = (app as any).authenticate;
  const id = z.coerce.number().int().positive();

  app.post('/api/tournaments', { preHandler: auth }, async (req: any, reply) => {
    const p = z.object({ title: z.string().min(3).max(80), song_ref: z.string().regex(/^[A-G]#?:\w+$/).default('C:major'),
      max_players: z.union([z.literal(4), z.literal(8), z.literal(16)]).default(8), round_hours: z.number().int().min(1).max(168).default(24) }).safeParse(req.body);
    if (!p.success) return reply.code(400).send({ error: 'Datos inválidos' });
    const t = (await pool.query('INSERT INTO tournaments(owner_id,title,song_ref,max_players,round_hours) VALUES($1,$2,$3,$4,$5) RETURNING *', [req.user.id, p.data.title, p.data.song_ref, p.data.max_players, p.data.round_hours])).rows[0];
    await pool.query('INSERT INTO tournament_players(tournament_id,user_id) VALUES($1,$2)', [t.id, req.user.id]);
    return reply.code(201).send(t);
  });

  app.get('/api/tournaments', { preHandler: auth }, async () =>
    (await pool.query(`SELECT t.*, u.username AS owner, (SELECT count(*)::int FROM tournament_players p WHERE p.tournament_id=t.id) players,
       (SELECT username FROM users WHERE id=t.champion_id) champion FROM tournaments t JOIN users u ON u.id=t.owner_id ORDER BY t.id DESC LIMIT 50`)).rows);

  app.post('/api/tournaments/:id/join', { preHandler: auth }, async (req: any, reply) => {
    const tid = id.safeParse(req.params.id); if (!tid.success) return reply.code(400).send({ error: 'id inválido' });
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const t = (await c.query('SELECT * FROM tournaments WHERE id=$1 FOR UPDATE', [tid.data])).rows[0];
      if (!t) { await c.query('ROLLBACK'); return reply.code(404).send({ error: 'Torneo no encontrado' }); }
      if (t.status !== 'registration') { await c.query('ROLLBACK'); return reply.code(409).send({ error: 'Las inscripciones están cerradas' }); }
      const n = (await c.query('SELECT count(*)::int n FROM tournament_players WHERE tournament_id=$1', [t.id])).rows[0].n;
      if (n >= t.max_players) { await c.query('ROLLBACK'); return reply.code(409).send({ error: 'Torneo completo' }); }
      await c.query('INSERT INTO tournament_players(tournament_id,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [t.id, req.user.id]);
      await c.query('COMMIT'); return { joined: true };
    } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
  });

  app.post('/api/tournaments/:id/start', { preHandler: auth }, async (req: any, reply) => {
    const tid = id.safeParse(req.params.id); if (!tid.success) return reply.code(400).send({ error: 'id inválido' });
    const c = await pool.connect(); const rewards: Array<() => Promise<unknown>> = [];
    try {
      await c.query('BEGIN');
      const t = (await c.query('SELECT * FROM tournaments WHERE id=$1 FOR UPDATE', [tid.data])).rows[0];
      if (!t) { await c.query('ROLLBACK'); return reply.code(404).send({ error: 'Torneo no encontrado' }); }
      if (t.owner_id !== req.user.id) { await c.query('ROLLBACK'); return reply.code(403).send({ error: 'Solo el organizador puede iniciar el torneo' }); }
      if (t.status !== 'registration') { await c.query('ROLLBACK'); return reply.code(409).send({ error: 'El torneo ya ha empezado' }); }
      const players = shuffle((await c.query('SELECT user_id FROM tournament_players WHERE tournament_id=$1', [t.id])).rows.map((r) => r.user_id as number));
      if (players.length < 2) { await c.query('ROLLBACK'); return reply.code(422).send({ error: 'Se necesitan al menos 2 jugadores' }); }
      const rounds = roundsFor(players.length);
      for (let i = 0; i < players.length; i++) await c.query('UPDATE tournament_players SET seed=$3 WHERE tournament_id=$1 AND user_id=$2', [t.id, players[i], i + 1]);
      await c.query("UPDATE tournaments SET status='running', rounds=$2 WHERE id=$1", [t.id, rounds]);
      const t2 = { ...t, rounds };
      for (let r = 1; r <= rounds; r++) for (let s = 0; s < 2 ** (rounds - r); s++)
        await c.query('INSERT INTO tournament_matches(tournament_id,round,slot) VALUES($1,$2,$3)', [t.id, r, s]);
      const pairs = firstRound(players);
      for (let s = 0; s < pairs.length; s++) {
        const [a, b] = pairs[s];
        await c.query('UPDATE tournament_matches SET player_a=$3, player_b=$4 WHERE tournament_id=$1 AND round=1 AND slot=$2', [t.id, s, a, b]);
        const m = (await c.query('SELECT * FROM tournament_matches WHERE tournament_id=$1 AND round=1 AND slot=$2', [t.id, s])).rows[0];
        if (b === null) await settle(c, m, t2, pool, rewards); // bye: avanza sin jugar
        else await c.query("UPDATE tournament_matches SET status='open', ends_at=now() + make_interval(hours => $2::int) WHERE id=$1", [m.id, t.round_hours]);
      }
      await c.query('COMMIT');
    } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
    for (const r of rewards) await r();
    return { started: true };
  });

  app.get('/api/tournaments/:id', { preHandler: auth }, async (req: any, reply) => {
    const tid = id.safeParse(req.params.id); if (!tid.success) return reply.code(400).send({ error: 'id inválido' });
    await resolveExpired(pool, tid.data);
    const t = (await pool.query('SELECT t.*, (SELECT username FROM users WHERE id=t.champion_id) champion, (SELECT username FROM users WHERE id=t.owner_id) owner FROM tournaments t WHERE id=$1', [tid.data])).rows[0];
    if (!t) return reply.code(404).send({ error: 'Torneo no encontrado' });
    const players = (await pool.query('SELECT u.username, p.seed FROM tournament_players p JOIN users u ON u.id=p.user_id WHERE p.tournament_id=$1 ORDER BY p.seed NULLS LAST, u.username', [t.id])).rows;
    const matches = (await pool.query(
      `SELECT m.id,m.round,m.slot,m.status,m.ends_at,CASE WHEN m.status='done' THEN m.score_a END AS score_a,CASE WHEN m.status='done' THEN m.score_b END AS score_b,ua.username AS a,ub.username AS b,uw.username AS winner,
         (m.take_a IS NOT NULL) AS sent_a, (m.take_b IS NOT NULL) AS sent_b,
         (m.player_a IS NOT NULL AND m.player_b IS NULL AND m.status='done') AS bye
       FROM tournament_matches m LEFT JOIN users ua ON ua.id=m.player_a LEFT JOIN users ub ON ub.id=m.player_b LEFT JOIN users uw ON uw.id=m.winner_id
       WHERE m.tournament_id=$1 ORDER BY m.round, m.slot`, [t.id])).rows;
    return { ...t, players, matches, joined: players.some((p) => p.username === req.user.username) };
  });

  app.post('/api/tournaments/:id/matches/:mid/submit', { preHandler: auth }, async (req: any, reply) => {
    const tid = id.safeParse(req.params.id), mid = id.safeParse(req.params.mid), b = z.object({ take_id: z.number().int() }).safeParse(req.body);
    if (!tid.success || !mid.success || !b.success) return reply.code(400).send({ error: 'Datos inválidos' });
    await resolveExpired(pool, tid.data);
    const t0 = (await pool.query('SELECT * FROM tournaments WHERE id=$1', [tid.data])).rows[0];
    const m0 = (await pool.query('SELECT * FROM tournament_matches WHERE id=$1 AND tournament_id=$2', [mid.data, tid.data])).rows[0];
    if (!t0 || !m0) return reply.code(404).send({ error: 'Partido no encontrado' });
    const side = m0.player_a === req.user.id ? 'a' : m0.player_b === req.user.id ? 'b' : null;
    if (!side) return reply.code(403).send({ error: 'No juegas este partido' });
    if (m0.status !== 'open') return reply.code(409).send({ error: m0.status === 'done' ? 'El partido ya terminó' : 'El partido aún no ha empezado' });
    if (m0[`take_${side}`]) return reply.code(409).send({ error: 'Ya has enviado tu toma' });
    const take = (await pool.query('SELECT * FROM takes WHERE id=$1 AND user_id=$2', [b.data.take_id, req.user.id])).rows[0];
    if (!take) return reply.code(404).send({ error: 'Toma no encontrada' });
    if (!/wav/.test(take.mime)) return reply.code(415).send({ error: 'Para puntuar, sube la toma en WAV' });
    const [key, scale] = parseRef(t0.song_ref);
    const s = scoreWav(new Uint8Array(await storage.get(take.storage_key)), key, scale);
    if (s.voicedSeconds < 1) return reply.code(422).send({ error: 'No se detecta suficiente voz cantada (mín. 1 s)' });

    const c = await pool.connect(); const rewards: Array<() => Promise<unknown>> = []; let final: any;
    try {
      await c.query('BEGIN');
      const t = (await c.query('SELECT * FROM tournaments WHERE id=$1 FOR UPDATE', [tid.data])).rows[0];
      let m = (await c.query('SELECT * FROM tournament_matches WHERE id=$1 FOR UPDATE', [mid.data])).rows[0];
      if (m.status !== 'open' || m[`take_${side}`]) { await c.query('ROLLBACK'); return reply.code(409).send({ error: 'El partido ya no admite envíos' }); }
      await c.query(`UPDATE tournament_matches SET take_${side}=$2, score_${side}=$3, submitted_${side}=now() WHERE id=$1`, [m.id, take.id, s.score]);
      m = (await c.query('SELECT * FROM tournament_matches WHERE id=$1', [m.id])).rows[0];
      if (m.take_a && m.take_b) await settle(c, m, t, pool, rewards);
      final = (await c.query('SELECT status, winner_id FROM tournament_matches WHERE id=$1', [m.id])).rows[0];
      await c.query('COMMIT');
    } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
    for (const r of rewards) await r();
    return { score: s.score, matchDone: final.status === 'done', youWon: final.winner_id === req.user.id };
  });
}
