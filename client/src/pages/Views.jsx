import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { Card, Loader, Empty, Button, Modal, Field, ChipSelect, useToast, useErrorText } from '../components/ui.jsx';
import { PageHeader } from '../components/common.jsx';
import Graph from '../components/Graph.jsx';

function ViewForm({ view, onClose, onDone }) {
  const { t, L } = useI18n();
  const all = useApi('/components');
  const toast = useToast(); const errText = useErrorText();
  const [f, setF] = useState(view || { name_ar: '', name_en: '', description: '', component_ids: [] });
  const save = async () => {
    try {
      if (view) await api.put(`/views/${view.id}`, f); else { const r = await api.post('/views', f); f.id = r.id; }
      onDone(f.id || view.id);
    } catch (e) { toast.push(errText(e), 'bad'); }
  };
  const options = (all.data || []).map((c) => ({ value: c.id, label: `${c.code} · ${L(c)}` }));
  return (
    <Modal wide title={view ? t('views.edit') : t('views.new')} onClose={onClose} footer={<><Button onClick={onClose}>{t('common.cancel')}</Button><Button variant="primary" onClick={save} disabled={!f.name_ar && !f.name_en}>{t('common.save')}</Button></>}>
      <div className="form-grid">
        <Field label={t('field.name_ar')} required><input value={f.name_ar} onChange={(e) => setF({ ...f, name_ar: e.target.value })} /></Field>
        <Field label={t('field.name_en')}><input value={f.name_en} onChange={(e) => setF({ ...f, name_en: e.target.value })} dir="ltr" /></Field>
        <Field label={t('field.description')} full><textarea rows={2} value={f.description || ''} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <Field label={t('views.components')} full hint={t('views.componentsHint')}>
          <ChipSelect options={options} value={f.component_ids} onChange={(v) => setF({ ...f, component_ids: v })} placeholder={t('common.filter')} />
        </Field>
      </div>
    </Modal>
  );
}

export default function Views() {
  const { id } = useParams();
  const { t, L, datetime } = useI18n();
  const { can } = useSession();
  const list = useApi('/views');
  const graph = useApi(id ? '/graph' : null, [id]);
  const [form, setForm] = useState(null);
  const nav = useNavigate();
  const toast = useToast();
  const view = id && list.data?.find((v) => v.id === Number(id));

  const data = useMemo(() => {
    if (!view || !graph.data) return null;
    const ids = new Set(view.component_ids);
    return { nodes: graph.data.nodes.filter((n) => ids.has(n.id)), edges: graph.data.edges.filter((e) => ids.has(e.source_id) && ids.has(e.target_id)) };
  }, [view, graph.data]);

  return (
    <div>
      <PageHeader title={view ? L(view) : t('views.title')} subtitle={view ? view.description : t('views.subtitle')}
        actions={<>
          {view && <Button onClick={() => nav('/views')}>{t('common.back')}</Button>}
          {view && can.model && <Button icon="edit" onClick={() => setForm(view)}>{t('common.edit')}</Button>}
          {view && can.model && <Button variant="danger-ghost" icon="trash" onClick={async () => { if (await toast.confirm(t('views.confirmDelete'))) { await api.del(`/views/${view.id}`); list.reload(); nav('/views'); } }}>{t('common.delete')}</Button>}
          {!view && can.model && <Button variant="primary" icon="plus" onClick={() => setForm('new')}>{t('views.new')}</Button>}
        </>} />
      <Loader state={list}>{(views) => view ? (
        <Card>{data ? (data.nodes.length ? <Graph nodes={data.nodes} edges={data.edges} layout="layered" height={620} /> : <Empty title={t('views.emptyView')} />) : null}</Card>
      ) : views.length === 0 ? <Empty icon="eye" title={t('views.none')}>{t('views.noneHint')}</Empty> : (
        <div className="cards">
          {views.map((v) => (
            <Link key={v.id} to={`/views/${v.id}`} className="card tile">
              <h3>{L(v)}</h3><p className="muted">{v.description}</p>
              <small className="muted">{t('views.count', { n: v.component_ids.length })} · {datetime(v.updated_at)}</small>
            </Link>
          ))}
        </div>
      )}</Loader>
      {form && <ViewForm view={form === 'new' ? null : form} onClose={() => setForm(null)} onDone={(vid) => { setForm(null); list.reload(); nav(`/views/${vid}`); }} />}
    </div>
  );
}
