import { useState } from 'react';
import { finesApi } from '../../api/members';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { euro } from '../../lib/format';
import type { Fine } from '../../types/members';

export function WaiveDialog({ fine, onClose, onSaved }: { fine: Fine; onClose: () => void; onSaved: () => void }) {
  const { busy, error, run } = useAction();
  const [reason, setReason] = useState('');

  async function waive(): Promise<void> {
    if (await run(() => finesApi.waive(fine.id, reason))) onSaved();
  }

  return (
    <BaseDialog title={`Waive the fine of ${euro(fine.amount)}`} onClose={onClose}>
      <Form onSubmit={waive}>
        <p>{fine.memberName} does not have to pay this fine. The reason stays visible with the fine.</p>
        <label>
          Reason <input value={reason} onChange={(event) => setReason(event.target.value)} required maxLength={200} />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy || !reason.trim()}>
          Waive fine
        </button>
      </Form>
    </BaseDialog>
  );
}
