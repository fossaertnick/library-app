import { useState } from 'react';
import { Link } from 'react-router-dom';
import { loansApi } from '../../api/lending';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { day } from '../../lib/format';
import { LoanTable } from '../loans/LoanTable';

export function MemberLoans({ memberId, onChanged }: { memberId: number; onChanged: () => void }) {
  const { busy, error, run } = useAction();
  const { data: loans, loadError, reload } = useLoad(() => loansApi.ofMember(memberId));
  const [showHistory, setShowHistory] = useState(false);

  const change = (action: () => Promise<unknown>) =>
    run(async () => {
      await action();
      await reload();
      onChanged();
    });

  const message = <ErrorMessage message={error || loadError} />;
  if (!loans) return message;

  return (
    <>
      {message}
      {loans.open.length === 0 && <EmptyState>No books at home.</EmptyState>}
      {loans.open.length > 0 && (
        <LoanTable
          loans={loans.open}
          busy={busy}
          onRenew={(loan) => change(() => loansApi.renew(loan.id))}
          onReturn={(loan) => change(() => loansApi.return(loan.barcode))}
        />
      )}

      {loans.history.length > 0 && (
        <button type="button" className="link space-above" onClick={() => setShowHistory(!showHistory)}>
          {showHistory ? 'Hide' : 'Show'} earlier loans ({loans.history.length})
        </button>
      )}
      {showHistory && (
        <ul>
          {loans.history.map((loan) => (
            <li key={loan.id}>
              <Link to={`/books/${loan.bookId}`}>{loan.title}</Link>
              <span className="muted small">
                {' '}
                {day(loan.loanedOn)} – {day(loan.returnedOn)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
