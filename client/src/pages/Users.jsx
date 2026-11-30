import { useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { OPTIONS } from '@shared/model.js';
import { Card, Loader, Button, Modal, Field, Badge, useToast, useErrorText } from '../components/ui.jsx';
import { PageHeader } from '../components/common.jsx';

export default function Users() {
  const { t, L, opt, lang, date } = useI18n();
  const list = useApi('/users');
  const [edit, setEdit] = useState(null);
  const toast = useToast(); const errText = useErrorText();
  const save = async () => {
    try {
      if (edit.id) await api.put(`/users/${edit.id}`, { ...edit, password: edit.password || undefined });
      else await api.post('/users', edit);
      setEdit(null); list.reload(); toast.push(t('common.saved'));
    } catch (e) { toast.push(errText(e), 'bad'); }
  };
  return (
    <div>
      <PageHeader title={t('users.title')} subtitle={t('users.subtitle')} actions={<Button variant="primary" icon="plus" onClick={() => setEdit({ username: '', name_ar: '', name_en: '', email: '', role: 'viewer', password: '' })}>{t('users.new')}</Button>} />
      <Card>
        <Loader state={list}>{(rows) => (
          <table className="table">
            <thead><tr><th>{t('field.username')}</th><th>{t('field.name')}</th><th>{t('field.role')}</th><th>{t('field.email')}</th><th>{t('field.status')}</th><th>{t('field.created_at')}</th></tr></thead>
            <tbody>{rows.map((u) => (
              <tr key={u.id} className="clickable" onClick={() => setEdit({ ...u, password: '' })}>
                <td className="code">{u.username}</td><td>{L(u)}</td><td>{opt('role', u.role)}</td><td>{u.email || '—'}</td>
                <td>{u.active ? <Badge tone="good">{t('users.active')}</Badge> : <Badge>{t('users.inactive')}</Badge>}</td><td>{date(u.created_at)}</td>
              </tr>
            ))}</tbody>
          </table>
        )}</Loader>
        <h4 className="section-title">{t('users.roles')}</h4>
        <ul className="roles">{OPTIONS.role.map((r) => <li key={r.v}><b>{r[lang]}</b> — {t(`users.roleDesc.${r.v}`)}</li>)}</ul>
      </Card>
      {edit && (
        <Modal title={edit.id ? t('users.edit') : t('users.new')} onClose={() => setEdit(null)} footer={<><Button onClick={() => setEdit(null)}>{t('common.cancel')}</Button><Button variant="primary" onClick={save}>{t('common.save')}</Button></>}>
          <div className="form-grid">
            <Field label={t('field.username')} required><input dir="ltr" value={edit.username} disabled={!!edit.id} onChange={(e) => setEdit({ ...edit, username: e.target.value })} /></Field>
            <Field label={t('field.role')}><select value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value })}>{OPTIONS.role.map((r) => <option key={r.v} value={r.v}>{r[lang]}</option>)}</select></Field>
            <Field label={t('field.name_ar')}><input value={edit.name_ar || ''} onChange={(e) => setEdit({ ...edit, name_ar: e.target.value })} /></Field>
            <Field label={t('field.name_en')}><input dir="ltr" value={edit.name_en || ''} onChange={(e) => setEdit({ ...edit, name_en: e.target.value })} /></Field>
            <Field label={t('field.email')}><input dir="ltr" type="email" value={edit.email || ''} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></Field>
            <Field label={edit.id ? t('users.resetPassword') : t('login.password')} required={!edit.id} hint={t('users.passwordHint')}><input dir="ltr" type="password" autoComplete="new-password" value={edit.password} onChange={(e) => setEdit({ ...edit, password: e.target.value })} /></Field>
            {edit.id && <label className="row gap-s"><input type="checkbox" checked={!!edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />{t('users.active')}</label>}
          </div>
        </Modal>
      )}
    </div>
  );
}
