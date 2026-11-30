import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';

// ---------------- icons (inline SVG, stroke-based) ----------------
const PATHS = {
  dashboard: 'M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z',
  repo: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  layers: 'M12 3l9 5-9 5-9-5 9-5zm-9 9l9 5 9-5M3 16l9 5 9-5',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  impact: 'M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3M12 9a3 3 0 100 6 3 3 0 000-6z',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12zm11-3a3 3 0 100 6 3 3 0 000-6z',
  cycle: 'M21 12a9 9 0 11-3-6.7M21 4v5h-5',
  compass: 'M12 2a10 10 0 100 20 10 10 0 000-20zm4 6l-2 6-6 2 2-6 6-2z',
  clipboard: 'M9 3h6v3H9zM7 5H5v16h14V5h-2M8 11h8M8 15h6',
  split: 'M6 3v6a6 6 0 006 6h0a6 6 0 016 6M18 3v6M6 21v-3',
  flag: 'M4 22V4M4 4h12l-2 4 2 4H4',
  book: 'M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-7a3 3 0 00-3 3v13a2 2 0 012-2h8z',
  shield: 'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z',
  git: 'M6 3v12M18 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM18 9a9 9 0 01-9 9',
  inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v7H2v-7z',
  users: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8',
  history: 'M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.7L3 8M3 3v5h5M12 7v5l4 2',
  award: 'M12 15a7 7 0 100-14 7 7 0 000 14zM8.2 13.9L7 23l5-3 5 3-1.2-9.1',
  file: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M8 13h8M8 17h5',
  model: 'M12 2l3 6h6l-5 4 2 7-6-4-6 4 2-7-5-4h6z',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  plus: 'M12 5v14M5 12h14',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z',
  trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
  download: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3',
  upload: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12',
  x: 'M18 6L6 18M6 6l12 12',
  check: 'M20 6L9 17l-5-5',
  bell: 'M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0',
  logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
  globe: 'M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20',
  moon: 'M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z',
  sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  menu: 'M3 6h18M3 12h18M3 18h18',
  link: 'M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1',
  arrow: 'M5 12h14M13 5l7 7-7 7',
  maximize: 'M8 3H5a2 2 0 00-2 2v3M21 8V5a2 2 0 00-2-2h-3M3 16v3a2 2 0 002 2h3M16 21h3a2 2 0 002-2v-3',
  key: 'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 11-7.8 7.8 5.5 5.5 0 017.8-7.8zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4',
  calendar: 'M3 4h18v18H3zM16 2v4M8 2v4M3 10h18',
};
export function Icon({ name, size = 18, className = '', title }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      <path d={PATHS[name] || PATHS.file} />
    </svg>
  );
}

// ---------------- primitives ----------------
export function Button({ variant = 'default', icon, children, className = '', size, ...rest }) {
  return (
    <button type="button" className={`btn btn-${variant} ${size ? `btn-${size}` : ''} ${className}`} {...rest}>
      {icon && <Icon name={icon} size={16} />}{children && <span>{children}</span>}
    </button>
  );
}
export const Badge = ({ tone = 'neutral', children, title, style }) => <span className={`badge badge-${tone}`} title={title} style={style}>{children}</span>;
export const Card = ({ title, actions, children, className = '', subtitle }) => (
  <section className={`card ${className}`}>
    {(title || actions) && (
      <header className="card-head">
        <div><h3>{title}</h3>{subtitle && <p className="muted small">{subtitle}</p>}</div>
        {actions && <div className="row gap-s">{actions}</div>}
      </header>
    )}
    <div className="card-body">{children}</div>
  </section>
);
export const Stat = ({ label, value, hint, tone, icon, onClick }) => (
  <div className={`stat ${tone ? `stat-${tone}` : ''} ${onClick ? 'clickable' : ''}`} onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined}>
    {icon && <div className="stat-icon"><Icon name={icon} size={20} /></div>}
    <div><div className="stat-value">{value}</div><div className="stat-label">{label}</div>{hint && <div className="stat-hint">{hint}</div>}</div>
  </div>
);
export const Progress = ({ value = 0, tone, label, thin }) => {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  const auto = tone || (v >= 65 ? 'good' : v >= 35 ? 'warn' : 'bad');
  return (
    <div className={`progress ${thin ? 'thin' : ''}`} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className={`progress-fill tone-${auto}`} style={{ width: `${v}%` }} />
    </div>
  );
};
export function Donut({ value = 0, size = 96, stroke = 10, label, tone }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  const r = (size - stroke) / 2; const c = 2 * Math.PI * r;
  const auto = tone || (v >= 65 ? 'good' : v >= 35 ? 'warn' : 'bad');
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" className="donut-track" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" className={`donut-fill tone-${auto}`} strokeWidth={stroke}
          strokeDasharray={`${(v / 100) * c} ${c}`} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div className="donut-center"><strong>{Math.round(v)}%</strong>{label && <span>{label}</span>}</div>
    </div>
  );
}
// Horizontal bar list: items [{label, value, color, onClick}]
export function BarList({ items, total, format = (v) => v }) {
  const max = total || Math.max(1, ...items.map((i) => i.value || 0));
  return (
    <div className="barlist">
      {items.map((it, i) => (
        <div key={i} className={`barlist-row ${it.onClick ? 'clickable' : ''}`} onClick={it.onClick}>
          <div className="barlist-label" title={it.label}>{it.label}</div>
          <div className="barlist-track"><div className="barlist-fill" style={{ width: `${((it.value || 0) / max) * 100}%`, background: it.color }} /></div>
          <div className="barlist-value">{format(it.value || 0)}</div>
        </div>
      ))}
    </div>
  );
}
// Stacked single bar: segments [{label, value, color}]
export function StackBar({ segments }) {
  const total = segments.reduce((s, x) => s + (x.value || 0), 0) || 1;
  return (
    <div>
      <div className="stackbar">{segments.filter((s) => s.value).map((s, i) => <div key={i} style={{ width: `${(s.value / total) * 100}%`, background: s.color }} title={`${s.label}: ${s.value}`} />)}</div>
      <div className="legend">{segments.map((s, i) => <span key={i}><i style={{ background: s.color }} />{s.label} <b>{s.value}</b></span>)}</div>
    </div>
  );
}

export function Empty({ icon = 'inbox', title, children }) {
  return <div className="empty"><Icon name={icon} size={32} /><div className="empty-title">{title}</div>{children && <div className="muted">{children}</div>}</div>;
}
export const Spinner = () => { const { t } = useI18n(); return <div className="spinner" role="status"><span />{t('common.loading')}</div>; };
export function Loader({ state, children }) {
  const errText = useErrorText();
  if (state.loading && !state.data) return <Spinner />;
  if (state.error) return <div className="alert alert-bad">{errText(state.error)}</div>;
  return children(state.data);
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((tb) => (
        <button key={tb.value} role="tab" aria-selected={value === tb.value} className={`tab ${value === tb.value ? 'active' : ''}`} onClick={() => onChange(tb.value)}>
          {tb.label}{tb.count != null && <span className="tab-count">{tb.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children, footer, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    ref.current?.querySelector('input,select,textarea,button')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <header className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="close"><Icon name="x" /></button></header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </div>
    </div>
  );
}

export const Field = ({ label, hint, required, children, full }) => (
  <label className={`field ${full ? 'full' : ''}`}>
    <span className="field-label">{label}{required && <b className="req">*</b>}</span>
    {children}
    {hint && <span className="field-hint">{hint}</span>}
  </label>
);

// Multi-select chip picker
export function ChipSelect({ options, value = [], onChange, placeholder }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const sel = new Set((value || []).map(String));
  const filtered = options.filter((o) => !sel.has(String(o.value)) && o.label.toLowerCase().includes(q.toLowerCase())).slice(0, 50);
  return (
    <div className="chipselect" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="chips">
        {(value || []).map((v) => {
          const o = options.find((x) => String(x.value) === String(v));
          return <span key={v} className="chip">{o?.label || v}<button type="button" onClick={() => onChange(value.filter((x) => String(x) !== String(v)))} aria-label="remove">×</button></span>;
        })}
        <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} placeholder={placeholder} />
      </div>
      {open && filtered.length > 0 && (
        <div className="chip-menu">
          {filtered.map((o) => <button type="button" key={o.value} onClick={() => { onChange([...(value || []), o.value]); setQ(''); }}>{o.label}</button>)}
        </div>
      )}
    </div>
  );
}

// ---------------- toasts & confirm ----------------
const ToastCtx = createContext(null);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const { t } = useI18n();
  const push = useCallback((msg, tone = 'good') => {
    const id = Math.random();
    setItems((x) => [...x, { id, msg, tone }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4200);
  }, []);
  const confirm = useCallback((message) => new Promise((resolve) => setConfirmState({ message, resolve })), []);
  const close = (v) => { confirmState?.resolve(v); setConfirmState(null); };
  return (
    <ToastCtx.Provider value={{ push, confirm }}>
      {children}
      <div className="toasts" aria-live="polite">{items.map((i) => <div key={i.id} className={`toast toast-${i.tone}`}>{i.msg}</div>)}</div>
      {confirmState && (
        <Modal title={t('common.confirm')} onClose={() => close(false)}
          footer={<><Button onClick={() => close(false)}>{t('common.cancel')}</Button><Button variant="danger" onClick={() => close(true)}>{t('common.yes')}</Button></>}>
          <p>{confirmState.message}</p>
        </Modal>
      )}
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

// Translate an ApiError into a user message
export function useErrorText() {
  const { t } = useI18n();
  return (e) => {
    const key = `err.${e?.code}`;
    const msg = t(key);
    const base = msg === key ? t('err.generic') : msg;
    return e?.details?.field ? `${base} (${t(`field.${e.details.field}`)})` : base;
  };
}
