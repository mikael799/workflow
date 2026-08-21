import type { Pokemon } from '../types/pokemon'
import { PokemonCard } from './PokemonCard'

interface PokemonListProps {
  pokemon: Pokemon[]
}

export function PokemonList({ pokemon }: PokemonListProps) {
  if (pokemon.length === 0) {
    return null
  }

  return (
    <ul className="pokemon-grid" data-testid="pokemon-list">
      {pokemon.map((p) => (
        <li key={p.id}>
          <PokemonCard pokemon={p} />
        </li>
      ))}
    </ul>
  )
}
