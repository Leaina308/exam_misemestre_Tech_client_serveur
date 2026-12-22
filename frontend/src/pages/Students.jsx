import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useApi, useDebounce } from '../hooks.js';
import { date, dateInput, PAYMENT, STATUS } from '../format.js';
import { useToast } from '../components/Toast.jsx';
import Modal from '../components/Modal.jsx';
import Field from '../components/Field.jsx';
import Pagination from '../components/Pagination.jsx';

const PER_PAGE = 10;

export default function Students() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const q = useDebounce(search);
  useEffect(() => setPage(1), [q]);

  const params = new URLSearchParams({ page, per_page: PER_PAGE });
  if (q.trim()) params.set('name', q.trim());
  const { data, meta, loading, error, reload } = useApi(`/students?${params}`);

  const [form, setForm] = useState(null); // { student } : null = fermé, student null = création
  const [detailId, setDetailId] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  function saved(message) {
    setForm(null);
    toast(message);
    reload();
  }

  async function remove() {
    try {
      await api(`/students/${toDelete.id}`, { method: 'DELETE' });
      toast('Étudiant supprimé');
      setToDelete(null);
      if (data.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      toast(err.message, 'error');
      setToDelete(null);
    }
  }

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Étudiants</h1>
          <p className="muted">Gérez les étudiants inscrits à l'école.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setForm({ student: null })}>
          Ajouter un étudiant
        </button>
      </header>

      <div className="toolbar">
        <input
          type="search"
          className="search"
          placeholder="Rechercher par nom"
          aria-label="Rechercher par nom"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Inscrit le</th>
              <th className="col-actions">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className={loading ? 'is-loading' : ''}>
            {(data || []).map((s) => (
              <tr key={s.id}>
                <td>
                  <button className="link-btn" onClick={() => setDetailId(s.id)}>
                    {s.name}
                  </button>
                </td>
                <td>{s.email}</td>
                <td>{s.phone || '—'}</td>
                <td>{date(s.enrolled_at)}</td>
                <td className="col-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => setForm({ student: s })}>
                    Modifier
                  </button>
                  <button className="btn btn-ghost btn-sm btn-danger" onClick={() => setToDelete(s)}>
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
            {!loading && !error && data?.length === 0 && (
              <tr>
                <td colSpan="5" className="empty">
                  {q ? 'Aucun étudiant ne correspond à cette recherche.' : 'Aucun étudiant. Ajoutez le premier.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination meta={meta} onPage={setPage} />

      {form && <StudentForm student={form.student} onClose={() => setForm(null)} onSaved={saved} />}
      {detailId && <StudentDetail id={detailId} onClose={() => setDetailId(null)} />}
      {toDelete && (
        <Modal title="Supprimer l'étudiant" onClose={() => setToDelete(null)}>
          <p>
            Supprimer <strong>{toDelete.name}</strong> ? Cette action est définitive.
          </p>
          <div className="form-actions">
            <button className="btn btn-ghost" onClick={() => setToDelete(null)}>
              Annuler
            </button>
            <button className="btn btn-primary" onClick={remove}>
              Supprimer
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

function StudentForm({ student, onClose, onSaved }) {
  const [v, setV] = useState({
    name: student?.name ?? '',
    email: student?.email ?? '',
    phone: student?.phone ?? '',
    enrolled_at: dateInput(student?.enrolled_at),
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setV({ ...v, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage('');
    const body = {
      name: v.name.trim(),
      email: v.email.trim(),
      phone: v.phone.trim() || null,
      enrolled_at: v.enrolled_at || null,
    };
    try {
      if (student) await api(`/students/${student.id}`, { method: 'PUT', body });
      else await api('/students', { method: 'POST', body });
      onSaved(student ? 'Étudiant modifié' : 'Étudiant créé');
    } catch (err) {
      if (err.status === 422) setErrors(err.errors || {});
      setMessage(err.status === 422 ? '' : err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={student ? "Modifier l'étudiant" : 'Nouvel étudiant'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {message && <div className="alert">{message}</div>}
        <Field label="Nom complet" error={errors.name}>
          <input value={v.name} onChange={set('name')} autoFocus />
        </Field>
        <Field label="Adresse email" error={errors.email}>
          <input type="email" value={v.email} onChange={set('email')} />
        </Field>
        <div className="grid-2">
          <Field label="Téléphone" error={errors.phone}>
            <input value={v.phone} onChange={set('phone')} />
          </Field>
          <Field label="Date d'inscription" error={errors.enrolled_at}>
            <input type="date" value={v.enrolled_at} onChange={set('enrolled_at')} />
          </Field>
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Annuler
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function StudentDetail({ id, onClose }) {
  const { data: s, loading, error } = useApi(`/students/${id}`);

  return (
    <Modal side title="Fiche étudiant" onClose={onClose}>
      {loading && <p className="muted">Chargement…</p>}
      {error && <div className="alert">{error}</div>}
      {s && (
        <>
          <h3 className="detail-name">{s.name}</h3>
          <dl className="facts">
            <dt>Email</dt>
            <dd>{s.email}</dd>
            <dt>Téléphone</dt>
            <dd>{s.phone || '—'}</dd>
            <dt>Inscrit le</dt>
            <dd>{date(s.enrolled_at)}</dd>
          </dl>

          <h4 className="detail-sub">Inscriptions ({s.enrollments.length})</h4>
          {s.enrollments.length === 0 ? (
            <p className="muted">Cet étudiant n'est inscrit à aucun cours.</p>
          ) : (
            <ul className="plain-list">
              {s.enrollments.map((en) => (
                <li key={en.id}>
                  <span>
                    <strong>Cours n° {en.course_id}</strong>
                    <small>{date(en.created_at)}</small>
                  </span>
                  <span className="badges">
                    <span className={`badge badge-${en.status}`}>{STATUS[en.status] ?? en.status}</span>
                    <span className={`badge badge-${en.payment_status}`}>
                      {PAYMENT[en.payment_status] ?? en.payment_status}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Modal>
  );
}
