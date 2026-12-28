import { useState } from 'react';
import { reportsApi } from '../../api/library';
import { BarList } from '../../components/BarList';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useLoad } from '../../hooks/useLoad';
import { MonthChart } from './MonthChart';
import { UnusedCopies } from './UnusedCopies';

export function ReportsView() {
  const [months, setMonths] = useState(12);
  const { data: loans, loadError } = useLoad(reportsApi.loans);
  const { data: genres } = useLoad(reportsApi.genres);
  const { data: popular } = useLoad(() => reportsApi.popular(months), [months]);

  const popularBars = (popular ?? []).map((b) => ({ label: b.title, value: b.loans, to: `/books/${b.bookId}` }));
  const genreBars = (genres ?? []).map((g) => ({ label: g.name, value: g.loans, color: g.color }));

  return (
    <>
      <PageHeader title="Reports">
        <a href={reportsApi.loansCsvUrl} className="button" download>
          Download loans (CSV)
        </a>
      </PageHeader>
      <ErrorMessage message={loadError} />

      <h2>Loans per month</h2>
      {loans && <MonthChart months={loans} />}

      <div className="spread">
        <h2>Most popular books</h2>
        <select value={months} onChange={(event) => setMonths(Number(event.target.value))} aria-label="Period">
          <option value={1}>Last month</option>
          <option value={3}>Last 3 months</option>
          <option value={12}>Last 12 months</option>
        </select>
      </div>
      <div className="card">
        <BarList bars={popularBars} />
        {popular?.length === 0 && <p className="muted">Nothing was lent in this period.</p>}
      </div>

      <h2>Loans per genre</h2>
      <div className="card">
        <BarList bars={genreBars} />
      </div>

      <UnusedCopies />
    </>
  );
}
