import { Fragment, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { booksApi } from '../../api/books';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { StarRating } from '../../components/StarRating';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { useRouteId } from '../../hooks/useRouteId';
import { count } from '../../lib/format';
import { AddToListDialog } from './AddToListDialog';
import { BookCard } from './BookCard';
import { BookReviews } from './BookReviews';
import { CopyTable } from './CopyTable';
import { HoldDialog } from './HoldDialog';

export function BookView() {
  const id = useRouteId();
  const navigate = useNavigate();
  const { busy, error, run } = useAction();
  const { data: book, loadError, reload } = useLoad(() => booksApi.get(id));
  const { data: similar } = useLoad(() => booksApi.similar(id));
  const [dialog, setDialog] = useState<'hold' | 'list' | null>(null);

  const message = <ErrorMessage message={error || loadError} />;
  if (!book) return message;

  const { year, pages, language, genre, isbn } = book;
  const facts = [year, pages && `${pages} pages`, language, genre?.name, isbn && `ISBN ${isbn}`].filter(Boolean);

  function saved(): void {
    setDialog(null);
    void reload();
  }

  async function remove(): Promise<void> {
    if (!confirm(`Remove "${book?.title}" from the catalogue? Its reviews and holds are removed too.`)) return;
    if (await run(() => booksApi.remove(id))) navigate('/books');
  }

  return (
    <>
      {message}
      <PageHeader title={book.title} subtitle={book.subtitle} back={{ to: '/books', label: 'Catalogue' }}>
        <button type="button" onClick={() => setDialog('list')}>
          Add to a list
        </button>
        {book.available === 0 && book.copies > 0 && (
          <button type="button" className="primary" onClick={() => setDialog('hold')}>
            Place hold
          </button>
        )}
        <Link to={`/books/${id}/edit`} className="button">
          Edit
        </Link>
        <button type="button" className="danger" disabled={busy} onClick={remove}>
          Remove
        </button>
      </PageHeader>

      <p>
        by{' '}
        {book.authors.map((name, i) => (
          <Fragment key={name}>
            {i > 0 && ', '}
            <Link to={`/authors/${book.authorIds[i]}`}>{name}</Link>
          </Fragment>
        ))}
      </p>
      <p className="muted">{facts.join(' · ')}</p>
      <div className="row">
        <StarRating rating={book.rating} />
        <span className="muted small">
          lent {book.timesLent}×{book.waiting > 0 && ` · ${count(book.waiting, 'member')} waiting`}
        </span>
      </div>
      {book.summary && <p className="summary">{book.summary}</p>}

      <CopyTable bookId={id} copies={book.copyList} onChanged={reload} />
      <BookReviews bookId={id} onChanged={reload} />

      {similar && similar.length > 0 && (
        <>
          <h2>Similar books</h2>
          <div className="grid">
            {similar.map((other) => (
              <BookCard key={other.id} book={other} />
            ))}
          </div>
        </>
      )}

      {dialog === 'hold' && (
        <HoldDialog bookId={id} title={book.title} onClose={() => setDialog(null)} onSaved={saved} />
      )}
      {dialog === 'list' && <AddToListDialog bookId={id} onClose={() => setDialog(null)} />}
    </>
  );
}
