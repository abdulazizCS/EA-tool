import { useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { useApi, downloadCsv } from '../lib/hooks.js';
import { Card, Loader, Button } from '../components/ui.jsx';
import { PageHeader } from '../components/common.jsx';

const ENTITIES = ['component', 'relationship', 'change_request', 'requirements', 'gaps', 'initiatives', 'arch_requests', 'meetings', 'recommendations', 'standards', 'evidence', 'cycle_step', 'principle', 'view', 'user', 'settings', 'component_type', 'relationship_rule'];

export default function Audit() {
  const { t, L, datetime } = useI18n();
  const [entity, setEntity] = useState('');
  const state = useApi(`/audit?limit=500${entity ? `&entity=${entity}` : ''}`, [entity]);
  const summary = (d) => (d ? [d.code, d.number, d.cr, d.username, d.status].filter(Boolean).join(' · ') : '');
  return (
    <div>
      <PageHeader title={t('audit.title')} subtitle={t('audit.subtitle')} actions={
        <Button icon="download" onClick={() => downloadCsv('audit-log.csv', [t('field.created_at'), t('field.user'), t('field.action'), t('field.entity'), 'ID', t('audit.details')],
          (state.data || []).map((a) => [a.at, a.username, t(`audit.${a.action}`), t(`entity.${a.entity}`), a.entity_id, JSON.stringify(a.details || {})]))}>{t('common.exportCsv')}</Button>} />
      <Card>
        <div className="toolbar"><select value={entity} onChange={(e) => setEntity(e.target.value)} aria-label={t('field.entity')}>
          <option value="">{t('field.entity')}: {t('common.all')}</option>{ENTITIES.map((e) => <option key={e} value={e}>{t(`entity.${e}`)}</option>)}
        </select></div>
        <Loader state={state}>{(rows) => (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>{t('field.created_at')}</th><th>{t('field.user')}</th><th>{t('field.action')}</th><th>{t('field.entity')}</th><th>{t('audit.details')}</th></tr></thead>
              <tbody>{rows.map((a) => (
                <tr key={a.id}><td className="nowrap">{datetime(a.at)}</td><td>{L(a) || a.username || '—'}</td><td>{t(`audit.${a.action}`)}</td><td>{t(`entity.${a.entity}`)} {a.entity_id ? <span className="muted">#{a.entity_id}</span> : ''}</td><td className="muted small">{summary(a.details)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        )}</Loader>
      </Card>
    </div>
  );
}
