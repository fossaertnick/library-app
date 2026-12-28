import { useState } from 'react';
import { partnerLoansApi } from '../../api/lending';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { MemberPicker } from '../../components/MemberPicker';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { Member } from '../../types/members';

export function RequestDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const { busy, error, setError, run } = useAction();
  const [member, setMember] = useState<Member | null>(null);
  const { form, text } = useForm({ title: '', author: '', partner: '', note: '' });

  async function save(): Promise<void> {
    if (!member) {
      setError('Choose the member who wants to read it.');
      return;
    }
    if (await run(() => partnerLoansApi.request({ ...form, memberId: member.id }))) onSaved();
  }

  return (
    <BaseDialog title="Request a book" onClose={onClose}>
      <Form onSubmit={save}>
        <label>
          Title <input {...text('title')} required />
        </label>
        <label>
          Author <input {...text('author')} required />
        </label>
        <label>
          Other library <input {...text('partner')} required />
        </label>
        <label>
          For <MemberPicker selected={member} onSelect={setMember} />
        </label>
        <label>
          Note <textarea {...text('note')} rows={2} />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy}>
          Send request
        </button>
      </Form>
    </BaseDialog>
  );
}
