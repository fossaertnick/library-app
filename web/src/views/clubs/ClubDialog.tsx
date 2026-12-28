import { clubsApi } from '../../api/clubs';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { BookClubDetail, BookClubInput } from '../../types/clubs';

export function ClubDialog(props: { club?: BookClubDetail; onClose: () => void; onSaved: (id: number) => void }) {
  const { club } = props;
  const { busy, error, run } = useAction();
  const { form, text, number } = useForm<BookClubInput>({
    name: club?.name ?? '',
    description: club?.description ?? '',
    maxMembers: club?.maxMembers ?? 12,
  });

  const save = () =>
    run(async () => {
      const { id } = club ? await clubsApi.update(club.id, form) : await clubsApi.create(form);
      props.onSaved(id);
    });

  return (
    <BaseDialog title={club ? 'Edit club' : 'Start a club'} onClose={props.onClose}>
      <Form onSubmit={save}>
        <label>
          Name <input {...text('name')} required maxLength={80} />
        </label>
        <label>
          Description <textarea {...text('description')} rows={3} />
        </label>
        <label>
          Members at most <input {...number('maxMembers')} min={2} max={40} required />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Save
        </button>
      </Form>
    </BaseDialog>
  );
}
