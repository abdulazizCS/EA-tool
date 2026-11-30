import { useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { api } from '../lib/api.js';
import { OPTIONS } from '@shared/model.js';
import { Modal, Field, Button, useToast, useErrorText } from './ui.jsx';

export function AttrInput({ a, value, onChange }) {
  const { L, t } = useI18n();
  if (a.type === 'select') {
    return (
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">{t('common.choose')}</option>
        {(a.options || []).map((o) => <option key={o.v} value={o.v}>{L(o, '') || o.v}</option>)}
      </select>
    );
  }
  if (a.type === 'textarea') return <textarea rows={3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  return <input type={a.type === 'number' ? 'number' : a.type === 'date' ? 'date' : 'text'} value={value ?? ''} onChange={(e) => onChange(a.type === 'number' && e.target.value !== '' ? Number(e.target.value) : e.target.value)} />;
}

// Create or edit a component. All changes are submitted as change requests.
export default function ComponentForm({ component, defaultType, onClose, onDone }) {
  const { t, L, lang } = useI18n();
  const { meta, typeMap, requireApproval } = useSession();
  const toast = useToast();
  const errText = useErrorText();
  const editing = !!component;
  const [f, setF] = useState(() => component
    ? { ...component, attrs: { ...component.attrs } }
    : { type: defaultType || meta.types[0].code, name_ar: '', name_en: '', description_ar: '', description_en: '', owner: '', state: 'current', lifecycle: 'active', attrs: {} });
  const [busy, setBusy] = useState(false);
  const type = typeMap[f.type];
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const setAttr = (k, v) => setF((x) => ({ ...x, attrs: { ...x.attrs, [k]: v } }));

  const submit = async () => {
    setBusy(true);
    try {
      const payload = { name_ar: f.name_ar, name_en: f.name_en, description_ar: f.description_ar, description_en: f.description_en, owner: f.owner, state: f.state, lifecycle: f.lifecycle, attrs: f.attrs };
      if (!editing) payload.type = f.type;
      if (editing && f.code !== component.code) payload.code = f.code;
      const title = `${editing ? t('cr.titleUpdate') : t('cr.titleCreate')}: ${f.name_ar || f.name_en}`;
      const cr = await api.post('/changes', { entity: 'component', action: editing ? 'update' : 'create', target_id: component?.id, payload, title });
      toast.push(cr.status === 'merged' ? t('cr.applied') : t('cr.submitted', { n: cr.number }));
      onDone?.(cr);
    } catch (e) { toast.push(errText(e), 'bad'); } finally { setBusy(false); }
  };

  return (
    <Modal wide title={editing ? t('comp.edit') : t('comp.new')} onClose={onClose}
      footer={<>
        <span className="muted small flex1">{requireApproval ? t('cr.gateNote') : t('cr.directNote')}</span>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button variant="primary" onClick={submit} disabled={busy || (!f.name_ar && !f.name_en)}>{requireApproval ? t('cr.submit') : t('common.save')}</Button>
      </>}>
      <div className="form-grid">
        <Field label={t('field.type')} required>
          <select value={f.type} disabled={editing} onChange={(e) => setF({ ...f, type: e.target.value, attrs: {} })}>
            {meta.domains.map((d) => (
              <optgroup key={d.code} label={L(d)}>
                {meta.types.filter((x) => x.domain === d.code).map((x) => <option key={x.code} value={x.code}>{L(x)}</option>)}
              </optgroup>
            ))}
          </select>
        </Field>
        {editing && <Field label={t('field.code')}><input value={f.code || ''} onChange={(e) => set('code', e.target.value)} dir="ltr" /></Field>}
        <Field label={t('field.name_ar')} required><input value={f.name_ar} onChange={(e) => set('name_ar', e.target.value)} dir="rtl" /></Field>
        <Field label={t('field.name_en')}><input value={f.name_en} onChange={(e) => set('name_en', e.target.value)} dir="ltr" /></Field>
        <Field label={t('field.description_ar')} full><textarea rows={2} value={f.description_ar || ''} onChange={(e) => set('description_ar', e.target.value)} dir="rtl" /></Field>
        <Field label={t('field.description_en')} full><textarea rows={2} value={f.description_en || ''} onChange={(e) => set('description_en', e.target.value)} dir="ltr" /></Field>
        <Field label={t('field.owner')}><input value={f.owner || ''} onChange={(e) => set('owner', e.target.value)} /></Field>
        <Field label={t('field.state')}>
          <select value={f.state} onChange={(e) => set('state', e.target.value)}>{OPTIONS.state.map((o) => <option key={o.v} value={o.v}>{o[lang]}</option>)}</select>
        </Field>
        <Field label={t('field.lifecycle')}>
          <select value={f.lifecycle} onChange={(e) => set('lifecycle', e.target.value)}>{OPTIONS.lifecycle.map((o) => <option key={o.v} value={o.v}>{o[lang]}</option>)}</select>
        </Field>
      </div>
      {type?.attributes?.length > 0 && (
        <>
          <h4 className="section-title">{t('comp.attributes', { type: L(type) })}</h4>
          <div className="form-grid">
            {type.attributes.map((a) => (
              <Field key={a.key} label={L(a, '')} required={a.required} full={a.type === 'textarea'}>
                <AttrInput a={a} value={f.attrs[a.key]} onChange={(v) => setAttr(a.key, v)} />
              </Field>
            ))}
          </div>
        </>
      )}
    </Modal>
  );
}
