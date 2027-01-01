import { buildApp } from './app';
import { createPool } from './db';
import { migrate } from './migrate';
import { LocalStorage } from './storage';

const secret = process.env.JWT_SECRET;
if (!secret && process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET es obligatorio en producción');
const pool = createPool();
console.log('Migraciones:', await migrate(pool));
const app = await buildApp({ pool, storage: new LocalStorage(process.env.STORAGE_DIR ?? './storage'), jwtSecret: secret ?? 'dev-only-secret-change-me' });
await app.listen({ port: +(process.env.PORT ?? 3001), host: '0.0.0.0' });
console.log('VOCALWAR API en :' + (process.env.PORT ?? 3001));
