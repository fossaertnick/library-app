import { useState } from 'react';
import { copiesApi } from '../../api/books';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import type { CopyOfBook } from '../../types/books';
import { ShelfSelect } from '../shelves/ShelfSelect';

export function MoveCopyDialog(props: { copy: CopyOfBook; onClose: () => void; onSaved: () => void }) {
  const { copy } = props;
  const { busy, error, run } = useAction();
  const [shelfId, setShelfId] = useState(copy.shelfId);

  async function save(): Promise<void> {
    if (shelfId !== null && (await run(() => copiesApi.move(copy.id, shelfId)))) props.onSaved();
  }

  return (
    <BaseDialog title={`Move ${copy.barcode}`} onClose={props.onClose}>
      <Form onSubmit={save}>
        <label>
          Shelf <ShelfSelect shelfId={shelfId} onChange={setShelfId} />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy || shelfId === null}>
          Move
        </button>
      </Form>
    </BaseDialog>
  );
}
