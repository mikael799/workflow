import { pokemonList } from '../lib/data'
import { searchPokemon } from '../lib/search'
import { paginate, validatePage } from '../lib/pagination'
import { useBrowseUrlState } from '../lib/useBrowseUrlState'
import { SearchBar } from '../components/SearchBar'
import { PokemonList } from '../components/PokemonList'
import { PaginationControls } from '../components/PaginationControls'
import { NoResults } from '../components/NoResults'

export function meta() {
  return [
    { title: 'Pokedex' },
    { name: 'description', content: 'Browse and search Pokemon by name' },
  ]
}

const PAGE_SIZE = 20

export default function Home() {
  const { query, rawPage, setSearch, setPage } = useBrowseUrlState()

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
      <SearchBar value={query} onChange={setSearch} />
      {query && filtered.length === 0 ? (
        <NoResults />
      ) : (
        <>
          <PokemonList pokemon={items} />
          <PaginationControls currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </main>
  )
}
