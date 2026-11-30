import { useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { api } from '../lib/api.js';
import { Card, Button, Field, useToast, useErrorText } from '../components/ui.jsx';
import { PageHeader } from '../components/common.jsx';

export default function Account() {
  const { t, L, opt } = useI18n();
  const { user, setUser } = useSession();
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const toast = useToast(); const errText = useErrorText();
  const save = async () => {
    if (f.next !== f.confirm) { toast.push(t('account.mismatch'), 'bad'); return; }
    try { await api.post('/auth/password', { current: f.current, next: f.next }); setF({ current: '', next: '', confirm: '' }); setUser({ ...user, must_change_password: false }); toast.push(t('account.changed')); } catch (e) { toast.push(errText(e), 'bad'); }
  };
  return (
    <div>
      <PageHeader title={t('top.account')} subtitle={`${L(user)} · ${opt('role', user.role)}`} />
      <Card title={t('account.changePassword')} className="narrow">
        <div className="form-grid one">
          <Field label={t('account.current')}><input type="password" dir="ltr" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} /></Field>
          <Field label={t('account.new')} hint={t('users.passwordHint')}><input type="password" dir="ltr" autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} /></Field>
          <Field label={t('account.confirm')}><input type="password" dir="ltr" autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} /></Field>
        </div>
        <Button variant="primary" onClick={save} disabled={!f.current || !f.next}>{t('common.save')}</Button>
      </Card>
    </div>
  );
}
