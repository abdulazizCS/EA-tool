import { useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { useSession } from '../lib/session.jsx';
import { useApi, downloadCsv } from '../lib/hooks.js';
import { api } from '../lib/api.js';
import { Card, Loader, Field, Empty, Button, Modal, useToast, useErrorText } from '../components/ui.jsx';
import { PageHeader } from '../components/common.jsx';

export default function Matrix() {
  const { t, L } = useI18n();
  const { meta, relMap, can } = useSession();
  const [rowType, setRowType] = useState('application');
  const [colType, setColType] = useState('capability');
  const m = useApi(`/matrix?row_type=${rowType}&col_type=${colType}`, [rowType, colType]);
  const toast = useToast(); const errText = useErrorText();
  const [pick, setPick] = useState(null);

  const cellRels = (d, r, c) => d.rels.filter((x) => (x.source_id === r.id && x.target_id === c.id) || (x.source_id === c.id && x.target_id === r.id));
  const cellPending = (d, r, c) => d.pending.some((p) => p.action === 'create' && ((p.payload.source_id === r.id && p.payload.target_id === c.id) || (p.payload.source_id === c.id && p.payload.target_id === r.id)));

  const create = async (r, c, rule) => {
    const payload = rule.source_type === rowType ? { source_id: r.id, target_id: c.id, type: rule.rel_type } : { source_id: c.id, target_id: r.id, type: rule.rel_type };
    try {
      const cr = await api.post('/changes', { entity: 'relationship', action: 'create', payload, title: `${t('cr.titleRelation')}: ${L(r)} — ${L(c)}` });
      toast.push(cr.status === 'merged' ? t('cr.applied') : t('cr.submitted', { n: cr.number }));
      m.reload();
    } catch (e) { toast.push(errText(e), 'bad'); }
  };
  const onCell = async (d, r, c) => {
    if (!can.model) return;
    const rels = cellRels(d, r, c);
    if (rels.length) {
      if (!(await toast.confirm(t('rel.confirmDelete')))) return;
      try {
        const cr = await api.post('/changes', { entity: 'relationship', action: 'delete', target_id: rels[0].id, title: `${t('cr.titleRelDelete')}: ${L(r)} — ${L(c)}` });
        toast.push(cr.status === 'merged' ? t('cr.applied') : t('cr.submitted', { n: cr.number }));
        m.reload();
      } catch (e) { toast.push(errText(e), 'bad'); }
      return;
    }
    if (d.rules.length === 1) create(r, c, d.rules[0]);
    else setPick({ r, c, rules: d.rules });
  };

  const exportCsv = (d) => downloadCsv(`matrix-${rowType}-${colType}.csv`, ['', ...d.cols.map((c) => `${c.code} ${L(c)}`)],
    d.rows.map((r) => [`${r.code} ${L(r)}`, ...d.cols.map((c) => cellRels(d, r, c).map((x) => L(relMap[x.type])).join(' / '))]));

  return (
    <div>
      <PageHeader title={t('matrix.title')} subtitle={t('matrix.subtitle')} />
      <Card>
        <div className="form-grid">
          <Field label={t('matrix.rows')}><select value={rowType} onChange={(e) => setRowType(e.target.value)}>{meta.types.map((x) => <option key={x.code} value={x.code}>{L(x)}</option>)}</select></Field>
          <Field label={t('matrix.cols')}><select value={colType} onChange={(e) => setColType(e.target.value)}>{meta.types.map((x) => <option key={x.code} value={x.code}>{L(x)}</option>)}</select></Field>
        </div>
      </Card>
      <Loader state={m}>{(d) => (
        <Card title={`${L(meta.types.find((x) => x.code === rowType))} × ${L(meta.types.find((x) => x.code === colType))}`}
          subtitle={d.rules.length ? d.rules.map((r) => `${L(meta.types.find((x) => x.code === r.source_type))} ${L(relMap[r.rel_type])} ${L(meta.types.find((x) => x.code === r.target_type))}`).join(' · ') : t('matrix.noRules')}
          actions={<Button icon="download" size="s" onClick={() => exportCsv(d)}>{t('common.exportCsv')}</Button>}>
          {!d.rows.length || !d.cols.length ? <Empty icon="grid" title={t('matrix.empty')} /> : (
            <div className="table-wrap matrix-wrap">
              <table className="matrix">
                <thead><tr><th />{d.cols.map((c) => <th key={c.id} title={L(c)}><div className="vlabel">{L(c)}</div></th>)}</tr></thead>
                <tbody>
                  {d.rows.map((r) => (
                    <tr key={r.id}>
                      <th title={r.code}>{L(r)}</th>
                      {d.cols.map((c) => {
                        const rels = cellRels(d, r, c); const pend = cellPending(d, r, c);
                        return (
                          <td key={c.id} className={`${rels.length ? 'on' : ''} ${pend ? 'pending' : ''} ${d.rules.length && can.model ? 'clickable' : ''}`}
                            title={rels.map((x) => L(relMap[x.type])).join(', ') || (pend ? t('cr.pendingShort') : '')}
                            onClick={() => d.rules.length && onCell(d, r, c)}>
                            {rels.length ? '●' : pend ? '◌' : ''}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="muted small mt">{t('matrix.hint')}</p>
        </Card>
      )}</Loader>
      {pick && (
        <Modal title={t('rel.kind')} onClose={() => setPick(null)}>
          <div className="col gap-s">
            {pick.rules.map((r) => <Button key={r.id} onClick={() => { create(pick.r, pick.c, r); setPick(null); }}>{L(relMap[r.rel_type])}</Button>)}
          </div>
        </Modal>
      )}
    </div>
  );
}
