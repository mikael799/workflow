import type { Pokemon } from '../types/pokemon'

export function isPokemon(entry: unknown): entry is Pokemon {
  if (typeof entry !== 'object' || entry === null) {
    return false
  }
  const e = entry as Record<string, unknown>
  return (
    typeof e.id === 'number' &&
    typeof e.name === 'string' &&
    Array.isArray(e.types) &&
    e.types.every((t) => typeof t === 'string') &&
    typeof e.sprite === 'string'
  )
}

/** Throws on the first invalid entry so downstream consumers never see malformed data. */
export function validatePokemon(data: unknown): Pokemon[] {
  if (!Array.isArray(data)) {
    throw new Error('pokemon.json is not an array')
  }
  for (let i = 0; i < data.length; i++) {
    if (!isPokemon(data[i])) {
      throw new Error(
        `Invalid Pokemon entry at index ${i}: expected { id: number, name: string, types: string[], sprite: string }`
      )
    }
  }
  return data as Pokemon[]
}
