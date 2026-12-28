import { useState } from 'react';
import { eventsApi } from '../../api/community';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { useRouteId } from '../../hooks/useRouteId';
import { day } from '../../lib/format';
import type { EventDetail } from '../../types/community';
import { EventDialog } from './EventDialog';
import { RegistrationList } from './RegistrationList';

export function EventView() {
  const id = useRouteId();
  const { busy, error, run } = useAction();
  const { data: event, setData: setEvent, loadError, reload } = useLoad(() => eventsApi.get(id));
  const [editing, setEditing] = useState(false);

  const message = <ErrorMessage message={error || loadError} />;
  if (!event) return message;

  const today = new Date().toISOString().slice(0, 10);
  const isOpen = !event.isCancelled && event.date >= today;
  const hasStarted = event.date <= today;

  const change = (action: () => Promise<EventDetail>) => run(async () => setEvent(await action()));

  async function cancel(): Promise<void> {
    if (!confirm('Cancel this event? Everybody who registered gets a message.')) return;
    await run(async () => {
      await eventsApi.cancel(id);
      await reload();
    });
  }

  function saved(): void {
    setEditing(false);
    void reload();
  }

  return (
    <>
      {message}
      <PageHeader
        title={event.title}
        subtitle={`${day(event.date)}, ${event.start} – ${event.end} · ${event.location}`}
        back={{ to: '/events', label: 'Events' }}
      >
        {event.isCancelled && <StatusBadge tone="bad">Cancelled</StatusBadge>}
        {isOpen && (
          <>
            <button type="button" onClick={() => setEditing(true)}>
              Change
            </button>
            <button type="button" className="danger" disabled={busy} onClick={cancel}>
              Cancel event
            </button>
          </>
        )}
      </PageHeader>
      {event.description && <p>{event.description}</p>}
      <RegistrationList
        event={event}
        busy={busy}
        canRegister={isOpen}
        canTick={hasStarted && !event.isCancelled}
        onRegister={(memberId) => change(() => eventsApi.register(id, memberId))}
        onUnregister={(memberId) => change(() => eventsApi.unregister(id, memberId))}
        onTick={(memberId) => change(() => eventsApi.toggleAttendance(id, memberId))}
      />
      {editing && <EventDialog event={event} onClose={() => setEditing(false)} onSaved={saved} />}
    </>
  );
}
