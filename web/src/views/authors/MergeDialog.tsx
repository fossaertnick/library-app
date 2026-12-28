import { useState } from 'react';
import { authorsApi } from '../../api/authors';
import { BaseDialog } from '../../components/BaseDialog';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import type { AuthorDetail } from '../../types/authors';

export function MergeDialog(props: { author: AuthorDetail; onClose: () => void; onSaved: () => void }) {
  const { author } = props;
  const { busy, error, run } = useAction();
  const { data: authors } = useLoad(() => authorsApi.list());
  const [otherId, setOtherId] = useState('');
  const others = authors?.filter((a) => a.id !== author.id) ?? [];

  async function merge(): Promise<void> {
    if (otherId && (await run(() => authorsApi.merge(author.id, Number(otherId))))) props.onSaved();
  }

  return (
    <BaseDialog title="Merge a double author" onClose={props.onClose}>
      <Form onSubmit={merge}>
        <p>All books of the other author move to {author.name}; the other author disappears.</p>
        <label>
          Other author
          <select value={otherId} onChange={(event) => setOtherId(event.target.value)} required>
            <option value="" disabled>
              Choose…
            </option>
            {others.map((other) => (
              <option key={other.id} value={other.id}>
                {other.name} ({other.bookCount})
              </option>
            ))}
          </select>
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className="primary" disabled={busy || !otherId}>
          Merge
        </button>
      </Form>
    </BaseDialog>
  );
}
