import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authorsApi } from '../../api/authors';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useDebounce } from '../../hooks/useDebounce';
import { useLoad } from '../../hooks/useLoad';
import { AuthorDialog } from './AuthorDialog';

export function AuthorsView() {
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const needle = useDebounce(search);
  const { data: authors, loadError, reload } = useLoad(() => authorsApi.list(needle), [needle]);

  function saved(): void {
    setAdding(false);
    void reload();
  }

  return (
    <>
      <PageHeader title="Authors">
        <button type="button" className="primary" onClick={() => setAdding(true)}>
          Add author
        </button>
      </PageHeader>
      <div className="filters">
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name" />
      </div>
      <ErrorMessage message={loadError} />
      {authors && authors.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Country</th>
              <th>Born</th>
              <th className="number">Books</th>
            </tr>
          </thead>
          <tbody>
            {authors.map((author) => (
              <tr key={author.id}>
                <td>
                  <Link to={`/authors/${author.id}`}>{author.name}</Link>
                </td>
                <td>{author.country || '–'}</td>
                <td>{author.born ?? '–'}</td>
                <td className="number">{author.bookCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {authors?.length === 0 && <EmptyState>No authors found.</EmptyState>}
      {adding && <AuthorDialog onClose={() => setAdding(false)} onSaved={saved} />}
    </>
  );
}
