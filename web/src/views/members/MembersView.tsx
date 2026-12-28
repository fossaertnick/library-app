import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { membersApi } from '../../api/members';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { LabelOptions } from '../../components/LabelOptions';
import { PageHeader } from '../../components/PageHeader';
import { useDebounce } from '../../hooks/useDebounce';
import { useForm } from '../../hooks/useForm';
import { useLoad } from '../../hooks/useLoad';
import { count, day, euro } from '../../lib/format';
import { MEMBER_STATE_LABELS, MEMBER_TYPE_LABELS, type MemberFilter } from '../../types/members';
import { MemberDialog } from './MemberDialog';
import { MemberStateBadge } from './MemberStateBadge';

export function MembersView() {
  const navigate = useNavigate();
  const { form, text } = useForm<MemberFilter>({ search: '', state: '', type: '' });
  const filter = useDebounce(form);
  const [adding, setAdding] = useState(false);
  const { data: members, loadError } = useLoad(() => membersApi.list(filter), [filter]);

  return (
    <>
      <PageHeader title="Members" subtitle={members ? count(members.length, 'member') : ''}>
        <a href={membersApi.exportUrl(form)} className="button" download>
          Export (CSV)
        </a>
        <button type="button" className="primary" onClick={() => setAdding(true)}>
          New member
        </button>
      </PageHeader>
      <div className="filters">
        <input {...text('search')} type="search" placeholder="Name, card number or e-mail" />
        <select {...text('state')} aria-label="State">
          <option value="">All states</option>
          <LabelOptions labels={MEMBER_STATE_LABELS} />
        </select>
        <select {...text('type')} aria-label="Type">
          <option value="">All types</option>
          <LabelOptions labels={MEMBER_TYPE_LABELS} />
        </select>
      </div>
      <ErrorMessage message={loadError} />
      {members && members.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Card</th>
              <th>Type</th>
              <th>State</th>
              <th>Until</th>
              <th className="number">Books</th>
              <th className="number">Owes</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <td>
                  <Link to={`/members/${member.id}`}>{member.name}</Link>
                </td>
                <td>{member.cardNumber}</td>
                <td>{MEMBER_TYPE_LABELS[member.type]}</td>
                <td>
                  <MemberStateBadge state={member.state} />
                </td>
                <td>{day(member.expiresOn)}</td>
                <td className="number">
                  {member.loans}
                  {member.late > 0 && <span className="alarm"> ({member.late} late)</span>}
                </td>
                <td className="number">{member.owes > 0 ? euro(member.owes) : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {members?.length === 0 && <EmptyState>No members found.</EmptyState>}
      {adding && (
        <MemberDialog onClose={() => setAdding(false)} onSaved={(member) => navigate(`/members/${member.id}`)} />
      )}
    </>
  );
}
