import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { date, PAYMENT, STATUS } from '../format.js';
import { useToast } from '../components/Toast.jsx';
import Modal from '../components/Modal.jsx';
import Field from '../components/Field.jsx';
import Pagination from '../components/Pagination.jsx';

const PER_PAGE = 10;

export default function Enrollments() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [payment, setPayment] = useState('');
  useEffect(() => setPage(1), [status, payment]);

  const params = new URLSearchParams({ page, per_page: PER_PAGE });
  if (status) params.set('status', status);
  if (payment) params.set('payment_status', payment);
  const { data, meta, loading, error, reload } = useApi(`/enrollments?${params}`);

  // Listes pour le formulaire (les 100 premiers suffisent pour cet exercice)
  const students = useApi('/students?page=1&per_page=100');
  const courses = useApi('/courses?page=1&per_page=100');

  const [showForm, setShowForm] = useState(false);

  function saved() {
    setShowForm(false);
    toast('Inscription créée');
    reload();
  }

  async function complete(enrollment) {
    try {
      await api(`/enrollments/${enrollment.id}/complete`, { method: 'PATCH' });
      toast('Inscription terminée');
      reload();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Inscriptions</h1>
          <p className="muted">Qui suit quel cours, et où en est le paiement.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Inscrire un étudiant
        </button>
      </header>

      <div className="toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filtrer par statut">
          <option value="">Tous les statuts</option>
          {Object.entries(STATUS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select value={payment} onChange={(e) => setPayment(e.target.value)} aria-label="Filtrer par paiement">
          <option value="">Tous les paiements</option>
          {Object.entries(PAYMENT).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Étudiant</th>
              <th>Cours</th>
              <th>Statut</th>
              <th>Paiement</th>
              <th>Date</th>
              <th className="col-actions">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className={loading ? 'is-loading' : ''}>
            {(data || []).map((en) => (
              <tr key={en.id}>
                <td>
                  <strong>{en.student_name ?? `Étudiant n° ${en.student_id}`}</strong>
                </td>
                <td>{en.course_title ?? `Cours n° ${en.course_id}`}</td>
                <td>
                  <span className={`badge badge-${en.status}`}>{STATUS[en.status] ?? en.status}</span>
                </td>
                <td>
                  <span className={`badge badge-${en.payment_status}`}>
                    {PAYMENT[en.payment_status] ?? en.payment_status}
                  </span>
                </td>
                <td>{date(en.created_at)}</td>
                <td className="col-actions">
                  <button
                    className="btn btn-ghost btn-sm"
                    disabled={en.status === 'completed'}
                    onClick={() => complete(en)}
                  >
                    Terminer
                  </button>
                </td>
              </tr>
            ))}
            {!loading && !error && data?.length === 0 && (
              <tr>
                <td colSpan="6" className="empty">
                  {status || payment ? 'Aucune inscription pour ces filtres.' : 'Aucune inscription. Créez la première.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination meta={meta} onPage={setPage} />

      {showForm && (
        <EnrollmentForm
          students={students.data || []}
          courses={courses.data || []}
          onClose={() => setShowForm(false)}
          onSaved={saved}
        />
      )}
    </>
  );
}

function EnrollmentForm({ students, courses, onClose, onSaved }) {
  const [v, setV] = useState({ student_id: '', course_id: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setV({ ...v, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage('');
    try {
      await api('/enrollments', {
        method: 'POST',
        body: {
          student_id: v.student_id === '' ? null : Number(v.student_id),
          course_id: v.course_id === '' ? null : Number(v.course_id),
        },
      });
      onSaved();
    } catch (err) {
      if (err.status === 422) setErrors(err.errors || {});
      // 409 : cet étudiant est déjà inscrit à ce cours
      setMessage(err.status === 422 ? '' : err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title="Nouvelle inscription" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {message && <div className="alert">{message}</div>}
        <Field label="Étudiant" error={errors.student_id}>
          <select value={v.student_id} onChange={set('student_id')} autoFocus>
            <option value="">Choisir un étudiant</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Cours" error={errors.course_id}>
          <select value={v.course_id} onChange={set('course_id')}>
            <option value="">Choisir un cours</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </Field>
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Annuler
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Enregistrement…' : 'Inscrire'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
