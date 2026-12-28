import { copiesApi } from '../../api/books';
import { reportsApi } from '../../api/library';
import { ErrorMessage } from '../../components/ErrorMessage';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { day } from '../../lib/format';
import type { UnusedCopy } from '../../types/library';

export function UnusedCopies() {
  const { busy, error, run } = useAction();
  const { data: copies, loadError, reload } = useLoad(reportsApi.unused);

  async function withdraw(copy: UnusedCopy): Promise<void> {
    if (!confirm(`Take ${copy.barcode} (${copy.title}) out of the collection for good?`)) return;
    await run(async () => {
      await copiesApi.withdraw(copy.copyId);
      await reload();
    });
  }

  return (
    <>
      <h2>Not lent for a year</h2>
      <ErrorMessage message={error || loadError} />
      {copies?.length === 0 && <p className="muted">Every copy was lent in the last year.</p>}
      {copies && copies.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Book</th>
              <th>Barcode</th>
              <th>Last loan</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {copies.map((copy) => (
              <tr key={copy.copyId}>
                <td>{copy.title}</td>
                <td>{copy.barcode}</td>
                <td>{copy.lastLoan ? day(copy.lastLoan) : 'Never'}</td>
                <td className="actions">
                  <button type="button" disabled={busy} onClick={() => withdraw(copy)}>
                    Withdraw
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
