import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi } from '../lib/hooks.js';
import { Card, Loader, Tabs, Empty } from '../components/ui.jsx';
import { PageHeader, OptBadge } from '../components/common.jsx';

export default function Changes() {
  const { t, L, opt, datetime } = useI18n();
  const { requireApproval } = useSession();
  const [tab, setTab] = useState('pending');
  const state = useApi(`/changes${tab === 'all' ? '' : `?status=${tab}`}`, [tab]);
  const nav = useNavigate();
  return (
    <div>
      <PageHeader title={t('changes.title')} subtitle={requireApproval ? t('changes.subtitle') : t('changes.subtitleOff')} />
      <div className="flow card">
        {['flow.document', 'flow.request', 'flow.approve', 'flow.merge', 'flow.update', 'flow.consume'].map((k, i) => (
          <div key={k} className="flow-step"><span>{i + 1}</span>{t(k)}</div>
        ))}
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'pending', label: opt('crStatus', 'pending') }, { value: 'merged', label: opt('crStatus', 'merged') }, { value: 'rejected', label: opt('crStatus', 'rejected') }, { value: 'all', label: t('common.all') }]} />
      <Card>
        <Loader state={state}>{(rows) => rows.length === 0 ? <Empty icon="git" title={t('cr.none')} /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>{t('field.number')}</th><th>{t('field.title')}</th><th>{t('field.entity')}</th><th>{t('field.action')}</th><th>{t('field.requested_by')}</th><th>{t('field.created_at')}</th><th>{t('field.reviewed_by')}</th><th>{t('field.status')}</th></tr></thead>
              <tbody>{rows.map((x) => (
                <tr key={x.id} className="clickable" onClick={() => nav(`/governance/changes/${x.id}`)}>
                  <td className="code">{x.number}</td><td>{x.title}</td><td>{opt('crEntity', x.entity)}</td><td>{opt('crAction', x.action)}</td>
                  <td>{L(x, 'req')}</td><td>{datetime(x.created_at)}</td><td>{L(x, 'rev') || '—'}</td><td><OptBadge group="crStatus" value={x.status} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}</Loader>
      </Card>
    </div>
  );
}
