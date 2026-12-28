import { Link } from 'react-router-dom';

export interface Bar {
  label: string;
  value: number;
  color?: string;
  to?: string;
}

export function BarList({ bars }: { bars: Bar[] }) {
  const highest = Math.max(1, ...bars.map((bar) => bar.value));
  return (
    <ul className="plain bar-list">
      {bars.map((bar) => (
        <li key={bar.label}>
          {bar.to ? <Link to={bar.to}>{bar.label}</Link> : <span>{bar.label}</span>}
          <span className="track">
            <span className="fill" style={{ width: `${(bar.value / highest) * 100}%`, background: bar.color }} />
          </span>
          <span className="value">{bar.value}</span>
        </li>
      ))}
    </ul>
  );
}
