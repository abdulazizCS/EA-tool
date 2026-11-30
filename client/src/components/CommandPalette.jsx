import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { api } from '../lib/api.js';
import { REGISTERS } from '@shared/model.js';
import { Icon } from './ui.jsx';
import { DomainBadge, TypeLabel } from './common.jsx';

const REGISTER_ROUTES = {
  requirements: '/requirements', gaps: '/gaps', initiatives: '/roadmap', arch_requests: '/governance/requests',
  meetings: '/governance/committee', recommendations: '/governance/committee', standards: '/compliance/assessment', evidence: '/compliance/qiyas',
};

export default function CommandPalette({ onClose }) {
  const { t, L } = useI18n();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const [idx, setIdx] = useState(0);
  const input = useRef(null);
  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); return; }
    const h = setTimeout(() => api.get(`/search?q=${encodeURIComponent(q)}`).then((r) => { setRes(r); setIdx(0); }).catch(() => {}), 180);
    return () => clearTimeout(h);
  }, [q]);

  const flat = res ? [
    ...res.components.map((c) => ({ key: `c${c.id}`, go: `/repository/c/${c.id}`, node: <><DomainBadge code={c.domain} short /><span className="code">{c.code}</span><span>{L(c)}</span><small><TypeLabel type={c.type} /></small></> })),
    ...res.principles.map((p) => ({ key: `p${p.id}`, go: `/principles?id=${p.id}`, node: <><DomainBadge code={p.domain} short /><span className="code">{p.code}</span><span>{L(p)}</span><small className="muted">{t('nav.principles')}</small></> })),
    ...res.registers.map((r) => ({ key: `r${r.register}${r.id}`, go: `${REGISTER_ROUTES[r.register]}?open=${r.id}`, node: <><span className="code">{r.code}</span><span>{L(r, 'title')}</span><small className="muted">{L(REGISTERS[r.register])}</small></> })),
  ] : [];

  const go = (item) => { if (item) { nav(item.go); onClose(); } };
  const onKey = (e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(i + 1, flat.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
    if (e.key === 'Enter') go(flat[idx]);
  };

  return (
    <div className="modal-backdrop top" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="palette" role="dialog" aria-label={t('top.search')}>
        <div className="palette-input"><Icon name="search" /><input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder={t('search.placeholder')} /></div>
        <div className="palette-results">
          {!res && <div className="muted pad">{t('search.hint')}</div>}
          {res && flat.length === 0 && <div className="muted pad">{t('search.none')}</div>}
          {res && flat.length > 0 && <div className="muted small pad-s">{t('search.count', { n: flat.length })}</div>}
          {flat.map((it, i) => (
            <button key={it.key} className={`palette-item ${i === idx ? 'active' : ''}`} onMouseEnter={() => setIdx(i)} onClick={() => go(it)}>{it.node}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
