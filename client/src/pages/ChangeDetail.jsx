import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { Card, Loader, Button, Field, useToast, useErrorText } from '../components/ui.jsx';
import { OptBadge, CompLink } from '../components/common.jsx';

export default function ChangeDetail() {
  const { id } = useParams();
  const { t, L, opt, datetime, lang } = useI18n();
  const { can, typeMap, relMap, user } = useSession();
  const state = useApi(`/changes/${id}`, [id]);
  const [comment, setComment] = useState('');
  const toast = useToast(); const errText = useErrorText();
  const act = async (verb) => {
    try { await api.post(`/changes/${id}/${verb}`, { comment }); toast.push(t(`changes.done.${verb}`)); state.reload(); } catch (e) { toast.push(errText(e), 'bad'); }
  };

  return (
    <Loader state={state}>{(cr) => {
      const p = cr.payload; const b = cr.before;
      const type = typeMap[p.type || b?.type];
      const label = (k) => {
        if (k.startsWith('attrs.')) { const a = type?.attributes.find((x) => x.key === k.slice(6)); return a ? L(a, '') : k; }
        return t(`field.${k}`);
      };
      const show = (k, v) => {
        if (v == null || v === '') return <span className="muted">—</span>;
        if (k === 'state') return opt('state', v); if (k === 'lifecycle') return opt('lifecycle', v);
        if (k === 'type') return L(typeMap[v]);
        if (k.startsWith('attrs.')) { const a = type?.attributes.find((x) => x.key === k.slice(6)); if (a?.type === 'select') return a.options.find((o) => o.v === v)?.[lang] ?? v; }
        return String(v);
      };
      let rows = [];
      if (cr.entity === 'component') {
        const keys = new Set([...Object.keys(p).filter((k) => k !== 'attrs' && k !== 'principles'), ...Object.keys(p.attrs || {}).map((k) => `attrs.${k}`)]);
        if (cr.action === 'delete' && b) ['code', 'name_ar', 'name_en', 'type', 'state'].forEach((k) => keys.add(k));
        rows = [...keys].map((k) => {
          const get = (o) => (o ? (k.startsWith('attrs.') ? o.attrs?.[k.slice(6)] : o[k]) : undefined);
          const after = cr.action === 'delete' ? undefined : get(p);
          return { k, before: get(b), after, changed: cr.action !== 'update' || String(get(b) ?? '') !== String(after ?? '') };
        });
      }
      const target = cr.result_id || cr.target_id;
      const canAct = cr.status === 'pending';
      return (
        <div>
          <div className="crumbs"><Link to="/governance/changes">{t('nav.changes')}</Link> / {cr.number}</div>
          <div className="page-head">
            <div><h1>{cr.number} · {cr.title}</h1>
              <p className="muted">{opt('crEntity', cr.entity)} · {opt('crAction', cr.action)} · {t('changes.by', { name: L(cr, 'req'), at: datetime(cr.created_at) })}</p></div>
            <OptBadge group="crStatus" value={cr.status} />
          </div>
          <div className="grid-2 wide-first">
            <Card title={t('changes.diff')}>
              {cr.entity === 'relationship' ? (
                <div className="rel-diff">
                  {cr.action === 'create' ? (
                    <p><CompLink c={cr.names[p.source_id]} /> <b className="relname">{L(relMap[p.type])}</b> <CompLink c={cr.names[p.target_id]} /></p>
                  ) : (
                    <p className="strike">{b ? <><CompLink c={cr.names[b.source_id] || { id: b.source_id, code: `#${b.source_id}` }} /> <b className="relname">{L(relMap[b.type])}</b> <CompLink c={cr.names[b.target_id] || { id: b.target_id, code: `#${b.target_id}` }} /></> : t('changes.gone')}</p>
                  )}
                </div>
              ) : (
                <table className="table diff">
                  <thead><tr><th>{t('changes.field')}</th><th>{t('changes.before')}</th><th>{t('changes.after')}</th></tr></thead>
                  <tbody>{rows.map((r) => (
                    <tr key={r.k} className={r.changed ? 'changed' : ''}><td>{label(r.k)}</td><td className="before">{show(r.k, r.before)}</td><td className="after">{cr.action === 'delete' ? <span className="text-bad">{t('changes.deleted')}</span> : show(r.k, r.after)}</td></tr>
                  ))}</tbody>
                </table>
              )}
              {target && cr.entity === 'component' && cr.status === 'merged' && cr.action !== 'delete' && <p className="mt"><Link to={`/repository/c/${target}`}>{t('changes.openComponent')}</Link></p>}
            </Card>
            <Card title={t('changes.decision')}>
              <ol className="timeline">
                <li className="done"><b>{t('changes.submitted')}</b><small>{L(cr, 'req')} · {datetime(cr.created_at)}</small></li>
                <li className={cr.status === 'pending' ? 'current' : 'done'}><b>{cr.status === 'pending' ? t('changes.awaiting') : opt('crStatus', cr.status)}</b>
                  {cr.decided_at && <small>{L(cr, 'rev') || ''} · {datetime(cr.decided_at)}</small>}
                  {cr.comment && cr.comment !== 'auto' && <p className="muted">“{cr.comment}”</p>}
                  {cr.comment === 'auto' && <p className="muted small">{t('changes.auto')}</p>}
                </li>
              </ol>
              {canAct && (
                <>
                  {can.approve && <Field label={t('changes.comment')}><textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} /></Field>}
                  <div className="row gap-s wrap">
                    {can.approve && <Button variant="primary" icon="check" onClick={() => act('approve')}>{t('changes.approve')}</Button>}
                    {can.approve && <Button variant="danger" icon="x" onClick={() => act('reject')}>{t('changes.reject')}</Button>}
                    {(cr.requested_by === user.id || can.approve) && <Button onClick={() => act('withdraw')}>{t('changes.withdraw')}</Button>}
                  </div>
                  {!can.approve && <p className="muted small mt">{t('changes.onlyApprovers')}</p>}
                </>
              )}
            </Card>
          </div>
        </div>
      );
    }}</Loader>
  );
}
