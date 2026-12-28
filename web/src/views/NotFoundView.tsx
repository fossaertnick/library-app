import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';

export function NotFoundView() {
  return (
    <>
      <PageHeader title="Page not found" subtitle="This address does not exist." />
      <Link to="/">To the start page</Link>
    </>
  );
}
