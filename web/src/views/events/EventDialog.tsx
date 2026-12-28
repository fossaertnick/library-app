import { eventsApi } from '../../api/community';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { EventDetail, EventInput, LibraryEvent } from '../../types/community';

interface Props {
  event?: EventDetail;
  onClose: () => void;
  onSaved: (event: LibraryEvent) => void;
}

export function EventDialog({ event, onClose, onSaved }: Props) {
  const { busy, error, run } = useAction();
  const { form, text, number } = useForm<EventInput>({
    title: event?.title ?? '',
    description: event?.description ?? '',
    date: event?.date ?? '',
    start: event?.start ?? '19:00',
    end: event?.end ?? '20:30',
    location: event?.location ?? 'Reading room',
    capacity: event?.capacity ?? 20,
  });

  const save = () =>
    run(async () => onSaved(event ? await eventsApi.update(event.id, form) : await eventsApi.create(form)));

  return (
    <BaseDialog title={event ? 'Change event' : 'Plan event'} onClose={onClose}>
      <Form onSubmit={save}>
        <label>
          Title <input {...text('title')} required maxLength={120} />
        </label>
        <label>
          Description <textarea {...text('description')} rows={3} />
        </label>
        <div className="fields">
          <label>
            Date <input {...text('date')} type="date" required />
          </label>
          <label>
            From <input {...text('start')} type="time" required />
          </label>
          <label>
            To <input {...text('end')} type="time" required />
          </label>
        </div>
        <div className="fields">
          <label>
            Place <input {...text('location')} required />
          </label>
          <label>
            Places <input {...number('capacity')} min={1} required />
          </label>
        </div>
        {event && event.registrations.length > 0 && (
          <p className="muted small">
            Everybody who registered gets a message when the date, the time or the place changes.
          </p>
        )}
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Save
        </button>
      </Form>
    </BaseDialog>
  );
}
