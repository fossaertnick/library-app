import { Link } from 'react-router-dom';
import { StatusBadge } from '../../components/StatusBadge';
import { count, day } from '../../lib/format';
import type { Loan } from '../../types/lending';

interface Props {
  loans: Loan[];
  busy: boolean;
  showMember?: boolean;
  onRenew: (loan: Loan) => void;
  onReturn: (loan: Loan) => void;
}

export function LoanTable({ loans, busy, showMember, onRenew, onReturn }: Props) {
  return (
    <table>
      <thead>
        <tr>
          <th>Book</th>
          {showMember && <th>Member</th>}
          <th>Lent</th>
          <th>Due</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {loans.map((loan) => (
          <tr key={loan.id} className={loan.daysLate > 0 ? 'late' : undefined}>
            <td>
              <Link to={`/books/${loan.bookId}`}>{loan.title}</Link>
              <div className="muted small">{loan.barcode}</div>
            </td>
            {showMember && (
              <td>
                <Link to={`/members/${loan.memberId}`}>{loan.memberName}</Link>
              </td>
            )}
            <td>{day(loan.loanedOn)}</td>
            <td>
              {day(loan.dueOn)}{' '}
              {loan.daysLate > 0 && <StatusBadge tone="bad">{count(loan.daysLate, 'day')} late</StatusBadge>}
              {loan.daysLate === 0 && loan.renewals > 0 && (
                <span className="muted small">renewed {loan.renewals}×</span>
              )}
            </td>
            <td className="actions">
              <button type="button" disabled={busy || !loan.canRenew} onClick={() => onRenew(loan)}>
                Renew
              </button>
              <button type="button" disabled={busy} onClick={() => onReturn(loan)}>
                Return
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
