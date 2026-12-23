import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/', label: 'Tableau de bord', end: true },
  { to: '/students', label: 'Étudiants' },
  { to: '/courses', label: 'Cours' },
  { to: '/instructors', label: 'Formateurs' },
  { to: '/enrollments', label: 'Inscriptions' },
];

export default function Layout() {
  const { logout } = useAuth();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <img className="brand-logo" src="/logo.jpeg" alt="" />
          <span className="brand-name">SchoolFormation</span>
        </div>

        <nav className="nav" aria-label="Navigation principale">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className="nav-link">
              {l.label}
            </NavLink>
          ))}
        </nav>

        <button className="nav-logout" onClick={logout}>
          Se déconnecter
        </button>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
