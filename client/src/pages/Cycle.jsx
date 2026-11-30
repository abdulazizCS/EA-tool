import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { OPTIONS } from '@shared/model.js';
import { Card, Loader, Progress, Modal, Field, Button, useToast, useErrorText } from '../components/ui.jsx';
import { PageHeader, DomainBadge, OptBadge } from '../components/common.jsx';

const PHASE_LINKS = { P1: '/requirements', P2: '/repository', P3: '/reference-models', P4: '/landscape', P5: '/gaps', P6: '/roadmap', P7: '/requirements' };

function StepForm({ step, onClose, onDone }) {
  const { t, L, lang } = useI18n();
  const [f, setF] = useState({ ...step });
  const toast = useToast(); const errText = useErrorText();
  const save = async () => { try { await api.put(`/cycle/steps/${step.id}`, f); onDone(); } catch (e) { toast.push(errText(e), 'bad'); } };
  return (
    <Modal title={L(step)} onClose={onClose} footer={<><Button onClick={onClose}>{t('common.cancel')}</Button><Button variant="primary" onClick={save}>{t('common.save')}</Button></>}>
      <p className="muted">{t('cycle.output')}: {L(step, 'output')}</p>
      <div className="form-grid">
        <Field label={t('field.status')}><select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>{OPTIONS.stepStatus.map((o) => <option key={o.v} value={o.v}>{o[lang]}</option>)}</select></Field>
        <Field label={t('field.owner')}><input value={f.owner || ''} onChange={(e) => setF({ ...f, owner: e.target.value })} /></Field>
        <Field label={t('field.due_date')}><input type="date" value={f.due_date || ''} onChange={(e) => setF({ ...f, due_date: e.target.value })} /></Field>
        <Field label={t('field.evidence')}><input value={f.evidence || ''} onChange={(e) => setF({ ...f, evidence: e.target.value })} placeholder={t('cycle.evidenceHint')} /></Field>
        <Field label={t('field.notes')} full><textarea rows={3} value={f.notes || ''} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
      </div>
    </Modal>
  );
}

export default function Cycle() {
  const { t, L, date } = useI18n();
  const { can } = useSession();
  const state = useApi('/cycle');
  const [edit, setEdit] = useState(null);
  const [open, setOpen] = useState(null);

  return (
    <div>
      <PageHeader title={t('cycle.title')} subtitle={t('cycle.subtitle')} />
      <Loader state={state}>{(phases) => {
        const all = phases.flatMap((p) => p.steps).filter((s) => s.status !== 'skipped');
        const overall = all.length ? Math.round((all.filter((s) => s.status === 'done').length / all.length) * 100) : 0;
        return (
          <>
            <Card>
              <div className="row between wrap gap"><b>{t('cycle.overall')}</b><span>{overall}%</span></div>
              <Progress value={overall} />
              <ol className="phase-strip">
                {phases.map((p) => (
                  <li key={p.code} className={`${p.progress === 100 ? 'done' : p.progress > 0 ? 'active' : ''} ${p.code === 'P7' ? 'continuous' : ''}`}>
                    <button onClick={() => setOpen(open === p.code ? null : p.code)}><span className="phase-num">{p.code.slice(1)}</span><span>{L(p)}</span><small>{p.progress}%</small></button>
                  </li>
                ))}
              </ol>
              <p className="muted small">{t('cycle.note')}</p>
            </Card>
            {phases.filter((p) => !open || p.code === open).map((p) => (
              <Card key={p.code} title={`${p.code.slice(1)}. ${L(p)}`} subtitle={L(p, 'goal')}
                actions={<><span className="muted small">{p.progress}%</span><Link className="btn btn-default btn-s" to={PHASE_LINKS[p.code]}>{t('cycle.openWork')}</Link></>}>
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>#</th><th>{t('cycle.step')}</th><th>{t('field.domain')}</th><th>{t('cycle.output')}</th><th>{t('field.owner')}</th><th>{t('field.due_date')}</th><th>{t('field.status')}</th></tr></thead>
                    <tbody>{p.steps.map((s) => (
                      <tr key={s.id} className={can.registers ? 'clickable' : ''} onClick={() => can.registers && setEdit(s)}>
                        <td>{s.sort}</td><td>{L(s)}</td><td>{s.domain ? <DomainBadge code={s.domain} short /> : <span className="muted">—</span>}</td>
                        <td className="muted">{L(s, 'output')}</td><td>{s.owner || '—'}</td><td>{s.due_date ? date(s.due_date) : '—'}</td><td><OptBadge group="stepStatus" value={s.status} /></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              </Card>
            ))}
          </>
        );
      }}</Loader>
      {edit && <StepForm step={edit} onClose={() => setEdit(null)} onDone={() => { setEdit(null); state.reload(); }} />}
    </div>
  );
}
