import type { FastifyInstance } from 'fastify';
import websocket from '@fastify/websocket';

interface Peer { username: string; send: (s: string) => void }
/**
 * Salas en tiempo real para Versus/Battle/Dúo: /ws/room/:room?token=JWT
 * Protocolo (JSON): el cliente envía {type:'ready'|'score'|'chat', ...}; el servidor difunde
 * {type:'presence', users:[…]} al entrar/salir y reenvía cada mensaje con el remitente.
 * Límite de 8 usuarios por sala y 2 KB por mensaje.
 */
export async function realtimeRoutes(app: FastifyInstance) {
  await app.register(websocket, { options: { maxPayload: 2048 } });
  const rooms = new Map<string, Set<Peer>>();

  app.get('/ws/room/:room', { websocket: true }, (socket, req: any) => {
    let user: any = null, username = "";
    try { user = app.jwt.verify(String(req.query.token ?? '')); } catch { /* no válido */ }
    if (!user) { socket.close(4401, 'no autenticado'); return; }
    const room = String(req.params.room).slice(0, 40);
    const set = rooms.get(room) ?? new Set<Peer>(); rooms.set(room, set);
    if (set.size >= 8) { socket.close(4409, 'sala llena'); return; }
    username = user.username ?? `user${user.id}`;
    const peer: Peer = { username, send: (s) => socket.send(s) };
    const broadcast = (o: unknown) => { const s = JSON.stringify(o); for (const p of set) p.send(s); };
    set.add(peer);
    broadcast({ type: 'presence', users: [...set].map((p) => p.username) });
    socket.on('message', (raw: Buffer) => {
      let m: any; try { m = JSON.parse(raw.toString()); } catch { return; }
      if (!['ready', 'score', 'chat'].includes(m?.type)) return;
      broadcast({ type: m.type, from: username, data: typeof m.data === 'string' ? m.data.slice(0, 500) : m.data ?? null });
    });
    socket.on('close', () => { set.delete(peer); if (!set.size) rooms.delete(room); else broadcast({ type: 'presence', users: [...set].map((p) => p.username) }); });
  });
}
