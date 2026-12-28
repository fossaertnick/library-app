import { suggestionsApi } from '../../api/purchasing';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { Suggestion } from '../../types/purchasing';
import { SupplierSelect } from '../suppliers/SupplierSelect';

export function ApproveDialog(props: { suggestion: Suggestion; onClose: () => void; onSaved: () => void }) {
  const { suggestion } = props;
  const { busy, error, run } = useAction();
  const { form, set, text, number } = useForm({
    supplierId: null as number | null,
    quantity: 1,
    unitPrice: 15,
    answer: '',
  });

  async function approve(): Promise<void> {
    const { supplierId } = form;
    if (supplierId === null) return;
    if (await run(() => suggestionsApi.approve(suggestion.id, { ...form, supplierId }))) props.onSaved();
  }

  return (
    <BaseDialog title={`Buy ${suggestion.title}`} onClose={props.onClose}>
      <Form onSubmit={approve}>
        <p>The book is added to the draft order, and everybody who voted gets a message.</p>
        <label>
          Supplier <SupplierSelect supplierId={form.supplierId} onChange={(supplierId) => set({ supplierId })} />
        </label>
        <div className="fields">
          <label>
            Number <input {...number('quantity')} min={1} max={20} required />
          </label>
          <label>
            Price (€) <input {...number('unitPrice')} min={0} step={0.01} required />
          </label>
        </div>
        <label>
          Answer to the members <textarea {...text('answer')} rows={2} />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy || form.supplierId === null}>
          Approve
        </button>
      </Form>
    </BaseDialog>
  );
}
