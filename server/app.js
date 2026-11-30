import express from 'express';
import crypto from 'node:crypto';
import { REGISTERS, OPTIONS, DOMAINS, ROLES, canApprove, canModel, canEditRegisters } from '../shared/model.js';
import { REFERENCE_MODELS } from './seed/nora.js';
import { hashPassword, verifyPassword, tx, clearSample } from './db.js';

class HttpError extends Error { constructor(status, message, details) { super(message); this.status = status; this.details = details; } }
const bad = (msg, details) => new HttpError(400, msg, details);

const J = (s, d) => { try { return s == null || s === '' ? d : JSON.parse(s); } catch { return d; } };
const now = () => new Date().toISOString();

// Arabic-aware normalization for search
export function norm(s) {
  return String(s ?? '').toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
}

export function createApp(db, opts = {}) {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // ---------- helpers ----------
  const setting = (k, d = null) => db.prepare('SELECT value FROM settings WHERE key = ?').get(k)?.value ?? d;
  const audit = (userId, action, entity, entityId, details) =>
    db.prepare('INSERT INTO audit_log (user_id, action, entity, entity_id, details) VALUES (?,?,?,?,?)')
      .run(userId ?? null, action, entity, entityId ?? null, details ? JSON.stringify(details) : null);
  const notifyRoles = (roles, en, ar, link) => {
    const users = db.prepare(`SELECT id FROM users WHERE active = 1 AND role IN (${roles.map(() => '?').join(',')})`).all(...roles);
    const ins = db.prepare('INSERT INTO notifications (user_id, message_en, message_ar, link) VALUES (?,?,?,?)');
    users.forEach((u) => ins.run(u.id, en, ar, link));
  };
  const notifyUser = (id, en, ar, link) => id && db.prepare('INSERT INTO notifications (user_id, message_en, message_ar, link) VALUES (?,?,?,?)').run(id, en, ar, link);

  const types = () => db.prepare('SELECT * FROM component_types ORDER BY sort, code').all().map((t) => ({ ...t, attributes: J(t.attributes, []) }));
  const typeMap = () => Object.fromEntries(types().map((t) => [t.code, t]));
  const parseComp = (c) => c && ({ ...c, attrs: J(c.attrs, {}) });

  function completeness(c, t) {
    const req = [c.name_ar, c.name_en, c.description_ar || c.description_en, c.owner];
    let total = req.length; let filled = req.filter((v) => v != null && String(v).trim() !== '').length;
    for (const a of t?.attributes || []) {
      if (!a.required) continue;
      total++;
      const v = c.attrs?.[a.key];
      if (v != null && String(v).trim() !== '') filled++;
    }
    return { filled, total, pct: total ? Math.round((filled / total) * 100) : 100 };
  }

  // ---------- auth ----------
  function authenticate(req, _res, next) {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : null;
    if (token) {
      const s = db.prepare('SELECT * FROM sessions WHERE token = ?').get(token);
      if (s && s.expires_at > now()) {
        const u = db.prepare('SELECT id, username, name_en, name_ar, email, role, active, must_change_password FROM users WHERE id = ?').get(s.user_id);
        if (u && u.active) { req.user = u; req.token = token; }
      }
    }
    next();
  }
  const requireAuth = (req, _res, next) => (req.user ? next() : next(new HttpError(401, 'auth.required')));
  const requireRole = (check) => (req, _res, next) => (check(req.user.role) ? next() : next(new HttpError(403, 'auth.forbidden')));
  const isAdmin = (r) => r === 'admin';

  app.use(authenticate);
  const wrap = (fn) => (req, res, next) => { try { const out = fn(req, res); if (out !== undefined) res.json(out); } catch (e) { next(e); } };

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.get('/api/public/settings', wrap(() => ({ org_name_en: setting('org_name_en'), org_name_ar: setting('org_name_ar') })));

  app.post('/api/auth/login', wrap((req) => {
    const { username, password } = req.body || {};
    const u = db.prepare('SELECT * FROM users WHERE username = ?').get(String(username || '').trim().toLowerCase());
    if (!u || !u.active) throw new HttpError(401, 'auth.invalid');
    if (u.locked_until && u.locked_until > now()) throw new HttpError(423, 'auth.locked');
    if (!verifyPassword(String(password || ''), u.password_hash)) {
      const fails = u.failed_logins + 1;
      const max = Number(setting('max_failed_logins', 5));
      const lock = fails >= max ? new Date(Date.now() + 15 * 60000).toISOString() : null;
      db.prepare('UPDATE users SET failed_logins = ?, locked_until = ? WHERE id = ?').run(lock ? 0 : fails, lock, u.id);
      audit(u.id, 'login_failed', 'user', u.id);
      throw new HttpError(401, lock ? 'auth.locked' : 'auth.invalid');
    }
    db.prepare('UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = ?').run(u.id);
    const token = crypto.randomBytes(32).toString('hex');
    const hours = Number(setting('session_hours', 8));
    db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?,?,?)').run(token, u.id, new Date(Date.now() + hours * 3600000).toISOString());
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now());
    audit(u.id, 'login', 'user', u.id);
    return { token, user: { id: u.id, username: u.username, name_en: u.name_en, name_ar: u.name_ar, role: u.role, must_change_password: !!u.must_change_password } };
  }));
  app.post('/api/auth/logout', requireAuth, wrap((req) => { db.prepare('DELETE FROM sessions WHERE token = ?').run(req.token); return { ok: true }; }));
  app.get('/api/auth/me', requireAuth, wrap((req) => ({ ...req.user, must_change_password: !!req.user.must_change_password })));
  app.post('/api/auth/password', requireAuth, wrap((req) => {
    const { current, next: nw } = req.body || {};
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (!verifyPassword(String(current || ''), u.password_hash)) throw bad('auth.wrongCurrent');
    if (!nw || String(nw).length < 8) throw bad('auth.weakPassword');
    db.prepare('UPDATE users SET password_hash = ?, must_change_password = 0 WHERE id = ?').run(hashPassword(String(nw)), u.id);
    audit(u.id, 'password_change', 'user', u.id);
    return { ok: true };
  }));

  app.use('/api', (req, res, next) => (req.path.startsWith('/public') || req.path.startsWith('/auth/login') || req.path === '/health' ? next() : requireAuth(req, res, next)));

  // ---------- settings & users ----------
  app.get('/api/settings', wrap(() => Object.fromEntries(db.prepare('SELECT key, value FROM settings').all().map((r) => [r.key, r.value]))));
  app.put('/api/settings', requireRole(isAdmin), wrap((req) => {
    const allowed = ['org_name_en', 'org_name_ar', 'require_approval', 'session_hours', 'max_failed_logins'];
    for (const [k, v] of Object.entries(req.body || {})) if (allowed.includes(k)) db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?,?)').run(k, String(v));
    audit(req.user.id, 'update', 'settings', null, req.body);
    return { ok: true };
  }));
  app.post('/api/admin/clear-sample', requireRole(isAdmin), wrap((req) => { clearSample(db); audit(req.user.id, 'clear_sample', 'settings'); return { ok: true }; }));

  app.get('/api/users', wrap(() => db.prepare('SELECT id, username, name_en, name_ar, email, role, active, created_at FROM users ORDER BY id').all()));
  app.post('/api/users', requireRole(isAdmin), wrap((req) => {
    const { username, password, name_en, name_ar, email, role } = req.body || {};
    if (!username || !/^[a-z0-9._-]{3,}$/i.test(username)) throw bad('users.invalidUsername');
    if (!ROLES.includes(role)) throw bad('users.invalidRole');
    if (!password || password.length < 8) throw bad('auth.weakPassword');
    if (db.prepare('SELECT 1 FROM users WHERE username = ?').get(username.toLowerCase())) throw bad('users.exists');
    const r = db.prepare('INSERT INTO users (username, password_hash, name_en, name_ar, email, role, must_change_password) VALUES (?,?,?,?,?,?,1)')
      .run(username.toLowerCase(), hashPassword(password), name_en || '', name_ar || '', email || '', role);
    audit(req.user.id, 'create', 'user', Number(r.lastInsertRowid), { username, role });
    return { id: Number(r.lastInsertRowid) };
  }));
  app.put('/api/users/:id', requireRole(isAdmin), wrap((req) => {
    const id = Number(req.params.id);
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!u) throw new HttpError(404, 'notFound');
    const b = req.body || {};
    if (b.role && !ROLES.includes(b.role)) throw bad('users.invalidRole');
    if (id === req.user.id && (b.role && b.role !== 'admin' || b.active === false)) throw bad('users.selfLockout');
    db.prepare('UPDATE users SET name_en = ?, name_ar = ?, email = ?, role = ?, active = ? WHERE id = ?')
      .run(b.name_en ?? u.name_en, b.name_ar ?? u.name_ar, b.email ?? u.email, b.role ?? u.role, b.active === undefined ? u.active : (b.active ? 1 : 0), id);
    if (b.password) {
      if (b.password.length < 8) throw bad('auth.weakPassword');
      db.prepare('UPDATE users SET password_hash = ?, must_change_password = 1, failed_logins = 0, locked_until = NULL WHERE id = ?').run(hashPassword(b.password), id);
    }
    if (b.active === false) db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
    audit(req.user.id, 'update', 'user', id, { ...b, password: b.password ? '***' : undefined });
    return { ok: true };
  }));

  // ---------- metamodel ----------
  app.get('/api/metamodel', wrap(() => ({
    domains: db.prepare('SELECT * FROM domains ORDER BY sort').all(),
    types: types().map((t) => ({ ...t, count: db.prepare('SELECT COUNT(*) n FROM components WHERE type = ?').get(t.code).n })),
    relTypes: db.prepare('SELECT * FROM relationship_types ORDER BY code').all(),
    rules: db.prepare('SELECT * FROM relationship_rules ORDER BY source_type, rel_type').all(),
  })));
  const validAttrs = (attrs) => {
    if (!Array.isArray(attrs)) throw bad('metamodel.invalidAttributes');
    const keys = new Set();
    for (const a of attrs) {
      if (!a.key || !/^[a-z][a-z0-9_]*$/.test(a.key) || keys.has(a.key)) throw bad('metamodel.invalidAttributes');
      if (!['text', 'textarea', 'number', 'date', 'select'].includes(a.type)) throw bad('metamodel.invalidAttributes');
      keys.add(a.key);
    }
    return attrs;
  };
  app.post('/api/metamodel/types', requireRole(isAdmin), wrap((req) => {
    const { code, domain, name_en, name_ar, attributes = [] } = req.body || {};
    if (!code || !/^[a-z][a-z0-9_]*$/.test(code)) throw bad('metamodel.invalidCode');
    if (!DOMAINS.some((d) => d.code === domain)) throw bad('metamodel.invalidDomain');
    if (db.prepare('SELECT 1 FROM component_types WHERE code = ?').get(code)) throw bad('metamodel.exists');
    db.prepare('INSERT INTO component_types (code, domain, name_en, name_ar, attributes, sort) VALUES (?,?,?,?,?,999)').run(code, domain, name_en, name_ar, JSON.stringify(validAttrs(attributes)));
    audit(req.user.id, 'create', 'component_type', null, { code });
    return { ok: true };
  }));
  app.put('/api/metamodel/types/:code', requireRole(isAdmin), wrap((req) => {
    const t = db.prepare('SELECT * FROM component_types WHERE code = ?').get(req.params.code);
    if (!t) throw new HttpError(404, 'notFound');
    const b = req.body || {};
    db.prepare('UPDATE component_types SET name_en = ?, name_ar = ?, attributes = ? WHERE code = ?')
      .run(b.name_en ?? t.name_en, b.name_ar ?? t.name_ar, JSON.stringify(validAttrs(b.attributes ?? J(t.attributes, []))), t.code);
    audit(req.user.id, 'update', 'component_type', null, { code: t.code });
    return { ok: true };
  }));
  app.delete('/api/metamodel/types/:code', requireRole(isAdmin), wrap((req) => {
    if (db.prepare('SELECT COUNT(*) n FROM components WHERE type = ?').get(req.params.code).n) throw bad('metamodel.typeInUse');
    db.prepare('DELETE FROM component_types WHERE code = ?').run(req.params.code);
    db.prepare('DELETE FROM relationship_rules WHERE source_type = ? OR target_type = ?').run(req.params.code, req.params.code);
    audit(req.user.id, 'delete', 'component_type', null, { code: req.params.code });
    return { ok: true };
  }));
  app.post('/api/metamodel/reltypes', requireRole(isAdmin), wrap((req) => {
    const { code, name_en, name_ar, inv_en, inv_ar } = req.body || {};
    if (!code || !/^[a-z][a-z0-9_]*$/.test(code)) throw bad('metamodel.invalidCode');
    db.prepare('INSERT OR REPLACE INTO relationship_types (code, name_en, name_ar, inv_en, inv_ar) VALUES (?,?,?,?,?)').run(code, name_en, name_ar, inv_en, inv_ar);
    audit(req.user.id, 'upsert', 'relationship_type', null, { code });
    return { ok: true };
  }));
  app.post('/api/metamodel/rules', requireRole(isAdmin), wrap((req) => {
    const { source_type, rel_type, target_type } = req.body || {};
    const tm = typeMap();
    if (!tm[source_type] || !tm[target_type] || !db.prepare('SELECT 1 FROM relationship_types WHERE code = ?').get(rel_type)) throw bad('metamodel.invalidRule');
    db.prepare('INSERT OR IGNORE INTO relationship_rules (source_type, rel_type, target_type) VALUES (?,?,?)').run(source_type, rel_type, target_type);
    audit(req.user.id, 'create', 'relationship_rule', null, req.body);
    return { ok: true };
  }));
  app.delete('/api/metamodel/rules/:id', requireRole(isAdmin), wrap((req) => {
    db.prepare('DELETE FROM relationship_rules WHERE id = ?').run(Number(req.params.id));
    audit(req.user.id, 'delete', 'relationship_rule', Number(req.params.id));
    return { ok: true };
  }));

  // ---------- components ----------
  app.get('/api/components', wrap((req) => {
    const { type, domain, state, lifecycle, q } = req.query;
    const tm = typeMap();
    let rows = db.prepare('SELECT * FROM components ORDER BY code').all().map(parseComp);
    if (type) rows = rows.filter((c) => c.type === type);
    if (domain) rows = rows.filter((c) => tm[c.type]?.domain === domain);
    if (state) rows = rows.filter((c) => c.state === state || c.state === 'both');
    if (lifecycle) rows = rows.filter((c) => c.lifecycle === lifecycle);
    if (q) { const n = norm(q); rows = rows.filter((c) => norm(`${c.code} ${c.name_en} ${c.name_ar} ${c.description_en} ${c.description_ar} ${c.owner}`).includes(n)); }
    const relCount = Object.fromEntries(db.prepare('SELECT id, (SELECT COUNT(*) FROM relationships r WHERE r.source_id = c.id OR r.target_id = c.id) n FROM components c').all().map((r) => [r.id, r.n]));
    const pending = new Set(db.prepare("SELECT target_id FROM change_requests WHERE status='pending' AND entity='component'").all().map((r) => r.target_id));
    return rows.map((c) => ({ ...c, domain: tm[c.type]?.domain, completeness: completeness(c, tm[c.type]).pct, relations: relCount[c.id] || 0, pending: pending.has(c.id) }));
  }));

  function relationsOf(id) {
    return db.prepare(`
      SELECT r.id, r.type, r.source_id, r.target_id, 'out' dir, c.id other_id, c.code other_code, c.name_en other_name_en, c.name_ar other_name_ar, c.type other_type, c.state other_state
        FROM relationships r JOIN components c ON c.id = r.target_id WHERE r.source_id = ?
      UNION ALL
      SELECT r.id, r.type, r.source_id, r.target_id, 'in' dir, c.id, c.code, c.name_en, c.name_ar, c.type, c.state
        FROM relationships r JOIN components c ON c.id = r.source_id WHERE r.target_id = ?`).all(id, id);
  }

  app.get('/api/components/:id', wrap((req) => {
    const id = Number(req.params.id);
    const c = parseComp(db.prepare('SELECT * FROM components WHERE id = ?').get(id));
    if (!c) throw new HttpError(404, 'notFound');
    const tm = typeMap();
    return {
      ...c, domain: tm[c.type]?.domain,
      completeness: completeness(c, tm[c.type]),
      relations: relationsOf(id),
      principles: db.prepare('SELECT p.* FROM principles p JOIN principle_links l ON l.principle_id = p.id WHERE l.component_id = ?').all(id),
      changes: db.prepare(`SELECT cr.*, u.name_en req_en, u.name_ar req_ar FROM change_requests cr LEFT JOIN users u ON u.id = cr.requested_by
        WHERE (cr.entity = 'component' AND (cr.target_id = ? OR cr.result_id = ?)) OR (cr.entity = 'relationship' AND (json_extract(cr.payload,'$.source_id') = ? OR json_extract(cr.payload,'$.target_id') = ?))
        ORDER BY cr.id DESC LIMIT 50`).all(id, id, id, id).map((x) => ({ ...x, payload: J(x.payload, {}), before: J(x.before, null) })),
      gaps: db.prepare('SELECT id, code, title_en, title_ar, status, priority FROM gaps').all()
        .filter((g) => J(db.prepare('SELECT components FROM gaps WHERE id = ?').get(g.id).components, []).includes(id)),
    };
  }));

  // ---------- change requests (governance gate) ----------
  const COMPONENT_FIELDS = ['type', 'code', 'name_en', 'name_ar', 'description_en', 'description_ar', 'owner', 'state', 'lifecycle', 'attrs'];

  function validateChange(entity, action, targetId, payload) {
    const tm = typeMap();
    if (entity === 'component') {
      if (action === 'create') {
        if (!tm[payload.type]) throw bad('components.invalidType');
        if (!String(payload.name_ar || '').trim() && !String(payload.name_en || '').trim()) throw bad('components.nameRequired');
      } else {
        const c = db.prepare('SELECT * FROM components WHERE id = ?').get(targetId);
        if (!c) throw new HttpError(404, 'notFound');
        if (action === 'update' && payload.type && payload.type !== c.type) throw bad('components.typeImmutable');
      }
      if (payload.state && !OPTIONS.state.some((o) => o.v === payload.state)) throw bad('components.invalidState');
      if (payload.lifecycle && !OPTIONS.lifecycle.some((o) => o.v === payload.lifecycle)) throw bad('components.invalidLifecycle');
    } else if (entity === 'relationship') {
      if (action === 'create') {
        const s = db.prepare('SELECT type FROM components WHERE id = ?').get(payload.source_id);
        const t = db.prepare('SELECT type FROM components WHERE id = ?').get(payload.target_id);
        if (!s || !t) throw bad('relations.invalidEnds');
        if (payload.source_id === payload.target_id) throw bad('relations.self');
        const ok = db.prepare('SELECT 1 FROM relationship_rules WHERE source_type = ? AND rel_type = ? AND target_type = ?').get(s.type, payload.type, t.type);
        if (!ok) throw bad('relations.notAllowed');
        if (db.prepare('SELECT 1 FROM relationships WHERE source_id = ? AND target_id = ? AND type = ?').get(payload.source_id, payload.target_id, payload.type)) throw bad('relations.exists');
      } else if (action === 'delete') {
        if (!db.prepare('SELECT 1 FROM relationships WHERE id = ?').get(targetId)) throw new HttpError(404, 'notFound');
      } else throw bad('changes.invalidAction');
    } else throw bad('changes.invalidEntity');
  }

  function nextComponentCode(type) {
    const domain = typeMap()[type].domain;
    const rows = db.prepare('SELECT code FROM components WHERE code LIKE ?').all(`${domain}-%`);
    const max = rows.reduce((m, r) => Math.max(m, Number(String(r.code).split('-')[1]) || 0), 0);
    return `${domain}-${String(max + 1).padStart(3, '0')}`;
  }

  function applyChange(cr, userId) {
    const p = J(cr.payload, {});
    if (cr.entity === 'component') {
      if (cr.action === 'create') {
        const code = p.code?.trim() || nextComponentCode(p.type);
        const r = db.prepare(`INSERT INTO components (type, code, name_en, name_ar, description_en, description_ar, owner, state, lifecycle, attrs)
          VALUES (?,?,?,?,?,?,?,?,?,?)`).run(p.type, code, p.name_en || '', p.name_ar || '', p.description_en || '', p.description_ar || '', p.owner || '', p.state || 'current', p.lifecycle || 'active', JSON.stringify(p.attrs || {}));
        const id = Number(r.lastInsertRowid);
        for (const pid of p.principles || []) db.prepare('INSERT OR IGNORE INTO principle_links VALUES (?,?)').run(pid, id);
        audit(userId, 'create', 'component', id, { code, cr: cr.number });
        return id;
      }
      if (cr.action === 'update') {
        const c = parseComp(db.prepare('SELECT * FROM components WHERE id = ?').get(cr.target_id));
        if (!c) throw new HttpError(409, 'changes.targetGone');
        const merged = { ...c };
        for (const k of COMPONENT_FIELDS) if (p[k] !== undefined && k !== 'type') merged[k] = k === 'attrs' ? { ...c.attrs, ...p.attrs } : p[k];
        db.prepare(`UPDATE components SET code=?, name_en=?, name_ar=?, description_en=?, description_ar=?, owner=?, state=?, lifecycle=?, attrs=?, version=version+1, updated_at=? WHERE id=?`)
          .run(merged.code, merged.name_en, merged.name_ar, merged.description_en, merged.description_ar, merged.owner, merged.state, merged.lifecycle, JSON.stringify(merged.attrs), now(), c.id);
        audit(userId, 'update', 'component', c.id, { cr: cr.number });
        return c.id;
      }
      if (cr.action === 'delete') {
        db.prepare('DELETE FROM relationships WHERE source_id = ? OR target_id = ?').run(cr.target_id, cr.target_id);
        db.prepare('DELETE FROM principle_links WHERE component_id = ?').run(cr.target_id);
        db.prepare('DELETE FROM components WHERE id = ?').run(cr.target_id);
        audit(userId, 'delete', 'component', cr.target_id, { cr: cr.number });
        return cr.target_id;
      }
    }
    if (cr.entity === 'relationship') {
      if (cr.action === 'create') {
        const r = db.prepare('INSERT OR IGNORE INTO relationships (source_id, target_id, type, description) VALUES (?,?,?,?)').run(p.source_id, p.target_id, p.type, p.description || '');
        audit(userId, 'create', 'relationship', Number(r.lastInsertRowid), { ...p, cr: cr.number });
        return Number(r.lastInsertRowid);
      }
      if (cr.action === 'delete') {
        db.prepare('DELETE FROM relationships WHERE id = ?').run(cr.target_id);
        audit(userId, 'delete', 'relationship', cr.target_id, { cr: cr.number });
        return cr.target_id;
      }
    }
    throw bad('changes.invalidAction');
  }

  function snapshot(entity, id) {
    if (!id) return null;
    if (entity === 'component') return parseComp(db.prepare('SELECT * FROM components WHERE id = ?').get(id));
    return db.prepare('SELECT * FROM relationships WHERE id = ?').get(id);
  }

  function submitChange(user, { entity, action, target_id = null, payload = {}, title = '' }) {
    validateChange(entity, action, target_id, payload);
    const n = db.prepare('SELECT COUNT(*) n FROM change_requests').get().n + 1;
    const number = `CR-${String(n).padStart(4, '0')}`;
    const r = db.prepare('INSERT INTO change_requests (number, title, entity, action, target_id, payload, before, requested_by) VALUES (?,?,?,?,?,?,?,?)')
      .run(number, title || `${action} ${entity}`, entity, action, target_id, JSON.stringify(payload), JSON.stringify(snapshot(entity, target_id)), user.id);
    const id = Number(r.lastInsertRowid);
    const cr = db.prepare('SELECT * FROM change_requests WHERE id = ?').get(id);
    if (setting('require_approval') !== 'true') {
      const resultId = applyChange(cr, user.id);
      db.prepare("UPDATE change_requests SET status='merged', reviewed_by=?, decided_at=?, result_id=?, comment=? WHERE id=?").run(user.id, now(), resultId, 'auto', id);
    } else {
      notifyRoles(['admin', 'lead'], `New change request ${number}: ${cr.title}`, `طلب تغيير جديد ${number}: ${cr.title}`, `/governance/changes/${id}`);
    }
    audit(user.id, 'submit', 'change_request', id, { number });
    return db.prepare('SELECT * FROM change_requests WHERE id = ?').get(id);
  }

  app.post('/api/changes', requireRole(canModel), wrap((req) => tx(db, () => submitChange(req.user, req.body || {}))));
  app.post('/api/changes/bulk', requireRole(canModel), wrap((req) => tx(db, () => (req.body?.items || []).map((it) => submitChange(req.user, it)))));

  app.get('/api/changes', wrap((req) => {
    const { status } = req.query;
    const rows = db.prepare(`SELECT cr.*, u.name_en req_en, u.name_ar req_ar, v.name_en rev_en, v.name_ar rev_ar FROM change_requests cr
      LEFT JOIN users u ON u.id = cr.requested_by LEFT JOIN users v ON v.id = cr.reviewed_by
      ${status ? 'WHERE cr.status = ?' : ''} ORDER BY cr.id DESC LIMIT 500`).all(...(status ? [status] : []));
    return rows.map((x) => ({ ...x, payload: J(x.payload, {}), before: J(x.before, null) }));
  }));
  app.get('/api/changes/:id', wrap((req) => {
    const x = db.prepare(`SELECT cr.*, u.name_en req_en, u.name_ar req_ar, v.name_en rev_en, v.name_ar rev_ar FROM change_requests cr
      LEFT JOIN users u ON u.id = cr.requested_by LEFT JOIN users v ON v.id = cr.reviewed_by WHERE cr.id = ?`).get(Number(req.params.id));
    if (!x) throw new HttpError(404, 'notFound');
    const p = J(x.payload, {});
    const names = {};
    for (const cid of [p.source_id, p.target_id, x.target_id, x.result_id].filter(Boolean)) {
      const c = db.prepare('SELECT id, code, name_en, name_ar, type FROM components WHERE id = ?').get(cid);
      if (c) names[cid] = c;
    }
    return { ...x, payload: p, before: J(x.before, null), names };
  }));
  app.post('/api/changes/:id/approve', requireRole(canApprove), wrap((req) => tx(db, () => {
    const cr = db.prepare('SELECT * FROM change_requests WHERE id = ?').get(Number(req.params.id));
    if (!cr) throw new HttpError(404, 'notFound');
    if (cr.status !== 'pending') throw bad('changes.notPending');
    const resultId = applyChange(cr, req.user.id);
    db.prepare("UPDATE change_requests SET status='merged', reviewed_by=?, decided_at=?, result_id=?, comment=? WHERE id=?").run(req.user.id, now(), resultId, req.body?.comment || '', cr.id);
    audit(req.user.id, 'approve', 'change_request', cr.id, { number: cr.number });
    notifyUser(cr.requested_by, `Your change request ${cr.number} was approved`, `تم اعتماد طلب التغيير ${cr.number}`, `/governance/changes/${cr.id}`);
    return { ok: true, result_id: resultId };
  })));
  app.post('/api/changes/:id/reject', requireRole(canApprove), wrap((req) => {
    const cr = db.prepare('SELECT * FROM change_requests WHERE id = ?').get(Number(req.params.id));
    if (!cr) throw new HttpError(404, 'notFound');
    if (cr.status !== 'pending') throw bad('changes.notPending');
    db.prepare("UPDATE change_requests SET status='rejected', reviewed_by=?, decided_at=?, comment=? WHERE id=?").run(req.user.id, now(), req.body?.comment || '', cr.id);
    audit(req.user.id, 'reject', 'change_request', cr.id, { number: cr.number });
    notifyUser(cr.requested_by, `Your change request ${cr.number} was rejected`, `تم رفض طلب التغيير ${cr.number}`, `/governance/changes/${cr.id}`);
    return { ok: true };
  }));
  app.post('/api/changes/:id/withdraw', wrap((req) => {
    const cr = db.prepare('SELECT * FROM change_requests WHERE id = ?').get(Number(req.params.id));
    if (!cr) throw new HttpError(404, 'notFound');
    if (cr.status !== 'pending') throw bad('changes.notPending');
    if (cr.requested_by !== req.user.id && !canApprove(req.user.role)) throw new HttpError(403, 'auth.forbidden');
    db.prepare("UPDATE change_requests SET status='withdrawn', decided_at=? WHERE id=?").run(now(), cr.id);
    audit(req.user.id, 'withdraw', 'change_request', cr.id, { number: cr.number });
    return { ok: true };
  }));

  // ---------- analysis ----------
  app.get('/api/impact/:id', wrap((req) => {
    const root = Number(req.params.id);
    const depth = Math.min(Number(req.query.depth || 3), 6);
    const direction = req.query.direction || 'both';
    const all = db.prepare('SELECT * FROM relationships').all();
    const comps = Object.fromEntries(db.prepare('SELECT id, code, name_en, name_ar, type, state FROM components').all().map((c) => [c.id, c]));
    if (!comps[root]) throw new HttpError(404, 'notFound');
    const tm = typeMap();
    const level = { [root]: 0 }; const edges = []; let frontier = [root];
    for (let d = 1; d <= depth && frontier.length; d++) {
      const next = [];
      for (const id of frontier) {
        for (const r of all) {
          let other = null;
          if ((direction === 'both' || direction === 'down') && r.source_id === id) other = r.target_id;
          else if ((direction === 'both' || direction === 'up') && r.target_id === id) other = r.source_id;
          if (other == null) continue;
          if (!edges.some((e) => e.id === r.id)) edges.push(r);
          if (level[other] === undefined) { level[other] = d; next.push(other); }
        }
      }
      frontier = next;
    }
    const nodes = Object.entries(level).map(([id, lv]) => ({ ...comps[id], domain: tm[comps[id].type]?.domain, level: lv }));
    return { root, nodes, edges: edges.filter((e) => level[e.source_id] !== undefined && level[e.target_id] !== undefined) };
  }));

  app.get('/api/graph', wrap(() => {
    const tm = typeMap();
    return {
      nodes: db.prepare('SELECT id, code, name_en, name_ar, type, state, lifecycle FROM components').all().map((c) => ({ ...c, domain: tm[c.type]?.domain })),
      edges: db.prepare('SELECT id, source_id, target_id, type FROM relationships').all(),
    };
  }));

  app.get('/api/matrix', wrap((req) => {
    const { row_type, col_type } = req.query;
    const rows = db.prepare('SELECT id, code, name_en, name_ar, state FROM components WHERE type = ? ORDER BY code').all(row_type);
    const cols = db.prepare('SELECT id, code, name_en, name_ar, state FROM components WHERE type = ? ORDER BY code').all(col_type);
    const rowIds = new Set(rows.map((r) => r.id)); const colIds = new Set(cols.map((c) => c.id));
    const rels = db.prepare('SELECT * FROM relationships').all().filter((r) => (rowIds.has(r.source_id) && colIds.has(r.target_id)) || (colIds.has(r.source_id) && rowIds.has(r.target_id)));
    const rules = db.prepare('SELECT * FROM relationship_rules WHERE (source_type = ? AND target_type = ?) OR (source_type = ? AND target_type = ?)').all(row_type, col_type, col_type, row_type);
    const pending = db.prepare("SELECT payload, action, target_id FROM change_requests WHERE status='pending' AND entity='relationship'").all().map((x) => ({ ...x, payload: J(x.payload, {}) }));
    return { rows, cols, rels, rules, pending };
  }));

  // ---------- principles ----------
  app.get('/api/principles', wrap(() => db.prepare(`SELECT p.*, (SELECT COUNT(*) FROM principle_links l WHERE l.principle_id = p.id) links FROM principles p ORDER BY p.code`).all()));
  app.get('/api/principles/:id', wrap((req) => {
    const p = db.prepare('SELECT * FROM principles WHERE id = ?').get(Number(req.params.id));
    if (!p) throw new HttpError(404, 'notFound');
    return { ...p, components: db.prepare('SELECT c.id, c.code, c.name_en, c.name_ar, c.type FROM components c JOIN principle_links l ON l.component_id = c.id WHERE l.principle_id = ?').all(p.id) };
  }));
  app.post('/api/principles', requireRole(canApprove), wrap((req) => {
    const b = req.body || {};
    if (!b.code || !DOMAINS.some((d) => d.code === b.domain)) throw bad('validation.required');
    if (db.prepare('SELECT 1 FROM principles WHERE code = ?').get(b.code)) throw bad('metamodel.exists');
    const r = db.prepare('INSERT INTO principles (code, domain, name_en, name_ar, statement_en, statement_ar, rationale, implications) VALUES (?,?,?,?,?,?,?,?)')
      .run(b.code, b.domain, b.name_en || '', b.name_ar || '', b.statement_en || '', b.statement_ar || '', b.rationale || '', b.implications || '');
    audit(req.user.id, 'create', 'principle', Number(r.lastInsertRowid), { code: b.code });
    return { id: Number(r.lastInsertRowid) };
  }));
  app.put('/api/principles/:id', requireRole(canApprove), wrap((req) => {
    const p = db.prepare('SELECT * FROM principles WHERE id = ?').get(Number(req.params.id));
    if (!p) throw new HttpError(404, 'notFound');
    const b = { ...p, ...req.body };
    db.prepare('UPDATE principles SET name_en=?, name_ar=?, statement_en=?, statement_ar=?, rationale=?, implications=? WHERE id=?')
      .run(b.name_en, b.name_ar, b.statement_en, b.statement_ar, b.rationale, b.implications, p.id);
    audit(req.user.id, 'update', 'principle', p.id);
    return { ok: true };
  }));
  app.post('/api/principles/:id/links', requireRole(canModel), wrap((req) => {
    db.prepare('INSERT OR IGNORE INTO principle_links (principle_id, component_id) VALUES (?,?)').run(Number(req.params.id), Number(req.body?.component_id));
    audit(req.user.id, 'link', 'principle', Number(req.params.id), { component_id: req.body?.component_id });
    return { ok: true };
  }));
  app.delete('/api/principles/:id/links/:cid', requireRole(canModel), wrap((req) => {
    db.prepare('DELETE FROM principle_links WHERE principle_id = ? AND component_id = ?').run(Number(req.params.id), Number(req.params.cid));
    audit(req.user.id, 'unlink', 'principle', Number(req.params.id), { component_id: Number(req.params.cid) });
    return { ok: true };
  }));

  // ---------- methodology cycle ----------
  app.get('/api/cycle', wrap(() => {
    const phases = db.prepare('SELECT * FROM phases ORDER BY sort').all();
    const steps = db.prepare('SELECT * FROM cycle_steps ORDER BY phase, sort').all();
    return phases.map((ph) => {
      const st = steps.filter((s) => s.phase === ph.code);
      const applicable = st.filter((s) => s.status !== 'skipped');
      const done = applicable.filter((s) => s.status === 'done').length;
      return { ...ph, steps: st, progress: applicable.length ? Math.round((done / applicable.length) * 100) : 0 };
    });
  }));
  app.put('/api/cycle/steps/:id', requireRole(canEditRegisters), wrap((req) => {
    const s = db.prepare('SELECT * FROM cycle_steps WHERE id = ?').get(Number(req.params.id));
    if (!s) throw new HttpError(404, 'notFound');
    const b = { ...s, ...req.body };
    if (!OPTIONS.stepStatus.some((o) => o.v === b.status)) throw bad('validation.invalidOption');
    db.prepare('UPDATE cycle_steps SET status=?, owner=?, due_date=?, notes=?, evidence=? WHERE id=?').run(b.status, b.owner, b.due_date, b.notes, b.evidence, s.id);
    audit(req.user.id, 'update', 'cycle_step', s.id, { status: b.status });
    return { ok: true };
  }));

  // ---------- generic registers ----------
  function regCfg(name) { const c = REGISTERS[name]; if (!c) throw new HttpError(404, 'notFound'); return c; }
  const parseRow = (cfg, row) => {
    const out = { ...row };
    for (const fld of cfg.fields) if (['domains', 'refs', 'components'].includes(fld.type)) out[fld.key] = J(row[fld.key], []);
    return out;
  };
  function cleanRegister(cfg, body, existing) {
    const data = {};
    for (const fld of cfg.fields) {
      if (!(fld.key in body)) continue;
      let v = body[fld.key];
      if (v === '' || v === undefined) v = null;
      if (v != null) {
        if (fld.type === 'number') { v = Number(v); if (Number.isNaN(v)) throw bad('validation.number', { field: fld.key }); if (fld.min != null && v < fld.min || fld.max != null && v > fld.max) throw bad('validation.range', { field: fld.key }); }
        if (fld.type === 'select' && !OPTIONS[fld.options].some((o) => o.v === v)) throw bad('validation.invalidOption', { field: fld.key });
        if (fld.type === 'domain' && !DOMAINS.some((d) => d.code === v)) throw bad('validation.invalidOption', { field: fld.key });
        if (fld.type === 'domains') { if (!Array.isArray(v) || v.some((x) => !DOMAINS.some((d) => d.code === x))) throw bad('validation.invalidOption', { field: fld.key }); v = JSON.stringify(v); }
        if (['refs', 'components'].includes(fld.type)) { if (!Array.isArray(v)) throw bad('validation.invalidOption', { field: fld.key }); v = JSON.stringify(v.map(Number)); }
        if (fld.type === 'ref') v = Number(v);
        if (fld.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw bad('validation.date', { field: fld.key });
      }
      data[fld.key] = v;
    }
    for (const fld of cfg.fields) {
      if (!existing && data[fld.key] == null && fld.default !== undefined) data[fld.key] = fld.default;
      const finalV = data[fld.key] !== undefined ? data[fld.key] : existing?.[fld.key];
      if (fld.required && (finalV == null || String(finalV).trim() === '')) throw bad('validation.required', { field: fld.key });
    }
    return data;
  }
  function nextCode(cfg) {
    const rows = db.prepare(`SELECT code FROM ${cfg.table} WHERE code LIKE ?`).all(`${cfg.prefix}%`);
    const max = rows.reduce((m, r) => Math.max(m, Number(String(r.code).slice(cfg.prefix.length)) || 0), 0);
    return `${cfg.prefix}${String(max + 1).padStart(3, '0')}`;
  }

  app.get('/api/registers/:name', wrap((req) => {
    const cfg = regCfg(req.params.name);
    let rows = db.prepare(`SELECT * FROM ${cfg.table} ORDER BY code`).all().map((r) => parseRow(cfg, r));
    for (const [k, v] of Object.entries(req.query)) {
      if (k === 'q') { const n = norm(v); rows = rows.filter((r) => norm(Object.values(r).join(' ')).includes(n)); } else if (cfg.fields.some((f) => f.key === k)) rows = rows.filter((r) => String(r[k]) === String(v) || (Array.isArray(r[k]) && r[k].map(String).includes(String(v))));
    }
    return rows;
  }));
  app.get('/api/registers/:name/:id', wrap((req) => {
    const cfg = regCfg(req.params.name);
    const row = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(Number(req.params.id));
    if (!row) throw new HttpError(404, 'notFound');
    return parseRow(cfg, row);
  }));
  app.post('/api/registers/:name', requireRole(canEditRegisters), wrap((req) => {
    const cfg = regCfg(req.params.name);
    const data = cleanRegister(cfg, req.body || {}, null);
    if (!data.code) data.code = nextCode(cfg);
    else if (db.prepare(`SELECT 1 FROM ${cfg.table} WHERE code = ?`).get(data.code)) throw bad('validation.codeExists');
    const keys = Object.keys(data);
    const r = db.prepare(`INSERT INTO ${cfg.table} (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`).run(...keys.map((k) => data[k]));
    const id = Number(r.lastInsertRowid);
    audit(req.user.id, 'create', req.params.name, id, { code: data.code });
    return parseRow(cfg, db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(id));
  }));
  app.put('/api/registers/:name/:id', requireRole(canEditRegisters), wrap((req) => {
    const cfg = regCfg(req.params.name);
    const id = Number(req.params.id);
    const existing = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(id);
    if (!existing) throw new HttpError(404, 'notFound');
    const data = cleanRegister(cfg, req.body || {}, existing);
    if (data.code && data.code !== existing.code && db.prepare(`SELECT 1 FROM ${cfg.table} WHERE code = ? AND id <> ?`).get(data.code, id)) throw bad('validation.codeExists');
    const keys = Object.keys(data);
    if (keys.length) db.prepare(`UPDATE ${cfg.table} SET ${keys.map((k) => `${k} = ?`).join(', ')}, updated_at = ? WHERE id = ?`).run(...keys.map((k) => data[k]), now(), id);
    const changed = keys.filter((k) => String(existing[k] ?? '') !== String(data[k] ?? ''));
    audit(req.user.id, 'update', req.params.name, id, { code: existing.code, changed: Object.fromEntries(changed.map((k) => [k, [existing[k], data[k]]])) });
    return parseRow(cfg, db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(id));
  }));
  app.delete('/api/registers/:name/:id', requireRole(canEditRegisters), wrap((req) => {
    const cfg = regCfg(req.params.name);
    const id = Number(req.params.id);
    const existing = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(id);
    if (!existing) throw new HttpError(404, 'notFound');
    db.prepare(`DELETE FROM ${cfg.table} WHERE id = ?`).run(id);
    audit(req.user.id, 'delete', req.params.name, id, { code: existing.code });
    return { ok: true };
  }));

  // ---------- saved views (EA views / viewpoints) ----------
  app.get('/api/views', wrap(() => db.prepare('SELECT * FROM views ORDER BY id DESC').all().map((v) => ({ ...v, component_ids: J(v.component_ids, []), layout: J(v.layout, null) }))));
  app.get('/api/views/:id', wrap((req) => {
    const v = db.prepare('SELECT * FROM views WHERE id = ?').get(Number(req.params.id));
    if (!v) throw new HttpError(404, 'notFound');
    return { ...v, component_ids: J(v.component_ids, []), layout: J(v.layout, null) };
  }));
  app.post('/api/views', requireRole(canModel), wrap((req) => {
    const b = req.body || {};
    if (!b.name_ar && !b.name_en) throw bad('validation.required');
    const r = db.prepare('INSERT INTO views (name_en, name_ar, description, component_ids, layout, created_by) VALUES (?,?,?,?,?,?)')
      .run(b.name_en || '', b.name_ar || '', b.description || '', JSON.stringify((b.component_ids || []).map(Number)), JSON.stringify(b.layout || null), req.user.id);
    audit(req.user.id, 'create', 'view', Number(r.lastInsertRowid));
    return { id: Number(r.lastInsertRowid) };
  }));
  app.put('/api/views/:id', requireRole(canModel), wrap((req) => {
    const v = db.prepare('SELECT * FROM views WHERE id = ?').get(Number(req.params.id));
    if (!v) throw new HttpError(404, 'notFound');
    const b = req.body || {};
    db.prepare('UPDATE views SET name_en=?, name_ar=?, description=?, component_ids=?, layout=?, updated_at=? WHERE id=?')
      .run(b.name_en ?? v.name_en, b.name_ar ?? v.name_ar, b.description ?? v.description, b.component_ids ? JSON.stringify(b.component_ids.map(Number)) : v.component_ids, b.layout !== undefined ? JSON.stringify(b.layout) : v.layout, now(), v.id);
    audit(req.user.id, 'update', 'view', v.id);
    return { ok: true };
  }));
  app.delete('/api/views/:id', requireRole(canModel), wrap((req) => {
    db.prepare('DELETE FROM views WHERE id = ?').run(Number(req.params.id));
    audit(req.user.id, 'delete', 'view', Number(req.params.id));
    return { ok: true };
  }));

  // ---------- reference models ----------
  app.get('/api/reference-models', wrap(() => REFERENCE_MODELS));

  // ---------- search ----------
  app.get('/api/search', wrap((req) => {
    const n = norm(req.query.q || '');
    if (n.length < 2) return { components: [], principles: [], registers: [] };
    const tm = typeMap();
    const components = db.prepare('SELECT id, code, name_en, name_ar, type, description_en, description_ar, owner FROM components').all()
      .filter((c) => norm(`${c.code} ${c.name_en} ${c.name_ar} ${c.description_en} ${c.description_ar} ${c.owner}`).includes(n))
      .slice(0, 60).map((c) => ({ id: c.id, code: c.code, name_en: c.name_en, name_ar: c.name_ar, type: c.type, domain: tm[c.type]?.domain }));
    const principles = db.prepare('SELECT id, code, name_en, name_ar, domain, statement_en, statement_ar FROM principles').all()
      .filter((p) => norm(`${p.code} ${p.name_en} ${p.name_ar} ${p.statement_en} ${p.statement_ar}`).includes(n)).slice(0, 20);
    const registers = [];
    for (const [name, cfg] of Object.entries(REGISTERS)) {
      for (const r of db.prepare(`SELECT * FROM ${cfg.table}`).all()) {
        if (norm(`${r.code} ${r.title_en} ${r.title_ar} ${r.description ?? ''}`).includes(n)) registers.push({ register: name, id: r.id, code: r.code, title_en: r.title_en, title_ar: r.title_ar });
      }
    }
    return { components, principles, registers: registers.slice(0, 40) };
  }));

  // ---------- notifications, audit, tracking ----------
  app.get('/api/notifications', wrap((req) => db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 50').all(req.user.id)));
  app.post('/api/notifications/read', wrap((req) => { db.prepare('UPDATE notifications SET read = 1 WHERE user_id = ?').run(req.user.id); return { ok: true }; }));
  app.get('/api/audit', wrap((req) => {
    const limit = Math.min(Number(req.query.limit || 200), 1000);
    const where = []; const args = [];
    if (req.query.entity) { where.push('a.entity = ?'); args.push(req.query.entity); }
    if (req.query.entity_id) { where.push('a.entity_id = ?'); args.push(Number(req.query.entity_id)); }
    return db.prepare(`SELECT a.*, u.username, u.name_en, u.name_ar FROM audit_log a LEFT JOIN users u ON u.id = a.user_id
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY a.id DESC LIMIT ?`).all(...args, limit).map((a) => ({ ...a, details: J(a.details, null) }));
  }));
  app.post('/api/track', wrap((req) => {
    const p = String(req.body?.path || '').slice(0, 200);
    if (p) db.prepare('INSERT INTO page_views (path, count, last_at) VALUES (?, 1, ?) ON CONFLICT(path) DO UPDATE SET count = count + 1, last_at = excluded.last_at').run(p, now());
    return { ok: true };
  }));

  // ---------- dashboard ----------
  app.get('/api/dashboard', wrap(() => {
    const tm = typeMap();
    const comps = db.prepare('SELECT * FROM components').all().map(parseComp);
    const rels = db.prepare('SELECT source_id, target_id FROM relationships').all();
    const connected = new Set(rels.flatMap((r) => [r.source_id, r.target_id]));
    const byDomain = DOMAINS.map((d) => {
      const cs = comps.filter((c) => tm[c.type]?.domain === d.code);
      return { code: d.code, total: cs.length, current: cs.filter((c) => c.state !== 'target').length, target: cs.filter((c) => c.state !== 'current').length };
    });
    const byType = Object.values(tm).map((t) => {
      const cs = comps.filter((c) => c.type === t.code);
      const filled = cs.reduce((s, c) => s + completeness(c, t).filled, 0);
      const total = cs.reduce((s, c) => s + completeness(c, t).total, 0);
      return { code: t.code, domain: t.domain, name_en: t.name_en, name_ar: t.name_ar, count: cs.length, completeness: total ? Math.round((filled / total) * 100) : null };
    });
    let qFilled = 0; let qTotal = 0;
    comps.forEach((c) => { const x = completeness(c, tm[c.type]); qFilled += x.filled; qTotal += x.total; });
    const reg = (t) => db.prepare(`SELECT * FROM ${t}`).all();
    const countBy = (rows, k) => rows.reduce((m, r) => { const v = r[k] ?? 'none'; m[v] = (m[v] || 0) + 1; return m; }, {});
    const reqs = reg('requirements'); const gaps = reg('gaps'); const inits = reg('initiatives');
    const stds = reg('standards'); const evid = reg('evidence'); const recs = reg('recommendations'); const ars = reg('arch_requests');
    const steps = db.prepare('SELECT phase, status FROM cycle_steps').all();
    const applicable = steps.filter((s) => s.status !== 'skipped');
    const apps = comps.filter((c) => c.type === 'application');
    const servers = comps.filter((c) => c.type === 'server');
    const today = now().slice(0, 10);
    return {
      totals: { components: comps.length, relationships: rels.length, types: Object.keys(tm).length, principles: db.prepare('SELECT COUNT(*) n FROM principles').get().n },
      byDomain, byType,
      quality: { filled: qFilled, total: qTotal, pct: qTotal ? Math.round((qFilled / qTotal) * 100) : 0, orphans: comps.filter((c) => !connected.has(c.id)).length, noOwner: comps.filter((c) => !c.owner).length },
      requirements: { total: reqs.length, byStatus: countBy(reqs, 'status'), byPriority: countBy(reqs, 'priority') },
      gaps: { total: gaps.length, byStatus: countBy(gaps, 'status'), byPriority: countBy(gaps, 'priority'), byDomain: countBy(gaps, 'domain'), uncovered: gaps.filter((g) => !g.initiative_id && g.status !== 'closed').length },
      initiatives: {
        total: inits.length, byStatus: countBy(inits, 'status'),
        cost: inits.reduce((s, i) => s + (Number(i.cost) || 0), 0),
        avgProgress: inits.length ? Math.round(inits.reduce((s, i) => s + (Number(i.progress) || 0), 0) / inits.length) : 0,
        overdue: inits.filter((i) => i.end_date && i.end_date < today && !['completed', 'cancelled'].includes(i.status)).length,
      },
      cycle: { done: applicable.filter((s) => s.status === 'done').length, total: applicable.length,
        byPhase: db.prepare('SELECT code FROM phases ORDER BY sort').all().map((p) => { const st = applicable.filter((s) => s.phase === p.code); return { code: p.code, pct: st.length ? Math.round(st.filter((s) => s.status === 'done').length / st.length * 100) : 0 }; }) },
      standards: { total: stds.length, met: stds.filter((s) => s.status === 'met').length, byStatus: countBy(stds, 'status'),
        byAxis: OPTIONS.axis.map((a) => { const st = stds.filter((s) => s.axis === a.v); return { axis: a.v, total: st.length, met: st.filter((s) => s.status === 'met').length }; }) },
      evidence: { total: evid.length, byStatus: countBy(evid, 'status') },
      governance: {
        pendingChanges: db.prepare("SELECT COUNT(*) n FROM change_requests WHERE status='pending'").get().n,
        mergedChanges: db.prepare("SELECT COUNT(*) n FROM change_requests WHERE status='merged'").get().n,
        openRecommendations: recs.filter((r) => r.status !== 'done').length, recommendations: recs.length,
        requests: ars.length, requestsByStatus: countBy(ars, 'status'),
        meetings: db.prepare('SELECT COUNT(*) n FROM meetings').get().n,
      },
      apps: {
        total: apps.length,
        critical: apps.filter((a) => a.attrs.criticality === 'high').length,
        cloud: apps.filter((a) => ['cloud', 'saas', 'hybrid'].includes(a.attrs.deployment)).length,
        time: countBy(apps.map((a) => ({ t: a.attrs.time })), 't'),
        byLayer: countBy(apps.map((a) => ({ l: a.attrs.rm_layer })), 'l'),
        cost: apps.reduce((s, a) => s + (Number(a.attrs.annual_cost) || 0), 0),
        serversOutOfSupport: servers.filter((s) => s.attrs.support_status === 'out_of_support').length,
        servers: servers.length,
      },
      kpis: comps.filter((c) => c.type === 'kpi').map((k) => ({ id: k.id, name_en: k.name_en, name_ar: k.name_ar, ...k.attrs })),
      topViews: db.prepare('SELECT * FROM page_views ORDER BY count DESC LIMIT 8').all(),
      recent: db.prepare(`SELECT a.*, u.name_en, u.name_ar FROM audit_log a LEFT JOIN users u ON u.id = a.user_id WHERE a.action NOT IN ('login','login_failed') ORDER BY a.id DESC LIMIT 10`).all().map((a) => ({ ...a, details: J(a.details, null) })),
    };
  }));

  // ---------- export ----------
  app.get('/api/export', requireRole(canApprove), wrap(() => {
    const out = { exported_at: now(), settings: db.prepare('SELECT * FROM settings').all() };
    for (const t of ['domains', 'component_types', 'relationship_types', 'relationship_rules', 'components', 'relationships', 'principles', 'principle_links', 'phases', 'cycle_steps', 'views', 'change_requests']) out[t] = db.prepare(`SELECT * FROM ${t}`).all();
    for (const cfg of Object.values(REGISTERS)) out[cfg.table] = db.prepare(`SELECT * FROM ${cfg.table}`).all();
    return out;
  }));

  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'notFound')));
  if (opts.staticDir) {
    app.use(express.static(opts.staticDir, { index: 'index.html', maxAge: '1h' }));
    app.get('*', (_req, res) => res.sendFile('index.html', { root: opts.staticDir }));
  }
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: err.message || 'error', details: err.details });
  });
  return app;
}
