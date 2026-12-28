import { month } from '../../lib/format';
import type { MonthReport } from '../../types/library';

export function MonthChart({ months }: { months: MonthReport[] }) {
  const highest = Math.max(1, ...months.flatMap((m) => [m.loans, m.returns]));
  const height = (value: number) => ({ height: `${(value / highest) * 100}%` });

  return (
    <figure className="card month-chart">
      <div className="chart">
        {months.map((row) => (
          <div key={row.month} className="month">
            <div className="bars">
              <span className="loans" style={height(row.loans)} title={`${row.loans} loans`} />
              <span className="returns" style={height(row.returns)} title={`${row.returns} returns`} />
            </div>
            <span className="muted small">{month(row.month)}</span>
          </div>
        ))}
      </div>
      <figcaption className="small">
        <span className="key loans" /> Loans <span className="key returns" /> Returns
      </figcaption>
    </figure>
  );
}
