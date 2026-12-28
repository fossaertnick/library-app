import { useState } from 'react';
import { Link } from 'react-router-dom';
import { loansApi } from '../../api/lending';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { count, day } from '../../lib/format';
import type { Loan, RenewAllResult } from '../../types/lending';
import { LoanTable } from '../loans/LoanTable';
import { ReturnDialog } from '../loans/ReturnDialog';

export function MemberLoans({ memberId, onChanged }: { memberId: number; onChanged: () => void }) {
  const { busy, error, run } = useAction();
  const { data: loans, loadError, reload } = useLoad(() => loansApi.ofMember(memberId));
  const [returning, setReturning] = useState<Loan | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [renewed, setRenewed] = useState<RenewAllResult | null>(null);

  const change = (action: () => Promise<unknown>) =>
    run(async () => {
      await action();
      await reload();
      onChanged();
    });

  const renewAll = () => change(async () => setRenewed(await loansApi.renewAll(memberId)));

  const returned = () => change(async () => setReturning(null));

  const message = <ErrorMessage message={error || loadError} />;
  if (!loans) return message;

  return (
    <>
      {message}
      {loans.open.length > 1 && (
        <div className="renew-all">
          <button type="button" disabled={busy} onClick={renewAll}>
            Renew all
          </button>
        </div>
      )}
      {renewed && (
        <div className="notice" role="status">
          {count(renewed.renewed, 'loan')} renewed.
          {renewed.skipped.length > 0 && (
            <ul>
              {renewed.skipped.map((loan) => (
                <li key={loan.title}>
                  Not renewed: {loan.title}. {loan.reason}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {loans.open.length === 0 && <EmptyState>No books at home.</EmptyState>}
      {loans.open.length > 0 && (
        <LoanTable
          loans={loans.open}
          busy={busy}
          onRenew={(loan) => change(() => loansApi.renew(loan.id))}
          onReturn={setReturning}
        />
      )}

      {returning && <ReturnDialog loan={returning} onClose={() => setReturning(null)} onReturned={returned} />}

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
