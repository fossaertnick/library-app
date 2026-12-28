import { Link } from 'react-router-dom';
import { libraryApi } from '../../api/library';
import { ErrorMessage } from '../../components/ErrorMessage';
import { PageHeader } from '../../components/PageHeader';
import { useLoad } from '../../hooks/useLoad';
import { day } from '../../lib/format';
import type { Dashboard } from '../../types/library';
import { NewsList } from './NewsList';
import { StatTile } from './StatTile';

/** The things that wait for somebody of the staff; what is at zero stays away. */
const tasksOf = (d: Dashboard) =>
  [
    { count: d.late, text: 'Late loans', to: '/loans?late=1' },
    { count: d.readyHolds, text: 'Books to collect at the desk', to: '/holds' },
    { count: d.pendingReviews, text: 'Reviews to read', to: '/reviews' },
    { count: d.openSuggestions, text: 'Suggestions to answer', to: '/suggestions' },
    { count: d.openOrders, text: 'Orders on their way', to: '/orders' },
    { count: d.expiringMembers, text: 'Memberships that end within 30 days', to: '/members' },
  ].filter((task) => task.count > 0);

export function DashboardView() {
  const { data, loadError } = useLoad(libraryApi.dashboard);
  if (!data) return <ErrorMessage message={loadError} />;
  const tasks = tasksOf(data);

  return (
    <>
      <PageHeader title={data.libraryName} subtitle={`${day(data.date)}${data.isClosed ? ' · closed today' : ''}`}>
        <Link to="/desk" className="button primary">
          Open the desk
        </Link>
      </PageHeader>

      <div className="tiles">
        <StatTile label="Lent today" value={data.lentToday} />
        <StatTile label="Returned today" value={data.returnedToday} />
        <StatTile label="Books on loan" value={data.openLoans} />
        <StatTile label="Due today" value={data.dueToday} />
        <StatTile label="Late" value={data.late} alert={data.late > 0} />
      </div>

      <div className="columns">
        <section>
          <h2>To do</h2>
          <ul className="plain card">
            {tasks.map((task) => (
              <li key={task.to}>
                <Link to={task.to}>
                  {task.text}: <strong>{task.count}</strong>
                </Link>
              </li>
            ))}
            {tasks.length === 0 && <li className="muted">Everything is done.</li>}
          </ul>

          <h2>Next events</h2>
          <ul className="plain card">
            {data.nextEvents.map((event) => (
              <li key={event.id}>
                <Link to={`/events/${event.id}`}>{event.title}</Link>
                <span className="muted small">
                  {' '}
                  {day(event.date)}, {event.start} · {event.registeredCount}/{event.capacity}
                </span>
              </li>
            ))}
            {data.nextEvents.length === 0 && <li className="muted">No events planned.</li>}
          </ul>
        </section>
        <NewsList announcements={data.announcements} />
      </div>
    </>
  );
}
