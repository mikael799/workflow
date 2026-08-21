import type { Pokemon } from '../types/pokemon'

/**
 * Search Pokemon by name — case-insensitive, partial (substring) match.
 * Returns all Pokemon for an empty/whitespace query.
 * Results are always sorted by national dex number.
 */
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
