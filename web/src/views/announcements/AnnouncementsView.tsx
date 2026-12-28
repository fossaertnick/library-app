import { useState } from 'react';
import { announcementsApi } from '../../api/community';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { day } from '../../lib/format';
import type { Announcement } from '../../types/community';
import { AnnouncementDialog } from './AnnouncementDialog';

export function AnnouncementsView() {
  const { busy, error, run } = useAction();
  const { data: announcements, loadError, reload } = useLoad(announcementsApi.list);
  // undefined = closed, null = a new announcement
  const [editing, setEditing] = useState<Announcement | null | undefined>(undefined);

  function saved(): void {
    setEditing(undefined);
    void reload();
  }

  async function remove(announcement: Announcement): Promise<void> {
    if (!confirm(`Remove "${announcement.title}"?`)) return;
    await run(async () => {
      await announcementsApi.remove(announcement.id);
      await reload();
    });
  }

  return (
    <>
      <PageHeader title="Announcements" subtitle="News for the start page.">
        <button type="button" className="primary" onClick={() => setEditing(null)}>
          New announcement
        </button>
      </PageHeader>
      <ErrorMessage message={error || loadError} />
      {announcements?.map((item) => (
        <article key={item.id} className="card">
          <div className="spread">
            <h3>
              {item.isPinned ? '📌 ' : ''}
              {item.title}
            </h3>
            <span className="row">
              <button type="button" onClick={() => setEditing(item)}>
                Edit
              </button>
              <button type="button" className="danger" disabled={busy} onClick={() => remove(item)}>
                Remove
              </button>
            </span>
          </div>
          <p>{item.body}</p>
          <span className="muted small">
            From {day(item.from)}
            {item.until && ` until ${day(item.until)}`}
          </span>
        </article>
      ))}
      {announcements?.length === 0 && <EmptyState>No announcements yet.</EmptyState>}
      {editing !== undefined && (
        <AnnouncementDialog announcement={editing} onClose={() => setEditing(undefined)} onSaved={saved} />
      )}
    </>
  );
}
