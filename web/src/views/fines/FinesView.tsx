import { useState } from 'react';
import { finesApi } from '../../api/members';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { euro } from '../../lib/format';
import { FineDialog } from './FineDialog';
import { FineTable } from './FineTable';

export function FinesView() {
  const { busy, error, run } = useAction();
  const [showAll, setShowAll] = useState(false);
  const [adding, setAdding] = useState(false);
  const { data: fines, loadError, reload } = useLoad(() => finesApi.list({ all: showAll }), [showAll]);

  const open = (fines ?? []).filter((f) => !f.paidOn && !f.waivedOn).reduce((sum, f) => sum + f.amount, 0);

  const change = (action: () => Promise<unknown>) =>
    run(async () => {
      await action();
      await reload();
    });

  function saved(): void {
    setAdding(false);
    void reload();
  }

  return (
    <>
      <PageHeader title="Fines" subtitle={`Still to be paid: ${euro(open)}`}>
        <button type="button" className="primary" onClick={() => setAdding(true)}>
          Add fine
        </button>
      </PageHeader>
      <label>
        <input type="checkbox" checked={showAll} onChange={(event) => setShowAll(event.target.checked)} /> Also show
        paid and waived fines
      </label>
      <ErrorMessage message={error || loadError} />
      <FineTable
        fines={fines ?? []}
        busy={busy}
        showMember
        onPay={(fine) => change(() => finesApi.pay(fine.id))}
        onWaive={(fine) => change(() => finesApi.waive(fine.id))}
      />
      {fines?.length === 0 && <EmptyState>Nobody has to pay a fine.</EmptyState>}
      {adding && <FineDialog onClose={() => setAdding(false)} onSaved={saved} />}
    </>
  );
}
