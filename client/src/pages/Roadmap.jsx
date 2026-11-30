import { useMemo, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { REGISTERS } from '@shared/model.js';
import { Card, Tabs, Empty, Stat } from '../components/ui.jsx';
import { PageHeader, OptBadge } from '../components/common.jsx';
import { RegisterTable, useRegister } from '../components/RegisterPage.jsx';

const STATUS_CLASS = { proposed: 'neutral', approved: 'info', in_progress: 'warn', completed: 'good', delayed: 'bad', cancelled: 'neutral' };

function Gantt({ rows, gaps }) {
  const { t, L, lang, money } = useI18n();
  const items = rows.filter((r) => r.start_date && r.end_date).sort((a, b) => a.start_date.localeCompare(b.start_date));
  const range = useMemo(() => {
    if (!items.length) return null;
    const s = new Date(items.reduce((m, r) => (r.start_date < m ? r.start_date : m), items[0].start_date));
    const e = new Date(items.reduce((m, r) => (r.end_date > m ? r.end_date : m), items[0].end_date));
    const start = new Date(s.getFullYear(), s.getMonth(), 1); const end = new Date(e.getFullYear(), e.getMonth() + 1, 1);
    const months = [];
    for (let d = new Date(start); d < end; d.setMonth(d.getMonth() + 1)) months.push(new Date(d));
    return { start, end, months, span: end - start };
  }, [items]);
  if (!range) return <Empty icon="calendar" title={t('roadmap.noDates')} />;
  const pct = (d) => ((new Date(d) - range.start) / range.span) * 100;
  const today = pct(new Date());
  const fmt = (d) => d.toLocaleDateString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { month: 'short', year: '2-digit' });
  return (
    <div className="gantt">
      <div className="gantt-head">
        <div className="gantt-label" />
        <div className="gantt-track">
          {range.months.filter((_, i, a) => i % Math.ceil(a.length / 12) === 0).map((m, i) => <span key={i} style={{ insetInlineStart: `${pct(m)}%` }}>{fmt(m)}</span>)}
        </div>
      </div>
      {items.map((r) => {
        const g = gaps.filter((x) => x.initiative_id === r.id).length;
        return (
          <div key={r.id} className="gantt-row">
            <div className="gantt-label"><span className="code">{r.code}</span> {L(r, 'title')}<small className="muted">{money(r.cost)} · {t('roadmap.gaps', { n: g })}</small></div>
            <div className="gantt-track">
              {today >= 0 && today <= 100 && <i className="gantt-today" style={{ insetInlineStart: `${today}%` }} />}
              <div className={`gantt-bar tone-${STATUS_CLASS[r.status] || 'neutral'}`} style={{ insetInlineStart: `${pct(r.start_date)}%`, width: `${Math.max(pct(r.end_date) - pct(r.start_date), 1)}%` }}
                title={`${L(r, 'title')} · ${r.progress || 0}%`}>
                <div className="gantt-progress" style={{ width: `${r.progress || 0}%` }} />
                <span>{r.progress || 0}%</span>
              </div>
            </div>
          </div>
        );
      })}
      <div className="legend mt">{Object.keys(STATUS_CLASS).map((s) => <span key={s}><OptBadge group="initStatus" value={s} /></span>)}<span><i className="gantt-today-key" />{t('roadmap.today')}</span></div>
    </div>
  );
}

export default function Roadmap() {
  const { t, L, money } = useI18n();
  const reg = useRegister('initiatives');
  const gapsReg = useRegister('gaps');
  const [tab, setTab] = useState('gantt');
  const rows = reg.data || [];
  const gaps = gapsReg.data || [];
  return (
    <div>
      <PageHeader title={L(REGISTERS.initiatives)} subtitle={t('register.sub.initiatives')} />
      <div className="stats">
        <Stat icon="flag" label={t('roadmap.total')} value={rows.length} />
        <Stat label={t('dash.totalCost')} value={money(rows.reduce((s, r) => s + (Number(r.cost) || 0), 0))} />
        <Stat label={t('dash.avgProgress')} value={`${rows.length ? Math.round(rows.reduce((s, r) => s + (Number(r.progress) || 0), 0) / rows.length) : 0}%`} />
        <Stat label={t('roadmap.gapsCovered')} value={`${gaps.filter((g) => g.initiative_id).length}/${gaps.length}`} />
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'gantt', label: t('roadmap.timeline') }, { value: 'list', label: t('roadmap.register') }]} />
      {tab === 'gantt' ? <Card><Gantt rows={rows} gaps={gaps} /></Card> : <RegisterTable name="initiatives" reg={reg} />}
    </div>
  );
}
