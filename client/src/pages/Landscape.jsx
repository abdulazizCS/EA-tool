import { useMemo, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi } from '../lib/hooks.js';
import { Card, Loader } from '../components/ui.jsx';
import { PageHeader } from '../components/common.jsx';
import Graph from '../components/Graph.jsx';

export default function Landscape() {
  const { t, L } = useI18n();
  const { meta, domainColor } = useSession();
  const g = useApi('/graph');
  const [state, setState] = useState('current');
  const [domains, setDomains] = useState(() => new Set(meta.domains.map((d) => d.code)));
  const [types, setTypes] = useState('');
  const [edges, setEdges] = useState(true);

  const data = useMemo(() => {
    if (!g.data) return null;
    const nodes = g.data.nodes.filter((n) => domains.has(n.domain) && (state === 'all' || n.state === state || n.state === 'both') && (!types || n.type === types) && n.lifecycle !== 'retired');
    const ids = new Set(nodes.map((n) => n.id));
    return { nodes, edges: edges ? g.data.edges.filter((e) => ids.has(e.source_id) && ids.has(e.target_id)) : [] };
  }, [g.data, domains, state, types, edges]);

  const toggle = (c) => setDomains((s) => { const n = new Set(s); n.has(c) ? n.delete(c) : n.add(c); return n; });

  return (
    <div>
      <PageHeader title={t('landscape.title')} subtitle={t('landscape.subtitle')} />
      <Card>
        <div className="toolbar wrap">
          <div className="seg">
            {['current', 'target', 'all'].map((s) => <button key={s} className={state === s ? 'active' : ''} onClick={() => setState(s)}>{t(`landscape.${s}`)}</button>)}
          </div>
          <div className="row gap-s wrap">
            {meta.domains.map((d) => (
              <label key={d.code} className="check-pill" style={{ '--dc': domainColor(d.code) }}>
                <input type="checkbox" checked={domains.has(d.code)} onChange={() => toggle(d.code)} />{L(d)}
              </label>
            ))}
          </div>
          <select value={types} onChange={(e) => setTypes(e.target.value)} aria-label={t('field.type')}>
            <option value="">{t('field.type')}: {t('common.all')}</option>
            {meta.types.map((x) => <option key={x.code} value={x.code}>{L(x)}</option>)}
          </select>
          <label className="row gap-s"><input type="checkbox" checked={edges} onChange={(e) => setEdges(e.target.checked)} />{t('landscape.showRelations')}</label>
        </div>
        <Loader state={g}>{() => <Graph nodes={data.nodes} edges={data.edges} layout="layered" height={680} />}</Loader>
        <p className="muted small">{t('landscape.hint')}</p>
      </Card>
    </div>
  );
}
