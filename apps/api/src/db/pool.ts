import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import pg from 'pg';
import { config } from '../config';

function sslOptions(): pg.ClientConfig['ssl'] {
  if (config.DATABASE_SSL_CA_FILE) {
    // Verified connection. If the file is missing, the server stops at startup.
    return {
      ca: readFileSync(resolve(config.rootDir, config.DATABASE_SSL_CA_FILE), 'utf8'),
      rejectUnauthorized: true
    };
  }

  if (config.NODE_ENV === 'production') {
    console.warn('DATABASE_SSL_CA_FILE is not set: the database certificate is not verified.');
  }
  return { rejectUnauthorized: false };
}

export const pool = new pg.Pool({
  connectionString: config.DATABASE_URL,
  max: 5,
  ssl: sslOptions()
});

// Without this, an idle-connection error would crash the whole server.
pool.on('error', (err) => {
  console.error('Unexpected database pool error:', err.message);
});