import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authorsApi } from '../../api/authors';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { useRouteId } from '../../hooks/useRouteId';
import { AuthorDialog } from './AuthorDialog';
import { MergeDialog } from './MergeDialog';

export function AuthorView() {
  const id = useRouteId();
  const navigate = useNavigate();
  const { busy, error, run } = useAction();
  const { data: author, loadError, reload } = useLoad(() => authorsApi.get(id));
  const [dialog, setDialog] = useState<'edit' | 'merge' | null>(null);

  const message = <ErrorMessage message={error || loadError} />;
  if (!author) return message;

  const facts = [author.country, author.born && `born in ${author.born}`].filter(Boolean).join(', ');
  const close = () => setDialog(null);

  function saved(): void {
    close();
    void reload();
  }

  async function remove(): Promise<void> {
    if (confirm(`Remove ${author?.name}?`) && (await run(() => authorsApi.remove(id)))) navigate('/authors');
  }

  return (
    <>
      {message}
      <PageHeader title={author.name} subtitle={facts} back={{ to: '/authors', label: 'Authors' }}>
        <button type="button" onClick={() => setDialog('edit')}>
          Edit
        </button>
        <button type="button" onClick={() => setDialog('merge')}>
          Merge
        </button>
        {author.books.length === 0 && (
          <button type="button" className="danger" disabled={busy} onClick={remove}>
            Remove
          </button>
        )}
      </PageHeader>
      {author.biography && <p>{author.biography}</p>}
      <h2>Books</h2>
      <ul>
        {author.books.map((book) => (
          <li key={book.id}>
            <Link to={`/books/${book.id}`}>{book.title}</Link>
            {book.year && <span className="muted"> ({book.year})</span>}
          </li>
        ))}
      </ul>
      {author.books.length === 0 && <p className="muted">No books in the catalogue.</p>}
      {dialog === 'edit' && <AuthorDialog author={author} onClose={close} onSaved={saved} />}
      {dialog === 'merge' && <MergeDialog author={author} onClose={close} onSaved={saved} />}
    </>
  );
}
