import { useState } from 'react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../components/StatusBadge';
import { day, euro } from '../../lib/format';
import { FINE_REASON_LABELS, type Fine } from '../../types/members';
import { WaiveDialog } from './WaiveDialog';

interface Props {
  fines: Fine[];
  busy: boolean;
  showMember?: boolean;
  onPay: (fine: Fine) => void;
  onWaived: () => void;
}

export function FineTable({ fines, busy, showMember, onPay, onWaived }: Props) {
  const [waiving, setWaiving] = useState<Fine | null>(null);
  function waived(): void {
    setWaiving(null);
    onWaived();
  }

  if (fines.length === 0) return null;
  return (
    <>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            {showMember && <th>Member</th>}
            <th>Reason</th>
            <th className="number">Amount</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {fines.map((fine) => (
            <tr key={fine.id}>
              <td>{day(fine.createdOn)}</td>
              {showMember && (
                <td>
                  <Link to={`/members/${fine.memberId}`}>{fine.memberName}</Link>
                </td>
              )}
              <td>
                {FINE_REASON_LABELS[fine.reason]}
                {fine.note && <div className="muted small">{fine.note}</div>}
              </td>
              <td className="number">{euro(fine.amount)}</td>
              <td className="actions">
                {fine.paidOn && <StatusBadge tone="good">Paid on {day(fine.paidOn)}</StatusBadge>}
                {fine.waivedOn && (
                  <>
                    <StatusBadge>Waived on {day(fine.waivedOn)}</StatusBadge>
                    <div className="muted small">{fine.waivedReason}</div>
                  </>
                )}
                {!fine.paidOn && !fine.waivedOn && (
                  <>
                    <button type="button" disabled={busy} onClick={() => setWaiving(fine)}>
                      Waive
                    </button>
                    <button type="button" className="primary" disabled={busy} onClick={() => onPay(fine)}>
                      Pay
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {waiving && <WaiveDialog fine={waiving} onClose={() => setWaiving(null)} onSaved={waived} />}
    </>
  );
}
