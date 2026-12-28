import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { membersApi } from '../../api/members';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { TabBar } from '../../components/TabBar';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { useRouteId } from '../../hooks/useRouteId';
import { day } from '../../lib/format';
import { MEMBER_TYPE_LABELS } from '../../types/members';
import { MemberDialog } from './MemberDialog';
import { MemberFines } from './MemberFines';
import { MemberHolds } from './MemberHolds';
import { MemberLists } from './MemberLists';
import { MemberLoans } from './MemberLoans';
import { MemberMessages } from './MemberMessages';
import { MemberStateBadge } from './MemberStateBadge';

type Tab = 'loans' | 'holds' | 'fines' | 'messages' | 'lists';
const TABS: { value: Tab; label: string }[] = [
  { value: 'loans', label: 'Loans' },
  { value: 'holds', label: 'Holds' },
  { value: 'fines', label: 'Fines' },
  { value: 'messages', label: 'Messages' },
  { value: 'lists', label: 'Lists' },
];

export function MemberView() {
  const id = useRouteId();
  const navigate = useNavigate();
  const { busy, error, run } = useAction();
  const { data: member, loadError, reload } = useLoad(() => membersApi.get(id));
  const [tab, setTab] = useState<Tab>('loans');
  const [editing, setEditing] = useState(false);

  const message = <ErrorMessage message={error || loadError} />;
  if (!member) return message;

  const change = (action: () => Promise<unknown>) =>
    run(async () => {
      await action();
      await reload();
    });

  function block(): void {
    const reason = prompt('Why can this member not borrow any more?')?.trim();
    if (reason) void change(() => membersApi.block(id, reason));
  }

  function saved(): void {
    setEditing(false);
    void reload();
  }

  async function remove(): Promise<void> {
    if (!confirm(`End the membership of ${member?.name}?`)) return;
    if (await run(() => membersApi.remove(id))) navigate('/members');
  }

  return (
    <>
      {message}
      <PageHeader title={member.name} back={{ to: '/members', label: 'Members' }}>
        <button type="button" disabled={busy} onClick={() => change(() => membersApi.renew(id))}>
          Renew membership
        </button>
        {member.state === 'blocked' ? (
          <button type="button" disabled={busy} onClick={() => change(() => membersApi.unblock(id))}>
            Unblock
          </button>
        ) : (
          <button type="button" disabled={busy} onClick={block}>
            Block
          </button>
        )}
        <button type="button" onClick={() => setEditing(true)}>
          Edit
        </button>
        <button type="button" className="danger" disabled={busy} onClick={remove}>
          End membership
        </button>
      </PageHeader>

      <section className="card member-facts">
        <p className="row">
          <MemberStateBadge state={member.state} />
          <span>
            {MEMBER_TYPE_LABELS[member.type]} · card {member.cardNumber} · member since {day(member.joinedOn)}, until{' '}
            {day(member.expiresOn)}
          </span>
        </p>
        {member.blockedReason && <p className="alarm">Blocked: {member.blockedReason}</p>}
        <p>
          <a href={`mailto:${member.email}`}>{member.email}</a>
          {member.phone && ` · ${member.phone}`}
        </p>
        {member.notes && <p className="muted">{member.notes}</p>}
      </section>

      <TabBar tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'loans' && <MemberLoans memberId={id} onChanged={reload} />}
      {tab === 'holds' && <MemberHolds memberId={id} />}
      {tab === 'fines' && <MemberFines member={member} onChanged={reload} />}
      {tab === 'messages' && <MemberMessages memberId={id} />}
      {tab === 'lists' && <MemberLists memberId={id} />}

      {editing && <MemberDialog member={member} onClose={() => setEditing(false)} onSaved={saved} />}
    </>
  );
}
