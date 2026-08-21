/**
 * Centralizes the `?q=&page=` contract for the browse/search view so the
 * param rules live in one testable place instead of being reimplemented by
 * Home, SearchBar, and PaginationControls.
 */

export const SEARCH_PARAM = 'q'
export const PAGE_PARAM = 'page'

export interface BrowseUrlState {
  query: string
  rawPage: string
}

export function readBrowseParams(searchParams: URLSearchParams): BrowseUrlState {
  return {
    query: searchParams.get(SEARCH_PARAM) ?? '',
    rawPage: searchParams.get(PAGE_PARAM) ?? '1',
  }
}

/**
 * Only strips invalid-but-repairable params (non-numeric, zero, negative).
 * Oversized values are kept and clamped by `validatePage` at render time.
 */
export function shouldCleanPageParam(rawPage: string): boolean {
  const num = parseInt(rawPage, 10)
  return Number.isNaN(num) || num < 1
}

/** Omits `page` so a new search resets to page 1 (reset rule R4). */
export function buildSearchParam(query: string): Record<string, string> {
  const trimmed = query.trim()
  return trimmed ? { [SEARCH_PARAM]: trimmed } : {}
}

/** Preserves an active search query; omits `page` when 1 to keep the URL clean. */
export function buildPageParam(query: string, page: number): Record<string, string> {
  const params: Record<string, string> = {}
  const trimmed = query.trim()
  if (trimmed) params[SEARCH_PARAM] = trimmed
  if (page > 1) params[PAGE_PARAM] = String(page)
  return params
}
