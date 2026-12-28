import { Link } from 'react-router-dom';
import { StarRating } from '../../components/StarRating';
import { StatusBadge } from '../../components/StatusBadge';
import type { BookListItem } from '../../types/books';

export function BookCard({ book }: { book: BookListItem }) {
  return (
    <Link
      to={`/books/${book.id}`}
      className="card book"
      style={{ borderLeftColor: book.genre?.color ?? 'var(--line)' }}
    >
      <h3>{book.title}</h3>
      <p className="muted small">
        {book.authors.join(', ')}
        {book.year && ` · ${book.year}`}
      </p>
      <div className="spread">
        <StatusBadge tone={book.available > 0 ? 'good' : 'warning'}>
          {book.copies === 0 ? 'No copies' : `${book.available} of ${book.copies} available`}
        </StatusBadge>
        {book.rating !== null && <StarRating rating={book.rating} />}
      </div>
    </Link>
  );
}
