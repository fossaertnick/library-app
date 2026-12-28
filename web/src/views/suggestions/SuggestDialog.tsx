import { useState } from 'react';
import { suggestionsApi } from '../../api/purchasing';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { MemberPicker } from '../../components/MemberPicker';
import { useAction } from '../../hooks/useAction';
import { useForm } from '../../hooks/useForm';
import type { Member } from '../../types/members';

export function SuggestDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const { busy, error, run } = useAction();
  const [member, setMember] = useState<Member | null>(null);
  const { form, text } = useForm({ title: '', author: '', reason: '' });

  async function save(): Promise<void> {
    if (member && (await run(() => suggestionsApi.suggest({ ...form, memberId: member.id })))) onSaved();
  }

  return (
    <BaseDialog title="Suggest a book" onClose={onClose}>
      <Form onSubmit={save}>
        <label>
          Title <input {...text('title')} required />
        </label>
        <label>
          Author <input {...text('author')} required />
        </label>
        <label>
          Why? <textarea {...text('reason')} rows={3} />
        </label>
        <label>
          Suggested by <MemberPicker selected={member} onSelect={setMember} />
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy || !member}>
          Suggest
        </button>
      </Form>
    </BaseDialog>
  );
}
