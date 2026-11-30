import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi, downloadCsv } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { NORA_DOMAINS } from '@shared/model.js';
import { Card, Loader, Modal, Button, Field, Badge, useToast, useErrorText } from '../components/ui.jsx';
import { PageHeader, DomainBadge, CompLink } from '../components/common.jsx';

function PrincipleModal({ id, onClose, onChanged }) {
  const { t, L } = useI18n();
  const { can } = useSession();
  const p = useApi(`/principles/${id}`, [id]);
  const [edit, setEdit] = useState(null);
  const toast = useToast(); const errText = useErrorText();
  const save = async () => { try { await api.put(`/principles/${id}`, edit); setEdit(null); p.reload(); onChanged(); } catch (e) { toast.push(errText(e), 'bad'); } };
  return (
    <Modal wide title={p.data ? `${p.data.code} · ${L(p.data)}` : ''} onClose={onClose}
      footer={edit ? <><Button onClick={() => setEdit(null)}>{t('common.cancel')}</Button><Button variant="primary" onClick={save}>{t('common.save')}</Button></>
        : <>{can.approve && <Button icon="edit" onClick={() => setEdit(p.data)}>{t('common.edit')}</Button>}<Button onClick={onClose}>{t('common.close')}</Button></>}>
      <Loader state={p}>{(d) => edit ? (
        <div className="form-grid">
          <Field label={t('field.name_ar')}><input value={edit.name_ar || ''} onChange={(e) => setEdit({ ...edit, name_ar: e.target.value })} /></Field>
          <Field label={t('field.name_en')}><input dir="ltr" value={edit.name_en || ''} onChange={(e) => setEdit({ ...edit, name_en: e.target.value })} /></Field>
          <Field label={t('principles.statement_ar')} full><textarea rows={2} value={edit.statement_ar || ''} onChange={(e) => setEdit({ ...edit, statement_ar: e.target.value })} /></Field>
          <Field label={t('principles.statement_en')} full><textarea dir="ltr" rows={2} value={edit.statement_en || ''} onChange={(e) => setEdit({ ...edit, statement_en: e.target.value })} /></Field>
          <Field label={t('principles.rationale')} full><textarea rows={3} value={edit.rationale || ''} onChange={(e) => setEdit({ ...edit, rationale: e.target.value })} /></Field>
          <Field label={t('principles.implications')} full><textarea rows={3} value={edit.implications || ''} onChange={(e) => setEdit({ ...edit, implications: e.target.value })} /></Field>
        </div>
      ) : (
        <>
          <DomainBadge code={d.domain} />
          <h4 className="section-title">{t('principles.statement')}</h4><p>{L(d, 'statement')}</p>
          {d.rationale && <><h4 className="section-title">{t('principles.rationale')}</h4><p className="pre">{d.rationale}</p></>}
          {d.implications && <><h4 className="section-title">{t('principles.implications')}</h4><p className="pre">{d.implications}</p></>}
          <h4 className="section-title">{t('principles.applied', { n: d.components.length })}</h4>
          {d.components.length ? <ul className="rel-list">{d.components.map((c) => <li key={c.id}><CompLink c={c} /></li>)}</ul> : <p className="muted">{t('principles.noneApplied')}</p>}
        </>
      )}</Loader>
    </Modal>
  );
}

function NewPrinciple({ onClose, onDone }) {
  const { t, lang } = useI18n();
  const [f, setF] = useState({ code: '', domain: 'BA', name_ar: '', name_en: '', statement_ar: '', statement_en: '' });
  const toast = useToast(); const errText = useErrorText();
  const save = async () => { try { await api.post('/principles', f); onDone(); } catch (e) { toast.push(errText(e), 'bad'); } };
  return (
    <Modal wide title={t('principles.new')} onClose={onClose} footer={<><Button onClick={onClose}>{t('common.cancel')}</Button><Button variant="primary" onClick={save} disabled={!f.code}>{t('common.save')}</Button></>}>
      <div className="form-grid">
        <Field label={t('field.code')} required hint="BA-07"><input dir="ltr" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /></Field>
        <Field label={t('field.domain')} required><select value={f.domain} onChange={(e) => setF({ ...f, domain: e.target.value })}>{NORA_DOMAINS.map((d) => <option key={d.code} value={d.code}>{d[lang]}</option>)}</select></Field>
        <Field label={t('field.name_ar')} required><input value={f.name_ar} onChange={(e) => setF({ ...f, name_ar: e.target.value })} /></Field>
        <Field label={t('field.name_en')}><input dir="ltr" value={f.name_en} onChange={(e) => setF({ ...f, name_en: e.target.value })} /></Field>
        <Field label={t('principles.statement_ar')} full><textarea rows={2} value={f.statement_ar} onChange={(e) => setF({ ...f, statement_ar: e.target.value })} /></Field>
        <Field label={t('principles.statement_en')} full><textarea dir="ltr" rows={2} value={f.statement_en} onChange={(e) => setF({ ...f, statement_en: e.target.value })} /></Field>
      </div>
    </Modal>
  );
}

export default function Principles() {
  const { t, L, dom } = useI18n();
  const { can } = useSession();
  const list = useApi('/principles');
  const [sp, setSp] = useSearchParams();
  const [openId, setOpenId] = useState(null);
  const [create, setCreate] = useState(false);
  useEffect(() => { if (sp.get('id')) setOpenId(Number(sp.get('id'))); }, [sp]);
  const close = () => { setOpenId(null); if (sp.get('id')) setSp({}); };

  return (
    <div>
      <PageHeader title={t('principles.title')} subtitle={t('principles.subtitle')} actions={<>
        <Button icon="download" onClick={() => downloadCsv('principles.csv', [t('field.code'), t('field.domain'), t('field.name_ar'), t('field.name_en'), t('principles.statement_ar'), t('principles.statement_en'), t('principles.linked')],
          (list.data || []).map((p) => [p.code, dom(p.domain), p.name_ar, p.name_en, p.statement_ar, p.statement_en, p.links]))}>{t('common.exportCsv')}</Button>
        {can.approve && <Button variant="primary" icon="plus" onClick={() => setCreate(true)}>{t('principles.new')}</Button>}
      </>} />
      <Loader state={list}>{(rows) => NORA_DOMAINS.map((d) => {
        const ps = rows.filter((p) => p.domain === d.code);
        if (!ps.length) return null;
        return (
          <Card key={d.code} title={<><DomainBadge code={d.code} /> <span className="muted">({ps.length})</span></>}>
            <div className="principles">
              {ps.map((p) => (
                <button key={p.id} className="principle" onClick={() => setOpenId(p.id)}>
                  <span className="code">{p.code}</span>
                  <b>{L(p)}</b>
                  <span className="muted small">{L(p, 'statement')}</span>
                  <Badge tone={p.links ? 'good' : 'neutral'}>{t('principles.linkedN', { n: p.links })}</Badge>
                </button>
              ))}
            </div>
          </Card>
        );
      })}</Loader>
      {openId && <PrincipleModal id={openId} onClose={close} onChanged={list.reload} />}
      {create && <NewPrinciple onClose={() => setCreate(false)} onDone={() => { setCreate(false); list.reload(); }} />}
    </div>
  );
}
