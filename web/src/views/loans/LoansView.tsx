import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { loansApi } from '../../api/lending';
import { messagesApi } from '../../api/members';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { count } from '../../lib/format';
import type { Loan, ReturnResult } from '../../types/lending';
import { LoanTable } from './LoanTable';
import { ReturnDialog } from './ReturnDialog';

export function LoansView() {
  const [params] = useSearchParams();
  const { busy, error, run } = useAction();
  const [onlyLate, setOnlyLate] = useState(params.get('late') === '1');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [returning, setReturning] = useState<Loan | null>(null);
  const { data: loans, loadError, reload } = useLoad(() => loansApi.list(onlyLate), [onlyLate]);

  const needle = search.trim().toLowerCase();
  const shown = (loans ?? []).filter((loan) =>
    `${loan.title} ${loan.memberName} ${loan.barcode}`.toLowerCase().includes(needle),
  );

  const renew = (loan: Loan) =>
    run(async () => {
      await loansApi.renew(loan.id);
      await reload();
    });

  function returned({ title, keptFor }: ReturnResult): void {
    setReturning(null);
    setNotice(`"${title}" is back.${keptFor ? ` Keep it at the desk for ${keptFor.memberName}.` : ''}`);
    void reload();
  }

  const sendReminders = () =>
    run(async () => {
      const { sent } = await messagesApi.sendReminders();
      setNotice(sent === 0 ? 'Everybody has had a reminder already.' : `${count(sent, 'reminder')} sent.`);
    });

  return (
    <>
      <PageHeader title="Loans" subtitle="Every book that is out at the moment, the first to come back on top.">
        <button type="button" disabled={busy} onClick={sendReminders}>
          Send reminders
        </button>
      </PageHeader>
      <div className="filters">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Title, member or barcode"
        />
        <label>
          <input type="checkbox" checked={onlyLate} onChange={(event) => setOnlyLate(event.target.checked)} /> Only late
        </label>
      </div>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <ErrorMessage message={error || loadError} />
      {shown.length > 0 && <LoanTable loans={shown} busy={busy} showMember onRenew={renew} onReturn={setReturning} />}
      {loans && shown.length === 0 && <EmptyState>No loans found.</EmptyState>}
      {returning && <ReturnDialog loan={returning} onClose={() => setReturning(null)} onReturned={returned} />}
    </>
  );
}
