const nombre = new Intl.NumberFormat('fr-FR');

// Pour changer la devise, modifiez seulement le suffixe ci-dessous.
export const money = (value) => `${nombre.format(Number(value) || 0)} Ar`;

export function date(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('fr-FR');
}

// Valeur pour <input type="date">
export function dateInput(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const STATUS = { pending: 'En attente', active: 'Actif', completed: 'Terminé' };
export const PAYMENT = { unpaid: 'Non payé', paid: 'Payé' };
