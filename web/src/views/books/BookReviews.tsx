import { useState } from 'react';
import { reviewsApi } from '../../api/community';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { MemberPicker } from '../../components/MemberPicker';
import { StarRating } from '../../components/StarRating';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { day } from '../../lib/format';
import type { Member } from '../../types/members';

export function BookReviews({ bookId, onChanged }: { bookId: number; onChanged: () => void }) {
  const { busy, error, setError, run } = useAction();
  const { data: reviews, reload } = useLoad(() => reviewsApi.ofBook(bookId));
  const [writing, setWriting] = useState(false);
  const [member, setMember] = useState<Member | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [notice, setNotice] = useState('');

  async function save(): Promise<void> {
    if (!member || rating === null) {
      setError('Choose a member and a number of stars.');
      return;
    }
    if (!(await run(() => reviewsApi.add(bookId, { memberId: member.id, rating, text })))) return;
    setNotice(text.trim() ? 'Thank you. The review appears after the staff has read it.' : 'Thank you for the rating.');
    setWriting(false);
    setMember(null);
    setRating(null);
    setText('');
    await reload();
    onChanged();
  }

  return (
    <>
      <div className="spread">
        <h2>Reviews</h2>
        {!writing && (
          <button type="button" onClick={() => setWriting(true)}>
            Write a review
          </button>
        )}
      </div>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}

      {writing && (
        <Form className="form card" onSubmit={save}>
          <MemberPicker selected={member} onSelect={setMember} />
          <StarRating rating={rating} onChange={setRating} />
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={3}
            placeholder="What did you think of it? (optional)"
          />
          <ErrorMessage message={error} />
          <div className="row">
            <button type="submit" className="primary" disabled={busy}>
              Save review
            </button>
            <button type="button" onClick={() => setWriting(false)}>
              Cancel
            </button>
          </div>
        </Form>
      )}

      {reviews?.map((review) => (
        <article key={review.id} className="review">
          <div className="row">
            <StarRating rating={review.rating} />
            <span className="muted small">
              {review.memberName}, {day(review.createdOn)}
            </span>
          </div>
          {review.text && <p>{review.text}</p>}
        </article>
      ))}
      {reviews?.length === 0 && <p className="muted">No reviews yet.</p>}
    </>
  );
}
