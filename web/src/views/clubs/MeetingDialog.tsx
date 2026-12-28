import { useState } from 'react';
import { clubsApi } from '../../api/clubs';
import { BaseDialog } from '../../components/BaseDialog';
import { BookPicker } from '../../components/BookPicker';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { BookListItem } from '../../types/books';
import type { BookClubDetail } from '../../types/clubs';

interface Props {
  clubId: number;
  onClose: () => void;
  onSaved: (club: BookClubDetail) => void;
}

export function MeetingDialog({ clubId, onClose, onSaved }: Props) {
  const { busy, error, run } = useAction();
  const [book, setBook] = useState<BookListItem | null>(null);
  const { form, text } = useForm({ date: '', start: '19:30' });

  const plan = () =>
    run(async () => {
      if (book) onSaved(await clubsApi.plan(clubId, { ...form, bookId: book.id }));
    });

  return (
    <BaseDialog title="Plan a meeting" onClose={onClose}>
      <Form onSubmit={plan}>
        <label>
          Book to read
          {book ? (
            <span className="spread">
              <strong>{book.title}</strong>
              <button type="button" className="link" onClick={() => setBook(null)}>
                Change
              </button>
            </span>
          ) : (
            <BookPicker onChoose={setBook} />
          )}
        </label>
        <div className="fields">
          <label>
            Date <input {...text('date')} type="date" required />
          </label>
          <label>
            From <input {...text('start')} type="time" required />
          </label>
        </div>
        <p className="muted small">Every member of the club gets a message with the book and the date.</p>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy || !book}>
          Plan meeting
        </button>
      </Form>
    </BaseDialog>
  );
}
