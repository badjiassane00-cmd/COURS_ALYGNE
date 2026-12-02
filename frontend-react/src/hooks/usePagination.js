import { useEffect, useMemo, useState } from 'react'

export default function usePagination(items, pageSize = 9) {
  const liste = Array.isArray(items) ? items : []
  const taille = Number.isFinite(Number(pageSize)) && Number(pageSize) > 0
    ? Math.floor(Number(pageSize))
    : 9
  const [page, setPage] = useState(1)
  const pageCount = Math.max(1, Math.ceil(liste.length / taille))
  const currentPage = Math.min(page, pageCount)
  const visibleItems = useMemo(() => liste.slice((currentPage - 1) * taille, currentPage * taille), [liste, currentPage, taille])

  useEffect(() => {
    if (page !== currentPage) setPage(currentPage)
  }, [page, currentPage])

  return {
    page: currentPage,
    setPage,
    pageCount,
    items: visibleItems,
    total: liste.length,
    start: liste.length ? (currentPage - 1) * taille + 1 : 0,
    end: Math.min(currentPage * taille, liste.length),
  }
}
