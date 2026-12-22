export default function Pagination({ meta, onPage }) {
  if (!meta) return null;
  const { current_page, last_page, total, per_page } = meta;
  const from = total === 0 ? 0 : (current_page - 1) * per_page + 1;
  const to = Math.min(current_page * per_page, total);

  return (
    <nav className="pagination" aria-label="Pagination">
      <span className="pagination-info">
        {from}–{to} sur {total}
      </span>
      <div className="pagination-actions">
        <button className="btn btn-ghost" disabled={current_page <= 1} onClick={() => onPage(current_page - 1)}>
          Précédent
        </button>
        <span className="pagination-page">
          Page {current_page} sur {last_page}
        </span>
        <button className="btn btn-ghost" disabled={current_page >= last_page} onClick={() => onPage(current_page + 1)}>
          Suivant
        </button>
      </div>
    </nav>
  );
}
