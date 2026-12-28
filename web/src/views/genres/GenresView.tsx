import { useState } from 'react';
import { genresApi } from '../../api/genres';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import { useLoad } from '../../hooks/useLoad';
import { count } from '../../lib/format';
import type { Genre } from '../../types/books';

export function GenresView() {
  const { busy, error, run } = useAction();
  const { data: genres, loadError, reload } = useLoad(genresApi.list);
  const [editingId, setEditingId] = useState<number | null>(null);
  const { form, set, text } = useForm({ name: '', color: '#1f5f5b' });

  function edit(genre: Genre): void {
    setEditingId(genre.id);
    set({ name: genre.name, color: genre.color });
  }

  function reset(): void {
    setEditingId(null);
    set({ name: '' });
  }

  const save = () =>
    run(async () => {
      if (editingId === null) await genresApi.create(form);
      else await genresApi.update(editingId, form);
      reset();
      await reload();
    });

  async function remove(genre: Genre): Promise<void> {
    if (!confirm(`Remove ${genre.name}? ${count(genre.bookCount, 'book')} will have no genre.`)) return;
    await run(async () => {
      await genresApi.remove(genre.id);
      await reload();
    });
  }

  return (
    <>
      <PageHeader title="Genres" />
      <Form className="row card" onSubmit={save}>
        <input {...text('color')} type="color" aria-label="Colour" />
        <input {...text('name')} placeholder="Name of the genre" required maxLength={40} />
        <button type="submit" className="primary" disabled={busy}>
          {editingId === null ? 'Add genre' : 'Save'}
        </button>
        {editingId !== null && (
          <button type="button" onClick={reset}>
            Cancel
          </button>
        )}
      </Form>
      <ErrorMessage message={error || loadError} />
      <ul className="plain lined">
        {genres?.map((genre) => (
          <li key={genre.id} className="spread">
            <span>
              <span className="dot" style={{ background: genre.color }} /> {genre.name}{' '}
              <span className="muted small">{count(genre.bookCount, 'book')}</span>
            </span>
            <span className="row">
              <button type="button" onClick={() => edit(genre)}>
                Edit
              </button>
              <button type="button" className="danger" disabled={busy} onClick={() => remove(genre)}>
                Remove
              </button>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
