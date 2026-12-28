const STARS = [1, 2, 3, 4, 5];

/** Shows a rating, or lets the user choose one when "onChange" is given. */
export function StarRating({ rating, onChange }: { rating: number | null; onChange?: (rating: number) => void }) {
  return (
    <span className={onChange ? 'stars editable' : 'stars'} title={rating ? `${rating} out of 5` : 'No rating yet'}>
      {STARS.map((star) => (
        <button
          key={star}
          type="button"
          disabled={!onChange}
          className={rating !== null && star <= Math.round(rating) ? 'on' : undefined}
          aria-label={`${star} out of 5`}
          onClick={() => onChange?.(star)}
        >
          ★
        </button>
      ))}
    </span>
  );
}
