interface PaginationControlsProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function PaginationControls({ currentPage, totalPages, onPageChange }: PaginationControlsProps) {
  const goToPage = (page: number) => {
    const safePage = Math.max(1, Math.min(page, totalPages))
    onPageChange(safePage)
  }

  if (totalPages <= 1) {
    return null
  }

  return (
    <nav className="pagination" data-testid="pagination">
      <button
        type="button"
        onClick={() => goToPage(1)}
        disabled={currentPage === 1}
        data-testid="page-first"
      >
        First
      </button>
      <button
        type="button"
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage === 1}
        data-testid="page-prev"
      >
        Previous
      </button>
      <span className="page-info">
        Page {currentPage} of {totalPages}
      </span>
      <button
        type="button"
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage === totalPages}
        data-testid="page-next"
      >
        Next
      </button>
      <button
        type="button"
        onClick={() => goToPage(totalPages)}
        disabled={currentPage === totalPages}
        data-testid="page-last"
      >
        Last
      </button>
    </nav>
  )
}
