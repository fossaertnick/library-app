import { useState } from 'react';
import { suggestionsApi } from '../../api/purchasing';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { MemberPicker } from '../../components/MemberPicker';
import { useAction } from '../../hooks/useAction';
import type { Member } from '../../types/members';
import type { Suggestion } from '../../types/purchasing';

export function VoteDialog(props: { suggestion: Suggestion; onClose: () => void; onSaved: () => void }) {
  const { suggestion } = props;
  const { busy, error, run } = useAction();
  const [member, setMember] = useState<Member | null>(null);
  const hasVoted = member !== null && suggestion.votes.includes(member.id);

  async function vote(): Promise<void> {
    if (member && (await run(() => suggestionsApi.vote(suggestion.id, member.id)))) props.onSaved();
  }

  return (
    <BaseDialog title={`Vote for ${suggestion.title}`} onClose={props.onClose}>
      <Form onSubmit={vote}>
        <MemberPicker selected={member} onSelect={setMember} />
        {hasVoted && <p className="muted">{member.name} voted before; voting again takes the vote back.</p>}
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy || !member}>
          {hasVoted ? 'Take back the vote' : 'Vote'}
        </button>
      </Form>
    </BaseDialog>
  );
}
