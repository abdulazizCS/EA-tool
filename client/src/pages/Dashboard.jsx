import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi } from '../lib/hooks.js';
import { OPTIONS, DOMAINS } from '@shared/model.js';
import { Card, Stat, Donut, BarList, StackBar, Progress, Loader, Tabs, Button } from '../components/ui.jsx';
import { PageHeader } from '../components/common.jsx';

const PALETTE = { good: '#0f9d76', info: '#2f6fd6', warn: '#d99206', bad: '#d1435b', neutral: '#94a3b8', purple: '#7c3aed' };
const STATUS_COLOR = {
  approved: PALETTE.info, current_state: '#5b8def', target_state: PALETTE.purple, planned: '#0ea5e9', in_progress: PALETTE.warn, done: PALETTE.good, on_hold: PALETTE.neutral, cancelled: '#cbd5e1',
  proposed: PALETTE.neutral, completed: PALETTE.good, delayed: PALETTE.bad,
  identified: PALETTE.bad, solution_proposed: PALETTE.warn, solution_approved: PALETTE.info, closed: PALETTE.good,
  not_started: '#cbd5e1', drafting: '#5b8def', submitted: PALETTE.info, returned: PALETTE.warn, accepted: PALETTE.good,
  tolerate: '#64748b', invest: PALETTE.good, migrate: PALETTE.warn, eliminate: PALETTE.bad, none: '#e2e8f0',
};

export default function Dashboard() {
  const { t, L, opt, num, money, datetime, dom, lang } = useI18n();
  const { domainColor } = useSession();
  const nav = useNavigate();
  const state = useApi('/dashboard');
  const [tab, setTab] = useState('exec');

  return (
    <div>
      <PageHeader title={t('dash.title')} subtitle={t('dash.subtitle')} actions={<Button icon="maximize" onClick={() => document.documentElement.requestFullscreen?.()}>{t('dash.present')}</Button>} />
      <Loader state={state}>{(d) => {
        const cyclePct = d.cycle.total ? Math.round((d.cycle.done / d.cycle.total) * 100) : 0;
        const stdPct = d.standards.total ? Math.round((d.standards.met / d.standards.total) * 100) : 0;
        const evPct = d.evidence.total ? Math.round(((d.evidence.byStatus.accepted || 0) / d.evidence.total) * 100) : 0;
        const practice = [
          { label: t('dash.cycleDone'), v: cyclePct, go: '/cycle' },
          { label: t('dash.standardsMet'), v: stdPct, go: '/compliance/assessment' },
          { label: t('dash.evidenceAccepted'), v: evPct, go: '/compliance/qiyas' },
          { label: t('dash.dataQuality'), v: d.quality.pct, go: '/repository' },
        ];
        const avg = Math.round(practice.reduce((s, p) => s + p.v, 0) / practice.length);
        const seg = (obj, group) => OPTIONS[group].map((o) => ({ label: o[lang], value: obj[o.v] || 0, color: STATUS_COLOR[o.v] || PALETTE.neutral }));
        return (
          <>
            <div className="stats">
              <Stat icon="repo" label={t('dash.components')} value={num(d.totals.components)} hint={t('dash.relationsHint', { n: num(d.totals.relationships) })} onClick={() => nav('/repository')} />
              <Stat icon="git" label={t('dash.pendingChanges')} value={num(d.governance.pendingChanges)} tone={d.governance.pendingChanges ? 'warn' : undefined} hint={t('dash.mergedHint', { n: num(d.governance.mergedChanges) })} onClick={() => nav('/governance/changes')} />
              <Stat icon="split" label={t('dash.openGaps')} value={num(d.gaps.total - (d.gaps.byStatus.closed || 0))} hint={t('dash.uncoveredHint', { n: d.gaps.uncovered })} onClick={() => nav('/gaps')} />
              <Stat icon="flag" label={t('dash.initiatives')} value={num(d.initiatives.total)} hint={money(d.initiatives.cost)} onClick={() => nav('/roadmap')} />
              <Stat icon="award" label={t('dash.readiness')} value={`${stdPct}%`} hint={t('dash.metOf', { a: d.standards.met, b: d.standards.total })} onClick={() => nav('/compliance/assessment')} />
            </div>
            <Tabs value={tab} onChange={setTab} tabs={[{ value: 'exec', label: t('dash.tabExec') }, { value: 'practice', label: t('dash.tabPractice') }, { value: 'apps', label: t('dash.tabApps') }]} />

            {tab === 'exec' && (
              <div className="grid-2">
                <Card title={t('dash.kpis')} subtitle={t('dash.kpisSub')}>
                  {d.kpis.length === 0 && <p className="muted">{t('common.none')}</p>}
                  <div className="kpi-list">
                    {d.kpis.map((k) => {
                      const span = (Number(k.target) - Number(k.baseline || 0)) || 1;
                      const pct = Math.round(((Number(k.actual ?? k.baseline ?? 0) - Number(k.baseline || 0)) / span) * 100);
                      return (
                        <div key={k.id} className="kpi clickable" onClick={() => nav(`/repository/c/${k.id}`)}>
                          <div className="row between"><b>{L(k)}</b><span className="muted small">{num(k.actual)} / {num(k.target)} {k.unit}</span></div>
                          <Progress value={pct} label={L(k)} />
                        </div>
                      );
                    })}
                  </div>
                </Card>
                <Card title={t('dash.roadmapStatus')}>
                  <StackBar segments={seg(d.initiatives.byStatus, 'initStatus')} />
                  <div className="mini-stats">
                    <div><b>{d.initiatives.avgProgress}%</b><span>{t('dash.avgProgress')}</span></div>
                    <div><b>{money(d.initiatives.cost)}</b><span>{t('dash.totalCost')}</span></div>
                    <div><b className={d.initiatives.overdue ? 'text-bad' : ''}>{d.initiatives.overdue}</b><span>{t('dash.overdue')}</span></div>
                  </div>
                </Card>
                <Card title={t('dash.gapsByDomain')}>
                  <BarList items={DOMAINS.filter((x) => x.code !== 'STR').map((x) => ({ label: dom(x.code), value: d.gaps.byDomain[x.code] || 0, color: domainColor(x.code), onClick: () => nav(`/gaps?domain=${x.code}`) }))} />
                  <div className="mt"><StackBar segments={seg(d.gaps.byPriority, 'priority').map((s, i) => ({ ...s, color: [PALETTE.bad, PALETTE.warn, PALETTE.neutral][i] }))} /></div>
                </Card>
                <Card title={t('dash.requirements')}>
                  <StackBar segments={seg(d.requirements.byStatus, 'reqStatus')} />
                </Card>
              </div>
            )}

            {tab === 'practice' && (
              <div className="grid-2">
                <Card title={t('dash.practiceIndicators')} subtitle={t('dash.practiceSub')}>
                  <div className="row gap wrap center-items">
                    <Donut value={avg} size={130} stroke={14} label={t('dash.average')} />
                    <div className="flex1">
                      {practice.map((p) => (
                        <div key={p.label} className="kpi clickable" onClick={() => nav(p.go)}>
                          <div className="row between"><span>{p.label}</span><b>{p.v}%</b></div><Progress value={p.v} label={p.label} />
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="muted small mt">{t('dash.thresholds')}</p>
                </Card>
                <Card title={t('dash.cycleByPhase')}>
                  <BarList items={d.cycle.byPhase.map((p) => ({ label: t(`phase.${p.code}`), value: p.pct, color: '#0b6e5f', onClick: () => nav('/cycle') }))} total={100} format={(v) => `${v}%`} />
                </Card>
                <Card title={t('dash.standardsByAxis')}>
                  <BarList items={d.standards.byAxis.map((a) => ({ label: opt('axis', a.axis), value: a.total ? Math.round((a.met / a.total) * 100) : 0, color: '#2f6fd6', onClick: () => nav('/compliance/assessment') }))} total={100} format={(v) => `${v}%`} />
                </Card>
                <Card title={t('dash.qiyasEvidence')}><StackBar segments={seg(d.evidence.byStatus, 'evidenceStatus')} /></Card>
                <Card title={t('dash.repoByDomain')}>
                  <BarList items={d.byDomain.map((x) => ({ label: dom(x.code), value: x.total, color: domainColor(x.code), onClick: () => nav(`/repository?domain=${x.code}`) }))} />
                </Card>
                <Card title={t('dash.quality')} subtitle={t('dash.qualitySub', { a: num(d.quality.filled), b: num(d.quality.total) })}>
                  <div className="mini-stats">
                    <div><b>{d.quality.pct}%</b><span>{t('dash.completeness')}</span></div>
                    <div><b className={d.quality.orphans ? 'text-warn' : ''}>{d.quality.orphans}</b><span>{t('dash.orphans')}</span></div>
                    <div><b className={d.quality.noOwner ? 'text-warn' : ''}>{d.quality.noOwner}</b><span>{t('dash.noOwner')}</span></div>
                  </div>
                  <BarList items={d.byType.filter((x) => x.count).sort((a, b) => a.completeness - b.completeness).slice(0, 8).map((x) => ({ label: L(x), value: x.completeness, color: domainColor(x.domain), onClick: () => nav(`/repository?type=${x.code}`) }))} total={100} format={(v) => `${v}%`} />
                </Card>
                <Card title={t('dash.governance')}>
                  <div className="mini-stats">
                    <div><b>{d.governance.meetings}</b><span>{t('dash.meetings')}</span></div>
                    <div><b>{d.governance.openRecommendations}/{d.governance.recommendations}</b><span>{t('dash.openRecs')}</span></div>
                    <div><b>{d.governance.requests}</b><span>{t('dash.requests')}</span></div>
                  </div>
                  <StackBar segments={seg(d.governance.requestsByStatus, 'requestStatus')} />
                </Card>
                <Card title={t('dash.mostViewed')}>
                  {d.topViews.length === 0 ? <p className="muted">{t('common.none')}</p> : (
                    <BarList items={d.topViews.map((v) => ({ label: v.path, value: v.count, color: '#64748b', onClick: () => nav(v.path) }))} />
                  )}
                </Card>
              </div>
            )}

            {tab === 'apps' && (
              <div className="grid-2">
                <Card title={t('dash.appPortfolio')}>
                  <div className="mini-stats">
                    <div><b>{d.apps.total}</b><span>{t('dash.apps')}</span></div>
                    <div><b>{d.apps.critical}</b><span>{t('dash.critical')}</span></div>
                    <div><b>{d.apps.total ? Math.round((d.apps.cloud / d.apps.total) * 100) : 0}%</b><span>{t('dash.cloudShare')}</span></div>
                    <div><b className={d.apps.serversOutOfSupport ? 'text-bad' : ''}>{d.apps.serversOutOfSupport}/{d.apps.servers}</b><span>{t('dash.oos')}</span></div>
                  </div>
                  <p className="muted small">{t('dash.appCost')}: <b>{money(d.apps.cost)}</b></p>
                </Card>
                <Card title={t('dash.time')} subtitle={t('dash.timeSub')}>
                  <StackBar segments={['tolerate', 'invest', 'migrate', 'eliminate', 'none'].map((k) => ({ label: k === 'none' ? t('common.notSet') : t(`time.${k}`), value: d.apps.time[k] || 0, color: STATUS_COLOR[k] }))} />
                </Card>
                <Card title={t('dash.appsByLayer')}>
                  <BarList items={Object.entries(d.apps.byLayer).map(([k, v]) => ({ label: t(`layer.${k}`), value: v, color: domainColor('AP') }))} />
                </Card>
                <Card title={t('dash.recent')}>
                  <ul className="activity">
                    {d.recent.map((a) => (
                      <li key={a.id}><b>{L(a) || '—'}</b> {t(`audit.${a.action}`)} · {t(`entity.${a.entity}`)} {a.details?.code || a.details?.number || ''}<small className="muted">{datetime(a.at)}</small></li>
                    ))}
                  </ul>
                </Card>
              </div>
            )}
          </>
        );
      }}</Loader>
    </div>
  );
}

