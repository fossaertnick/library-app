import { Link } from 'react-router-dom';
import { stocktakesApi } from '../../api/shelves';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useLoad } from '../../hooks/useLoad';
import { day } from '../../lib/format';

export function StocktakesView() {
  const { data: checks, loadError } = useLoad(stocktakesApi.list);
  return (
    <>
      <PageHeader title="Shelf checks" subtitle="Start a check from the page of a shelf.">
        <Link to="/shelves" className="button">
          Choose a shelf
        </Link>
      </PageHeader>
      <ErrorMessage message={loadError} />
      {checks && checks.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Shelf</th>
              <th>Started</th>
              <th>Finished</th>
              <th className="number">Scanned</th>
            </tr>
          </thead>
          <tbody>
            {checks.map((check) => (
              <tr key={check.id}>
                <td>
                  <Link to={`/stocktakes/${check.id}`}>{check.shelfCode}</Link>
                </td>
                <td>{day(check.startedOn)}</td>
                <td>{check.finishedOn ? day(check.finishedOn) : <StatusBadge tone="warning">Busy</StatusBadge>}</td>
                <td className="number">{check.scannedCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {checks?.length === 0 && <EmptyState>No shelf has been checked yet.</EmptyState>}
    </>
  );
}
