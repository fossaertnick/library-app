import { useState } from 'react';
import { listsApi } from '../../api/community';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import type { ReadingList } from '../../types/community';

export function AddToListDialog({ bookId, onClose }: { bookId: number; onClose: () => void }) {
  const { busy, error, run } = useAction();
  const { data: lists, reload } = useLoad(() => listsApi.list());
  const [newName, setNewName] = useState('');

  const add = (list: ReadingList) =>
    run(async () => {
      await listsApi.addBook(list.id, bookId);
      await reload();
    });

  const addToNew = () =>
    run(async () => {
      const list = await listsApi.create({ name: newName, description: '', isPublic: true });
      await listsApi.addBook(list.id, bookId);
      setNewName('');
      await reload();
    });

  return (
    <BaseDialog title="Add to a list" onClose={onClose}>
      <ul className="plain lined">
        {lists?.map((list) => (
          <li key={list.id} className="spread">
            <span>
              {list.name} <span className="muted small">{list.bookCount}</span>
            </span>
            {list.bookIds.includes(bookId) ? (
              <span className="muted">✓ In this list</span>
            ) : (
              <button type="button" disabled={busy} onClick={() => add(list)}>
                Add
              </button>
            )}
          </li>
        ))}
      </ul>
      <Form className="row new-list" onSubmit={addToNew}>
        <input
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          placeholder="New list"
          aria-label="Name of the new list"
        />
        <button type="submit" disabled={busy || !newName.trim()}>
          Create and add
        </button>
      </Form>
      <ErrorMessage message={error} />
    </BaseDialog>
  );
}
