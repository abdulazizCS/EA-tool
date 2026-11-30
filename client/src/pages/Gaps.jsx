import { useNavigate } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { REGISTERS, NORA_DOMAINS } from '@shared/model.js';
import { Card } from '../components/ui.jsx';
import { PageHeader } from '../components/common.jsx';
import { RegisterTable, useRegister } from '../components/RegisterPage.jsx';

export default function Gaps() {
  const { t, L, dom } = useI18n();
  const { domainColor } = useSession();
  const reg = useRegister('gaps');
  const nav = useNavigate();
  const rows = reg.data || [];
  return (
    <div>
      <PageHeader title={L(REGISTERS.gaps)} subtitle={t('register.sub.gaps')} />
      <Card title={t('gaps.map')} subtitle={t('gaps.mapSub')}>
        <div className="gapmap">
          {NORA_DOMAINS.map((d) => {
            const list = rows.filter((g) => g.domain === d.code);
            const open = list.filter((g) => g.status !== 'closed');
            return (
              <button key={d.code} className="gapmap-cell" style={{ '--dc': domainColor(d.code) }} onClick={() => nav(`/gaps?domain=${d.code}`)}>
                <span className="gapmap-title">{dom(d.code)}</span>
                <span className="gapmap-num">{open.length}</span>
                <span className="gapmap-pri">
                  {['high', 'medium', 'low'].map((p) => <i key={p} className={`pri-${p}`} title={t(`priority.${p}`)}>{open.filter((g) => g.priority === p).length}</i>)}
                </span>
                <small className="muted">{t('gaps.uncovered', { n: open.filter((g) => !g.initiative_id).length })}</small>
              </button>
            );
          })}
        </div>
      </Card>
      <RegisterTable name="gaps" reg={reg} />
    </div>
  );
}
