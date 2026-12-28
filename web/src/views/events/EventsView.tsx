import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { eventsApi } from '../../api/community';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { TabBar } from '../../components/TabBar';
import { useLoad } from '../../hooks/useLoad';
import { day } from '../../lib/format';
import type { LibraryEvent } from '../../types/community';
import { EventDialog } from './EventDialog';

type Tab = 'upcoming' | 'past';
const TABS: { value: Tab; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

function PlacesBadge({ event }: { event: LibraryEvent }) {
  if (event.isCancelled) return <StatusBadge tone="bad">Cancelled</StatusBadge>;
  if (event.registeredCount >= event.capacity) {
    return <StatusBadge tone="warning">Full · {event.waitingCount} waiting</StatusBadge>;
  }
  return <StatusBadge tone="good">{event.capacity - event.registeredCount} places left</StatusBadge>;
}

export function EventsView() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('upcoming');
  const [adding, setAdding] = useState(false);
  const { data: events, loadError } = useLoad(() => eventsApi.list(tab === 'past'), [tab]);

  return (
    <>
      <PageHeader title="Events">
        <button type="button" className="primary" onClick={() => setAdding(true)}>
          Plan event
        </button>
      </PageHeader>
      <TabBar tabs={TABS} active={tab} onChange={setTab} />
      <ErrorMessage message={loadError} />
      <div className="grid">
        {events?.map((event) => (
          <Link key={event.id} to={`/events/${event.id}`} className="card">
            <span className="muted small">
              {day(event.date)}, {event.start} – {event.end}
            </span>
            <h3>{event.title}</h3>
            <p className="small">{event.location}</p>
            <PlacesBadge event={event} />
          </Link>
        ))}
      </div>
      {events?.length === 0 && <EmptyState>No events here.</EmptyState>}
      {adding && <EventDialog onClose={() => setAdding(false)} onSaved={(event) => navigate(`/events/${event.id}`)} />}
    </>
  );
}
