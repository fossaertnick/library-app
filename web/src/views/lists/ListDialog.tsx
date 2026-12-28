import { listsApi } from '../../api/community';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { ReadingList } from '../../types/community';

export function ListDialog(props: { list?: ReadingList; onClose: () => void; onSaved: () => void }) {
  const { list } = props;
  const { busy, error, run } = useAction();
  const { form, text, check } = useForm({
    name: list?.name ?? '',
    description: list?.description ?? '',
    isPublic: list?.isPublic ?? true,
  });

  async function save(): Promise<void> {
    if (await run(() => (list ? listsApi.update(list.id, form) : listsApi.create(form)))) props.onSaved();
  }

  return (
    <BaseDialog title={list ? 'Edit list' : 'New list'} onClose={props.onClose}>
      <Form onSubmit={save}>
        <label>
          Name <input {...text('name')} required maxLength={80} />
        </label>
        <label>
          Description <textarea {...text('description')} rows={3} />
        </label>
        <label className="check">
          <input {...check('isPublic')} /> Everybody can see this list
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Save
        </button>
      </Form>
    </BaseDialog>
  );
}
