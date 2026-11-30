import { useEffect, useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { api } from '../lib/api.js';
import { Button, Icon, useErrorText } from '../components/ui.jsx';

export default function Login() {
  const { t, lang, setLang } = useI18n();
  const { login } = useSession();
  const errText = useErrorText();
  const [form, setForm] = useState({ username: '', password: '' });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [org, setOrg] = useState({});
  useEffect(() => { api.get('/public/settings').then(setOrg).catch(() => {}); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try { await login(form.username, form.password); } catch (ex) { setErr(errText(ex)); } finally { setBusy(false); }
  };

  return (
    <div className="login">
      <div className="login-art">
        <div className="login-art-inner">
          <div className="brand-mark big"><Icon name="layers" size={34} /></div>
          <h1>{t('app.name')}</h1>
          <p>{t('login.pitch')}</p>
          <ul>
            <li><Icon name="check" size={16} />{t('login.f1')}</li>
            <li><Icon name="check" size={16} />{t('login.f2')}</li>
            <li><Icon name="check" size={16} />{t('login.f3')}</li>
            <li><Icon name="check" size={16} />{t('login.f4')}</li>
          </ul>
        </div>
      </div>
      <div className="login-form-wrap">
        <button className="lang-toggle corner" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}><Icon name="globe" size={16} />{lang === 'ar' ? 'English' : 'العربية'}</button>
        <form className="login-form" onSubmit={submit}>
          <h2>{t('login.title')}</h2>
          <p className="muted">{lang === 'ar' ? org.org_name_ar : org.org_name_en}</p>
          <label className="field"><span className="field-label">{t('login.username')}</span>
            <input autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required dir="ltr" />
          </label>
          <label className="field"><span className="field-label">{t('login.password')}</span>
            <input type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required dir="ltr" />
          </label>
          {err && <div className="alert alert-bad">{err}</div>}
          <Button variant="primary" type="submit" disabled={busy} className="full">{busy ? t('common.loading') : t('login.submit')}</Button>
          <p className="muted small">{t('login.demoHint')}</p>
        </form>
      </div>
    </div>
  );
}
