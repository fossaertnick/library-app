import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { shelvesApi, stocktakesApi } from '../../api/shelves';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { useRouteId } from '../../hooks/useRouteId';
import { count } from '../../lib/format';
import { COPY_STATUS_LABELS } from '../../types/books';
import { EmptyShelfDialog } from './EmptyShelfDialog';
import { ShelfDialog } from './ShelfDialog';

export function ShelfView() {
  const id = useRouteId();
  const navigate = useNavigate();
  const { busy, error, run } = useAction();
  const { data: shelf, loadError, reload } = useLoad(() => shelvesApi.get(id));
  const [dialog, setDialog] = useState<'edit' | 'empty' | null>(null);

  const message = <ErrorMessage message={error || loadError} />;
  if (!shelf) return message;

  const close = () => setDialog(null);

  function saved(): void {
    close();
    void reload();
  }

  const startCheck = () => run(async () => navigate(`/stocktakes/${(await stocktakesApi.start(id)).id}`));

  async function remove(): Promise<void> {
    if (confirm(`Remove shelf ${shelf?.code}?`) && (await run(() => shelvesApi.remove(id)))) navigate('/shelves');
  }

  return (
    <>
      {message}
      <PageHeader
        title={`Shelf ${shelf.code}`}
        subtitle={`${shelf.description} · ${count(shelf.copies.length, 'book')}, room for ${shelf.capacity}`}
        back={{ to: '/shelves', label: 'Shelves' }}
      >
        <button type="button" disabled={busy} onClick={startCheck}>
          Check this shelf
        </button>
        <button type="button" onClick={() => setDialog('edit')}>
          Edit
        </button>
        {shelf.copies.length > 0 ? (
          <button type="button" onClick={() => setDialog('empty')}>
            Move all books
          </button>
        ) : (
          <button type="button" className="danger" disabled={busy} onClick={remove}>
            Remove
          </button>
        )}
      </PageHeader>
      {shelf.copies.length === 0 && <EmptyState>This shelf is empty.</EmptyState>}
      {shelf.copies.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Book</th>
              <th>Barcode</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {shelf.copies.map((copy) => (
              <tr key={copy.id}>
                <td>
                  <Link to={`/books/${copy.bookId}`}>{copy.title}</Link>
                </td>
                <td>{copy.barcode}</td>
                <td>{COPY_STATUS_LABELS[copy.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {dialog === 'edit' && <ShelfDialog shelf={shelf} onClose={close} onSaved={saved} />}
      {dialog === 'empty' && <EmptyShelfDialog shelf={shelf} onClose={close} onSaved={saved} />}
    </>
  );
}
