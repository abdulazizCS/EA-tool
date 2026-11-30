import { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi, downloadCsv, parseCsv } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { OPTIONS } from '@shared/model.js';
import { Button, Badge, Progress, Loader, Empty, Icon, useToast, useErrorText } from '../components/ui.jsx';
import { PageHeader, StateBadge, DomainBadge, TypeLabel } from '../components/common.jsx';
import ComponentForm from '../components/ComponentForm.jsx';

const CORE_COLS = ['name_ar', 'name_en', 'description_ar', 'description_en', 'owner', 'state', 'lifecycle'];

export default function Explorer() {
  const { t, L, opt, lang } = useI18n();
  const { meta, typeMap, domainColor, can } = useSession();
  const [sp, setSp] = useSearchParams();
  const domain = sp.get('domain') || '';
  const type = sp.get('type') || '';
  const [q, setQ] = useState('');
  const [stateF, setStateF] = useState('');
  const [lifeF, setLifeF] = useState('');
  const [form, setForm] = useState(false);
  const nav = useNavigate();
  const toast = useToast();
  const errText = useErrorText();
  const fileRef = useRef(null);
  const all = useApi('/components');

  const counts = useMemo(() => {
    const m = {};
    (all.data || []).forEach((c) => { m[c.type] = (m[c.type] || 0) + 1; m[`d:${c.domain}`] = (m[`d:${c.domain}`] || 0) + 1; });
    return m;
  }, [all.data]);

  const rows = useMemo(() => {
    let r = all.data || [];
    if (type) r = r.filter((c) => c.type === type);
    else if (domain) r = r.filter((c) => c.domain === domain);
    if (stateF) r = r.filter((c) => c.state === stateF || c.state === 'both');
    if (lifeF) r = r.filter((c) => c.lifecycle === lifeF);
    if (q) { const n = q.toLowerCase(); r = r.filter((c) => `${c.code} ${c.name_ar} ${c.name_en} ${c.owner}`.toLowerCase().includes(n)); }
    return r;
  }, [all.data, type, domain, stateF, lifeF, q]);

  const typeDef = typeMap[type];
  const attrCols = typeDef ? typeDef.attributes.filter((a) => a.type !== 'textarea').slice(0, 5) : [];
  const attrVal = (a, v) => (a.type === 'select' ? (a.options.find((o) => o.v === v)?.[lang] ?? v) : v);

  const exportCsv = () => {
    const attrs = typeDef ? typeDef.attributes : [];
    const headers = [t('field.code'), t('field.type'), ...CORE_COLS.map((c) => t(`field.${c}`)), t('field.completeness'), ...attrs.map((a) => a[lang])];
    downloadCsv(`ea-${type || domain || 'repository'}.csv`, headers, rows.map((c) => [c.code, L(typeMap[c.type]), c.name_ar, c.name_en, c.description_ar, c.description_en, c.owner, opt('state', c.state), opt('lifecycle', c.lifecycle), `${c.completeness}%`, ...attrs.map((a) => attrVal(a, c.attrs[a.key]))]));
  };
  const template = () => downloadCsv(`template-${type}.csv`, [...CORE_COLS, ...typeDef.attributes.map((a) => a.key)], [[]]);
  const importCsv = async (file) => {
    try {
      const grid = parseCsv(await file.text());
      const [head, ...body] = grid;
      const items = body.map((r) => {
        const rec = Object.fromEntries(head.map((h, i) => [h.trim(), r[i]?.trim() ?? '']));
        const attrs = {};
        typeDef.attributes.forEach((a) => { if (rec[a.key]) attrs[a.key] = a.type === 'number' ? Number(rec[a.key]) : rec[a.key]; });
        return { entity: 'component', action: 'create', title: `${t('cr.titleImport')}: ${rec.name_ar || rec.name_en}`,
          payload: { type, name_ar: rec.name_ar, name_en: rec.name_en, description_ar: rec.description_ar, description_en: rec.description_en, owner: rec.owner, state: OPTIONS.state.some((o) => o.v === rec.state) ? rec.state : 'current', lifecycle: OPTIONS.lifecycle.some((o) => o.v === rec.lifecycle) ? rec.lifecycle : 'active', attrs } };
      }).filter((i) => i.payload.name_ar || i.payload.name_en);
      if (!items.length) { toast.push(t('import.empty'), 'warn'); return; }
      await api.post('/changes/bulk', { items });
      toast.push(t('import.done', { n: items.length }));
      all.reload();
    } catch (e) { toast.push(errText(e), 'bad'); }
  };

  const select = (d, ty) => { const p = new URLSearchParams(); if (d) p.set('domain', d); if (ty) p.set('type', ty); setSp(p); };
  const title = typeDef ? L(typeDef) : domain ? L(meta.domains.find((d) => d.code === domain)) : t('explorer.all');

  return (
    <div>
      <PageHeader title={t('explorer.title')} subtitle={t('explorer.subtitle')}
        actions={<>
          {can.model && <Button variant="primary" icon="plus" onClick={() => setForm(true)}>{t('comp.new')}</Button>}
          <Button icon="download" onClick={exportCsv}>{t('common.exportCsv')}</Button>
          {can.model && typeDef && <>
            <Button icon="file" onClick={template}>{t('import.template')}</Button>
            <Button icon="upload" onClick={() => fileRef.current?.click()}>{t('import.csv')}</Button>
            <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={(e) => { if (e.target.files[0]) importCsv(e.target.files[0]); e.target.value = ''; }} />
          </>}
        </>} />
      <div className="explorer">
        <aside className="tree card">
          <button className={`tree-item ${!domain && !type ? 'active' : ''}`} onClick={() => select('', '')}>
            <Icon name="repo" size={16} /><span>{t('explorer.all')}</span><small>{all.data?.length ?? ''}</small>
          </button>
          {meta.domains.map((d) => (
            <div key={d.code}>
              <button className={`tree-item domain ${domain === d.code && !type ? 'active' : ''}`} onClick={() => select(d.code, '')}>
                <i className="swatch" style={{ background: domainColor(d.code) }} /><span>{L(d)}</span><small>{counts[`d:${d.code}`] || 0}</small>
              </button>
              {(domain === d.code || typeMap[type]?.domain === d.code) && meta.types.filter((x) => x.domain === d.code).map((x) => (
                <button key={x.code} className={`tree-item sub ${type === x.code ? 'active' : ''}`} onClick={() => select(d.code, x.code)}>
                  <span>{L(x)}</span><small>{counts[x.code] || 0}</small>
                </button>
              ))}
            </div>
          ))}
        </aside>
        <section className="card flex1 minw0">
          <div className="toolbar">
            <h3>{title} <span className="muted">({rows.length})</span></h3>
            <div className="row gap-s wrap">
              <input className="search-input" placeholder={t('common.filter')} value={q} onChange={(e) => setQ(e.target.value)} />
              <select value={stateF} onChange={(e) => setStateF(e.target.value)} aria-label={t('field.state')}>
                <option value="">{t('field.state')}: {t('common.all')}</option>
                {OPTIONS.state.filter((o) => o.v !== 'both').map((o) => <option key={o.v} value={o.v}>{o[lang]}</option>)}
              </select>
              <select value={lifeF} onChange={(e) => setLifeF(e.target.value)} aria-label={t('field.lifecycle')}>
                <option value="">{t('field.lifecycle')}: {t('common.all')}</option>
                {OPTIONS.lifecycle.map((o) => <option key={o.v} value={o.v}>{o[lang]}</option>)}
              </select>
            </div>
          </div>
          <Loader state={all}>{() => rows.length === 0 ? <Empty title={t('explorer.empty')}>{can.model && t('explorer.emptyHint')}</Empty> : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr>
                  <th>{t('field.code')}</th><th>{t('field.name')}</th>
                  {!typeDef && <th>{t('field.type')}</th>}
                  {attrCols.map((a) => <th key={a.key}>{L(a, '')}</th>)}
                  <th>{t('field.state')}</th><th>{t('field.owner')}</th><th>{t('field.completeness')}</th><th>{t('field.relations')}</th>
                </tr></thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.id} className="clickable" onClick={() => nav(`/repository/c/${c.id}`)}>
                      <td className="code">{c.code}</td>
                      <td><b>{L(c)}</b>{c.pending && <Badge tone="warn" title={t('cr.pendingOn')}>{t('cr.pendingShort')}</Badge>}{c.lifecycle !== 'active' && <span className="muted small"> · {opt('lifecycle', c.lifecycle)}</span>}</td>
                      {!typeDef && <td><DomainBadge code={c.domain} short /> <TypeLabel type={c.type} /></td>}
                      {attrCols.map((a) => <td key={a.key}>{attrVal(a, c.attrs[a.key]) ?? ''}</td>)}
                      <td><StateBadge state={c.state} /></td>
                      <td>{c.owner || <span className="muted">—</span>}</td>
                      <td style={{ minWidth: 90 }}><div className="row gap-s"><Progress value={c.completeness} thin /><small>{c.completeness}%</small></div></td>
                      <td>{c.relations || <span className="text-warn" title={t('dash.orphans')}>0</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}</Loader>
        </section>
      </div>
      {form && <ComponentForm defaultType={type || undefined} onClose={() => setForm(false)} onDone={(cr) => { setForm(false); all.reload(); if (cr.status === 'merged' && cr.result_id) nav(`/repository/c/${cr.result_id}`); }} />}
    </div>
  );
}
