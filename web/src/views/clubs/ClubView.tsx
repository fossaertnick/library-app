import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clubsApi } from '../../api/clubs';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { MemberPicker } from '../../components/MemberPicker';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { useRouteId } from '../../hooks/useRouteId';
import { day } from '../../lib/format';
import type { BookClubDetail } from '../../types/clubs';
import type { Member } from '../../types/members';
import { ClubDialog } from './ClubDialog';
import { MeetingDialog } from './MeetingDialog';

export function ClubView() {
  const id = useRouteId();
  const navigate = useNavigate();
  const { busy, error, run } = useAction();
  const { data: club, setData: setClub, loadError, reload } = useLoad(() => clubsApi.get(id));
  const [dialog, setDialog] = useState<'edit' | 'meeting' | null>(null);
  const [newMember, setNewMember] = useState<Member | null>(null);

  const message = <ErrorMessage message={error || loadError} />;
  if (!club) return message;

  const { next } = club;
  const close = () => setDialog(null);
  const change = (action: () => Promise<BookClubDetail>) => run(async () => setClub(await action()));

  async function join(): Promise<void> {
    if (newMember && (await change(() => clubsApi.join(id, newMember.id)))) setNewMember(null);
  }

  function planned(updated: BookClubDetail): void {
    setClub(updated);
    close();
  }

  function edited(): void {
    close();
    void reload();
  }

  function cancelMeeting(meetingId: number): void {
    if (confirm('Cancel this meeting? The members get a message.')) {
      void change(() => clubsApi.cancelMeeting(id, meetingId));
    }
  }

  async function remove(): Promise<void> {
    if (confirm(`Stop the club "${club?.name}"?`) && (await run(() => clubsApi.remove(id)))) navigate('/clubs');
  }

  return (
    <>
      {message}
      <PageHeader title={club.name} subtitle={club.description} back={{ to: '/clubs', label: 'Book clubs' }}>
        <button type="button" className="primary" onClick={() => setDialog('meeting')}>
          Plan a meeting
        </button>
        <button type="button" onClick={() => setDialog('edit')}>
          Edit
        </button>
        <button type="button" className="danger" disabled={busy} onClick={remove}>
          Stop this club
        </button>
      </PageHeader>

      {next && (
        <p className="card">
          Now reading <Link to={`/books/${next.bookId}`}>{next.title}</Link>, for the meeting on {day(next.date)} at{' '}
          {next.start}.
        </p>
      )}

      <h2>
        Members ({club.members.length} of {club.maxMembers})
      </h2>
      {club.members.length < club.maxMembers && (
        <Form className="register" onSubmit={join}>
          <MemberPicker selected={newMember} onSelect={setNewMember} placeholder="Add a member" />
          <button type="submit" disabled={busy || !newMember}>
            Join
          </button>
        </Form>
      )}
      <ul className="plain lined">
        {club.members.map((member) => (
          <li key={member.id} className="spread">
            <Link to={`/members/${member.id}`}>{member.name}</Link>
            <button type="button" disabled={busy} onClick={() => change(() => clubsApi.leave(id, member.id))}>
              Leave
            </button>
          </li>
        ))}
      </ul>

      <h2>Meetings</h2>
      <ul className="plain lined">
        {club.meetings.map((meeting) => (
          <li key={meeting.id} className="spread">
            <span>
              {day(meeting.date)}, {meeting.start} · {meeting.title}
            </span>
            {next && meeting.date >= next.date && (
              <button type="button" disabled={busy} onClick={() => cancelMeeting(meeting.id)}>
                Cancel
              </button>
            )}
          </li>
        ))}
      </ul>
      {club.meetings.length === 0 && <p className="muted">No meetings yet.</p>}

      {dialog === 'edit' && <ClubDialog club={club} onClose={close} onSaved={edited} />}
      {dialog === 'meeting' && <MeetingDialog clubId={id} onClose={close} onSaved={planned} />}
    </>
  );
}
