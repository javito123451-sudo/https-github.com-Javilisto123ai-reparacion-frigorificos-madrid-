import pg from 'pg';
// BIGINT/BIGSERIAL -> number (ids y contadores caben sobradamente en 2^53)
pg.types.setTypeParser(20, (v) => Number(v));
pg.types.setTypeParser(1700, (v) => Number(v)); // NUMERIC (puntuaciones)
export const DATABASE_URL = process.env.DATABASE_URL ?? 'postgres://vocalwar:vocalwar_dev@localhost:5432/vocalwar_test';
export function createPool() { return new pg.Pool({ connectionString: DATABASE_URL, max: 10 }); }
export type Pool = pg.Pool;
