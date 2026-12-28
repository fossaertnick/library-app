import { useState } from 'react';
import { Link } from 'react-router-dom';
import { partnerLoansApi } from '../../api/lending';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { day } from '../../lib/format';
import { PARTNER_LOAN_LABELS, type PartnerLoan, type PartnerLoanStatus } from '../../types/lending';
import { ArrivalDialog } from './ArrivalDialog';
import { RequestDialog } from './RequestDialog';

const STEP_LABELS: Record<PartnerLoanStatus, string> = {
  requested: 'Request',
  arrived: 'Has arrived',
  'with-member': 'Give to the member',
  'sent-back': 'Send back',
  refused: 'Not possible',
};

export function PartnerLoansView() {
  const { busy, error, run } = useAction();
  const [showAll, setShowAll] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [arriving, setArriving] = useState<PartnerLoan | null>(null);
  const { data: loans, loadError, reload } = useLoad(() => partnerLoansApi.list(showAll), [showAll]);

  async function step(loan: PartnerLoan, status: PartnerLoanStatus): Promise<void> {
    // an arrived book also needs the day it has to go back
    if (status === 'arrived') {
      setArriving(loan);
      return;
    }
    await run(async () => {
      await partnerLoansApi.advance(loan.id, status);
      await reload();
    });
  }

  function done(): void {
    setRequesting(false);
    setArriving(null);
    void reload();
  }

  return (
    <>
      <PageHeader title="Other libraries" subtitle="Books we borrow from other libraries for our members.">
        <button type="button" className="primary" onClick={() => setRequesting(true)}>
          Request a book
        </button>
      </PageHeader>
      <label>
        <input type="checkbox" checked={showAll} onChange={(event) => setShowAll(event.target.checked)} /> Also show
        closed requests
      </label>
      <ErrorMessage message={error || loadError} />

      {loans && loans.length > 0 && (
        <table className="space-above">
          <thead>
            <tr>
              <th>Book</th>
              <th>From</th>
              <th>For</th>
              <th>Status</th>
              <th>Back before</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {loans.map((loan) => (
              <tr key={loan.id} className={loan.isLate ? 'late' : undefined}>
                <td>
                  {loan.title} <div className="muted small">{loan.author}</div>
                </td>
                <td>{loan.partner}</td>
                <td>
                  <Link to={`/members/${loan.memberId}`}>{loan.memberName}</Link>
                </td>
                <td>
                  <StatusBadge>{PARTNER_LOAN_LABELS[loan.status]}</StatusBadge>
                </td>
                <td>{day(loan.returnBy)}</td>
                <td className="actions">
                  {loan.next.map((status) => (
                    <button key={status} type="button" disabled={busy} onClick={() => step(loan, status)}>
                      {STEP_LABELS[status]}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {loans?.length === 0 && <EmptyState>No requests at the moment.</EmptyState>}

      {requesting && <RequestDialog onClose={() => setRequesting(false)} onSaved={done} />}
      {arriving && <ArrivalDialog loan={arriving} onClose={() => setArriving(null)} onSaved={done} />}
    </>
  );
}
