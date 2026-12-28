import type { CheckedCopy } from '../../types/shelves';

export function CheckedList({ title, copies }: { title: string; copies: CheckedCopy[] }) {
  if (copies.length === 0) return null;
  return (
    <section>
      <h2>
        {title} ({copies.length})
      </h2>
      <ul>
        {copies.map((copy) => (
          <li key={copy.id}>
            {copy.title} <span className="muted small">{copy.barcode}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
