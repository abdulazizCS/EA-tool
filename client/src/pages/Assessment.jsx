import { Link } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { OPTIONS, REGISTERS } from '@shared/model.js';
import { Card, Donut } from '../components/ui.jsx';
import { PageHeader } from '../components/common.jsx';
import { RegisterTable, useRegister } from '../components/RegisterPage.jsx';

export default function Assessment() {
  const { t, L, lang, opt } = useI18n();
  const reg = useRegister('standards');
  const rows = reg.data || [];
  const met = rows.filter((r) => r.status === 'met').length;
  return (
    <div>
      <PageHeader title={L(REGISTERS.standards)} subtitle={t('register.sub.standards')} />
      <Card title={t('assessment.map')} subtitle={t('assessment.mapSub')}>
        <div className="row gap wrap align-start">
          <Donut value={rows.length ? (met / rows.length) * 100 : 0} size={130} stroke={14} label={t('assessment.met', { a: met, b: rows.length })} />
          <div className="axes flex1">
            {OPTIONS.axis.map((a) => (
              <div key={a.v} className="axis">
                <div className="axis-title">{a[lang]}</div>
                <div className="axis-tiles">
                  {rows.filter((r) => r.axis === a.v).map((r) => (
                    <Link key={r.id} to={`?open=${r.id}`} className={`std-tile st-${r.status}`} title={`${opt('stdStatus', r.status)} · ${opt('stdMode', r.mode)}`}>
                      <span>{L(r, 'title')}</span><small>{opt('stdMode', r.mode)}</small>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="legend mt">{OPTIONS.stdStatus.map((s) => <span key={s.v}><i className={`std-key st-${s.v}`} />{s[lang]}</span>)}</div>
      </Card>
      <RegisterTable name="standards" reg={reg} groupBy="axis" />
    </div>
  );
}
