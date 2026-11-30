import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi, downloadCsv } from '../lib/hooks.js';
import { Card, Loader, Empty, Field, Stat } from '../components/ui.jsx';
import { PageHeader, DomainBadge, CompLink, TypeLabel } from '../components/common.jsx';
import Graph from '../components/Graph.jsx';

export default function Impact() {
  const { t, L, dom } = useI18n();
  const { typeMap } = useSession();
  const [sp, setSp] = useSearchParams();
  const id = sp.get('id') || '';
  const [depth, setDepth] = useState(2);
  const [direction, setDirection] = useState('both');
  const [q, setQ] = useState('');
  const all = useApi('/components');
  const impact = useApi(id ? `/impact/${id}?depth=${depth}&direction=${direction}` : null, [id, depth, direction]);

  const candidates = useMemo(() => (all.data || []).filter((c) => `${c.code} ${c.name_ar} ${c.name_en}`.toLowerCase().includes(q.toLowerCase())).slice(0, 200), [all.data, q]);

  const exportCsv = (d) => downloadCsv(`impact-${id}.csv`, [t('impact.level'), t('field.code'), t('field.name'), t('field.type'), t('field.domain')],
    d.nodes.filter((n) => n.level > 0).sort((a, b) => a.level - b.level).map((n) => [n.level, n.code, L(n), L(typeMap[n.type]), dom(n.domain)]));

  return (
    <div>
      <PageHeader title={t('impact.title')} subtitle={t('impact.subtitle')} />
      <Card>
        <div className="form-grid">
          <Field label={t('impact.component')}>
            <input placeholder={t('common.filter')} value={q} onChange={(e) => setQ(e.target.value)} />
            <select value={id} onChange={(e) => setSp({ id: e.target.value })}>
              <option value="">{t('common.choose')}</option>
              {candidates.map((c) => <option key={c.id} value={c.id}>{c.code} · {L(c)}</option>)}
            </select>
          </Field>
          <Field label={t('impact.depth')}>
            <select value={depth} onChange={(e) => setDepth(Number(e.target.value))}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select>
          </Field>
          <Field label={t('impact.direction')}>
            <select value={direction} onChange={(e) => setDirection(e.target.value)}>
              <option value="both">{t('impact.both')}</option><option value="down">{t('impact.down')}</option><option value="up">{t('impact.up')}</option>
            </select>
          </Field>
        </div>
      </Card>
      {!id ? <Empty icon="impact" title={t('impact.pick')} /> : (
        <Loader state={impact}>{(d) => {
          const affected = d.nodes.filter((n) => n.level > 0);
          const byDomain = {};
          affected.forEach((n) => { (byDomain[n.domain] ||= []).push(n); });
          const root = d.nodes.find((n) => n.level === 0);
          return (
            <>
              <div className="stats">
                <Stat icon="impact" label={t('impact.affected')} value={affected.length} hint={L(root)} />
                {[1, 2, 3].filter((l) => l <= depth).map((l) => <Stat key={l} label={t('impact.atLevel', { n: l })} value={affected.filter((n) => n.level === l).length} />)}
                <Stat label={t('impact.domains')} value={Object.keys(byDomain).length} />
              </div>
              <div className="grid-2 wide-first">
                <Card title={t('impact.graph')}><Graph nodes={d.nodes} edges={d.edges} rootId={Number(id)} height={560} /></Card>
                <Card title={t('impact.list')} actions={<button className="btn btn-default btn-s" onClick={() => exportCsv(d)}>{t('common.exportCsv')}</button>}>
                  {Object.entries(byDomain).map(([dc, list]) => (
                    <div key={dc} className="rel-group">
                      <h4><DomainBadge code={dc} /> <span className="muted">({list.length})</span></h4>
                      <ul className="rel-list">{list.sort((a, b) => a.level - b.level).map((n) => <li key={n.id}><span className="lvl">L{n.level}</span><CompLink c={n} /><TypeLabel type={n.type} /></li>)}</ul>
                    </div>
                  ))}
                  {affected.length === 0 && <p className="muted">{t('impact.none')}</p>}
                </Card>
              </div>
            </>
          );
        }}</Loader>
      )}
    </div>
  );
}
