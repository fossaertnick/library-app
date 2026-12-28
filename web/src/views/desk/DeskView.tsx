import { useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { TabBar } from '../../components/TabBar';
import { LendPanel } from './LendPanel';
import { ReturnPanel } from './ReturnPanel';

type Tab = 'lend' | 'return';
const TABS: { value: Tab; label: string }[] = [
  { value: 'lend', label: 'Check out' },
  { value: 'return', label: 'Return' },
];

export function DeskView() {
  const [tab, setTab] = useState<Tab>('lend');
  return (
    <>
      <PageHeader title="Desk" subtitle="Scan books to lend them to a member or to take them back." />
      <TabBar tabs={TABS} active={tab} onChange={setTab} />
      {/* both stay on the page, so switching does not lose the list of scanned books */}
      <div hidden={tab !== 'lend'}>
        <LendPanel />
      </div>
      <div hidden={tab !== 'return'}>
        <ReturnPanel />
      </div>
    </>
  );
}
