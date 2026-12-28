import { useState, type KeyboardEvent } from 'react';
import { authorsApi } from '../../api/authors';
import { ErrorMessage } from '../../components/ErrorMessage';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';

interface Props {
  authorIds: number[];
  onChange: (authorIds: number[]) => void;
}

/** The authors of a book: choose from the list, or add a new one without leaving the form. */
export function AuthorChoice({ authorIds, onChange }: Props) {
  const { data: authors, reload } = useLoad(() => authorsApi.list());
  const { busy, error, run } = useAction();
  const [newName, setNewName] = useState('');

  const chosen = authorIds.flatMap((id) => authors?.find((a) => a.id === id) ?? []);
  const others = authors?.filter((a) => !authorIds.includes(a.id)) ?? [];

  const addNew = () =>
    run(async () => {
      const author = await authorsApi.create({ name: newName, born: null, country: '', biography: '' });
      await reload();
      onChange([...authorIds, author.id]);
      setNewName('');
    });

  function addOnEnter(event: KeyboardEvent): void {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    void addNew();
  }

  return (
    <fieldset className="author-choice">
      <legend>Authors</legend>
      <div className="row">
        {chosen.map((author) => (
          <span key={author.id} className="chip">
            {author.name}{' '}
            <button
              type="button"
              className="link"
              aria-label={`Remove ${author.name}`}
              onClick={() => onChange(authorIds.filter((id) => id !== author.id))}
            >
              ✕
            </button>
          </span>
        ))}
        <select
          value=""
          aria-label="Choose an author"
          onChange={(event) => onChange([...authorIds, Number(event.target.value)])}
        >
          <option value="">Choose an author…</option>
          {others.map((author) => (
            <option key={author.id} value={author.id}>
              {author.name}
            </option>
          ))}
        </select>
      </div>
      <div className="row">
        <input
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          onKeyDown={addOnEnter}
          placeholder="Not in the list? Type the name"
        />
        <button type="button" disabled={busy || !newName.trim()} onClick={addNew}>
          Add author
        </button>
      </div>
      <ErrorMessage message={error} />
    </fieldset>
  );
}
