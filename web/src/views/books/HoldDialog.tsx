import { useState } from 'react';
import { holdsApi } from '../../api/lending';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { MemberPicker } from '../../components/MemberPicker';
import { useAction } from '../../hooks/useAction';
import type { Member } from '../../types/members';

interface Props {
  bookId: number;
  title: string;
  onClose: () => void;
  onSaved: () => void;
}

export function HoldDialog({ bookId, title, onClose, onSaved }: Props) {
  const { busy, error, run } = useAction();
  const [member, setMember] = useState<Member | null>(null);

  async function place(): Promise<void> {
    if (member && (await run(() => holdsApi.place(member.id, bookId)))) onSaved();
  }

  return (
    <BaseDialog title="Place hold" onClose={onClose}>
      <Form onSubmit={place}>
        <p>The member gets a message as soon as "{title}" is back.</p>
        <MemberPicker selected={member} onSelect={setMember} />
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy || !member}>
          Place hold
        </button>
      </Form>
    </BaseDialog>
  );
}
