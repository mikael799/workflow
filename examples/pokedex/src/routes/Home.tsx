import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { pokemonList } from '../lib/data'
import { searchPokemon } from '../lib/search'
import { paginate, validatePage } from '../lib/pagination'
import { SearchBar } from '../components/SearchBar'
import { PokemonList } from '../components/PokemonList'
import { PaginationControls } from '../components/PaginationControls'
import { NoResults } from '../components/NoResults'

const PAGE_SIZE = 20

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const rawPage = searchParams.get('page') ?? '1'

  // Clean up invalid page params (non-numeric, 0, negative) from the URL
  useEffect(() => {
    if (rawPage !== '1' && rawPage !== null) {
      const num = parseInt(rawPage, 10)
      if (Number.isNaN(num) || num < 1) {
        const params: Record<string, string> = {}
        if (query) params.q = query
        setSearchParams(params, { replace: true })
      }
    }
  }, [rawPage, query, searchParams, setSearchParams])

  // Filter and paginate
  const filtered = searchPokemon(query, pokemonList)
  const maxPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = validatePage(rawPage, maxPage)
  const { items, totalPages } = paginate(filtered, page, PAGE_SIZE)

  return (
    <main className="pokedex">
      <header>
        <h1>Pokedex</h1>
        <p>Browse and search Pokemon by name</p>
      </header>
      <SearchBar />
      {query && filtered.length === 0 ? (
        <NoResults />
      ) : (
        <>
          <PokemonList pokemon={items} />
          <PaginationControls currentPage={page} totalPages={totalPages} />
        </>
      )}
    </main>
  )
}
