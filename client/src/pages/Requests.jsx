import { useI18n } from '../lib/i18n.jsx';
import { REGISTERS, NORA_DOMAINS } from '@shared/model.js';
import { Card, Empty } from '../components/ui.jsx';
import { PageHeader, OptBadge } from '../components/common.jsx';
import { RegisterTable, useRegister } from '../components/RegisterPage.jsx';

const V_CLASS = { compliant: 'good', conditional: 'warn', non_compliant: 'bad', na: 'neutral', pending: 'empty' };

export default function Requests() {
  const { t, L, opt } = useI18n();
  const reg = useRegister('arch_requests');
  const open = (reg.data || []).filter((r) => !['approved', 'rejected', 'archived'].includes(r.status));
  return (
    <div>
      <PageHeader title={L(REGISTERS.arch_requests)} subtitle={t('register.sub.arch_requests')} />
      <Card title={t('requests.board')} subtitle={t('requests.boardSub')}>
        {open.length === 0 ? <Empty title={t('requests.noneOpen')} /> : (
          <div className="table-wrap">
            <table className="table review-board">
              <thead><tr><th>{t('field.code')}</th><th>{t('field.title')}</th>{NORA_DOMAINS.map((d) => <th key={d.code} className="center">{d.code}</th>)}<th>{t('field.status')}</th></tr></thead>
              <tbody>
                {open.map((r) => (
                  <tr key={r.id}>
                    <td className="code">{r.code}</td><td>{L(r, 'title')}<div className="muted small">{r.requester}</div></td>
                    {NORA_DOMAINS.map((d) => <td key={d.code} className="center"><span className={`verdict v-${V_CLASS[r[`review_${d.code}`]] || 'empty'}`} title={`${L(d)}: ${opt('verdict', r[`review_${d.code}`])}`} /></td>)}
                    <td><OptBadge group="requestStatus" value={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="legend mt">{['compliant', 'conditional', 'non_compliant', 'na', 'pending'].map((v) => <span key={v}><i className={`verdict v-${V_CLASS[v]}`} />{opt('verdict', v)}</span>)}</div>
      </Card>
      <RegisterTable name="arch_requests" reg={reg} />
    </div>
  );
}
