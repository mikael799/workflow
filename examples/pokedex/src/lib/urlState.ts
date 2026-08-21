/**
 * Pure URL-state helpers for the browse/search view.
 * Centralizes the `?q=&page=` contract shared by Home, SearchBar, and
 * PaginationControls so param rules live in one testable place.
 */

export const SEARCH_PARAM = 'q'
export const PAGE_PARAM = 'page'

export interface BrowseUrlState {
  query: string
  rawPage: string
}

/**
 * Read query + raw page from URLSearchParams.
 * - query defaults to '' (empty = no search → show full browse list).
 * - rawPage defaults to '1'.
 */
export function readBrowseParams(searchParams: URLSearchParams): BrowseUrlState {
  return {
    query: searchParams.get(SEARCH_PARAM) ?? '',
    rawPage: searchParams.get(PAGE_PARAM) ?? '1',
  }
}

/**
 * Returns true when the page param is so invalid it should be stripped
 * from the URL (non-numeric, zero, negative). Oversized values are left
 * in the URL — validatePage clamps them at render time.
 */
export function shouldCleanPageParam(rawPage: string): boolean {
  const num = parseInt(rawPage, 10)
  return Number.isNaN(num) || num < 1
}

/**
 * Build URL params for a new search.
 * Omits `page` so the trainer starts at page 1 (reset rule R4).
 */
export function buildSearchParam(query: string): Record<string, string> {
  const trimmed = query.trim()
  return trimmed ? { [SEARCH_PARAM]: trimmed } : {}
}

/**
 * Build URL params for pagination.
 * Preserves an active search query; omits `page` when it is 1
 * so the URL stays clean for the first page.
 */
export function buildPageParam(query: string, page: number): Record<string, string> {
  const params: Record<string, string> = {}
  const trimmed = query.trim()
  if (trimmed) params[SEARCH_PARAM] = trimmed
  if (page > 1) params[PAGE_PARAM] = String(page)
  return params
}
