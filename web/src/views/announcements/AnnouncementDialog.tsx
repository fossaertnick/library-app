import { announcementsApi } from '../../api/community';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { Announcement, AnnouncementInput } from '../../types/community';

interface Props {
  announcement: Announcement | null;
  onClose: () => void;
  onSaved: () => void;
}

export function AnnouncementDialog({ announcement, onClose, onSaved }: Props) {
  const { busy, error, run } = useAction();
  const { form, text, check } = useForm<AnnouncementInput>({
    title: announcement?.title ?? '',
    body: announcement?.body ?? '',
    isPinned: announcement?.isPinned ?? false,
    from: announcement?.from ?? new Date().toISOString().slice(0, 10),
    until: announcement?.until ?? null,
  });

  async function save(): Promise<void> {
    if (
      await run(() => (announcement ? announcementsApi.update(announcement.id, form) : announcementsApi.create(form)))
    ) {
      onSaved();
    }
  }

  return (
    <BaseDialog title={announcement ? 'Edit announcement' : 'New announcement'} onClose={onClose}>
      <Form onSubmit={save}>
        <label>
          Title <input {...text('title')} required maxLength={120} />
        </label>
        <label>
          Text <textarea {...text('body')} rows={4} required />
        </label>
        <div className="fields">
          <label>
            From <input {...text('from')} type="date" required />
          </label>
          <label>
            Until (optional) <input {...text('until')} type="date" />
          </label>
        </div>
        <label className="check">
          <input {...check('isPinned')} /> Keep at the top
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Save
        </button>
      </Form>
    </BaseDialog>
  );
}
