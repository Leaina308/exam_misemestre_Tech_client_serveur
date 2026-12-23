import { useState } from 'react';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { date } from '../format.js';
import { useToast } from '../components/Toast.jsx';
import Modal from '../components/Modal.jsx';
import Field from '../components/Field.jsx';
import Pagination from '../components/Pagination.jsx';

const PER_PAGE = 10;

export default function Instructors() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useApi(`/instructors?page=${page}&per_page=${PER_PAGE}`);
  const [showForm, setShowForm] = useState(false);

  function saved() {
    setShowForm(false);
    toast('Formateur créé');
    reload();
  }

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Formateurs</h1>
          <p className="muted">Les formateurs qui animent les cours.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Ajouter un formateur
        </button>
      </header>

      {error && <div className="alert">{error}</div>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>N°</th>
              <th>Nom</th>
              <th>Email</th>
              <th>Spécialité</th>
              <th>Ajouté le</th>
            </tr>
          </thead>
          <tbody className={loading ? 'is-loading' : ''}>
            {(data || []).map((i) => (
              <tr key={i.id}>
                <td>{i.id}</td>
                <td>
                  <strong>{i.name}</strong>
                </td>
                <td>{i.email}</td>
                <td>{i.specialty}</td>
                <td>{date(i.created_at)}</td>
              </tr>
            ))}
            {!loading && !error && data?.length === 0 && (
              <tr>
                <td colSpan="5" className="empty">
                  Aucun formateur. Ajoutez le premier.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination meta={meta} onPage={setPage} />

      {showForm && <InstructorForm onClose={() => setShowForm(false)} onSaved={saved} />}
    </>
  );
}

function InstructorForm({ onClose, onSaved }) {
  const [v, setV] = useState({ name: '', email: '', specialty: '' });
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
      await api('/instructors', {
        method: 'POST',
        body: { name: v.name.trim(), email: v.email.trim(), specialty: v.specialty.trim() },
      });
      onSaved();
    } catch (err) {
      if (err.status === 422) setErrors(err.errors || {});
      setMessage(err.status === 422 ? '' : err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title="Nouveau formateur" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {message && <div className="alert">{message}</div>}
        <Field label="Nom complet" error={errors.name}>
          <input value={v.name} onChange={set('name')} autoFocus />
        </Field>
        <Field label="Adresse email" error={errors.email}>
          <input type="email" value={v.email} onChange={set('email')} />
        </Field>
        <Field label="Spécialité" error={errors.specialty}>
          <input value={v.specialty} onChange={set('specialty')} />
        </Field>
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
