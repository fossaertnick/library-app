import { useState } from 'react';
import { copiesApi } from '../../api/books';
import { EmptyState } from '../../components/EmptyState';
import { ErrorMessage } from '../../components/ErrorMessage';
import { LabelOptions } from '../../components/LabelOptions';
import { StatusBadge, type Tone } from '../../components/StatusBadge';
import { useAction } from '../../hooks/useAction';
import { day } from '../../lib/format';
import {
  CONDITION_LABELS,
  COPY_STATUS_LABELS,
  type Condition,
  type CopyOfBook,
  type CopyStatus,
} from '../../types/books';
import { AddCopiesDialog } from './AddCopiesDialog';
import { MoveCopyDialog } from './MoveCopyDialog';

const TONES: Record<CopyStatus, Tone> = {
  available: 'good',
  'on-loan': 'warning',
  'on-hold': 'warning',
  lost: 'bad',
  withdrawn: 'neutral',
};

const lostQuestion = (copy: CopyOfBook): string =>
  copy.status === 'on-loan'
    ? `Report ${copy.barcode} as lost? The loan ends and the member pays the price of the book.`
    : `Report ${copy.barcode} as lost?`;

export function CopyTable(props: { bookId: number; copies: CopyOfBook[]; onChanged: () => void }) {
  const { bookId, copies, onChanged } = props;
  const { busy, error, run } = useAction();
  const [adding, setAdding] = useState(false);
  const [moving, setMoving] = useState<CopyOfBook | null>(null);

  async function change(action: () => Promise<unknown>, question?: string): Promise<void> {
    if (question && !confirm(question)) return;
    if (await run(action)) onChanged();
  }

  function saved(): void {
    setAdding(false);
    setMoving(null);
    onChanged();
  }

  return (
    <>
      <div className="spread">
        <h2>Copies</h2>
        <button type="button" onClick={() => setAdding(true)}>
          Add copies
        </button>
      </div>
      <ErrorMessage message={error} />
      {copies.length === 0 && <EmptyState>The library has no copies of this book yet.</EmptyState>}
      {copies.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Barcode</th>
              <th>Status</th>
              <th>Shelf</th>
              <th>Condition</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {copies.map((copy) => (
              <tr key={copy.id}>
                <td>{copy.barcode}</td>
                <td>
                  <StatusBadge tone={TONES[copy.status]}>{COPY_STATUS_LABELS[copy.status]}</StatusBadge>
                  {copy.dueOn && <span className="muted small"> until {day(copy.dueOn)}</span>}
                </td>
                <td>{copy.shelf ?? '–'}</td>
                <td>
                  <select
                    value={copy.condition}
                    disabled={busy}
                    aria-label="Condition"
                    onChange={(event) => change(() => copiesApi.setCondition(copy.id, event.target.value as Condition))}
                  >
                    <LabelOptions labels={CONDITION_LABELS} />
                  </select>
                </td>
                <td className="actions">
                  {copy.status === 'lost' && (
                    <button type="button" disabled={busy} onClick={() => change(() => copiesApi.found(copy.id))}>
                      Found
                    </button>
                  )}
                  {copy.status !== 'lost' && copy.status !== 'withdrawn' && (
                    <button type="button" onClick={() => setMoving(copy)}>
                      Move
                    </button>
                  )}
                  {(copy.status === 'available' || copy.status === 'on-loan') && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => change(() => copiesApi.lost(copy.id), lostQuestion(copy))}
                    >
                      Lost
                    </button>
                  )}
                  {copy.status === 'available' && (
                    <button
                      type="button"
                      className="danger"
                      disabled={busy}
                      onClick={() =>
                        change(
                          () => copiesApi.withdraw(copy.id),
                          `Take ${copy.barcode} out of the collection for good?`,
                        )
                      }
                    >
                      Withdraw
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {adding && <AddCopiesDialog bookId={bookId} onClose={() => setAdding(false)} onSaved={saved} />}
      {moving && <MoveCopyDialog copy={moving} onClose={() => setMoving(null)} onSaved={saved} />}
    </>
  );
}
