import { useState } from 'react';
import { Link } from 'react-router-dom';
import { listsApi } from '../../api/community';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useLoad } from '../../hooks/useLoad';
import { count } from '../../lib/format';
import { ListDialog } from './ListDialog';

export function ListsView() {
  const { data: lists, loadError, reload } = useLoad(() => listsApi.list());
  const [adding, setAdding] = useState(false);

  function saved(): void {
    setAdding(false);
    void reload();
  }

  return (
    <>
      <PageHeader title="Reading lists" subtitle="Lists of the library and lists that members share.">
        <button type="button" className="primary" onClick={() => setAdding(true)}>
          New list
        </button>
      </PageHeader>
      <ErrorMessage message={loadError} />
      <div className="grid">
        {lists?.map((list) => (
          <Link key={list.id} to={`/lists/${list.id}`} className="card">
            <h3>{list.name}</h3>
            <p className="muted small">
              by {list.ownerName ?? 'the library'} · {count(list.bookCount, 'book')}
            </p>
            <p>{list.description}</p>
          </Link>
        ))}
      </div>
      {lists?.length === 0 && <EmptyState>No lists yet.</EmptyState>}
      {adding && <ListDialog onClose={() => setAdding(false)} onSaved={saved} />}
    </>
  );
}
