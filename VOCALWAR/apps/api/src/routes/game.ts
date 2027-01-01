import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Pool } from '../db';
import { levelFor, xpForLevel } from '../gamification';

export async function gameRoutes(app: FastifyInstance, { pool }: { pool: Pool }) {
  const auth = (app as any).authenticate;

  app.get('/api/me/progress', { preHandler: auth }, async (req: any) => {
    const s = (await pool.query('SELECT xp::int,coins::int FROM player_stats WHERE user_id=$1', [req.user.id])).rows[0] ?? { xp: 0, coins: 0 };
    const level = levelFor(s.xp);
    const ach = (await pool.query('SELECT a.code,a.title,a.badge,ua.unlocked_at FROM user_achievements ua JOIN achievements a USING(code) WHERE ua.user_id=$1 ORDER BY ua.unlocked_at', [req.user.id])).rows;
    return { ...s, level, level_start_xp: xpForLevel(level), next_level_xp: xpForLevel(level + 1), achievements: ach };
  });
  app.get('/api/achievements', { preHandler: auth }, async () => (await pool.query('SELECT code,title,description,badge,reward_coins FROM achievements ORDER BY code')).rows);

  app.get('/api/shop', { preHandler: auth }, async (req: any) =>
    (await pool.query(`SELECT s.code,s.name,s.kind,s.price_coins,s.premium_only,s.params, EXISTS(SELECT 1 FROM inventory i WHERE i.user_id=$1 AND i.item_code=s.code) owned FROM shop_items s ORDER BY s.kind,s.price_coins`, [req.user.id])).rows);

  /** Compra atómica con monedas virtuales (bloqueo de fila para evitar doble gasto). */
  app.post('/api/shop/:code/buy', { preHandler: auth }, async (req: any, reply) => {
    const code = z.string().max(60).parse(req.params.code);
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const item = (await c.query('SELECT * FROM shop_items WHERE code=$1', [code])).rows[0];
      if (!item) { await c.query('ROLLBACK'); return reply.code(404).send({ error: 'Artículo no encontrado' }); }
      const plan = (await c.query('SELECT plan FROM users WHERE id=$1', [req.user.id])).rows[0].plan;
      if (item.premium_only && plan !== 'premium') { await c.query('ROLLBACK'); return reply.code(403).send({ error: 'Requiere plan Premium' }); }
      const stats = (await c.query('SELECT coins FROM player_stats WHERE user_id=$1 FOR UPDATE', [req.user.id])).rows[0];
      if ((await c.query('SELECT 1 FROM inventory WHERE user_id=$1 AND item_code=$2', [req.user.id, code])).rows[0]) { await c.query('ROLLBACK'); return reply.code(409).send({ error: 'Ya lo tienes' }); }
      if (!stats || Number(stats.coins) < item.price_coins) { await c.query('ROLLBACK'); return reply.code(402).send({ error: 'Monedas insuficientes' }); }
      await c.query('UPDATE player_stats SET coins = coins - $2 WHERE user_id=$1', [req.user.id, item.price_coins]);
      await c.query('INSERT INTO inventory(user_id,item_code) VALUES($1,$2)', [req.user.id, code]);
      await c.query('INSERT INTO xp_events(user_id,reason,xp,coins) VALUES($1,$2,0,$3)', [req.user.id, `buy:${code}`, -item.price_coins]);
      await c.query('COMMIT');
      return { bought: code, coins: Number(stats.coins) - item.price_coins };
    } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
  });
  app.get('/api/me/inventory', { preHandler: auth }, async (req: any) =>
    (await pool.query('SELECT s.code,s.name,s.kind,s.params FROM inventory i JOIN shop_items s ON s.code=i.item_code WHERE i.user_id=$1', [req.user.id])).rows);
}
