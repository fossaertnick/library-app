import { useState } from 'react';
import { loansApi } from '../../api/lending';
import { finesApi } from '../../api/members';
import { ErrorMessage } from '../../components/ErrorMessage';
import { StatusBadge } from '../../components/StatusBadge';
import { useAction } from '../../hooks/useAction';
import { day, euro } from '../../lib/format';
import type { ReturnResult } from '../../types/lending';
import { ScanField } from './ScanField';

interface ReturnedBook extends ReturnResult {
  key: number;
  isPaid: boolean;
}

export function ReturnPanel() {
  const { busy, error, run } = useAction();
  const [returned, setReturned] = useState<ReturnedBook[]>([]);

  const takeBack = (barcode: string) =>
    run(async () => {
      const result = await loansApi.return(barcode);
      setReturned((books) => [{ ...result, key: books.length, isPaid: false }, ...books]);
    });

  const pay = (book: ReturnedBook, fineId: number) =>
    run(async () => {
      await finesApi.pay(fineId);
      setReturned((books) => books.map((b) => (b.key === book.key ? { ...b, isPaid: true } : b)));
    });

  return (
    <div className="panel">
      <ScanField label="Scan or type a barcode" button="Return" disabled={busy} onScan={takeBack} />
      <ErrorMessage message={error} />
      <ul className="plain">
        {returned.map((book) => (
          <li key={book.key} className="card">
            <strong>{book.title}</strong> <span className="muted">from {book.memberName}</span>
            {book.keptFor && (
              <p className="kept">
                Keep at the desk for <strong>{book.keptFor.memberName}</strong> until {day(book.keptFor.hold.pickupBy)}
              </p>
            )}
            {book.fine && (
              <div className="row">
                <StatusBadge tone={book.isPaid ? 'good' : 'bad'}>
                  {book.isPaid ? 'Paid' : 'Late'}: {euro(book.fine.amount)}
                </StatusBadge>
                {!book.isPaid && (
                  <button type="button" disabled={busy} onClick={() => pay(book, book.fine!.id)}>
                    Pay now
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
