export default function Pagination({ page, pageCount, total, start, end, onPageChange, label = 'éléments' }) {
  if (total <= 0 || pageCount <= 1) return null
  return <nav className="list-pagination" aria-label={`Pagination des ${label}`}>
    <span className="muted sm">{start}–{end} sur {total} {label}</span>
    <div className="list-pagination-actions">
      <button type="button" className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => onPageChange((current) => Math.max(1, current - 1))}>Précédent</button>
      <span className="list-pagination-page" aria-live="polite">Page {page} / {pageCount}</span>
      <button type="button" className="btn btn-ghost btn-sm" disabled={page >= pageCount} onClick={() => onPageChange((current) => Math.min(pageCount, current + 1))}>Suivant</button>
    </div>
  </nav>
}
