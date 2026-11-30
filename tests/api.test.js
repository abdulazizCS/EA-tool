import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb } from '../server/db.js';
import { createApp } from '../server/app.js';

async function start() {
  const db = openDb(':memory:');
  const app = createApp(db);
  const server = await new Promise((r) => { const s = app.listen(0, () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, url, body, token) => {
    const res = await fetch(base + url, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, body: await res.json() };
  };
  const login = async (u, p) => (await call('POST', '/auth/login', { username: u, password: p })).body.token;
  return { db, server, call, login };
}

test('auth, governance gate, impact, registers', async () => {
  const { server, call, login } = await start();
  try {
    assert.equal((await call('GET', '/components')).status, 401);
    assert.equal((await call('POST', '/auth/login', { username: 'admin', password: 'nope' })).status, 401);
    const admin = await login('admin', 'admin123');
    const editor = await login('editor', 'demo123');
    const viewer = await login('viewer', 'demo123');
    assert.ok(admin && editor && viewer);

    const comps = (await call('GET', '/components', null, admin)).body;
    assert.ok(comps.length > 50);

    // viewers cannot submit changes
    assert.equal((await call('POST', '/changes', { entity: 'component', action: 'create', payload: { type: 'application', name_ar: 'x' } }, viewer)).status, 403);

    // editor submits a change request; it stays pending until approved
    const cr = (await call('POST', '/changes', { entity: 'component', action: 'create', title: 'Add CRM', payload: { type: 'application', name_en: 'CRM', name_ar: 'نظام إدارة علاقات العملاء', attrs: { rm_layer: 'support' } } }, editor)).body;
    assert.equal(cr.status, 'pending');
    assert.equal((await call('GET', '/components?q=CRM', null, admin)).body.length, 0);
    assert.equal((await call('POST', `/changes/${cr.id}/approve`, {}, editor)).status, 403);
    const ok = (await call('POST', `/changes/${cr.id}/approve`, { comment: 'ok' }, admin)).body;
    const created = (await call('GET', `/components/${ok.result_id}`, null, admin)).body;
    assert.equal(created.name_en, 'CRM');
    assert.match(created.code, /^AP-\d{3}$/);

    // relationship rules from the metamodel are enforced
    const sis = comps.find((c) => c.name_en === 'Student Information System');
    const student = comps.find((c) => c.name_en === 'Student' && c.type === 'data_entity');
    const badRel = await call('POST', '/changes', { entity: 'relationship', action: 'create', payload: { source_id: student.id, target_id: sis.id, type: 'hosted_on' } }, admin);
    assert.equal(badRel.status, 400);
    assert.equal(badRel.body.error, 'relations.notAllowed');

    // impact analysis traverses both directions
    const impact = (await call('GET', `/impact/${sis.id}?depth=2`, null, admin)).body;
    assert.ok(impact.nodes.length > 5);
    assert.ok(impact.nodes.some((n) => n.level === 2));

    // generic registers with validation and auto codes
    const req = (await call('POST', '/registers/requirements', { title_ar: 'متطلب تجريبي', domain: 'AP', priority: 'high' }, admin)).body;
    assert.match(req.code, /^REQ-\d{3}$/);
    assert.equal((await call('POST', '/registers/requirements', { title_ar: 'x', domain: 'AP', status: 'bogus' }, admin)).status, 400);
    assert.equal((await call('POST', '/registers/requirements', { title_ar: 'x', domain: 'AP' }, viewer)).status, 403);

    const dash = (await call('GET', '/dashboard', null, viewer)).body;
    assert.equal(dash.standards.total, 22);
    assert.equal(dash.evidence.total, 23);
    assert.equal(dash.byDomain.length, 7);

    const search = (await call('GET', '/search?q=' + encodeURIComponent('الطلاب'), null, viewer)).body;
    assert.ok(search.components.length > 0);

    const audit = (await call('GET', '/audit', null, admin)).body;
    assert.ok(audit.some((a) => a.action === 'approve'));
  } finally { server.close(); }
});
