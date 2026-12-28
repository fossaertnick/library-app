import { authorsApi } from '../../api/authors';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { AuthorDetail, AuthorInput } from '../../types/authors';

export function AuthorDialog(props: { author?: AuthorDetail; onClose: () => void; onSaved: () => void }) {
  const { author } = props;
  const { busy, error, run } = useAction();
  const { form, text, number } = useForm<AuthorInput>({
    name: author?.name ?? '',
    born: author?.born ?? null,
    country: author?.country ?? '',
    biography: author?.biography ?? '',
  });

  async function save(): Promise<void> {
    if (await run(() => (author ? authorsApi.update(author.id, form) : authorsApi.create(form)))) props.onSaved();
  }

  return (
    <BaseDialog title={author ? 'Edit author' : 'Add author'} onClose={props.onClose}>
      <Form onSubmit={save}>
        <label>
          Name <input {...text('name')} required />
        </label>
        <div className="fields">
          <label>
            Country <input {...text('country')} />
          </label>
          <label>
            Born <input {...number('born')} />
          </label>
        </div>
        <label>
          Biography <textarea {...text('biography')} rows={4} />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Save
        </button>
      </Form>
    </BaseDialog>
  );
}
