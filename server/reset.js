// Deletes the database file and re-creates it with the default seed.
import fs from 'node:fs';
import path from 'node:path';
import { openDb } from './db.js';

const file = process.env.DB_PATH || path.resolve('data/ea.db');
for (const f of [file, `${file}-wal`, `${file}-shm`]) if (fs.existsSync(f)) fs.rmSync(f);
openDb(file).close();
console.log(`Database re-created at ${file}`);
