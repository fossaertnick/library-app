import { useState } from 'react';
import { shelvesApi } from '../../api/shelves';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { count } from '../../lib/format';
import type { ShelfDetail } from '../../types/shelves';
import { ShelfSelect } from './ShelfSelect';

export function EmptyShelfDialog(props: { shelf: ShelfDetail; onClose: () => void; onSaved: () => void }) {
  const { shelf } = props;
  const { busy, error, run } = useAction();
  const [targetId, setTargetId] = useState<number | null>(null);

  async function move(): Promise<void> {
    if (targetId !== null && (await run(() => shelvesApi.empty(shelf.id, targetId)))) props.onSaved();
  }

  return (
    <BaseDialog title={`Move all books of ${shelf.code}`} onClose={props.onClose}>
      <Form onSubmit={move}>
        <label>
          Move {count(shelf.copies.length, 'book')} to <ShelfSelect shelfId={targetId} onChange={setTargetId} />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy || targetId === null}>
          Move all books
        </button>
      </Form>
    </BaseDialog>
  );
}
