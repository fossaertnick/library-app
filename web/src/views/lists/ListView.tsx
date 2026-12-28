import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listsApi } from '../../api/community';
import { BookPicker } from '../../components/BookPicker';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { useRouteId } from '../../hooks/useRouteId';
import type { ReadingListDetail } from '../../types/community';
import { ListDialog } from './ListDialog';

export function ListView() {
  const id = useRouteId();
  const navigate = useNavigate();
  const { busy, error, run } = useAction();
  const { data: list, setData: setList, loadError, reload } = useLoad(() => listsApi.get(id));
  const [editing, setEditing] = useState(false);

  const message = <ErrorMessage message={error || loadError} />;
  if (!list) return message;

  // Every change answers with the new list
  const change = (action: () => Promise<ReadingListDetail>) => run(async () => setList(await action()));

  function saved(): void {
    setEditing(false);
    void reload();
  }

  async function remove(): Promise<void> {
    if (confirm(`Remove the list "${list?.name}"?`) && (await run(() => listsApi.remove(id)))) navigate('/lists');
  }

  return (
    <>
      {message}
      <PageHeader title={list.name} subtitle={list.description} back={{ to: '/lists', label: 'Reading lists' }}>
        {!list.isPublic && <StatusBadge>Private</StatusBadge>}
        <button type="button" onClick={() => setEditing(true)}>
          Edit
        </button>
        <button type="button" className="danger" disabled={busy} onClick={remove}>
          Remove
        </button>
      </PageHeader>
      <BookPicker onChoose={(book) => change(() => listsApi.addBook(id, book.id))} />
      <ol className="lined">
        {list.books.map((book, i) => (
          <li key={book.id}>
            <div className="spread">
              <span>
                <Link to={`/books/${book.id}`}>{book.title}</Link>
                <span className="muted small"> {book.authors.join(', ')}</span>
              </span>
              <span className="row">
                <button
                  type="button"
                  disabled={busy || i === 0}
                  aria-label="Move up"
                  onClick={() => change(() => listsApi.moveBook(id, book.id, 'up'))}
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={busy || i === list.books.length - 1}
                  aria-label="Move down"
                  onClick={() => change(() => listsApi.moveBook(id, book.id, 'down'))}
                >
                  ↓
                </button>
                <button type="button" disabled={busy} onClick={() => change(() => listsApi.removeBook(id, book.id))}>
                  Remove
                </button>
              </span>
            </div>
          </li>
        ))}
      </ol>
      {list.books.length === 0 && <EmptyState>Search a book above to start this list.</EmptyState>}
      {editing && <ListDialog list={list} onClose={() => setEditing(false)} onSaved={saved} />}
    </>
  );
}
