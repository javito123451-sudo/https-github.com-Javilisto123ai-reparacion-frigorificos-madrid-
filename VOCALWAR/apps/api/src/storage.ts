import { mkdir, writeFile, readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

/** Abstracción de almacenamiento. Hoy: disco local. Producción: implementar S3/R2 con esta misma interfaz. */
export interface Storage {
  put(data: Buffer, ext: string): Promise<string>;
  get(key: string): Promise<Buffer>;
  remove(key: string): Promise<void>;
}
export class LocalStorage implements Storage {
  constructor(private dir: string) {}
  async put(data: Buffer, ext: string) {
    await mkdir(this.dir, { recursive: true });
    const key = `${randomUUID()}.${ext.replace(/[^a-z0-9]/gi, '').slice(0, 5) || 'bin'}`;
    await writeFile(join(this.dir, key), data); return key;
  }
  async get(key: string) { if (!/^[\w-]+\.\w+$/.test(key)) throw new Error('clave inválida'); return readFile(join(this.dir, key)); }
  async remove(key: string) { if (/^[\w-]+\.\w+$/.test(key)) await unlink(join(this.dir, key)).catch(() => {}); }
}
