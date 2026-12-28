import { useState } from 'react';
import { partnerLoansApi } from '../../api/lending';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import type { PartnerLoan } from '../../types/lending';

export function ArrivalDialog(props: { loan: PartnerLoan; onClose: () => void; onSaved: () => void }) {
  const { loan } = props;
  const { busy, error, run } = useAction();
  const [returnBy, setReturnBy] = useState('');

  async function save(): Promise<void> {
    if (await run(() => partnerLoansApi.advance(loan.id, 'arrived', returnBy))) props.onSaved();
  }

  return (
    <BaseDialog title={`${loan.title} has arrived`} onClose={props.onClose}>
      <Form onSubmit={save}>
        <p>{loan.memberName} gets a message that the book is at the desk.</p>
        <label>
          {loan.partner} wants it back before
          <input type="date" value={returnBy} onChange={(event) => setReturnBy(event.target.value)} required />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Save
        </button>
      </Form>
    </BaseDialog>
  );
}
