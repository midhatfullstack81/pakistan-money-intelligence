import pg from 'pg';
import { config } from '../config';

export const pool = new pg.Pool({
  connectionString: config.DATABASE_URL,
  max: 5,
  ssl: { rejectUnauthorized: false }
});

// Without this, an idle-connection error would crash the whole server.
pool.on('error', (err) => {
  console.error('Unexpected database pool error:', err.message);
});