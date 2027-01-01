import pg from 'pg';
export const DATABASE_URL = process.env.DATABASE_URL ?? 'postgres://vocalwar:vocalwar_dev@localhost:5432/vocalwar_test';
export function createPool() { return new pg.Pool({ connectionString: DATABASE_URL, max: 10 }); }
export type Pool = pg.Pool;
