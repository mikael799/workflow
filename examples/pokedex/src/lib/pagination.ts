export interface PaginatedResult<T> {
  items: T[]
  totalPages: number
  currentPage: number
  pageSize: number
}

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

export function validatePage(page: number | string, maxPage: number): number {
  const num = typeof page === 'string' ? parseInt(page, 10) : page

  // Stryker disable next-line EqualityOperator
  if (Number.isNaN(num) || num < 1) {
    return 1
  }

  return Math.min(num, maxPage)
}
