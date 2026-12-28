import { useState } from 'react';
import { libraryApi } from '../../api/library';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { LabelOptions } from '../../components/LabelOptions';
import { PageHeader } from '../../components/PageHeader';
import { useLoad } from '../../hooks/useLoad';
import { moment } from '../../lib/format';
import type { ActivityArea } from '../../types/library';

const AREA_LABELS: Record<ActivityArea, string> = {
  catalogue: 'Catalogue',
  lending: 'Lending',
  members: 'Members',
  events: 'Events',
  purchasing: 'Buying',
  settings: 'Settings',
};

export function ActivityView() {
  const [area, setArea] = useState<ActivityArea | ''>('');
  const [page, setPage] = useState(1);
  const { data, loadError } = useLoad(() => libraryApi.activity(area, page), [area, page]);

  function choose(value: string): void {
    setArea(value as ActivityArea | '');
    setPage(1);
  }

  return (
    <>
      <PageHeader title="Activity" subtitle="What happened in the library, the latest first." />
      <select value={area} onChange={(event) => choose(event.target.value)} aria-label="Area">
        <option value="">Everything</option>
        <LabelOptions labels={AREA_LABELS} />
      </select>
      <ErrorMessage message={loadError} />
      {data && data.entries.length > 0 && (
        <ul className="plain activity">
          {data.entries.map((entry) => (
            <li key={entry.id}>
              <span className="muted small">{moment(entry.at)}</span> <span>{entry.text}</span>
            </li>
          ))}
        </ul>
      )}
      {data?.entries.length === 0 && <EmptyState>Nothing happened here yet.</EmptyState>}
      {data && data.pages > 1 && (
        <div className="row">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Newer
          </button>
          <span>
            Page {page} of {data.pages}
          </span>
          <button type="button" disabled={page === data.pages} onClick={() => setPage(page + 1)}>
            Older
          </button>
        </div>
      )}
    </>
  );
}
