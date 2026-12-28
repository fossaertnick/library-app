import type { Announcement } from '../../types/community';

export function NewsList({ announcements }: { announcements: Announcement[] }) {
  return (
    <section>
      <h2>News</h2>
      {announcements.map((item) => (
        <article key={item.id} className="card">
          <h3>
            {item.isPinned ? '📌 ' : ''}
            {item.title}
          </h3>
          <p>{item.body}</p>
        </article>
      ))}
      {announcements.length === 0 && <p className="muted">No news at the moment.</p>}
    </section>
  );
}
