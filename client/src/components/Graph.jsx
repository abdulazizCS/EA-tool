import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { DOMAINS } from '@shared/model.js';
import { Button } from './ui.jsx';

const NW = 176; const NH = 44;

function truncate(s, n = 24) { s = s || ''; return s.length > n ? `${s.slice(0, n - 1)}…` : s; }

export function radialLayout(nodes, rootId) {
  const byLevel = {};
  nodes.forEach((n) => { (byLevel[n.level ?? 1] ||= []).push(n); });
  const pos = {};
  Object.entries(byLevel).forEach(([lv, list]) => {
    const level = Number(lv);
    if (level === 0) { list.forEach((n) => { pos[n.id] = { x: 0, y: 0 }; }); return; }
    list.sort((a, b) => DOMAINS.findIndex((d) => d.code === a.domain) - DOMAINS.findIndex((d) => d.code === b.domain));
    const r = Math.max(level * 230, (list.length * (NW + 24)) / (2 * Math.PI));
    list.forEach((n, i) => {
      const ang = (2 * Math.PI * i) / list.length - Math.PI / 2 + (level % 2 ? 0 : Math.PI / list.length);
      pos[n.id] = { x: Math.cos(ang) * r * 1.25, y: Math.sin(ang) * r * 0.8 };
    });
  });
  if (rootId != null && !pos[rootId]) pos[rootId] = { x: 0, y: 0 };
  return pos;
}

export function layeredLayout(nodes, rtl, perRow = 6) {
  const pos = {}; const bands = [];
  let y = 0;
  DOMAINS.forEach((d) => {
    const list = nodes.filter((n) => n.domain === d.code);
    if (!list.length) return;
    const lines = Math.ceil(list.length / perRow);
    const top = y;
    list.forEach((n, i) => {
      const col = i % perRow; const row = Math.floor(i / perRow);
      const x = 150 + col * (NW + 22);
      pos[n.id] = { x: rtl ? 150 + (perRow - 1) * (NW + 22) - (x - 150) : x, y: top + 30 + row * (NH + 18) };
    });
    const h = 30 + lines * (NH + 18) + 10;
    bands.push({ code: d.code, y: top, h });
    y += h + 8;
  });
  return { pos, bands, width: 150 + perRow * (NW + 22) + 20, height: y };
}

export default function Graph({ nodes, edges, layout = 'radial', rootId, height = 560, onNodeClick }) {
  const { L, dom, lang } = useI18n();
  const { domainColor, relMap } = useSession();
  const nav = useNavigate();
  const [zoom, setZoom] = useState(1);
  const [hover, setHover] = useState(null);
  const rtl = lang === 'ar';

  const { pos, bands, box } = useMemo(() => {
    if (layout === 'layered') {
      const l = layeredLayout(nodes, rtl);
      return { pos: l.pos, bands: l.bands, box: { x: 0, y: -10, w: l.width, h: l.height + 20 } };
    }
    const p = radialLayout(nodes, rootId);
    const xs = Object.values(p).map((v) => v.x); const ys = Object.values(p).map((v) => v.y);
    const minX = Math.min(0, ...xs) - NW; const maxX = Math.max(0, ...xs) + NW;
    const minY = Math.min(0, ...ys) - NH * 2; const maxY = Math.max(0, ...ys) + NH * 2;
    return { pos: p, bands: [], box: { x: minX, y: minY, w: maxX - minX, h: maxY - minY } };
  }, [nodes, layout, rootId, rtl]);

  const vw = box.w / zoom; const vh = box.h / zoom;
  const vx = box.x + (box.w - vw) / 2; const vy = box.y + (box.h - vh) / 2;
  const center = (id) => { const p = pos[id]; return p && (layout === 'layered' ? { x: p.x + NW / 2, y: p.y + NH / 2 } : p); };
  const related = hover == null ? null : new Set(edges.filter((e) => e.source_id === hover || e.target_id === hover).flatMap((e) => [e.source_id, e.target_id]));

  return (
    <div className="graph">
      <div className="graph-tools">
        <Button size="s" onClick={() => setZoom((z) => Math.min(z * 1.25, 4))} aria-label="zoom in">+</Button>
        <Button size="s" onClick={() => setZoom((z) => Math.max(z / 1.25, 0.3))} aria-label="zoom out">−</Button>
        <Button size="s" onClick={() => setZoom(1)}>1:1</Button>
      </div>
      <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="graph-svg" role="img" direction="ltr" style={{ height, direction: "ltr" }}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="arrowhead" /></marker>
        </defs>
        {bands.map((b) => (
          <g key={b.code}>
            <rect x={0} y={b.y} width={box.w} height={b.h} rx={10} className="band" style={{ '--dc': domainColor(b.code) }} />
            <text x={rtl ? box.w - 12 : 12} y={b.y + 20} className="band-label" textAnchor={rtl ? 'end' : 'start'} style={{ fill: domainColor(b.code) }}>{dom(b.code)}</text>
          </g>
        ))}
        {edges.map((e) => {
          const a = center(e.source_id); const b = center(e.target_id);
          if (!a || !b) return null;
          // shorten the line so the arrow ends at the node border
          const dx = b.x - a.x; const dy = b.y - a.y; const len = Math.hypot(dx, dy) || 1;
          const k = Math.min(Math.abs((NW / 2 + 4) / (dx || 0.001)), Math.abs((NH / 2 + 4) / (dy || 0.001)));
          const ex = b.x - dx * Math.min(k, 0.5); const ey = b.y - dy * Math.min(k, 0.5);
          const dim = related && !(related.has(e.source_id) && related.has(e.target_id) && (e.source_id === hover || e.target_id === hover));
          const rel = relMap[e.type];
          return (
            <line key={e.id} x1={a.x} y1={a.y} x2={ex} y2={ey} className={`edge ${dim ? 'dim' : ''} ${len < 1 ? 'hidden' : ''}`} markerEnd="url(#arrow)">
              <title>{rel ? L(rel) : e.type}</title>
            </line>
          );
        })}
        {nodes.map((n) => {
          const p = pos[n.id]; if (!p) return null;
          const x = layout === 'layered' ? p.x : p.x - NW / 2; const y = layout === 'layered' ? p.y : p.y - NH / 2;
          const dim = related && !related.has(n.id);
          return (
            <g key={n.id} transform={`translate(${x},${y})`} className={`node ${dim ? 'dim' : ''} ${n.id === rootId ? 'root' : ''} ${n.state === 'target' ? 'target' : ''}`}
              onMouseEnter={() => setHover(n.id)} onMouseLeave={() => setHover(null)}
              onClick={() => (onNodeClick ? onNodeClick(n) : nav(`/repository/c/${n.id}`))} style={{ '--dc': domainColor(n.domain) }}>
              <title>{`${n.code} · ${L(n)}`}</title>
              <rect width={NW} height={NH} rx={8} className="node-box" />
              <rect x={rtl ? NW - 5 : 0} width={5} height={NH} rx={2} className="node-strip" />
              <text x={rtl ? NW - 12 : 12} y={17} className="node-code" textAnchor={rtl ? 'end' : 'start'}>{n.code}{n.level != null && n.level > 0 ? ` · L${n.level}` : ''}</text>
              <text x={rtl ? NW - 12 : 12} y={34} className="node-name" textAnchor={rtl ? 'end' : 'start'}>{truncate(L(n))}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
