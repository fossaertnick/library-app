import { useState } from 'react';
import { suggestionsApi } from '../../api/purchasing';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { TabBar } from '../../components/TabBar';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { count } from '../../lib/format';
import type { Suggestion, SuggestionStatus } from '../../types/purchasing';
import { ApproveDialog } from './ApproveDialog';
import { SuggestDialog } from './SuggestDialog';
import { VoteDialog } from './VoteDialog';

const TABS: { value: SuggestionStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'approved', label: 'Approved' },
  { value: 'declined', label: 'Declined' },
];

export function SuggestionsView() {
  const { busy, error, run } = useAction();
  const [status, setStatus] = useState<SuggestionStatus>('open');
  const { data: suggestions, loadError, reload } = useLoad(() => suggestionsApi.list(status), [status]);
  const [suggesting, setSuggesting] = useState(false);
  const [approving, setApproving] = useState<Suggestion | null>(null);
  const [voting, setVoting] = useState<Suggestion | null>(null);

  function close(): void {
    setSuggesting(false);
    setApproving(null);
    setVoting(null);
  }

  function saved(): void {
    close();
    void reload();
  }

  async function decline(suggestion: Suggestion): Promise<void> {
    const answer = prompt(`Why does the library not buy "${suggestion.title}"?`)?.trim();
    if (!answer) return;
    await run(async () => {
      await suggestionsApi.decline(suggestion.id, answer);
      await reload();
    });
  }

  return (
    <>
      <PageHeader title="Suggestions" subtitle="Books members would like us to buy.">
        <button type="button" className="primary" onClick={() => setSuggesting(true)}>
          Suggest a book
        </button>
      </PageHeader>
      <TabBar tabs={TABS} active={status} onChange={setStatus} />
      <ErrorMessage message={error || loadError} />
      {suggestions?.map((suggestion) => (
        <article key={suggestion.id} className="card">
          <div className="spread">
            <h3>
              {suggestion.title} <span className="muted">by {suggestion.author}</span>
            </h3>
            <strong>{count(suggestion.votes.length, 'vote')}</strong>
          </div>
          {suggestion.reason && <p>{suggestion.reason}</p>}
          {suggestion.answer && <p className="muted">Answer: {suggestion.answer}</p>}
          <div className="spread">
            <span className="muted small">Suggested by {suggestion.memberName}</span>
            {suggestion.status === 'open' && (
              <span className="row">
                <button type="button" onClick={() => setVoting(suggestion)}>
                  Vote
                </button>
                <button type="button" disabled={busy} onClick={() => decline(suggestion)}>
                  Decline
                </button>
                <button type="button" className="primary" onClick={() => setApproving(suggestion)}>
                  Approve
                </button>
              </span>
            )}
          </div>
        </article>
      ))}
      {suggestions?.length === 0 && <EmptyState>No suggestions here.</EmptyState>}
      {suggesting && <SuggestDialog onClose={close} onSaved={saved} />}
      {approving && <ApproveDialog suggestion={approving} onClose={close} onSaved={saved} />}
      {voting && <VoteDialog suggestion={voting} onClose={close} onSaved={saved} />}
    </>
  );
}
