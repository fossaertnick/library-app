import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  title: string;
  subtitle?: string;
  back?: { to: string; label: string };
  children?: ReactNode;
}

export function PageHeader({ title, subtitle, back, children }: Props) {
  return (
    <header className="page-header">
      {back && (
        <Link to={back.to} className="small">
          ← {back.label}
        </Link>
      )}
      <div className="spread">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
        <div className="row">{children}</div>
      </div>
    </header>
  );
}
