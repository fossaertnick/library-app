import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clubsApi } from '../../api/clubs';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useLoad } from '../../hooks/useLoad';
import { day } from '../../lib/format';
import { ClubDialog } from './ClubDialog';

export function ClubsView() {
  const navigate = useNavigate();
  const { data: clubs, loadError } = useLoad(clubsApi.list);
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader title="Book clubs" subtitle="Members who read the same book and meet to talk about it.">
        <button type="button" className="primary" onClick={() => setAdding(true)}>
          Start a club
        </button>
      </PageHeader>
      <ErrorMessage message={loadError} />
      <div className="grid">
        {clubs?.map((club) => (
          <Link key={club.id} to={`/clubs/${club.id}`} className="card">
            <h3>{club.name}</h3>
            <p className="muted small">
              {club.memberCount} of {club.maxMembers} members
            </p>
            {club.next ? (
              <p>
                Reads <strong>{club.next.title}</strong> for {day(club.next.date)}
              </p>
            ) : (
              <p className="muted">No meeting planned</p>
            )}
          </Link>
        ))}
      </div>
      {clubs?.length === 0 && <EmptyState>There are no book clubs yet.</EmptyState>}
      {adding && <ClubDialog onClose={() => setAdding(false)} onSaved={(id) => navigate(`/clubs/${id}`)} />}
    </>
  );
}
