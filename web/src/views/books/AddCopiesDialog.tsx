import { copiesApi } from '../../api/books';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { LabelOptions } from '../../components/LabelOptions';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import { CONDITION_LABELS, type NewCopies } from '../../types/books';
import { ShelfSelect } from '../shelves/ShelfSelect';

export function AddCopiesDialog(props: { bookId: number; onClose: () => void; onSaved: () => void }) {
  const { busy, error, run } = useAction();
  const { form, set, text, number } = useForm<NewCopies>({ count: 1, shelfId: null, condition: 'new', price: null });

  async function save(): Promise<void> {
    if (await run(() => copiesApi.add(props.bookId, form))) props.onSaved();
  }

  return (
    <BaseDialog title="Add copies" onClose={props.onClose}>
      <Form onSubmit={save}>
        <div className="fields">
          <label>
            Number <input {...number('count')} min={1} max={20} required />
          </label>
          <label>
            Price (€) <input {...number('price')} min={0} step={0.01} />
          </label>
        </div>
        <label>
          Shelf <ShelfSelect shelfId={form.shelfId} onChange={(shelfId) => set({ shelfId })} />
        </label>
        <label>
          Condition
          <select {...text('condition')}>
            <LabelOptions labels={CONDITION_LABELS} />
          </select>
        </label>
        <p className="muted small">
          Every copy gets its own barcode. If members wait for this book, the first copy is kept at the desk.
        </p>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Add copies
        </button>
      </Form>
    </BaseDialog>
  );
}
