import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Pool } from '../db';
import { awardXp, checkStateAchievements, unlock } from '../gamification';

export async function socialRoutes(app: FastifyInstance, { pool }: { pool: Pool }) {
  const auth = (app as any).authenticate;
  const idParam = z.coerce.number().int().positive();

  app.post('/api/posts', { preHandler: auth }, async (req: any, reply) => {
    const p = z.object({ take_id: z.number().int(), caption: z.string().max(300).default('') }).safeParse(req.body);
    if (!p.success) return reply.code(400).send({ error: 'Datos inválidos' });
    const t = await pool.query('UPDATE takes SET is_public=true WHERE id=$1 AND user_id=$2 RETURNING id', [p.data.take_id, req.user.id]);
    if (!t.rows[0]) return reply.code(404).send({ error: 'Toma no encontrada' });
    const r = await pool.query('INSERT INTO posts(user_id,take_id,caption) VALUES($1,$2,$3) RETURNING id,take_id,caption,created_at', [req.user.id, p.data.take_id, p.data.caption]);
    const unlocked = await unlock(pool, req.user.id, 'first_post');
    const prog = await awardXp(pool, req.user.id, 'post', 15);
    return reply.code(201).send({ ...r.rows[0], progress: prog, unlocked });
  });

  app.get('/api/feed', { preHandler: auth }, async (req: any) => {
    const q = z.object({ before: z.coerce.number().int().optional(), limit: z.coerce.number().int().min(1).max(50).default(20), following: z.enum(['true', 'false']).default('false').transform((v) => v === 'true') }).parse(req.query);
    const r = await pool.query(
      `SELECT p.id,p.caption,p.take_id,p.created_at,u.username,u.display_name,
         (SELECT count(*)::int FROM likes l WHERE l.post_id=p.id) AS likes,
         (SELECT count(*)::int FROM comments c WHERE c.post_id=p.id) AS comments,
         EXISTS(SELECT 1 FROM likes l WHERE l.post_id=p.id AND l.user_id=$1) AS liked_by_me
       FROM posts p JOIN users u ON u.id=p.user_id
       WHERE ($2::bigint IS NULL OR p.id < $2)
         AND (NOT $4 OR p.user_id IN (SELECT followee_id FROM follows WHERE follower_id=$1))
       ORDER BY p.id DESC LIMIT $3`, [req.user.id, q.before ?? null, q.limit, q.following]);
    return { items: r.rows, next: r.rows.length === q.limit ? r.rows[r.rows.length - 1].id : null };
  });

  app.post('/api/posts/:id/like', { preHandler: auth }, async (req: any, reply) => {
    const id = idParam.safeParse(req.params.id); if (!id.success) return reply.code(400).send({ error: 'id inválido' });
    const ex = await pool.query('SELECT 1 FROM posts WHERE id=$1', [id.data]);
    if (!ex.rows[0]) return reply.code(404).send({ error: 'No encontrada' });
    await pool.query('INSERT INTO likes(post_id,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [id.data, req.user.id]);
    return { likes: (await pool.query('SELECT count(*)::int c FROM likes WHERE post_id=$1', [id.data])).rows[0].c };
  });
  app.delete('/api/posts/:id/like', { preHandler: auth }, async (req: any) => {
    const id = idParam.parse(req.params.id);
    await pool.query('DELETE FROM likes WHERE post_id=$1 AND user_id=$2', [id, req.user.id]);
    return { likes: (await pool.query('SELECT count(*)::int c FROM likes WHERE post_id=$1', [id])).rows[0].c };
  });

  app.post('/api/posts/:id/comments', { preHandler: auth }, async (req: any, reply) => {
    const id = idParam.safeParse(req.params.id); const b = z.object({ body: z.string().trim().min(1).max(500) }).safeParse(req.body);
    if (!id.success || !b.success) return reply.code(400).send({ error: 'Datos inválidos' });
    if (!(await pool.query('SELECT 1 FROM posts WHERE id=$1', [id.data])).rows[0]) return reply.code(404).send({ error: 'No encontrada' });
    const r = await pool.query('INSERT INTO comments(post_id,user_id,body) VALUES($1,$2,$3) RETURNING id,body,created_at', [id.data, req.user.id, b.data.body]);
    return reply.code(201).send(r.rows[0]);
  });
  app.get('/api/posts/:id/comments', { preHandler: auth }, async (req: any) =>
    (await pool.query('SELECT c.id,c.body,c.created_at,u.username FROM comments c JOIN users u ON u.id=c.user_id WHERE c.post_id=$1 ORDER BY c.id LIMIT 200', [idParam.parse(req.params.id)])).rows);

  app.post('/api/users/:username/follow', { preHandler: auth }, async (req: any, reply) => {
    const u = (await pool.query('SELECT id FROM users WHERE username=$1', [req.params.username])).rows[0];
    if (!u) return reply.code(404).send({ error: 'Usuario no encontrado' });
    if (u.id === req.user.id) return reply.code(400).send({ error: 'No puedes seguirte a ti mismo' });
    await pool.query('INSERT INTO follows(follower_id,followee_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [req.user.id, u.id]);
    await checkStateAchievements(pool, u.id);
    return { following: true };
  });
  app.delete('/api/users/:username/follow', { preHandler: auth }, async (req: any) => {
    await pool.query('DELETE FROM follows WHERE follower_id=$1 AND followee_id=(SELECT id FROM users WHERE username=$2)', [req.user.id, req.params.username]);
    return { following: false };
  });
  app.get('/api/users/:username', { preHandler: auth }, async (req: any, reply) => {
    const r = await pool.query(
      `SELECT u.id,u.username,u.display_name,u.bio,u.created_at,COALESCE(s.xp,0)::int xp,
        (SELECT count(*)::int FROM follows WHERE followee_id=u.id) followers,
        (SELECT count(*)::int FROM follows WHERE follower_id=u.id) following,
        (SELECT count(*)::int FROM posts WHERE user_id=u.id) posts,
        EXISTS(SELECT 1 FROM follows WHERE follower_id=$2 AND followee_id=u.id) followed_by_me
       FROM users u LEFT JOIN player_stats s ON s.user_id=u.id WHERE u.username=$1`, [req.params.username, req.user.id]);
    if (!r.rows[0]) return reply.code(404).send({ error: 'Usuario no encontrado' });
    return r.rows[0];
  });
}
