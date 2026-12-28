import { Link } from 'react-router-dom';
import { reviewsApi } from '../../api/community';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { StarRating } from '../../components/StarRating';
import { useChange } from '../../hooks/useChange';
import { useLoad } from '../../hooks/useLoad';
import { day } from '../../lib/format';

export function ReviewsView() {
  const { data: reviews, loadError, reload } = useLoad(reviewsApi.pending);
  const { busy, error, change: decide } = useChange(reload);

  return (
    <>
      <PageHeader
        title="Reviews"
        subtitle="New reviews appear with the book after somebody of the staff has read them."
      />
      <ErrorMessage message={error || loadError} />
      {reviews?.map((review) => (
        <article key={review.id} className="card">
          <div className="spread">
            <Link to={`/books/${review.bookId}`}>{review.title}</Link>
            <StarRating rating={review.rating} />
          </div>
          <p>{review.text}</p>
          <div className="spread">
            <span className="muted small">
              {review.memberName}, {day(review.createdOn)}
            </span>
            <span className="row">
              <button type="button" disabled={busy} onClick={() => decide(() => reviewsApi.hide(review.id))}>
                Hide
              </button>
              <button
                type="button"
                className="primary"
                disabled={busy}
                onClick={() => decide(() => reviewsApi.publish(review.id))}
              >
                Publish
              </button>
            </span>
          </div>
        </article>
      ))}
      {reviews?.length === 0 && <EmptyState>There are no reviews to read.</EmptyState>}
    </>
  );
}
