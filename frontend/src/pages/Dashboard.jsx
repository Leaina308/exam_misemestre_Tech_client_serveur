import { Link } from 'react-router-dom';
import { useApi } from '../hooks.js';
import { date, money } from '../format.js';

export default function Dashboard() {
  const students = useApi('/students?page=1&per_page=5');
  const courses = useApi('/courses?page=1&per_page=5');

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Tableau de bord</h1>
          <p className="muted">Vue d'ensemble de l'école.</p>
        </div>
      </header>

      <section className="ledger" aria-label="Chiffres clés">
        <Link to="/students" className="ledger-item">
          <span className="ledger-value">{students.meta ? students.meta.total : '–'}</span>
          <span className="ledger-label">étudiants inscrits</span>
        </Link>
        <Link to="/courses" className="ledger-item ledger-accent">
          <span className="ledger-value">{courses.meta ? courses.meta.total : '–'}</span>
          <span className="ledger-label">cours proposés</span>
        </Link>
      </section>

      <div className="two-col">
        <section className="card">
          <div className="card-head">
            <h2>Derniers étudiants</h2>
            <Link to="/students">Voir tout</Link>
          </div>
          {students.error && <p className="alert">{students.error}</p>}
          <ul className="plain-list">
            {(students.data || []).map((s) => (
              <li key={s.id}>
                <span>
                  <strong>{s.name}</strong>
                  <small>{s.email}</small>
                </span>
                <small>{date(s.enrolled_at)}</small>
              </li>
            ))}
            {!students.loading && !students.error && students.data?.length === 0 && (
              <li className="empty">Aucun étudiant pour le moment.</li>
            )}
          </ul>
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Derniers cours</h2>
            <Link to="/courses">Voir tout</Link>
          </div>
          {courses.error && <p className="alert">{courses.error}</p>}
          <ul className="plain-list">
            {(courses.data || []).map((c) => (
              <li key={c.id}>
                <span>
                  <strong>{c.title}</strong>
                  <small>{c.duration_hours} h</small>
                </span>
                <small>{money(c.price)}</small>
              </li>
            ))}
            {!courses.loading && !courses.error && courses.data?.length === 0 && (
              <li className="empty">Aucun cours pour le moment.</li>
            )}
          </ul>
        </section>
      </div>
    </>
  );
}
