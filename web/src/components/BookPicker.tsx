import { useState } from 'react';
import { booksApi } from '../api/books';
import { useDebounce } from '../hooks/useDebounce';
import { useLoad } from '../hooks/useLoad';
import type { BookListItem } from '../types/books';

/** Search a book on title or author; choosing one tells the parent and empties the field. */
export function BookPicker({ onChoose }: { onChoose: (book: BookListItem) => void }) {
  const [search, setSearch] = useState('');
  const needle = useDebounce(search.trim());
  const { data } = useLoad(async () => (needle ? booksApi.list({ search: needle }) : []), [needle]);
  const results = search.trim() ? (data ?? []).slice(0, 6) : [];

  function choose(book: BookListItem): void {
    onChoose(book);
    setSearch('');
  }

  return (
    <div className="picker">
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Title or author"
        aria-label="Book"
      />
      {results.length > 0 && (
        <ul className="plain picker-results">
          {results.map((book) => (
            <li key={book.id}>
              <button type="button" onClick={() => choose(book)}>
                {book.title} <span className="muted small">{book.authors.join(', ')}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
