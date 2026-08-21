import type { Pokemon } from '../types/pokemon'

interface PokemonCardProps {
  pokemon: Pokemon
}

export function PokemonCard({ pokemon }: PokemonCardProps) {
  return (
    <article className="pokemon-card" data-testid="pokemon-card">
      <img
        src={pokemon.sprite}
        alt={pokemon.name}
        loading="lazy"
        className="pokemon-sprite"
        data-testid="pokemon-sprite"
      />
      <div className="pokemon-info">
        <span className="pokemon-number" data-testid="pokemon-number">#{pokemon.id}</span>
        <span className="pokemon-name">{pokemon.name}</span>
      </div>
    </article>
  )
}
