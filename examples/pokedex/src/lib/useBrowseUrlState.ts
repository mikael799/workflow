import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  readBrowseParams,
  shouldCleanPageParam,
  buildSearchParam,
  buildPageParam,
} from './urlState'

export interface BrowseUrlState {
  query: string
  rawPage: string
  setSearch: (query: string) => void
  setPage: (page: number) => void
}

/**
 * Hook that owns the `?q=&page=` URL contract for the browse/search view.
 * Centralizes URL reading, param building, and invalid-page cleanup so
 * Home, SearchBar, and PaginationControls don't each reimplement the rules.
 */
export function useBrowseUrlState(): BrowseUrlState {
  const [searchParams, setSearchParams] = useSearchParams()
  const { query, rawPage } = readBrowseParams(searchParams)

  // Strip truly-invalid page params (NaN, 0, negative) from the URL.
  // Oversized values are left — validatePage clamps them at render time.
  useEffect(() => {
    if (shouldCleanPageParam(rawPage)) {
      setSearchParams(buildSearchParam(query), { replace: true })
    }
  }, [rawPage, query, setSearchParams])

  return {
    query,
    rawPage,
    setSearch: (nextQuery: string) =>
      setSearchParams(buildSearchParam(nextQuery)),
    setPage: (page: number) =>
      setSearchParams(buildPageParam(query, page)),
  }
}
