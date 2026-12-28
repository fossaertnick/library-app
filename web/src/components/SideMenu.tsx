import { Link, NavLink } from 'react-router-dom';

const GROUPS = [
  {
    title: 'Lending',
    links: [
      { to: '/desk', label: 'Desk' },
      { to: '/loans', label: 'Loans' },
      { to: '/holds', label: 'Holds' },
      { to: '/partner-loans', label: 'Other libraries' },
    ],
  },
  {
    title: 'Collection',
    links: [
      { to: '/books', label: 'Catalogue' },
      { to: '/authors', label: 'Authors' },
      { to: '/genres', label: 'Genres' },
      { to: '/shelves', label: 'Shelves' },
      { to: '/stocktakes', label: 'Shelf checks' },
      { to: '/lists', label: 'Reading lists' },
      { to: '/reviews', label: 'Reviews' },
    ],
  },
  {
    title: 'People',
    links: [
      { to: '/members', label: 'Members' },
      { to: '/fines', label: 'Fines' },
      { to: '/messages', label: 'Messages' },
      { to: '/events', label: 'Events' },
      { to: '/clubs', label: 'Book clubs' },
      { to: '/announcements', label: 'Announcements' },
    ],
  },
  {
    title: 'Buying',
    links: [
      { to: '/suggestions', label: 'Suggestions' },
      { to: '/orders', label: 'Orders' },
      { to: '/suppliers', label: 'Suppliers' },
    ],
  },
  {
    title: 'Library',
    links: [
      { to: '/reports', label: 'Reports' },
      { to: '/activity', label: 'Activity' },
      { to: '/opening-hours', label: 'Opening hours' },
      { to: '/settings', label: 'Settings' },
    ],
  },
];

export function SideMenu() {
  return (
    <nav className="menu">
      <Link to="/" className="brand">
        📚 Riverside Library
      </Link>
      {GROUPS.map((group) => (
        <section key={group.title}>
          <h2>{group.title}</h2>
          {group.links.map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </section>
      ))}
    </nav>
  );
}
