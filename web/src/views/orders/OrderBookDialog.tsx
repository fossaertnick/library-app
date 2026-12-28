import { useState } from 'react';
import { ordersApi } from '../../api/purchasing';
import { BaseDialog } from '../../components/BaseDialog';
import { BookPicker } from '../../components/BookPicker';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { BookListItem } from '../../types/books';
import { SupplierSelect } from '../suppliers/SupplierSelect';

export function OrderBookDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const { busy, error, run } = useAction();
  const [book, setBook] = useState<BookListItem | null>(null);
  const [supplierId, setSupplierId] = useState<number | null>(null);
  const { form, number } = useForm({ quantity: 1, unitPrice: 15 });

  async function save(): Promise<void> {
    if (supplierId === null || !book) return;
    if (await run(() => ordersApi.addLine({ ...form, supplierId, bookId: book.id }))) onSaved();
  }

  return (
    <BaseDialog title="Order a book" onClose={onClose}>
      <Form onSubmit={save}>
        <label>
          Book
          {book ? (
            <span className="spread">
              <strong>{book.title}</strong>
              <button type="button" className="link" onClick={() => setBook(null)}>
                Change
              </button>
            </span>
          ) : (
            <BookPicker onChoose={setBook} />
          )}
        </label>
        <label>
          Supplier <SupplierSelect supplierId={supplierId} onChange={setSupplierId} />
        </label>
        <div className="fields">
          <label>
            Number <input {...number('quantity')} min={1} max={100} required />
          </label>
          <label>
            Price (€) <input {...number('unitPrice')} min={0} step={0.01} required />
          </label>
        </div>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy || !book || supplierId === null}>
          Add to the order
        </button>
      </Form>
    </BaseDialog>
  );
}
