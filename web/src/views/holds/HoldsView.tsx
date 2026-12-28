import { Link } from 'react-router-dom';
import { holdsApi } from '../../api/lending';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { day, moment } from '../../lib/format';
import type { Hold } from '../../types/lending';

export function HoldsView() {
  const { busy, error, run } = useAction();
  const { data: holds, loadError, reload } = useLoad(() => holdsApi.list());
  const ready = holds?.filter((h) => h.status === 'ready') ?? [];
  const waiting = holds?.filter((h) => h.status === 'waiting') ?? [];

  const change = (action: () => Promise<unknown>) =>
    run(async () => {
      await action();
      await reload();
    });

  function cancel(hold: Hold): void {
    if (confirm(`Cancel the hold of ${hold.memberName} for "${hold.title}"?`)) {
      void change(() => holdsApi.cancel(hold.id));
    }
  }

  return (
    <>
      <PageHeader title="Holds" subtitle="Books members wait for. A returned book goes to the first in the queue." />
      <ErrorMessage message={error || loadError} />

      <h2>Ready at the desk</h2>
      {ready.length === 0 && <EmptyState>No books are waiting at the desk.</EmptyState>}
      {ready.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Book</th>
              <th>For</th>
              <th>Collect before</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {ready.map((hold) => (
              <tr key={hold.id}>
                <td>
                  {hold.title} <div className="muted small">{hold.barcode}</div>
                </td>
                <td>
                  <Link to={`/members/${hold.memberId}`}>{hold.memberName}</Link>
                </td>
                <td>{day(hold.pickupBy)}</td>
                <td className="actions">
                  <button type="button" disabled={busy} onClick={() => cancel(hold)}>
                    Cancel
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>In the queue</h2>
      {waiting.length === 0 && <EmptyState>Nobody is waiting for a book.</EmptyState>}
      {waiting.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Book</th>
              <th>Place</th>
              <th>Member</th>
              <th>Since</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {waiting.map((hold) => (
              <tr key={hold.id}>
                <td>
                  <Link to={`/books/${hold.bookId}`}>{hold.title}</Link>
                </td>
                <td>{hold.position}</td>
                <td>
                  <Link to={`/members/${hold.memberId}`}>{hold.memberName}</Link>
                </td>
                <td>{moment(hold.placedAt)}</td>
                <td className="actions">
                  {hold.position! > 1 && (
                    <button type="button" disabled={busy} onClick={() => change(() => holdsApi.toFront(hold.id))}>
                      To the front
                    </button>
                  )}
                  <button type="button" disabled={busy} onClick={() => cancel(hold)}>
                    Cancel
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
