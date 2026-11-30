import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openDb } from './db.js';
import { createApp } from './app.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '../dist');
const db = openDb();
const app = createApp(db, { staticDir: fs.existsSync(dist) ? dist : null });
const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`EA tool listening on http://localhost:${port}`);
  if (!fs.existsSync(dist)) console.log('No client build found: run "npm run build" or use "npm run dev".');
});
