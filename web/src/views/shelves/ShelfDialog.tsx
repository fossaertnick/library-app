import { shelvesApi } from '../../api/shelves';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { ShelfDetail, ShelfInput } from '../../types/shelves';

export function ShelfDialog(props: { shelf?: ShelfDetail; onClose: () => void; onSaved: () => void }) {
  const { shelf } = props;
  const { busy, error, run } = useAction();
  const { form, text, number } = useForm<ShelfInput>({
    code: shelf?.code ?? '',
    floor: shelf?.floor ?? 0,
    description: shelf?.description ?? '',
    capacity: shelf?.capacity ?? 40,
  });

  async function save(): Promise<void> {
    if (await run(() => (shelf ? shelvesApi.update(shelf.id, form) : shelvesApi.create(form)))) props.onSaved();
  }

  return (
    <BaseDialog title={shelf ? `Edit shelf ${shelf.code}` : 'Add shelf'} onClose={props.onClose}>
      <Form onSubmit={save}>
        <div className="fields">
          <label>
            Code <input {...text('code')} required maxLength={10} />
          </label>
          <label>
            Floor <input {...number('floor')} required />
          </label>
          <label>
            Room for <input {...number('capacity')} min={1} required />
          </label>
        </div>
        <label>
          Description <input {...text('description')} />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Save
        </button>
      </Form>
    </BaseDialog>
  );
}
