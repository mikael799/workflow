export interface PaginatedResult<T> {
  items: T[]
  totalPages: number
  currentPage: number
  pageSize: number
}

/**
 * Paginate a list of items. Page is clamped to [1, totalPages].
 */
export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number
): PaginatedResult<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const safePage = Math.max(1, Math.min(page, totalPages))
  const start = (safePage - 1) * pageSize
  const end = start + pageSize

  return {
    items: items.slice(start, end),
    totalPages,
    currentPage: safePage,
    pageSize,
  }
}

/**
 * Validate a page parameter from the URL (string or number).
 * - Non-numeric / NaN → 1
 * - Zero or negative → 1
 * - Oversized → clamped to maxPage
 */
export function validatePage(page: number | string, maxPage: number): number {
  const num = typeof page === 'string' ? parseInt(page, 10) : page

  // Stryker disable next-line EqualityOperator
  if (Number.isNaN(num) || num < 1) {
    return 1
  }

  return Math.min(num, maxPage)
}
