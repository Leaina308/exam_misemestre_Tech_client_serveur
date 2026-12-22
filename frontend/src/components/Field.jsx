// Champ de formulaire avec son message d'erreur (errors = tableau renvoyé par l'API)
export default function Field({ label, error, hint, children }) {
  return (
    <label className={`field ${error ? 'field-error' : ''}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-msg">{Array.isArray(error) ? error[0] : error}</span>}
    </label>
  );
}
