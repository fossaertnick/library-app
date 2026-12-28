import { useState } from 'react';
import { Link } from 'react-router-dom';
import { shelvesApi } from '../../api/shelves';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useLoad } from '../../hooks/useLoad';
import { ShelfDialog } from './ShelfDialog';

export function ShelvesView() {
  const { data: shelves, loadError, reload } = useLoad(shelvesApi.list);
  const [adding, setAdding] = useState(false);
  const floors = [...new Set(shelves?.map((shelf) => shelf.floor))];

  function saved(): void {
    setAdding(false);
    void reload();
  }

  return (
    <>
      <PageHeader title="Shelves" subtitle="Where the books stand, and how full every shelf is.">
        <button type="button" className="primary" onClick={() => setAdding(true)}>
          Add shelf
        </button>
      </PageHeader>
      <ErrorMessage message={loadError} />
      {floors.map((floor) => (
        <section key={floor}>
          <h2>{floor === 0 ? 'Ground floor' : `Floor ${floor}`}</h2>
          <div className="grid">
            {shelves
              ?.filter((shelf) => shelf.floor === floor)
              .map((shelf) => (
                <Link key={shelf.id} to={`/shelves/${shelf.id}`} className="card shelf">
                  <h3>{shelf.code}</h3>
                  <span className="muted small">{shelf.description}</span>
                  <progress value={shelf.copyCount} max={shelf.capacity} />
                  <span className="small">
                    {shelf.copyCount} of {shelf.capacity}
                  </span>
                </Link>
              ))}
          </div>
        </section>
      ))}
      {adding && <ShelfDialog onClose={() => setAdding(false)} onSaved={saved} />}
    </>
  );
}
