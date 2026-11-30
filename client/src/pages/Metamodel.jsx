import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { api } from '../lib/api.js';
import { DOMAINS } from '@shared/model.js';
import { Card, Tabs, Button, Modal, Field, Badge, useToast, useErrorText, Icon } from '../components/ui.jsx';
import { PageHeader, DomainBadge } from '../components/common.jsx';
import Graph from '../components/Graph.jsx';

const ATTR_TYPES = ['text', 'textarea', 'number', 'date', 'select'];

function TypeEditor({ type, onClose, onDone }) {
  const { t, lang } = useI18n();
  const toast = useToast(); const errText = useErrorText();
  const isNew = !type;
  const [f, setF] = useState(() => type ? { ...type, attributes: type.attributes.map((a) => ({ ...a, optionsText: (a.options || []).map((o) => `${o.v}|${o.en}|${o.ar}`).join('\n') })) }
    : { code: '', domain: 'BA', name_en: '', name_ar: '', attributes: [] });
  const setA = (i, k, v) => setF((x) => ({ ...x, attributes: x.attributes.map((a, j) => (j === i ? { ...a, [k]: v } : a)) }));
  const save = async () => {
    const attributes = f.attributes.map(({ optionsText, ...a }) => ({ ...a, options: a.type === 'select' ? (optionsText || '').split('\n').filter(Boolean).map((l) => { const [v, en, ar] = l.split('|'); return { v: v.trim(), en: (en || v).trim(), ar: (ar || en || v).trim() }; }) : undefined }));
    try {
      if (isNew) await api.post('/metamodel/types', { ...f, attributes });
      else await api.put(`/metamodel/types/${type.code}`, { name_en: f.name_en, name_ar: f.name_ar, attributes });
      onDone();
    } catch (e) { toast.push(errText(e), 'bad'); }
  };
  return (
    <Modal wide title={isNew ? t('meta.newType') : t('meta.editType')} onClose={onClose} footer={<><Button onClick={onClose}>{t('common.cancel')}</Button><Button variant="primary" onClick={save}>{t('common.save')}</Button></>}>
      <div className="form-grid">
        <Field label={t('field.code')} required hint={t('meta.codeHint')}><input dir="ltr" value={f.code} disabled={!isNew} onChange={(e) => setF({ ...f, code: e.target.value })} /></Field>
        <Field label={t('field.domain')}><select value={f.domain} disabled={!isNew} onChange={(e) => setF({ ...f, domain: e.target.value })}>{DOMAINS.map((d) => <option key={d.code} value={d.code}>{d[lang]}</option>)}</select></Field>
        <Field label={t('field.name_ar')} required><input value={f.name_ar} onChange={(e) => setF({ ...f, name_ar: e.target.value })} /></Field>
        <Field label={t('field.name_en')}><input dir="ltr" value={f.name_en} onChange={(e) => setF({ ...f, name_en: e.target.value })} /></Field>
      </div>
      <h4 className="section-title">{t('meta.attributes')}</h4>
      <div className="attr-editor">
        {f.attributes.map((a, i) => (
          <div key={i} className="attr-row">
            <input dir="ltr" placeholder="key" value={a.key} onChange={(e) => setA(i, 'key', e.target.value)} aria-label="key" />
            <input placeholder={t('field.name_ar')} value={a.ar} onChange={(e) => setA(i, 'ar', e.target.value)} />
            <input dir="ltr" placeholder={t('field.name_en')} value={a.en} onChange={(e) => setA(i, 'en', e.target.value)} />
            <select value={a.type} onChange={(e) => setA(i, 'type', e.target.value)}>{ATTR_TYPES.map((x) => <option key={x} value={x}>{t(`meta.at.${x}`)}</option>)}</select>
            <label className="row gap-xs"><input type="checkbox" checked={!!a.required} onChange={(e) => setA(i, 'required', e.target.checked)} />{t('meta.required')}</label>
            <button className="icon-btn" onClick={() => setF({ ...f, attributes: f.attributes.filter((_, j) => j !== i) })} aria-label={t('common.delete')}><Icon name="trash" size={16} /></button>
            {a.type === 'select' && <textarea dir="ltr" className="full" rows={3} placeholder={t('meta.optionsHint')} value={a.optionsText || ''} onChange={(e) => setA(i, 'optionsText', e.target.value)} />}
          </div>
        ))}
        <Button icon="plus" onClick={() => setF({ ...f, attributes: [...f.attributes, { key: '', en: '', ar: '', type: 'text', required: false }] })}>{t('meta.addAttribute')}</Button>
      </div>
    </Modal>
  );
}

export default function Metamodel() {
  const { t, L } = useI18n();
  const { meta, reloadMeta, typeMap, relMap, can } = useSession();
  const [tab, setTab] = useState('types');
  const [edit, setEdit] = useState(null);
  const [rule, setRule] = useState({ source_type: 'application', rel_type: 'supports', target_type: 'capability' });
  const [rel, setRel] = useState(null);
  const toast = useToast(); const errText = useErrorText();
  const nav = useNavigate();
  const run = async (fn) => { try { await fn(); await reloadMeta(); } catch (e) { toast.push(errText(e), 'bad'); } };

  const diagram = useMemo(() => ({
    nodes: meta.types.map((x, i) => ({ id: i + 1, code: x.count ? `${x.count}` : '0', name_en: x.name_en, name_ar: x.name_ar, domain: x.domain, typeCode: x.code })),
    edges: meta.rules.map((r) => ({ id: r.id, source_id: meta.types.findIndex((x) => x.code === r.source_type) + 1, target_id: meta.types.findIndex((x) => x.code === r.target_type) + 1, type: r.rel_type })),
  }), [meta]);

  return (
    <div>
      <PageHeader title={t('meta.title')} subtitle={t('meta.subtitle', { types: meta.types.length, rels: meta.relTypes.length, rules: meta.rules.length })}
        actions={can.admin && tab === 'types' && <Button variant="primary" icon="plus" onClick={() => setEdit('new')}>{t('meta.newType')}</Button>} />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'types', label: t('meta.types'), count: meta.types.length }, { value: 'rules', label: t('meta.rules'), count: meta.rules.length }, { value: 'rels', label: t('meta.relTypes'), count: meta.relTypes.length }, { value: 'diagram', label: t('meta.diagram') }]} />
      {tab === 'types' && meta.domains.map((d) => (
        <Card key={d.code} title={<DomainBadge code={d.code} />}>
          <div className="type-grid">
            {meta.types.filter((x) => x.domain === d.code).map((x) => (
              <div key={x.code} className="type-card">
                <div className="row between"><b>{L(x)}</b><Badge>{x.count}</Badge></div>
                <code className="muted small">{x.code}</code>
                <div className="attr-tags">{x.attributes.map((a) => <span key={a.key} className={`attr-tag ${a.required ? 'req' : ''}`}>{L(a, '')}</span>)}</div>
                <div className="row gap-s">
                  <Button size="s" onClick={() => nav(`/repository?domain=${x.domain}&type=${x.code}`)}>{t('meta.openCatalog')}</Button>
                  {can.admin && <Button size="s" icon="edit" onClick={() => setEdit(x)}>{t('common.edit')}</Button>}
                  {can.admin && !x.count && <Button size="s" variant="danger-ghost" icon="trash" onClick={() => run(() => api.del(`/metamodel/types/${x.code}`))} aria-label={t('common.delete')} />}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
      {tab === 'rules' && (
        <Card title={t('meta.rules')} subtitle={t('meta.rulesSub')}>
          {can.admin && (
            <div className="row gap-s wrap mb">
              <select value={rule.source_type} onChange={(e) => setRule({ ...rule, source_type: e.target.value })}>{meta.types.map((x) => <option key={x.code} value={x.code}>{L(x)}</option>)}</select>
              <select value={rule.rel_type} onChange={(e) => setRule({ ...rule, rel_type: e.target.value })}>{meta.relTypes.map((x) => <option key={x.code} value={x.code}>{L(x)}</option>)}</select>
              <select value={rule.target_type} onChange={(e) => setRule({ ...rule, target_type: e.target.value })}>{meta.types.map((x) => <option key={x.code} value={x.code}>{L(x)}</option>)}</select>
              <Button variant="primary" icon="plus" onClick={() => run(() => api.post('/metamodel/rules', rule))}>{t('meta.addRule')}</Button>
            </div>
          )}
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>{t('meta.source')}</th><th>{t('meta.relation')}</th><th>{t('meta.target')}</th>{can.admin && <th />}</tr></thead>
              <tbody>{meta.rules.map((r) => (
                <tr key={r.id}><td><DomainBadge code={typeMap[r.source_type]?.domain} short /> {L(typeMap[r.source_type])}</td><td><b>{L(relMap[r.rel_type])}</b></td><td><DomainBadge code={typeMap[r.target_type]?.domain} short /> {L(typeMap[r.target_type])}</td>
                  {can.admin && <td><button className="icon-btn s" onClick={() => run(() => api.del(`/metamodel/rules/${r.id}`))} aria-label={t('common.delete')}><Icon name="x" size={14} /></button></td>}</tr>
              ))}</tbody>
            </table>
          </div>
        </Card>
      )}
      {tab === 'rels' && (
        <Card title={t('meta.relTypes')} actions={can.admin && <Button icon="plus" onClick={() => setRel({ code: '', name_en: '', name_ar: '', inv_en: '', inv_ar: '' })}>{t('common.new')}</Button>}>
          <table className="table"><thead><tr><th>{t('field.code')}</th><th>{t('meta.forward')}</th><th>{t('meta.inverse')}</th>{can.admin && <th />}</tr></thead>
            <tbody>{meta.relTypes.map((r) => <tr key={r.code}><td className="code">{r.code}</td><td>{L(r)}</td><td>{L(r, 'inv')}</td>{can.admin && <td><button className="icon-btn s" onClick={() => setRel(r)} aria-label={t('common.edit')}><Icon name="edit" size={14} /></button></td>}</tr>)}</tbody></table>
        </Card>
      )}
      {tab === 'diagram' && (
        <Card title={t('meta.diagram')} subtitle={t('meta.diagramSub')}>
          <Graph nodes={diagram.nodes} edges={diagram.edges} layout="layered" height={700} onNodeClick={(n) => nav(`/repository?domain=${n.domain}&type=${n.typeCode}`)} />
        </Card>
      )}
      {edit && <TypeEditor type={edit === 'new' ? null : edit} onClose={() => setEdit(null)} onDone={async () => { setEdit(null); await reloadMeta(); }} />}
      {rel && (
        <Modal title={t('meta.relTypes')} onClose={() => setRel(null)} footer={<><Button onClick={() => setRel(null)}>{t('common.cancel')}</Button><Button variant="primary" onClick={() => run(async () => { await api.post('/metamodel/reltypes', rel); setRel(null); })}>{t('common.save')}</Button></>}>
          <div className="form-grid">
            <Field label={t('field.code')}><input dir="ltr" value={rel.code} onChange={(e) => setRel({ ...rel, code: e.target.value })} /></Field><span />
            <Field label={`${t('meta.forward')} (AR)`}><input value={rel.name_ar} onChange={(e) => setRel({ ...rel, name_ar: e.target.value })} /></Field>
            <Field label={`${t('meta.forward')} (EN)`}><input dir="ltr" value={rel.name_en} onChange={(e) => setRel({ ...rel, name_en: e.target.value })} /></Field>
            <Field label={`${t('meta.inverse')} (AR)`}><input value={rel.inv_ar} onChange={(e) => setRel({ ...rel, inv_ar: e.target.value })} /></Field>
            <Field label={`${t('meta.inverse')} (EN)`}><input dir="ltr" value={rel.inv_en} onChange={(e) => setRel({ ...rel, inv_en: e.target.value })} /></Field>
          </div>
        </Modal>
      )}
    </div>
  );
}
