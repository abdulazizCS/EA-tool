import { Link } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { Badge } from './ui.jsx';

export function DomainBadge({ code, short }) {
  const { dom } = useI18n();
  const { domainColor } = useSession();
  const c = domainColor(code);
  return <span className="dbadge" style={{ '--dc': c }} title={dom(code)}><i />{short ? code : dom(code)}</span>;
}

export function TypeLabel({ type }) {
  const { L } = useI18n();
  const { typeMap } = useSession();
  return <span className="muted">{L(typeMap[type]) || type}</span>;
}

const STATE_TONE = { current: 'info', target: 'purple', both: 'neutral' };
export function StateBadge({ state }) {
  const { opt } = useI18n();
  return <Badge tone={STATE_TONE[state] || 'neutral'}>{opt('state', state)}</Badge>;
}

const TONES = {
  high: 'bad', medium: 'warn', low: 'neutral',
  done: 'good', met: 'good', merged: 'good', accepted: 'good', completed: 'good', closed: 'good', approved: 'good', compliant: 'good',
  in_progress: 'info', evidence_ready: 'info', submitted: 'info', domain_review: 'info', committee: 'purple', team_decision: 'info', planned: 'info', solution_approved: 'info', solution_proposed: 'warn', drafting: 'info',
  pending: 'warn', target_state: 'purple', current_state: 'info', open: 'warn', conditional: 'warn', returned: 'warn', identified: 'warn', proposed: 'neutral',
  rejected: 'bad', non_compliant: 'bad', overdue: 'bad', delayed: 'bad', cancelled: 'neutral', on_hold: 'neutral', withdrawn: 'neutral', not_started: 'neutral', na: 'neutral', archived: 'neutral', skipped: 'neutral',
};
export function OptBadge({ group, value }) {
  const { opt } = useI18n();
  if (value == null || value === '') return <span className="muted">—</span>;
  return <Badge tone={TONES[value] || 'neutral'}>{opt(group, value)}</Badge>;
}

export function CompLink({ c, showCode = true }) {
  const { L } = useI18n();
  if (!c) return null;
  return (
    <Link to={`/repository/c/${c.id}`} className="complink">
      {showCode && c.code && <span className="code">{c.code}</span>}{L(c)}
    </Link>
  );
}

export function PageHeader({ title, subtitle, actions, icon }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {actions && <div className="row gap-s wrap">{actions}</div>}
    </div>
  );
}
