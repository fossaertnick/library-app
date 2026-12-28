import { useState } from 'react';
import { finesApi } from '../../api/members';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { LabelOptions } from '../../components/LabelOptions';
import { MemberPicker } from '../../components/MemberPicker';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import { FINE_REASON_LABELS, type Member, type NewFine } from '../../types/members';

export function FineDialog(props: { member?: Member; onClose: () => void; onSaved: () => void }) {
  const { busy, error, run } = useAction();
  const [member, setMember] = useState<Member | null>(props.member ?? null);
  const { form, text, number } = useForm<Omit<NewFine, 'memberId'>>({ reason: 'damage', amount: 5, note: '' });

  async function save(): Promise<void> {
    if (member && (await run(() => finesApi.add({ ...form, memberId: member.id })))) props.onSaved();
  }

  return (
    <BaseDialog title="Add fine" onClose={props.onClose}>
      <Form onSubmit={save}>
        <label>
          Member <MemberPicker selected={member} onSelect={setMember} />
        </label>
        <div className="fields">
          <label>
            Reason
            <select {...text('reason')}>
              <LabelOptions labels={FINE_REASON_LABELS} />
            </select>
          </label>
          <label>
            Amount (€) <input {...number('amount')} min={0} step={0.01} required />
          </label>
        </div>
        <label>
          Note <input {...text('note')} />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy || !member}>
          Add fine
        </button>
      </Form>
    </BaseDialog>
  );
}
