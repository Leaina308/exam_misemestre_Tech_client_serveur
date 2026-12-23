import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useApi, useDebounce } from '../hooks.js';
import { money } from '../format.js';
import { useToast } from '../components/Toast.jsx';
import Modal from '../components/Modal.jsx';
import Field from '../components/Field.jsx';
import Pagination from '../components/Pagination.jsx';

const PER_PAGE = 10;

const SORTS = {
  recent: { label: 'Ordre de création', query: {} },
  price_asc: { label: 'Prix croissant', query: { sort: 'price', direction: 'asc' } },
  price_desc: { label: 'Prix décroissant', query: { sort: 'price', direction: 'desc' } },
};

export default function Courses() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('recent');
  const [instructor, setInstructor] = useState('');
  const instructorQ = useDebounce(instructor);
  useEffect(() => setPage(1), [sort, instructorQ]);

  const params = new URLSearchParams({ page, per_page: PER_PAGE, ...SORTS[sort].query });
  if (instructorQ.trim()) params.set('instructor_id', instructorQ.trim());
  const { data, meta, loading, error, reload } = useApi(`/courses?${params}`);

  // Liste des formateurs (filtre, formulaire, affichage du nom)
  const instructorsApi = useApi('/instructors?page=1&per_page=100');
  const instructors = instructorsApi.data || [];
  const names = Object.fromEntries(instructors.map((i) => [i.id, i.name]));

  const [form, setForm] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  function saved(message) {
    setForm(null);
    toast(message);
    reload();
  }

  async function remove() {
    try {
      await api(`/courses/${toDelete.id}`, { method: 'DELETE' });
      toast('Cours supprimé');
      setToDelete(null);
      if (data.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      // 422 : des inscriptions actives bloquent la suppression
      toast(err.message, 'error');
      setToDelete(null);
    }
  }

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Cours</h1>
          <p className="muted">Le catalogue des formations proposées.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setForm({ course: null })}>
          Ajouter un cours
        </button>
      </header>

      <div className="toolbar">
        <select
          value={instructor}
          onChange={(e) => setInstructor(e.target.value)}
          aria-label="Filtrer par formateur"
        >
          <option value="">Tous les formateurs</option>
          {instructors.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Trier les cours">
          {Object.entries(SORTS).map(([key, s]) => (
            <option key={key} value={key}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Titre</th>
              <th className="num">Prix</th>
              <th className="num">Durée</th>
              <th>Formateur</th>
              <th className="col-actions">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className={loading ? 'is-loading' : ''}>
            {(data || []).map((c) => (
              <tr key={c.id}>
                <td>
                  <button className="link-btn" onClick={() => setDetailId(c.id)}>
                    {c.title}
                  </button>
                </td>
                <td className="num">{money(c.price)}</td>
                <td className="num">{c.duration_hours} h</td>
                <td>{names[c.instructor_id] ?? `n° ${c.instructor_id}`}</td>
                <td className="col-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => setForm({ course: c })}>
                    Modifier
                  </button>
                  <button className="btn btn-ghost btn-sm btn-danger" onClick={() => setToDelete(c)}>
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
            {!loading && !error && data?.length === 0 && (
              <tr>
                <td colSpan="5" className="empty">
                  {instructorQ ? 'Aucun cours pour ce formateur.' : 'Aucun cours. Ajoutez le premier.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination meta={meta} onPage={setPage} />

      {form && (
        <CourseForm
          course={form.course}
          instructors={instructors}
          onClose={() => setForm(null)}
          onSaved={saved}
        />
      )}
      {detailId && <CourseDetail id={detailId} onClose={() => setDetailId(null)} />}
      {toDelete && (
        <Modal title="Supprimer le cours" onClose={() => setToDelete(null)}>
          <p>
            Supprimer <strong>{toDelete.title}</strong> ? Un cours qui a des inscriptions actives ne peut pas être
            supprimé.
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

function CourseForm({ course, instructors, onClose, onSaved }) {
  const [v, setV] = useState({
    title: course?.title ?? '',
    description: course?.description ?? '',
    price: course?.price ?? '',
    duration_hours: course?.duration_hours ?? '',
    instructor_id: course?.instructor_id ?? '',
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
      title: v.title.trim(),
      description: v.description.trim() || null,
      price: v.price === '' ? null : Number(v.price),
      duration_hours: v.duration_hours === '' ? null : Number(v.duration_hours),
      instructor_id: v.instructor_id === '' ? null : Number(v.instructor_id),
    };
    try {
      if (course) await api(`/courses/${course.id}`, { method: 'PUT', body });
      else await api('/courses', { method: 'POST', body });
      onSaved(course ? 'Cours modifié' : 'Cours créé');
    } catch (err) {
      if (err.status === 422) setErrors(err.errors || {});
      setMessage(err.status === 422 ? '' : err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={course ? 'Modifier le cours' : 'Nouveau cours'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {message && <div className="alert">{message}</div>}
        <Field label="Titre" error={errors.title}>
          <input value={v.title} onChange={set('title')} autoFocus />
        </Field>
        <Field label="Description" error={errors.description}>
          <textarea rows="3" value={v.description} onChange={set('description')} />
        </Field>
        <div className="grid-2">
          <Field label="Prix (Ar)" error={errors.price}>
            <input type="number" min="0" step="any" value={v.price} onChange={set('price')} />
          </Field>
          <Field label="Durée (heures)" error={errors.duration_hours}>
            <input type="number" min="1" step="1" value={v.duration_hours} onChange={set('duration_hours')} />
          </Field>
        </div>
        <Field label="Formateur" error={errors.instructor_id}>
          <select value={v.instructor_id} onChange={set('instructor_id')}>
            <option value="">Choisir un formateur</option>
            {instructors.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name} ({i.specialty})
              </option>
            ))}
          </select>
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

function CourseDetail({ id, onClose }) {
  const { data: c, loading, error } = useApi(`/courses/${id}`);

  return (
    <Modal side title="Fiche du cours" onClose={onClose}>
      {loading && <p className="muted">Chargement…</p>}
      {error && <div className="alert">{error}</div>}
      {c && (
        <>
          <h3 className="detail-name">{c.title}</h3>
          <p className="detail-desc">{c.description || 'Aucune description.'}</p>
          <dl className="facts">
            <dt>Prix</dt>
            <dd>{money(c.price)}</dd>
            <dt>Durée</dt>
            <dd>{c.duration_hours} h</dd>
            <dt>Inscriptions</dt>
            <dd>{c.enrollments_count}</dd>
          </dl>

          <h4 className="detail-sub">Formateur</h4>
          {c.instructor ? (
            <dl className="facts">
              <dt>Nom</dt>
              <dd>{c.instructor.name}</dd>
              <dt>Email</dt>
              <dd>{c.instructor.email}</dd>
              <dt>Spécialité</dt>
              <dd>{c.instructor.specialty}</dd>
            </dl>
          ) : (
            <p className="muted">Formateur introuvable.</p>
          )}
        </>
      )}
    </Modal>
  );
}
