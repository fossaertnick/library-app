import { ordersApi } from '../../api/purchasing';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { Order, OrderLine } from '../../types/purchasing';
import { ShelfSelect } from '../shelves/ShelfSelect';

interface Props {
  orderId: number;
  line: OrderLine;
  onClose: () => void;
  onReceived: (order: Order) => void;
}

export function ReceiveDialog({ orderId, line, onClose, onReceived }: Props) {
  const { busy, error, run } = useAction();
  const open = line.quantity - line.received;
  const { form, set, number } = useForm({ quantity: open, shelfId: null as number | null });

  const receive = () =>
    run(async () => onReceived(await ordersApi.receive(orderId, line.id, form.quantity, form.shelfId)));

  return (
    <BaseDialog title={`Receive ${line.title}`} onClose={onClose}>
      <Form onSubmit={receive}>
        <label>
          Number (of {open}) <input {...number('quantity')} min={1} max={open} required />
        </label>
        {line.bookId ? (
          <label>
            Shelf <ShelfSelect shelfId={form.shelfId} onChange={(shelfId) => set({ shelfId })} />
          </label>
        ) : (
          <p className="muted small">This book is not in the catalogue yet: add it there, with its copies.</p>
        )}
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Receive
        </button>
      </Form>
    </BaseDialog>
  );
}
