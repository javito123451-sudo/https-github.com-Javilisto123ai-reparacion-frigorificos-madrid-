import type { Pool } from './db';

/** Nivel a partir de XP: nivel n empieza en 100·(n-1)² XP. */
export const levelFor = (xp: number) => Math.floor(Math.sqrt(xp / 100)) + 1;
export const xpForLevel = (lvl: number) => 100 * (lvl - 1) ** 2;

export async function awardXp(pool: Pool, userId: number, reason: string, xp: number, coins = 0) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    await c.query('INSERT INTO xp_events(user_id,reason,xp,coins) VALUES($1,$2,$3,$4)', [userId, reason, xp, coins]);
    const r = await c.query(
      `INSERT INTO player_stats(user_id,xp,coins) VALUES($1,$2,$3)
       ON CONFLICT (user_id) DO UPDATE SET xp = player_stats.xp + $2, coins = player_stats.coins + $3 RETURNING xp,coins`,
      [userId, xp, coins]);
    await c.query('COMMIT');
    return { xp: Number(r.rows[0].xp), coins: Number(r.rows[0].coins), level: levelFor(Number(r.rows[0].xp)) };
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
}

/** Desbloquea un logro una sola vez y paga su recompensa. Devuelve el logro si es nuevo. */
export async function unlock(pool: Pool, userId: number, code: string) {
  const ins = await pool.query('INSERT INTO user_achievements(user_id,code) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING code', [userId, code]);
  if (!ins.rows[0]) return null;
  const a = (await pool.query('SELECT code,title,badge,reward_coins FROM achievements WHERE code=$1', [code])).rows[0];
  if (a?.reward_coins) await awardXp(pool, userId, `achievement:${code}`, 0, a.reward_coins);
  return a ?? null;
}

/** Comprueba logros por estado (nivel, seguidores). */
export async function checkStateAchievements(pool: Pool, userId: number) {
  const out: any[] = [];
  const s = (await pool.query('SELECT xp FROM player_stats WHERE user_id=$1', [userId])).rows[0];
  if (s && levelFor(Number(s.xp)) >= 5) { const a = await unlock(pool, userId, 'level_5'); if (a) out.push(a); }
  const f = (await pool.query('SELECT count(*)::int c FROM follows WHERE followee_id=$1', [userId])).rows[0].c;
  if (f >= 5) { const a = await unlock(pool, userId, 'followers_5'); if (a) out.push(a); }
  return out;
}
