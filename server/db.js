import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DOMAINS, NORA_DOMAINS, REGISTERS } from '../shared/model.js';
import { COMPONENT_TYPES, RELATIONSHIP_TYPES, RELATIONSHIP_RULES } from './seed/metamodel.js';
import { PRINCIPLES, PHASES, STANDARDS, EVIDENCE } from './seed/nora.js';
import { SAMPLE_COMPONENTS, SAMPLE_RELATIONS, SAMPLE_PRINCIPLE_LINKS, SAMPLE_REGISTERS } from './seed/sample.js';

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
export function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(test, Buffer.from(hash, 'hex'));
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
  name_ar TEXT, name_en TEXT, email TEXT, role TEXT NOT NULL DEFAULT 'viewer', active INTEGER NOT NULL DEFAULT 1,
  must_change_password INTEGER NOT NULL DEFAULT 0, failed_logins INTEGER NOT NULL DEFAULT 0, locked_until TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS domains (code TEXT PRIMARY KEY, name_en TEXT, name_ar TEXT, color TEXT, sort INTEGER);
CREATE TABLE IF NOT EXISTS component_types (
  code TEXT PRIMARY KEY, domain TEXT NOT NULL, name_en TEXT, name_ar TEXT, attributes TEXT NOT NULL DEFAULT '[]', sort INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS relationship_types (code TEXT PRIMARY KEY, name_en TEXT, name_ar TEXT, inv_en TEXT, inv_ar TEXT);
CREATE TABLE IF NOT EXISTS relationship_rules (
  id INTEGER PRIMARY KEY, source_type TEXT NOT NULL, rel_type TEXT NOT NULL, target_type TEXT NOT NULL,
  UNIQUE(source_type, rel_type, target_type));
CREATE TABLE IF NOT EXISTS components (
  id INTEGER PRIMARY KEY, type TEXT NOT NULL, code TEXT, name_en TEXT, name_ar TEXT,
  description_en TEXT, description_ar TEXT, owner TEXT, state TEXT NOT NULL DEFAULT 'current',
  lifecycle TEXT NOT NULL DEFAULT 'active', attrs TEXT NOT NULL DEFAULT '{}', version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_components_type ON components(type);
CREATE TABLE IF NOT EXISTS relationships (
  id INTEGER PRIMARY KEY, source_id INTEGER NOT NULL, target_id INTEGER NOT NULL, type TEXT NOT NULL,
  description TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(source_id, target_id, type));
CREATE INDEX IF NOT EXISTS idx_rel_src ON relationships(source_id);
CREATE INDEX IF NOT EXISTS idx_rel_tgt ON relationships(target_id);
CREATE TABLE IF NOT EXISTS principles (
  id INTEGER PRIMARY KEY, code TEXT UNIQUE, domain TEXT, name_en TEXT, name_ar TEXT,
  statement_en TEXT, statement_ar TEXT, rationale TEXT, implications TEXT);
CREATE TABLE IF NOT EXISTS principle_links (principle_id INTEGER, component_id INTEGER, PRIMARY KEY(principle_id, component_id));
CREATE TABLE IF NOT EXISTS change_requests (
  id INTEGER PRIMARY KEY, number TEXT, title TEXT, entity TEXT NOT NULL, action TEXT NOT NULL,
  target_id INTEGER, payload TEXT, before TEXT, status TEXT NOT NULL DEFAULT 'pending',
  requested_by INTEGER, reviewed_by INTEGER, comment TEXT, result_id INTEGER,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP, decided_at TEXT);
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY, at TEXT DEFAULT CURRENT_TIMESTAMP, user_id INTEGER, action TEXT, entity TEXT, entity_id INTEGER, details TEXT);
CREATE TABLE IF NOT EXISTS phases (code TEXT PRIMARY KEY, sort INTEGER, name_en TEXT, name_ar TEXT, goal_en TEXT, goal_ar TEXT);
CREATE TABLE IF NOT EXISTS cycle_steps (
  id INTEGER PRIMARY KEY, phase TEXT NOT NULL, sort INTEGER, domain TEXT, name_en TEXT, name_ar TEXT,
  output_en TEXT, output_ar TEXT, status TEXT NOT NULL DEFAULT 'not_started', owner TEXT, due_date TEXT, notes TEXT, evidence TEXT);
CREATE TABLE IF NOT EXISTS views (
  id INTEGER PRIMARY KEY, name_en TEXT, name_ar TEXT, description TEXT, component_ids TEXT NOT NULL DEFAULT '[]',
  layout TEXT, created_by INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY, user_id INTEGER, message_en TEXT, message_ar TEXT, link TEXT, read INTEGER DEFAULT 0, at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS page_views (path TEXT PRIMARY KEY, count INTEGER DEFAULT 0, last_at TEXT);
`;

function registerTableSql(name, cfg) {
  const cols = cfg.fields.map((fld) => {
    if (fld.key === 'code') return 'code TEXT';
    if (fld.type === 'number') return `${fld.key} REAL`;
    if (fld.type === 'ref') return `${fld.key} INTEGER`;
    return `${fld.key} TEXT`;
  });
  return `CREATE TABLE IF NOT EXISTS ${cfg.table} (id INTEGER PRIMARY KEY, ${cols.join(', ')}, is_sample INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP);`;
}

export function openDb(file = process.env.DB_PATH || path.resolve('data/ea.db')) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA);
  for (const [name, cfg] of Object.entries(REGISTERS)) db.exec(registerTableSql(name, cfg));
  // sample flag column on components
  const cols = db.prepare('PRAGMA table_info(components)').all().map((c) => c.name);
  if (!cols.includes('is_sample')) db.exec('ALTER TABLE components ADD COLUMN is_sample INTEGER DEFAULT 0');
  const seeded = db.prepare("SELECT value FROM settings WHERE key='seeded'").get();
  if (!seeded) seed(db, { sample: process.env.SEED_SAMPLE !== 'false' });
  return db;
}

export function tx(db, fn) {
  db.exec('BEGIN');
  try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
}

export function seed(db, { sample = true } = {}) {
  tx(db, () => {
    const setS = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
    setS.run('org_name_en', 'Government Entity');
    setS.run('org_name_ar', 'الجهة الحكومية');
    setS.run('require_approval', 'true');
    setS.run('session_hours', '8');
    setS.run('max_failed_logins', '5');

    const insD = db.prepare('INSERT OR REPLACE INTO domains (code, name_en, name_ar, color, sort) VALUES (?,?,?,?,?)');
    DOMAINS.forEach((d, i) => insD.run(d.code, d.en, d.ar, d.color, i));
    const insT = db.prepare('INSERT OR REPLACE INTO component_types (code, domain, name_en, name_ar, attributes, sort) VALUES (?,?,?,?,?,?)');
    COMPONENT_TYPES.forEach((t, i) => insT.run(t.code, t.domain, t.en, t.ar, JSON.stringify(t.attributes), i));
    const insR = db.prepare('INSERT OR REPLACE INTO relationship_types (code, name_en, name_ar, inv_en, inv_ar) VALUES (?,?,?,?,?)');
    RELATIONSHIP_TYPES.forEach((r) => insR.run(r.code, r.en, r.ar, r.inv_en, r.inv_ar));
    const insRule = db.prepare('INSERT OR IGNORE INTO relationship_rules (source_type, rel_type, target_type) VALUES (?,?,?)');
    RELATIONSHIP_RULES.forEach(([s, r, t]) => insRule.run(s, r, t));

    const insP = db.prepare('INSERT OR REPLACE INTO principles (code, domain, name_en, name_ar, statement_en, statement_ar) VALUES (?,?,?,?,?,?)');
    PRINCIPLES.forEach((p) => insP.run(p.code, p.domain, p.en, p.ar, p.st_en, p.st_ar));

    const insPh = db.prepare('INSERT OR REPLACE INTO phases (code, sort, name_en, name_ar, goal_en, goal_ar) VALUES (?,?,?,?,?,?)');
    const insStep = db.prepare('INSERT INTO cycle_steps (phase, sort, domain, name_en, name_ar, output_en, output_ar) VALUES (?,?,?,?,?,?,?)');
    PHASES.forEach((ph, i) => {
      insPh.run(ph.code, i + 1, ph.en, ph.ar, ph.goal_en, ph.goal_ar);
      let sort = 0;
      ph.steps.forEach((st) => {
        if (st.perDomain) NORA_DOMAINS.forEach((d) => insStep.run(ph.code, ++sort, d.code, st.en, st.ar, st.out_en, st.out_ar));
        else insStep.run(ph.code, ++sort, null, st.en, st.ar, st.out_en, st.out_ar);
      });
    });

    const insStd = db.prepare('INSERT INTO standards (code, axis, title_en, title_ar, mode, status) VALUES (?,?,?,?,?,?)');
    STANDARDS.forEach((s, i) => insStd.run(`STD-${String(i + 1).padStart(2, '0')}`, s.axis, s.en, s.ar, s.mode, s.mode === 'tool' ? 'met' : 'not_started'));
    const insEv = db.prepare('INSERT INTO evidence (code, qiyas_domain, title_en, title_ar, status) VALUES (?,?,?,?,?)');
    EVIDENCE.forEach((e, i) => insEv.run(`EV-${String(i + 1).padStart(2, '0')}`, e.d, e.en, e.ar, 'not_started'));

    const insU = db.prepare('INSERT OR IGNORE INTO users (username, password_hash, name_en, name_ar, role, must_change_password) VALUES (?,?,?,?,?,?)');
    insU.run('admin', hashPassword(process.env.ADMIN_PASSWORD || 'admin123'), 'System Administrator', 'مدير النظام', 'admin', process.env.ADMIN_PASSWORD ? 0 : 1);
    if (sample) {
      const demo = process.env.DEMO_PASSWORD || 'demo123';
      insU.run('lead', hashPassword(demo), 'EA Practice Lead', 'رئيس ممارسة البنية المؤسسية', 'lead', 0);
      insU.run('architect', hashPassword(demo), 'Enterprise Architect', 'مهندس البنية المؤسسية', 'architect', 0);
      insU.run('editor', hashPassword(demo), 'Editor', 'المحرر', 'editor', 0);
      insU.run('viewer', hashPassword(demo), 'Viewer', 'المستعرض', 'viewer', 0);
      seedSample(db);
    }
    setS.run('seeded', new Date().toISOString());
  });
}

function seedSample(db) {
  const ids = {};
  const counters = {};
  const insC = db.prepare(`INSERT INTO components (type, code, name_en, name_ar, owner, state, lifecycle, attrs, is_sample)
    VALUES (?,?,?,?,?,?,?,?,1)`);
  for (const c of SAMPLE_COMPONENTS) {
    const t = COMPONENT_TYPES.find((x) => x.code === c.type);
    counters[t.domain] = (counters[t.domain] || 0) + 1;
    const code = `${t.domain}-${String(counters[t.domain]).padStart(3, '0')}`;
    const r = insC.run(c.type, code, c.en, c.ar, c.owner || null, c.state || 'current', c.lifecycle || 'active', JSON.stringify(c.attrs));
    ids[c.key] = Number(r.lastInsertRowid);
  }
  const insRel = db.prepare('INSERT OR IGNORE INTO relationships (source_id, target_id, type) VALUES (?,?,?)');
  for (const r of SAMPLE_RELATIONS) insRel.run(ids[r.s], ids[r.t], r.rel);
  const pid = db.prepare('SELECT id FROM principles WHERE code = ?');
  const insPL = db.prepare('INSERT OR IGNORE INTO principle_links (principle_id, component_id) VALUES (?,?)');
  for (const [code, key] of SAMPLE_PRINCIPLE_LINKS) insPL.run(pid.get(code).id, ids[key]);

  const refIds = {};
  const order = ['requirements', 'initiatives', 'meetings', 'gaps', 'recommendations', 'arch_requests'];
  for (const reg of order) {
    const cfg = REGISTERS[reg];
    for (const row of SAMPLE_REGISTERS[reg] || []) {
      const data = { ...row };
      if (data.requirement_ref) { data.requirement_id = refIds[data.requirement_ref]; delete data.requirement_ref; }
      if (data.initiative_ref) { data.initiative_id = refIds[data.initiative_ref]; delete data.initiative_ref; }
      if (data.meeting_ref) { data.meeting_id = refIds[data.meeting_ref]; delete data.meeting_ref; }
      if (data.components_keys) { data.components = data.components_keys.map((k) => ids[k]); delete data.components_keys; }
      for (const fld of cfg.fields) if (data[fld.key] === undefined && fld.default !== undefined) data[fld.key] = fld.default;
      const keys = Object.keys(data);
      const vals = keys.map((k) => (Array.isArray(data[k]) ? JSON.stringify(data[k]) : data[k]));
      const r = db.prepare(`INSERT INTO ${cfg.table} (${keys.join(',')}, is_sample) VALUES (${keys.map(() => '?').join(',')}, 1)`).run(...vals);
      refIds[row.code] = Number(r.lastInsertRowid);
    }
  }
  // Progress some methodology steps so the cycle screen shows a realistic picture.
  db.exec(`UPDATE cycle_steps SET status='done' WHERE phase IN ('P1','P2','P3')`);
  db.exec(`UPDATE cycle_steps SET status='in_progress' WHERE phase IN ('P4','P5','P7')`);
  db.exec(`UPDATE standards SET status='met' WHERE code IN ('STD-01','STD-02','STD-03','STD-04','STD-07','STD-08','STD-09','STD-10','STD-17')`);
  db.exec(`UPDATE standards SET status='evidence_ready' WHERE code IN ('STD-05','STD-06','STD-11','STD-16')`);
  db.exec(`UPDATE standards SET status='in_progress' WHERE code IN ('STD-12','STD-13','STD-14','STD-15')`);
  db.exec(`UPDATE evidence SET status='accepted' WHERE code IN ('EV-01','EV-02','EV-03','EV-05','EV-06','EV-07','EV-08','EV-09','EV-14','EV-19')`);
  db.exec(`UPDATE evidence SET status='submitted' WHERE code IN ('EV-04','EV-10','EV-11','EV-12','EV-13','EV-16','EV-17','EV-18','EV-20')`);
  db.exec(`UPDATE evidence SET status='returned' WHERE code IN ('EV-15','EV-21')`);
}

export function clearSample(db) {
  tx(db, () => {
    const ids = db.prepare('SELECT id FROM components WHERE is_sample = 1').all().map((r) => r.id);
    for (const id of ids) {
      db.prepare('DELETE FROM relationships WHERE source_id = ? OR target_id = ?').run(id, id);
      db.prepare('DELETE FROM principle_links WHERE component_id = ?').run(id);
    }
    db.exec('DELETE FROM components WHERE is_sample = 1');
    for (const cfg of Object.values(REGISTERS)) {
      if (cfg.table === 'standards' || cfg.table === 'evidence') continue;
      db.exec(`DELETE FROM ${cfg.table} WHERE is_sample = 1`);
    }
    db.exec(`UPDATE cycle_steps SET status='not_started'`);
    db.exec(`UPDATE standards SET status = CASE WHEN mode='tool' THEN 'met' ELSE 'not_started' END`);
    db.exec(`UPDATE evidence SET status='not_started'`);
  });
}
