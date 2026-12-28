import { useState } from 'react';
import { membersApi } from '../api/members';
import { useDebounce } from '../hooks/useDebounce';
import { useLoad } from '../hooks/useLoad';
import type { Member } from '../types/members';

interface Props {
  selected: Member | null;
  onSelect: (member: Member | null) => void;
  placeholder?: string;
}

/** Search a member on name or card number and choose one from the results. */
export function MemberPicker({ selected, onSelect, placeholder = 'Name or card number' }: Props) {
  const [search, setSearch] = useState('');
  const needle = useDebounce(search.trim());
  const { data } = useLoad(async () => (needle ? membersApi.list({ search: needle }) : []), [needle]);
  const results = search.trim() ? (data ?? []).slice(0, 6) : [];

  function choose(member: Member | null): void {
    onSelect(member);
    setSearch('');
  }

  if (selected) {
    return (
      <div className="picker-chosen">
        <span>
          <strong>{selected.name}</strong> <span className="muted">{selected.cardNumber}</span>
        </span>
        <button type="button" className="link" onClick={() => choose(null)}>
          Change
        </button>
      </div>
    );
  }
  return (
    <div className="picker">
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={placeholder}
        aria-label="Member"
      />
      {results.length > 0 && (
        <ul className="plain picker-results">
          {results.map((member) => (
            <li key={member.id}>
              <button type="button" onClick={() => choose(member)}>
                {member.name} <span className="muted small">{member.cardNumber}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
