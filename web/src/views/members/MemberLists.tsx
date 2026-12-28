import { useState } from 'react';
import { Link } from 'react-router-dom';
import { listsApi } from '../../api/community';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { count } from '../../lib/format';

export function MemberLists({ memberId }: { memberId: number }) {
  const { busy, error, run } = useAction();
  const { data: lists, loadError, reload } = useLoad(() => listsApi.list(memberId));
  const [name, setName] = useState('');

  const create = () =>
    run(async () => {
      await listsApi.create({ name, description: '', isPublic: false, ownerId: memberId });
      setName('');
      await reload();
    });

  return (
    <>
      <Form className="row" onSubmit={create}>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Name of a new list"
          aria-label="Name of a new list"
        />
        <button type="submit" disabled={busy || !name.trim()}>
          New list
        </button>
      </Form>
      <ErrorMessage message={error || loadError} />
      <ul>
        {lists?.map((list) => (
          <li key={list.id}>
            <Link to={`/lists/${list.id}`}>{list.name}</Link>
            <span className="muted small">
              {' '}
              {count(list.bookCount, 'book')}
              {list.isPublic ? '' : ' · private'}
            </span>
          </li>
        ))}
      </ul>
      {lists?.length === 0 && <EmptyState>No lists yet.</EmptyState>}
    </>
  );
}
