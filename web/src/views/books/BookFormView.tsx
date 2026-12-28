import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { booksApi } from '../../api/books';
import { genresApi } from '../../api/genres';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import { useLoad } from '../../hooks/useLoad';
import { useRouteId } from '../../hooks/useRouteId';
import type { BookInput } from '../../types/books';
import { AuthorChoice } from './AuthorChoice';

/** Used for a new book (/books/new) and to change one (/books/:id/edit). */
export function BookFormView() {
  const id = useRouteId();
  const isNew = Number.isNaN(id);
  const navigate = useNavigate();
  const { busy, error, run } = useAction();
  const { data: genres } = useLoad(genresApi.list);
  const { data: book, loadError } = useLoad(async () => (isNew ? null : booksApi.get(id)));
  const {
    form,
    set,
    text,
    id: choice,
    number,
  } = useForm<BookInput>({
    title: '',
    subtitle: '',
    authorIds: [],
    genreId: null,
    isbn: '',
    year: null,
    language: 'English',
    pages: null,
    summary: '',
  });

  useEffect(() => {
    if (!book) return;
    const { title, subtitle, authorIds, genreId, isbn, year, language, pages, summary } = book;
    set({ title, subtitle, authorIds, genreId, isbn: isbn ?? '', year, language, pages, summary });
  }, [book]);

  const save = () =>
    run(async () => {
      const saved = isNew ? await booksApi.create(form) : await booksApi.update(id, form);
      navigate(`/books/${saved.id}`);
    });

  return (
    <>
      <PageHeader
        title={isNew ? 'Add book' : 'Edit book'}
        back={isNew ? { to: '/books', label: 'Catalogue' } : { to: `/books/${id}`, label: 'Back to the book' }}
      />
      <Form className="form card" onSubmit={save}>
        <label>
          Title <input {...text('title')} required maxLength={200} />
        </label>
        <label>
          Subtitle <input {...text('subtitle')} maxLength={200} />
        </label>
        <AuthorChoice authorIds={form.authorIds} onChange={(authorIds) => set({ authorIds })} />
        <div className="fields">
          <label>
            Genre
            <select {...choice('genreId')}>
              <option value="">No genre</option>
              {genres?.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Language <input {...text('language')} required />
          </label>
          <label>
            Year <input {...number('year')} />
          </label>
          <label>
            Pages <input {...number('pages')} min={1} />
          </label>
          <label>
            ISBN <input {...text('isbn')} placeholder="978-…" />
          </label>
        </div>
        <label>
          Summary <textarea {...text('summary')} rows={5} />
        </label>
        <ErrorMessage message={error || loadError} />
        <div className="row">
          <button type="submit" className="primary" disabled={busy}>
            {isNew ? 'Add book' : 'Save'}
          </button>
          <button type="button" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </Form>
    </>
  );
}
