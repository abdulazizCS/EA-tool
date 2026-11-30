import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { Button, Badge, Card, Donut, Loader, Tabs, Modal, Field, Empty, useToast, useErrorText, Icon } from '../components/ui.jsx';
import { DomainBadge, StateBadge, OptBadge, CompLink, TypeLabel } from '../components/common.jsx';
import ComponentForm from '../components/ComponentForm.jsx';
import Graph from '../components/Graph.jsx';

function AddRelation({ comp, onClose, onDone }) {
  const { t, L } = useI18n();
  const { meta, typeMap, relMap } = useSession();
  const toast = useToast(); const errText = useErrorText();
  const all = useApi('/components');
  const options = useMemo(() => [
    ...meta.rules.filter((r) => r.source_type === comp.type).map((r) => ({ key: `o:${r.id}`, dir: 'out', rel: r.rel_type, other: r.target_type })),
    ...meta.rules.filter((r) => r.target_type === comp.type).map((r) => ({ key: `i:${r.id}`, dir: 'in', rel: r.rel_type, other: r.source_type })),
  ], [meta.rules, comp.type]);
  const [ruleKey, setRuleKey] = useState(options[0]?.key || '');
  const [target, setTarget] = useState('');
  const [q, setQ] = useState('');
  const rule = options.find((o) => o.key === ruleKey);
  const candidates = (all.data || []).filter((c) => rule && c.type === rule.other && c.id !== comp.id && `${c.code} ${c.name_ar} ${c.name_en}`.toLowerCase().includes(q.toLowerCase()));
  const label = (o) => o.dir === 'out' ? `${L(relMap[o.rel])} → ${L(typeMap[o.other])}` : `${L(relMap[o.rel], 'inv')} ← ${L(typeMap[o.other])}`;

  const submit = async () => {
    try {
      const payload = rule.dir === 'out' ? { source_id: comp.id, target_id: Number(target), type: rule.rel } : { source_id: Number(target), target_id: comp.id, type: rule.rel };
      const other = candidates.find((c) => c.id === Number(target));
      const cr = await api.post('/changes', { entity: 'relationship', action: 'create', payload, title: `${t('cr.titleRelation')}: ${L(comp)} — ${L(other)}` });
      toast.push(cr.status === 'merged' ? t('cr.applied') : t('cr.submitted', { n: cr.number }));
      onDone();
    } catch (e) { toast.push(errText(e), 'bad'); }
  };

  return (
    <Modal title={t('rel.add')} onClose={onClose} footer={<><Button onClick={onClose}>{t('common.cancel')}</Button><Button variant="primary" disabled={!target} onClick={submit}>{t('cr.submit')}</Button></>}>
      {options.length === 0 ? <p className="muted">{t('rel.noRules')}</p> : (
        <div className="form-grid one">
          <Field label={t('rel.kind')} hint={t('rel.kindHint')}>
            <select value={ruleKey} onChange={(e) => { setRuleKey(e.target.value); setTarget(''); }}>
              {options.map((o) => <option key={o.key} value={o.key}>{label(o)}</option>)}
            </select>
          </Field>
          <Field label={t('rel.target')}>
            <input placeholder={t('common.filter')} value={q} onChange={(e) => setQ(e.target.value)} />
            <select size={8} value={target} onChange={(e) => setTarget(e.target.value)} className="listbox">
              {candidates.map((c) => <option key={c.id} value={c.id}>{c.code} · {L(c)}</option>)}
            </select>
            {rule && candidates.length === 0 && <span className="field-hint">{t('rel.noCandidates', { type: L(typeMap[rule.other]) })}</span>}
          </Field>
        </div>
      )}
    </Modal>
  );
}

function LinkPrinciple({ comp, onClose, onDone }) {
  const { t, L } = useI18n();
  const list = useApi('/principles');
  const [sel, setSel] = useState('');
  const toast = useToast(); const errText = useErrorText();
  const submit = async () => { try { await api.post(`/principles/${sel}/links`, { component_id: comp.id }); onDone(); } catch (e) { toast.push(errText(e), 'bad'); } };
  return (
    <Modal title={t('principles.link')} onClose={onClose} footer={<><Button onClick={onClose}>{t('common.cancel')}</Button><Button variant="primary" disabled={!sel} onClick={submit}>{t('common.save')}</Button></>}>
      <select size={12} className="listbox" value={sel} onChange={(e) => setSel(e.target.value)}>
        {(list.data || []).filter((p) => !comp.principles.some((x) => x.id === p.id)).map((p) => <option key={p.id} value={p.id}>{p.code} · {L(p)}</option>)}
      </select>
    </Modal>
  );
}

export default function ComponentDetail() {
  const { id } = useParams();
  const { t, L, opt, lang, num, datetime } = useI18n();
  const { typeMap, relMap, can, requireApproval } = useSession();
  const state = useApi(`/components/${id}`, [id]);
  const graph = useApi(`/impact/${id}?depth=1`, [id]);
  const [tab, setTab] = useState('overview');
  const [modal, setModal] = useState(null);
  const toast = useToast(); const errText = useErrorText();
  const nav = useNavigate();
  const reload = () => { state.reload(); graph.reload(); };

  const submit = async (body, msg) => {
    try {
      const cr = await api.post('/changes', body);
      toast.push(cr.status === 'merged' ? t('cr.applied') : t('cr.submitted', { n: cr.number }));
      return cr;
    } catch (e) { toast.push(errText(e), 'bad'); return null; }
  };

  return (
    <Loader state={state}>{(c) => {
      const type = typeMap[c.type];
      const groups = {};
      c.relations.forEach((r) => { const k = `${r.dir}:${r.type}`; (groups[k] ||= []).push(r); });
      const del = async () => {
        if (!(await toast.confirm(t('comp.confirmDelete', { name: L(c) })))) return;
        const cr = await submit({ entity: 'component', action: 'delete', target_id: c.id, title: `${t('cr.titleDelete')}: ${L(c)}` });
        if (cr?.status === 'merged') nav('/repository');
        else reload();
      };
      const promote = async () => {
        await submit({ entity: 'component', action: 'update', target_id: c.id, payload: { state: 'current', lifecycle: 'active' }, title: `${t('cr.titlePromote')}: ${L(c)}` });
        reload();
      };
      const removeRel = async (r) => {
        if (!(await toast.confirm(t('rel.confirmDelete')))) return;
        await submit({ entity: 'relationship', action: 'delete', target_id: r.id, title: `${t('cr.titleRelDelete')}: ${L(c)} — ${L(r, 'other_name')}` });
        reload();
      };
      return (
        <div>
          <div className="crumbs"><Link to="/repository">{t('nav.explorer')}</Link> / <Link to={`/repository?domain=${c.domain}&type=${c.type}`}>{L(type)}</Link></div>
          <div className="comp-head card">
            <div className="flex1">
              <div className="row gap-s wrap"><span className="code big">{c.code}</span><DomainBadge code={c.domain} /><Badge>{L(type)}</Badge><StateBadge state={c.state} /><OptBadge group="lifecycle" value={c.lifecycle} />
                {c.changes.some((x) => x.status === 'pending') && <Badge tone="warn">{t('cr.pendingOn')}</Badge>}</div>
              <h1>{L(c)}</h1>
              <p className="muted">{L(c, 'description') || t('comp.noDescription')}</p>
            </div>
            <div className="comp-head-side">
              <Donut value={c.completeness.pct} label={t('field.completeness')} />
              <div className="col gap-s">
                {can.model && <Button icon="edit" onClick={() => setModal('edit')}>{t('common.edit')}</Button>}
                {can.model && c.state === 'target' && <Button icon="check" onClick={promote}>{t('comp.promote')}</Button>}
                <Button icon="impact" onClick={() => nav(`/impact?id=${c.id}`)}>{t('nav.impact')}</Button>
                {can.model && <Button variant="danger-ghost" icon="trash" onClick={del}>{t('common.delete')}</Button>}
              </div>
            </div>
          </div>

          <Tabs value={tab} onChange={setTab} tabs={[
            { value: 'overview', label: t('comp.tabOverview') },
            { value: 'relations', label: t('comp.tabRelations'), count: c.relations.length },
            { value: 'diagram', label: t('comp.tabDiagram') },
            { value: 'principles', label: t('comp.tabPrinciples'), count: c.principles.length },
            { value: 'gaps', label: t('comp.tabGaps'), count: c.gaps.length },
            { value: 'history', label: t('comp.tabHistory'), count: c.changes.length },
          ]} />

          {tab === 'overview' && (
            <div className="grid-2">
              <Card title={t('comp.general')}>
                <dl className="props">
                  <dt>{t('field.name_ar')}</dt><dd dir="rtl">{c.name_ar || '—'}</dd>
                  <dt>{t('field.name_en')}</dt><dd dir="ltr">{c.name_en || '—'}</dd>
                  <dt>{t('field.owner')}</dt><dd>{c.owner || <span className="text-warn">{t('common.notSet')}</span>}</dd>
                  <dt>{t('field.state')}</dt><dd>{opt('state', c.state)}</dd>
                  <dt>{t('field.lifecycle')}</dt><dd>{opt('lifecycle', c.lifecycle)}</dd>
                  <dt>{t('field.version')}</dt><dd>{c.version}</dd>
                  <dt>{t('field.updated_at')}</dt><dd>{datetime(c.updated_at)}</dd>
                </dl>
              </Card>
              <Card title={t('comp.attributes', { type: L(type) })} subtitle={t('comp.completenessHint', { a: c.completeness.filled, b: c.completeness.total })}>
                <dl className="props">
                  {(type?.attributes || []).map((a) => {
                    const v = c.attrs[a.key];
                    const shown = a.type === 'select' ? a.options?.find((o) => o.v === v)?.[lang] ?? v : a.type === 'number' ? num(v) : v;
                    return (<div key={a.key} className="contents"><dt>{L(a, '')}{a.required && <b className="req">*</b>}</dt><dd>{v == null || v === '' ? <span className={a.required ? 'text-warn' : 'muted'}>{t('common.notSet')}</span> : shown}</dd></div>);
                  })}
                </dl>
              </Card>
            </div>
          )}

          {tab === 'relations' && (
            <Card title={t('comp.tabRelations')} actions={can.model && <Button icon="plus" onClick={() => setModal('rel')}>{t('rel.add')}</Button>}>
              {c.relations.length === 0 && <Empty icon="link" title={t('rel.none')} />}
              {Object.entries(groups).map(([k, list]) => {
                const [dir, rt] = k.split(':');
                return (
                  <div key={k} className="rel-group">
                    <h4>{dir === 'out' ? L(relMap[rt]) : L(relMap[rt], 'inv')}</h4>
                    <ul className="rel-list">
                      {list.map((r) => (
                        <li key={r.id}>
                          <CompLink c={{ id: r.other_id, code: r.other_code, name_en: r.other_name_en, name_ar: r.other_name_ar }} />
                          <TypeLabel type={r.other_type} />
                          {r.other_state === 'target' && <Badge tone="purple">{opt('state', 'target')}</Badge>}
                          {can.model && <button className="icon-btn s" onClick={() => removeRel(r)} aria-label={t('common.delete')}><Icon name="x" size={14} /></button>}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </Card>
          )}

          {tab === 'diagram' && (
            <Card title={t('comp.tabDiagram')} subtitle={t('comp.diagramHint')}>
              <Loader state={graph}>{(g) => <Graph nodes={g.nodes} edges={g.edges} rootId={c.id} height={480} />}</Loader>
            </Card>
          )}

          {tab === 'principles' && (
            <Card title={t('comp.tabPrinciples')} actions={can.model && <Button icon="plus" onClick={() => setModal('principle')}>{t('principles.link')}</Button>}>
              {c.principles.length === 0 && <Empty icon="compass" title={t('principles.noneLinked')} />}
              <ul className="rel-list">
                {c.principles.map((p) => (
                  <li key={p.id}>
                    <Link to={`/principles?id=${p.id}`}><span className="code">{p.code}</span>{L(p)}</Link>
                    <span className="muted small">{L(p, 'statement')}</span>
                    {can.model && <button className="icon-btn s" onClick={async () => { await api.del(`/principles/${p.id}/links/${c.id}`); reload(); }} aria-label={t('common.delete')}><Icon name="x" size={14} /></button>}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {tab === 'gaps' && (
            <Card title={t('comp.tabGaps')}>
              {c.gaps.length === 0 ? <Empty icon="split" title={t('gaps.noneForComp')} /> : (
                <ul className="rel-list">{c.gaps.map((g) => <li key={g.id}><Link to={`/gaps?open=${g.id}`}><span className="code">{g.code}</span>{L(g, 'title')}</Link><OptBadge group="priority" value={g.priority} /><OptBadge group="gapStatus" value={g.status} /></li>)}</ul>
              )}
            </Card>
          )}

          {tab === 'history' && (
            <Card title={t('comp.tabHistory')} subtitle={requireApproval ? t('cr.gateNote') : ''}>
              {c.changes.length === 0 ? <Empty icon="history" title={t('cr.none')} /> : (
                <table className="table"><thead><tr><th>{t('field.number')}</th><th>{t('field.title')}</th><th>{t('field.requested_by')}</th><th>{t('field.created_at')}</th><th>{t('field.status')}</th></tr></thead>
                  <tbody>{c.changes.map((x) => (
                    <tr key={x.id} className="clickable" onClick={() => nav(`/governance/changes/${x.id}`)}><td className="code">{x.number}</td><td>{x.title}</td><td>{L(x, 'req')}</td><td>{datetime(x.created_at)}</td><td><OptBadge group="crStatus" value={x.status} /></td></tr>
                  ))}</tbody></table>
              )}
            </Card>
          )}

          {modal === 'edit' && <ComponentForm component={c} onClose={() => setModal(null)} onDone={() => { setModal(null); reload(); }} />}
          {modal === 'rel' && <AddRelation comp={c} onClose={() => setModal(null)} onDone={() => { setModal(null); reload(); }} />}
          {modal === 'principle' && <LinkPrinciple comp={c} onClose={() => setModal(null)} onDone={() => { setModal(null); reload(); }} />}
        </div>
      );
    }}</Loader>
  );
}
