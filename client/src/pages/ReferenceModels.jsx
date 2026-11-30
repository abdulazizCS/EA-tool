import { useMemo, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { Card, Loader, Tabs, Button, Badge, useToast, useErrorText } from '../components/ui.jsx';
import { PageHeader, DomainBadge } from '../components/common.jsx';

export default function ReferenceModels() {
  const { t, L } = useI18n();
  const { typeMap, can } = useSession();
  const rms = useApi('/reference-models');
  const comps = useApi('/components');
  const [tab, setTab] = useState('BRM');
  const [sel, setSel] = useState(new Set());
  const toast = useToast(); const errText = useErrorText();

  const existing = useMemo(() => new Set((comps.data || []).flatMap((c) => [c.name_en?.toLowerCase(), c.name_ar])), [comps.data]);
  const isIn = (it) => existing.has(it.en.toLowerCase()) || existing.has(it.ar);
  const toggle = (code) => setSel((s) => { const n = new Set(s); n.has(code) ? n.delete(code) : n.add(code); return n; });

  const adopt = async (rm) => {
    const flat = rm.items.flatMap((g) => g.items.flatMap((i) => [i, ...(i.children || [])]));
    const chosen = flat.filter((i) => sel.has(i.code));
    if (!chosen.length) return;
    try {
      await api.post('/changes/bulk', { items: chosen.map((i) => ({ entity: 'component', action: 'create', title: `${t('rm.adoptTitle')}: ${i.ar}`, payload: { type: i.type, name_en: i.en, name_ar: i.ar, attrs: i.attrs, description_en: `Adopted from ${rm.en} (${i.code})`, description_ar: `مأخوذ من ${rm.ar} (${i.code})` } })) });
      toast.push(t('rm.adopted', { n: chosen.length }));
      setSel(new Set()); comps.reload();
    } catch (e) { toast.push(errText(e), 'bad'); }
  };

  return (
    <div>
      <PageHeader title={t('rm.title')} subtitle={t('rm.subtitle')} />
      <Loader state={rms}>{(list) => {
        const rm = list.find((x) => x.code === tab);
        return (
          <>
            <Tabs value={tab} onChange={(v) => { setTab(v); setSel(new Set()); }} tabs={list.map((x) => ({ value: x.code, label: L(x) }))} />
            <Card title={<><DomainBadge code={rm.domain} /> {L(rm)}</>}
              actions={can.model && <Button variant="primary" icon="plus" disabled={!sel.size} onClick={() => adopt(rm)}>{t('rm.adopt', { n: sel.size })}</Button>}>
              <p className="muted small">{t('rm.hint')}</p>
              <div className="rm-groups">
                {rm.items.map((g, gi) => (
                  <div key={gi} className="rm-group">
                    <h4>{L(g)}</h4>
                    <div className="rm-items">
                      {g.items.map((it) => (
                        <div key={it.code} className="rm-item">
                          <label className={`rm-box ${isIn(it) ? 'in' : ''}`}>
                            {can.model && !isIn(it) && <input type="checkbox" checked={sel.has(it.code)} onChange={() => toggle(it.code)} />}
                            <span className="code">{it.code}</span><span>{L(it)}</span>
                            {isIn(it) && <Badge tone="good">{t('rm.inRepo')}</Badge>}
                            <small className="muted">{L(typeMap[it.type])}</small>
                          </label>
                          {it.children?.length > 0 && (
                            <div className="rm-children">
                              {it.children.map((c) => (
                                <label key={c.code} className={`rm-box sub ${isIn(c) ? 'in' : ''}`}>
                                  {can.model && !isIn(c) && <input type="checkbox" checked={sel.has(c.code)} onChange={() => toggle(c.code)} />}
                                  <span className="code">{c.code}</span><span>{L(c)}</span>{isIn(c) && <Badge tone="good">{t('rm.inRepo')}</Badge>}
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </>
        );
      }}</Loader>
    </div>
  );
}
