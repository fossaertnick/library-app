import { useState } from 'react';
import { stocktakesApi } from '../../api/shelves';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { useLoad } from '../../hooks/useLoad';
import { useRouteId } from '../../hooks/useRouteId';
import { count, day } from '../../lib/format';
import { ScanField } from '../desk/ScanField';
import { CheckedList } from './CheckedList';

export function StocktakeView() {
  const id = useRouteId();
  const { busy, error, run } = useAction();
  const { data: check, setData: setCheck, loadError } = useLoad(() => stocktakesApi.get(id));
  const [reportMissing, setReportMissing] = useState(false);

  if (!check) return <ErrorMessage message={loadError} />;
  const isOpen = check.finishedOn === null;
  const missing = check.missing.length;

  const scan = (barcode: string) => run(async () => setCheck(await stocktakesApi.scan(id, barcode)));

  async function finish(): Promise<void> {
    if (reportMissing && !confirm(`Report ${count(missing, 'copy', 'copies')} as lost?`)) return;
    await run(async () => setCheck(await stocktakesApi.finish(id, reportMissing)));
  }

  return (
    <>
      <PageHeader
        title={`Check of shelf ${check.shelfCode}`}
        subtitle={isOpen ? 'Scan every book that stands on the shelf.' : `Finished on ${day(check.finishedOn)}`}
        back={{ to: '/stocktakes', label: 'Shelf checks' }}
      />
      {isOpen && <ScanField label="Scan or type a barcode" button="Scan" disabled={busy} onScan={scan} />}
      <ErrorMessage message={error || loadError} />
      <CheckedList title="Found" copies={check.found} />
      <CheckedList title="On the wrong shelf" copies={check.misplaced} />
      <CheckedList title="Not scanned" copies={check.missing} />
      {isOpen && (
        <div className="row space-above">
          <label>
            <input
              type="checkbox"
              checked={reportMissing}
              onChange={(event) => setReportMissing(event.target.checked)}
            />{' '}
            Report the books that were not scanned as lost
          </label>
          <button type="button" className="primary" disabled={busy} onClick={finish}>
            Finish
          </button>
        </div>
      )}
    </>
  );
}
