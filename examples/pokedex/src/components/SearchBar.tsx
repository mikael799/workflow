import type { ChangeEvent } from 'react'
import { useSearchParams } from 'react-router-dom'

export function SearchBar() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    // New search resets page to 1 — omit page from URL
    if (value) {
      setSearchParams({ q: value })
    } else {
      setSearchParams({})
    }
  }

  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Search Pokemon by name..."
        value={query}
        onChange={handleSearch}
        data-testid="search-input"
      />
    </div>
  )
}
