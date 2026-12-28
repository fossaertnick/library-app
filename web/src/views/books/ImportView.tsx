import { useState, type ChangeEvent } from 'react';
import { booksApi } from '../../api/books';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Form } from '../../components/Form';
import { PageHeader } from '../../components/PageHeader';
import { useAction } from '../../hooks/useAction';
import { count } from '../../lib/format';
import type { ImportResult } from '../../types/books';

const EXAMPLE = 'title,author,isbn,year,language,genre\nLow Tide,Iris Vane;Tom Reed,,2024,English,Novel';

export function ImportView() {
  const { busy, error, run } = useAction();
  const [csv, setCsv] = useState('');
  const [result, setResult] = useState<ImportResult | null>(null);

  async function readFile(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    if (file) setCsv(await file.text());
  }

  const importBooks = () =>
    run(async () => {
      setResult(null);
      setResult(await booksApi.importCsv(csv));
    });

  return (
    <>
      <PageHeader
        title="Import books"
        subtitle="Add many books at once from a CSV file."
        back={{ to: '/books', label: 'Catalogue' }}
      />
      <Form className="form card" onSubmit={importBooks}>
        <p>
          The first line holds the names of the columns. <strong>title</strong> and <strong>author</strong> are needed;
          put a semicolon between two authors. New authors and genres are added by themselves.
        </p>
        <label>
          File <input type="file" accept=".csv,text/csv" onChange={readFile} />
        </label>
        <label>
          Or paste the lines
          <textarea value={csv} onChange={(event) => setCsv(event.target.value)} rows={8} placeholder={EXAMPLE} />
        </label>
        <ErrorMessage message={error} />
        <div>
          <button type="submit" className="primary" disabled={busy || !csv.trim()}>
            Import
          </button>
        </div>
      </Form>
      {result && (
        <section>
          <p className="notice" role="status">
            {count(result.added, 'book')} added.
          </p>
          {result.skipped.length > 0 && (
            <>
              <h2>{count(result.skipped.length, 'line')} skipped</h2>
              <ul>
                {result.skipped.map((line) => (
                  <li key={line.line}>
                    Line {line.line}: {line.reason}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
    </>
  );
}
