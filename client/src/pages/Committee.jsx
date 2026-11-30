import { useState } from 'react';
import { useI18n } from '../lib/i18n.jsx';
import { Tabs } from '../components/ui.jsx';
import { PageHeader } from '../components/common.jsx';
import { RegisterTable, useRegister } from '../components/RegisterPage.jsx';

export default function Committee() {
  const { t } = useI18n();
  const [tab, setTab] = useState('meetings');
  const meetings = useRegister('meetings');
  const recs = useRegister('recommendations');
  return (
    <div>
      <PageHeader title={t('committee.title')} subtitle={t('committee.subtitle')} />
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'meetings', label: t('committee.meetings'), count: meetings.data?.length },
        { value: 'recs', label: t('committee.recommendations'), count: recs.data?.length },
      ]} />
      {tab === 'meetings' ? <RegisterTable name="meetings" reg={meetings} /> : <RegisterTable name="recommendations" reg={recs} />}
    </div>
  );
}
