import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import Field from '../components/Field.jsx';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage('');
    try {
      await login(email.trim(), password);
    } catch (err) {
      if (err.status === 422) setErrors(err.errors || {});
      setMessage(err.status === 422 ? '' : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <section className="login-art" aria-hidden="true">
        <span className="login-kicker">SchoolFormation</span>
        <p className="login-title">
          Les étudiants,
          <br />
          les cours,
          <br />
          au même endroit.
        </p>
      </section>

      <section className="login-form-wrap">
        <form className="login-form" onSubmit={submit} noValidate>
          <h1>Connexion</h1>
          <p className="muted">Espace réservé à l'administration.</p>

          {message && (
            <div className="alert" role="alert">
              {message}
            </div>
          )}

          <Field label="Adresse email" error={errors.email}>
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
            />
          </Field>

          <Field label="Mot de passe" error={errors.password}>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>

          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </section>
    </div>
  );
}
