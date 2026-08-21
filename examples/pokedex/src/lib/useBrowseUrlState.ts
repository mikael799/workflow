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
 * Owns the `?q=&page=` URL contract for the browse/search view: reads params,
 * builds new params, and cleans invalid page values, so Home/SearchBar/
 * PaginationControls don't each reimplement the rules.
 */
export function useBrowseUrlState(): BrowseUrlState {
  const [searchParams, setSearchParams] = useSearchParams()
  const { query, rawPage } = readBrowseParams(searchParams)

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
