import { Link } from 'react-router-dom';
import { holdsApi } from '../../api/lending';
import { BookPicker } from '../../components/BookPicker';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { StatusBadge } from '../../components/StatusBadge';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { day } from '../../lib/format';

export function MemberHolds({ memberId }: { memberId: number }) {
  const { busy, error, run } = useAction();
  const { data: holds, loadError, reload } = useLoad(() => holdsApi.list({ memberId }));

  const change = (action: () => Promise<unknown>) =>
    run(async () => {
      await action();
      await reload();
    });

  return (
    <>
      <label>
        Place a hold <BookPicker onChoose={(book) => change(() => holdsApi.place(memberId, book.id))} />
      </label>
      <ErrorMessage message={error || loadError} />
      <ul className="plain lined">
        {holds?.map((hold) => (
          <li key={hold.id} className="spread">
            <span>
              <Link to={`/books/${hold.bookId}`}>{hold.title}</Link>{' '}
              {hold.status === 'ready' ? (
                <StatusBadge tone="good">Collect before {day(hold.pickupBy)}</StatusBadge>
              ) : (
                <span className="muted small">number {hold.position} in the queue</span>
              )}
            </span>
            <button type="button" disabled={busy} onClick={() => change(() => holdsApi.cancel(hold.id))}>
              Cancel
            </button>
          </li>
        ))}
      </ul>
      {holds?.length === 0 && <EmptyState>This member does not wait for a book.</EmptyState>}
    </>
  );
}
