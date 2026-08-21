import type { Pokemon } from '../types/pokemon'

export function searchPokemon(query: string, pokemon: Pokemon[]): Pokemon[] {
  const lowerQuery = query.toLowerCase().trim()

  // Stryker disable next-line BlockStatement,ConditionalExpression
  if (!lowerQuery) {
    return [...pokemon].sort((a, b) => a.id - b.id)
  }

  return [...pokemon]
    .filter((p) => p.name.toLowerCase().includes(lowerQuery))
    .sort((a, b) => a.id - b.id)
}
