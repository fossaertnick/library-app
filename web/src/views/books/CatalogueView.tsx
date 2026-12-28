import { Link } from 'react-router-dom';
import { booksApi } from '../../api/books';
import { genresApi } from '../../api/genres';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useDebounce } from '../../hooks/useDebounce';
import { useForm } from '../../hooks/useForm';
import { useLoad } from '../../hooks/useLoad';
import { count } from '../../lib/format';
import type { BookFilter } from '../../types/books';
import { BookCard } from './BookCard';

const NO_FILTER: BookFilter = { search: '', genreId: null, language: '', available: false };

export function CatalogueView() {
  const { form, set, text, id, check } = useForm<BookFilter>({ ...NO_FILTER, sort: 'title' });
  const filter = useDebounce(form);
  const { data: books, loadError } = useLoad(() => booksApi.list(filter), [filter]);
  const { data: genres } = useLoad(genresApi.list);
  const { data: languages } = useLoad(booksApi.languages);

  return (
    <>
      <PageHeader title="Catalogue" subtitle={books ? count(books.length, 'book') : ''}>
        <Link to="/books/import" className="button">
          Import
        </Link>
        <Link to="/books/new" className="button primary">
          Add book
        </Link>
      </PageHeader>

      <div className="filters">
        <input {...text('search')} type="search" placeholder="Title, author or ISBN" />
        <select {...id('genreId')} aria-label="Genre">
          <option value="">All genres</option>
          {genres?.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name} ({genre.bookCount})
            </option>
          ))}
        </select>
        <select {...text('language')} aria-label="Language">
          <option value="">All languages</option>
          {languages?.map((language) => (
            <option key={language}>{language}</option>
          ))}
        </select>
        <select {...text('sort')} aria-label="Sort by">
          <option value="title">Sort by title</option>
          <option value="year">Newest year first</option>
          <option value="added">Last added first</option>
          <option value="popular">Most lent first</option>
        </select>
        <label>
          <input {...check('available')} /> Only available
        </label>
      </div>

      <ErrorMessage message={loadError} />
      <div className="grid">
        {books?.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
      {books?.length === 0 && (
        <EmptyState>
          No book matches these filters.{' '}
          <button type="button" className="link" onClick={() => set(NO_FILTER)}>
            Clear the filters
          </button>
        </EmptyState>
      )}
    </>
  );
}
