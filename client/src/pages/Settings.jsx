import { useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { api } from '../lib/api.js';
import { downloadJson } from '../lib/hooks.js';
import { Card, Button, Field, useToast, useErrorText } from '../components/ui.jsx';
import { PageHeader } from '../components/common.jsx';

export default function Settings() {
  const { t } = useI18n();
  const { settings, reloadMeta } = useSession();
  const [f, setF] = useState({ org_name_ar: settings.org_name_ar || '', org_name_en: settings.org_name_en || '', require_approval: settings.require_approval === 'true', session_hours: settings.session_hours || 8, max_failed_logins: settings.max_failed_logins || 5 });
  const toast = useToast(); const errText = useErrorText();
  const save = async () => { try { await api.put('/settings', { ...f, require_approval: f.require_approval ? 'true' : 'false' }); await reloadMeta(); toast.push(t('common.saved')); } catch (e) { toast.push(errText(e), 'bad'); } };
  const clear = async () => { if (await toast.confirm(t('settings.clearConfirm'))) { try { await api.post('/admin/clear-sample'); await reloadMeta(); toast.push(t('settings.cleared')); } catch (e) { toast.push(errText(e), 'bad'); } } };
  const backup = async () => { try { downloadJson(`ea-backup-${new Date().toISOString().slice(0, 10)}.json`, await api.get('/export')); } catch (e) { toast.push(errText(e), 'bad'); } };
  return (
    <div>
      <PageHeader title={t('settings.title')} />
      <div className="grid-2">
        <Card title={t('settings.org')}>
          <div className="form-grid one">
            <Field label={t('settings.orgAr')}><input value={f.org_name_ar} onChange={(e) => setF({ ...f, org_name_ar: e.target.value })} /></Field>
            <Field label={t('settings.orgEn')}><input dir="ltr" value={f.org_name_en} onChange={(e) => setF({ ...f, org_name_en: e.target.value })} /></Field>
          </div>
        </Card>
        <Card title={t('settings.governance')}>
          <label className="row gap-s"><input type="checkbox" checked={f.require_approval} onChange={(e) => setF({ ...f, require_approval: e.target.checked })} /><b>{t('settings.requireApproval')}</b></label>
          <p className="muted small">{t('settings.requireApprovalHint')}</p>
        </Card>
        <Card title={t('settings.security')}>
          <div className="form-grid">
            <Field label={t('settings.sessionHours')}><input type="number" min={1} max={72} value={f.session_hours} onChange={(e) => setF({ ...f, session_hours: e.target.value })} /></Field>
            <Field label={t('settings.maxFailed')}><input type="number" min={3} max={20} value={f.max_failed_logins} onChange={(e) => setF({ ...f, max_failed_logins: e.target.value })} /></Field>
          </div>
        </Card>
        <Card title={t('settings.data')}>
          <div className="col gap-s">
            <Button icon="download" onClick={backup}>{t('settings.backup')}</Button>
            <Button variant="danger-ghost" icon="trash" onClick={clear}>{t('settings.clearSample')}</Button>
            <p className="muted small">{t('settings.clearHint')}</p>
          </div>
        </Card>
      </div>
      <div className="row mt"><Button variant="primary" onClick={save}>{t('common.save')}</Button></div>
    </div>
  );
}
