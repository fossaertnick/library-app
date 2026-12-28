import { useState } from 'react';
import { EmptyState } from '../../components/EmptyState';
import { Form } from '../../components/Form';
import { MemberPicker } from '../../components/MemberPicker';
import type { EventDetail } from '../../types/community';
import type { Member } from '../../types/members';

interface Props {
  event: EventDetail;
  busy: boolean;
  canRegister: boolean;
  canTick: boolean;
  onRegister: (memberId: number) => void;
  onUnregister: (memberId: number) => void;
  onTick: (memberId: number) => void;
}

export function RegistrationList({ event, busy, canRegister, canTick, onRegister, onUnregister, onTick }: Props) {
  const [member, setMember] = useState<Member | null>(null);
  const registered = event.registrations.filter((r) => r.status === 'registered');
  const waiting = event.registrations.filter((r) => r.status === 'waiting');
  const isFull = registered.length >= event.capacity;

  function register(): void {
    if (!member) return;
    onRegister(member.id);
    setMember(null);
  }

  const removeButton = (memberId: number) =>
    canRegister && (
      <button type="button" disabled={busy} onClick={() => onUnregister(memberId)}>
        Remove
      </button>
    );

  return (
    <>
      {canRegister && (
        <Form className="register" onSubmit={register}>
          <MemberPicker selected={member} onSelect={setMember} placeholder="Register a member" />
          <button type="submit" className="primary" disabled={busy || !member}>
            {isFull ? 'Add to the waiting list' : 'Register'}
          </button>
        </Form>
      )}

      <h2>
        Registered ({registered.length} of {event.capacity})
      </h2>
      <ul className="plain lined">
        {registered.map((registration) => (
          <li key={registration.memberId} className="spread">
            <label>
              {canTick && (
                <input
                  type="checkbox"
                  checked={registration.attended}
                  disabled={busy}
                  onChange={() => onTick(registration.memberId)}
                />
              )}{' '}
              {registration.memberName}
            </label>
            {removeButton(registration.memberId)}
          </li>
        ))}
      </ul>
      {registered.length === 0 && <EmptyState>Nobody has registered yet.</EmptyState>}

      {waiting.length > 0 && (
        <>
          <h2>Waiting list</h2>
          <ol className="lined">
            {waiting.map((registration) => (
              <li key={registration.memberId}>
                <span className="spread">
                  {registration.memberName} {removeButton(registration.memberId)}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
