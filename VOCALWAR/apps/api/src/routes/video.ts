import type { FastifyInstance } from 'fastify';
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Convierte el vídeo generado en el navegador (WebM en Chrome/Android) a MP4 H.264+AAC,
 * formato que exigen TikTok, Instagram y YouTube Shorts. Requiere `ffmpeg` en el servidor.
 */
export async function videoRoutes(app: FastifyInstance) {
  const auth = (app as any).authenticate;
  app.post('/api/tools/to-mp4', { preHandler: auth, config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }, async (req: any, reply) => {
    const file = await req.file({ limits: { fileSize: 100 * 1024 * 1024 } });
    if (!file) return reply.code(400).send({ error: 'Falta el vídeo' });
    if (!/^video\/(webm|mp4)/.test(file.mimetype)) return reply.code(415).send({ error: 'Solo vídeo webm o mp4' });
    const buf = await file.toBuffer();
    if (file.file.truncated) return reply.code(413).send({ error: 'Vídeo demasiado grande (máx. 100 MB)' });
    const dir = await mkdtemp(join(tmpdir(), 'vw-vid-'));
    try {
      const inp = join(dir, 'in.' + (file.mimetype.includes('mp4') ? 'mp4' : 'webm')), out = join(dir, 'out.mp4');
      await writeFile(inp, buf);
      const code = await new Promise<number>((resolve) => {
        const p = spawn('ffmpeg', ['-y', '-v', 'error', '-i', inp, '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2,fps=30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p',
          '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], { stdio: 'ignore' });
        const kill = setTimeout(() => p.kill('SIGKILL'), 120_000);
        p.on('error', () => { clearTimeout(kill); resolve(-1); });
        p.on('close', (c) => { clearTimeout(kill); resolve(c ?? -1); });
      });
      if (code !== 0) return reply.code(code === -1 ? 501 : 422).send({ error: code === -1 ? 'El servidor no tiene ffmpeg instalado' : 'No se pudo convertir el vídeo' });
      return reply.type('video/mp4').send(await readFile(out));
    } finally { await rm(dir, { recursive: true, force: true }); }
  });
}
