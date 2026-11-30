import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi, downloadCsv } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { REGISTERS, OPTIONS, DOMAINS, NORA_DOMAINS } from '@shared/model.js';
import { Card, Loader, Empty, Button, Modal, Field, ChipSelect, Progress, useToast, useErrorText } from './ui.jsx';
import { PageHeader, OptBadge, DomainBadge, CompLink } from './common.jsx';

// Loads lookup data needed to render ref/refs/components fields of a register.
export function useLookups(cfg) {
  const refNames = [...new Set(cfg.fields.filter((f) => f.ref).map((f) => f.ref))];
  const needsComps = cfg.fields.some((f) => f.type === 'components');
  const [data, setData] = useState({ components: [], refs: {} });
  useEffect(() => {
    let alive = true;
    (async () => {
      const refs = {};
      await Promise.all(refNames.map(async (r) => { refs[r] = await api.get(`/registers/${r}`); }));
      const components = needsComps ? await api.get('/components') : [];
      if (alive) setData({ refs, components });
    })().catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.table]);
  return data;
}

export function FieldValue({ f, row, lookups }) {
  const { L, num, money, date, dom } = useI18n();
  const v = f.key === 'title' ? L(row, 'title') : row[f.key];
  if (f.key === 'title') return <b>{v}</b>;
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return <span className="muted">—</span>;
  switch (f.type) {
    case 'select': return <OptBadge group={f.options} value={v} />;
    case 'domain': return <DomainBadge code={v} short />;
    case 'domains': return <span className="row gap-xs wrap">{v.map((d) => <DomainBadge key={d} code={d} short />)}</span>;
    case 'date': return date(v);
    case 'number': return f.key === 'cost' ? money(v) : f.key === 'progress' ? <div className="row gap-s" style={{ minWidth: 90 }}><Progress value={v} thin /><small>{v}%</small></div> : num(v);
    case 'ref': { const r = lookups.refs[f.ref]?.find((x) => x.id === v); return r ? <span title={L(r, 'title')}><span className="code">{r.code}</span></span> : '—'; }
    case 'refs': return v.map((id) => lookups.refs[f.ref]?.find((x) => x.id === id)?.code || id).join(', ');
    case 'components': return <span className="col gap-xs">{v.map((id) => { const c = lookups.components.find((x) => x.id === id); return c ? <CompLink key={id} c={c} /> : null; })}</span>;
    case 'textarea': return <span className="pre">{v}</span>;
    default: return dom && f.key === 'domain' ? dom(v) : String(v);
  }
}

export function RegisterForm({ name, row, onClose, onDone, lookups, defaults }) {
  const { t, L, lang } = useI18n();
  const cfg = REGISTERS[name];
  const toast = useToast(); const errText = useErrorText();
  const [f, setF] = useState(() => row ? { ...row } : Object.fromEntries(cfg.fields.map((x) => [x.key, x.default ?? (['domains', 'refs', 'components'].includes(x.type) ? [] : '')]).concat(Object.entries(defaults || {}))));
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const save = async () => {
    setBusy(true);
    try {
      const body = {};
      cfg.fields.forEach((x) => { body[x.key] = f[x.key]; });
      const r = row ? await api.put(`/registers/${name}/${row.id}`, body) : await api.post(`/registers/${name}`, body);
      toast.push(t('common.saved'));
      onDone(r);
    } catch (e) { toast.push(errText(e), 'bad'); } finally { setBusy(false); }
  };
  const input = (x) => {
    const v = f[x.key];
    switch (x.type) {
      case 'textarea': return <textarea rows={3} value={v ?? ''} onChange={(e) => set(x.key, e.target.value)} />;
      case 'number': return <input type="number" value={v ?? ''} min={x.min} max={x.max} onChange={(e) => set(x.key, e.target.value)} />;
      case 'date': return <input type="date" value={v ?? ''} onChange={(e) => set(x.key, e.target.value)} />;
      case 'select': return <select value={v ?? ''} onChange={(e) => set(x.key, e.target.value)}><option value="">{t('common.choose')}</option>{OPTIONS[x.options].map((o) => <option key={o.v} value={o.v}>{o[lang]}</option>)}</select>;
      case 'domain': return <select value={v ?? ''} onChange={(e) => set(x.key, e.target.value)}><option value="">{t('common.choose')}</option>{DOMAINS.map((d) => <option key={d.code} value={d.code}>{d[lang]}</option>)}</select>;
      case 'domains': return <ChipSelect options={NORA_DOMAINS.map((d) => ({ value: d.code, label: d[lang] }))} value={v || []} onChange={(nv) => set(x.key, nv)} placeholder={t('common.add')} />;
      case 'ref': return <select value={v ?? ''} onChange={(e) => set(x.key, e.target.value)}><option value="">{t('common.none')}</option>{(lookups.refs[x.ref] || []).filter((r) => r.id !== row?.id).map((r) => <option key={r.id} value={r.id}>{r.code} · {L(r, 'title')}</option>)}</select>;
      case 'refs': return <ChipSelect options={(lookups.refs[x.ref] || []).filter((r) => r.id !== row?.id).map((r) => ({ value: r.id, label: `${r.code} · ${L(r, 'title')}` }))} value={v || []} onChange={(nv) => set(x.key, nv)} placeholder={t('common.add')} />;
      case 'components': return <ChipSelect options={lookups.components.map((c) => ({ value: c.id, label: `${c.code} · ${L(c)}` }))} value={v || []} onChange={(nv) => set(x.key, nv)} placeholder={t('common.add')} />;
      default: return <input value={v ?? ''} onChange={(e) => set(x.key, e.target.value)} dir={x.key.endsWith('_en') || x.key === 'link' ? 'ltr' : undefined} />;
    }
  };
  const groups = {};
  cfg.fields.forEach((x) => { (groups[x.group || 'main'] ||= []).push(x); });
  return (
    <Modal wide title={`${row ? t('common.edit') : t('common.new')} · ${L(cfg)}`} onClose={onClose}
      footer={<><Button onClick={onClose}>{t('common.cancel')}</Button><Button variant="primary" onClick={save} disabled={busy}>{t('common.save')}</Button></>}>
      {Object.entries(groups).map(([g, fields]) => (
        <div key={g}>
          {g !== 'main' && <h4 className="section-title">{t(`group.${g}`)}</h4>}
          <div className="form-grid">
            {fields.map((x) => (
              <Field key={x.key} label={t(`field.${x.key}`)} required={x.required} full={['textarea', 'components', 'refs', 'domains'].includes(x.type) || x.key.startsWith('title')}
                hint={x.key === 'code' && !row ? t('register.codeHint') : undefined}>{input(x)}</Field>
            ))}
          </div>
        </div>
      ))}
    </Modal>
  );
}

export function useRegister(name) {
  const state = useApi(`/registers/${name}`, [name]);
  const lookups = useLookups(REGISTERS[name]);
  return { ...state, lookups };
}

export function RegisterTable({ name, reg, groupBy, filterFn, extraActions, defaults }) {
  const { t, L, opt, dom, lang } = useI18n();
  const { can } = useSession();
  const cfg = REGISTERS[name];
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState(() => Object.fromEntries(cfg.fields.filter((f) => ['select', 'domain'].includes(f.type) && sp.get(f.key)).map((f) => [f.key, sp.get(f.key)])));
  const [edit, setEdit] = useState(null);
  const [view, setView] = useState(null);
  const toast = useToast(); const errText = useErrorText();
  const listFields = cfg.list.map((k) => (k === 'title' ? { key: 'title' } : cfg.fields.find((f) => f.key === k)));
  const filterable = cfg.fields.filter((f) => ['select', 'domain'].includes(f.type) && cfg.list.includes(f.key));

  useEffect(() => {
    const fromUrl = Object.fromEntries(cfg.fields.filter((f) => ['select', 'domain'].includes(f.type) && sp.get(f.key)).map((f) => [f.key, sp.get(f.key)]));
    if (Object.keys(fromUrl).length) setFilters((x) => ({ ...x, ...fromUrl }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp]);

  useEffect(() => {
    const open = sp.get('open');
    if (open && reg.data) { const r = reg.data.find((x) => x.id === Number(open)); if (r) setView(r); }
  }, [sp, reg.data]);

  const rows = useMemo(() => {
    let r = reg.data || [];
    if (filterFn) r = r.filter(filterFn);
    for (const [k, v] of Object.entries(filters)) if (v) r = r.filter((x) => x[k] === v);
    if (q) { const n = q.toLowerCase(); r = r.filter((x) => `${x.code} ${x.title_ar} ${x.title_en} ${x.description ?? ''} ${x.owner ?? ''}`.toLowerCase().includes(n)); }
    return r;
  }, [reg.data, filters, q, filterFn]);

  const exportCsv = () => downloadCsv(`${name}.csv`, cfg.fields.map((f) => t(`field.${f.key}`)), rows.map((r) => cfg.fields.map((f) => {
    const v = r[f.key];
    if (f.type === 'select') return opt(f.options, v);
    if (f.type === 'domain') return dom(v);
    if (f.type === 'domains') return (v || []).map(dom);
    if (f.type === 'ref') return reg.lookups.refs[f.ref]?.find((x) => x.id === v)?.code;
    if (f.type === 'refs') return (v || []).map((id) => reg.lookups.refs[f.ref]?.find((x) => x.id === id)?.code);
    if (f.type === 'components') return (v || []).map((id) => reg.lookups.components.find((x) => x.id === id)?.code);
    return v;
  })));

  const remove = async (r) => {
    if (!(await toast.confirm(t('register.confirmDelete', { code: r.code })))) return;
    try { await api.del(`/registers/${name}/${r.id}`); setView(null); reg.reload(); } catch (e) { toast.push(errText(e), 'bad'); }
  };

  const groupField = groupBy && cfg.fields.find((f) => f.key === groupBy);
  const groups = groupField ? OPTIONS[groupField.options].map((o) => ({ key: o.v, label: o[lang], rows: rows.filter((r) => r[groupBy] === o.v) })).filter((g) => g.rows.length) : [{ key: 'all', rows }];

  const table = (list) => (
    <div className="table-wrap">
      <table className="table">
        <thead><tr>{listFields.map((f) => <th key={f.key}>{t(`field.${f.key}`)}</th>)}</tr></thead>
        <tbody>{list.map((r) => (
          <tr key={r.id} className="clickable" onClick={() => setView(r)}>
            {listFields.map((f) => <td key={f.key} className={f.key === 'code' ? 'code' : ''}><FieldValue f={f} row={r} lookups={reg.lookups} /></td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );

  return (
    <>
      <Card>
        <div className="toolbar wrap">
          <div className="row gap-s wrap">
            <input className="search-input" placeholder={t('common.filter')} value={q} onChange={(e) => setQ(e.target.value)} />
            {filterable.map((f) => (
              <select key={f.key} value={filters[f.key] || ''} onChange={(e) => { setFilters({ ...filters, [f.key]: e.target.value }); }} aria-label={t(`field.${f.key}`)}>
                <option value="">{t(`field.${f.key}`)}: {t('common.all')}</option>
                {(f.type === 'domain' ? DOMAINS.map((d) => ({ v: d.code, [lang]: d[lang] })) : OPTIONS[f.options]).map((o) => <option key={o.v} value={o.v}>{o[lang]}</option>)}
              </select>
            ))}
          </div>
          <div className="row gap-s">
            {extraActions}
            <Button icon="download" onClick={exportCsv}>{t('common.exportCsv')}</Button>
            {can.registers && <Button variant="primary" icon="plus" onClick={() => setEdit('new')}>{t('common.new')}</Button>}
          </div>
        </div>
        <Loader state={reg}>{() => rows.length === 0 ? <Empty title={t('register.empty')} /> : groups.map((g) => (
          <div key={g.key}>{groupField && <h4 className="section-title">{g.label} <span className="muted">({g.rows.length})</span></h4>}{table(g.rows)}</div>
        ))}</Loader>
        <p className="muted small">{t('register.count', { n: rows.length, total: reg.data?.length ?? 0 })}</p>
      </Card>

      {view && !edit && (
        <Modal wide title={`${view.code} · ${L(view, 'title')}`} onClose={() => { setView(null); if (sp.get('open')) { sp.delete('open'); setSp(sp); } }}
          footer={<>
            {can.registers && <Button variant="danger-ghost" icon="trash" onClick={() => remove(view)}>{t('common.delete')}</Button>}
            <span className="flex1" />
            <Button onClick={() => setView(null)}>{t('common.close')}</Button>
            {can.registers && <Button variant="primary" icon="edit" onClick={() => setEdit(view)}>{t('common.edit')}</Button>}
          </>}>
          <dl className="props wide">
            {cfg.fields.filter((f) => !f.key.startsWith('title')).map((f) => (
              <div key={f.key} className="contents"><dt>{t(`field.${f.key}`)}</dt><dd><FieldValue f={f} row={view} lookups={reg.lookups} /></dd></div>
            ))}
            <dt>{t('field.title_ar')}</dt><dd dir="rtl">{view.title_ar}</dd>
            <dt>{t('field.title_en')}</dt><dd dir="ltr">{view.title_en || '—'}</dd>
          </dl>
        </Modal>
      )}
      {edit && (
        <RegisterForm name={name} row={edit === 'new' ? null : edit} lookups={reg.lookups} defaults={defaults}
          onClose={() => setEdit(null)} onDone={(r) => { setEdit(null); setView(r); reg.reload(); }} />
      )}
    </>
  );
}

export default function RegisterPage({ name, groupBy }) {
  const { t, L } = useI18n();
  const reg = useRegister(name);
  const cfg = REGISTERS[name];
  return (
    <div>
      <PageHeader title={L(cfg)} subtitle={t(`register.sub.${name}`)} />
      <RegisterTable name={name} reg={reg} groupBy={groupBy} />
    </div>
  );
}
