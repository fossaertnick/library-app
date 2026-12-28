import { useState } from 'react';
import { finesApi } from '../../api/members';
import { ErrorMessage } from '../../components/ErrorMessage';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { euro } from '../../lib/format';
import type { Member } from '../../types/members';
import { FineDialog } from '../fines/FineDialog';
import { FineTable } from '../fines/FineTable';

export function MemberFines({ member, onChanged }: { member: Member; onChanged: () => void }) {
  const { busy, error, run } = useAction();
  const { data: fines, loadError, reload } = useLoad(() => finesApi.list({ memberId: member.id, all: true }));
  const [adding, setAdding] = useState(false);

  async function refresh(): Promise<void> {
    await reload();
    onChanged();
  }

  const change = (action: () => Promise<unknown>) =>
    run(async () => {
      await action();
      await refresh();
    });

  function saved(): void {
    setAdding(false);
    void refresh();
  }

  return (
    <>
      <div className="spread space-below">
        <strong>To pay: {euro(member.owes)}</strong>
        <span className="row">
          {member.owes > 0 && (
            <button
              type="button"
              className="primary"
              disabled={busy}
              onClick={() => change(() => finesApi.payAll(member.id))}
            >
              Pay everything
            </button>
          )}
          <button type="button" onClick={() => setAdding(true)}>
            Add fine
          </button>
        </span>
      </div>
      <ErrorMessage message={error || loadError} />
      <FineTable
        fines={fines ?? []}
        busy={busy}
        onPay={(fine) => change(() => finesApi.pay(fine.id))}
        onWaive={(fine) => change(() => finesApi.waive(fine.id))}
      />
      {adding && <FineDialog member={member} onClose={() => setAdding(false)} onSaved={saved} />}
    </>
  );
}
