import { describe, it, expect } from 'vitest'
import { searchPokemon } from '../../src/lib/search'
import type { Pokemon } from '../../src/types/pokemon'

const testData: Pokemon[] = [
  { id: 1, name: 'bulbasaur', types: ['grass', 'poison'], sprite: '' },
  { id: 25, name: 'pikachu', types: ['electric'], sprite: '' },
  { id: 132, name: 'ditto', types: ['normal'], sprite: '' },
  { id: 172, name: 'pichu', types: ['electric'], sprite: '' },
]

// Intentionally unsorted — dex IDs are out of order to verify sorting behavior
const unsortedTestData: Pokemon[] = [
  { id: 172, name: 'pichu', types: ['electric'], sprite: '' },
  { id: 1, name: 'bulbasaur', types: ['grass', 'poison'], sprite: '' },
  { id: 25, name: 'pikachu', types: ['electric'], sprite: '' },
  { id: 132, name: 'ditto', types: ['normal'], sprite: '' },
]

describe('searchPokemon', () => {
  it('matches exact name case-insensitively', () => {
    expect(searchPokemon('Pikachu', testData)).toEqual([testData[1]])
    expect(searchPokemon('PIKACHU', testData)).toEqual([testData[1]])
    expect(searchPokemon('pikachu', testData)).toEqual([testData[1]])
  })

  it('matches exact name for other Pokemon', () => {
    expect(searchPokemon('Ditto', testData)).toEqual([testData[2]])
    expect(searchPokemon('BULBASAUR', testData)).toEqual([testData[0]])
  })

  it('matches partial names (substring, case-insensitive)', () => {
    expect(searchPokemon('pika', testData)).toEqual([testData[1]])
    expect(searchPokemon('pi', testData).map((p) => p.id)).toEqual([25, 172])
  })

  it('returns empty array for non-matching query', () => {
    expect(searchPokemon('xyzzy', testData)).toEqual([])
  })

  it('returns all Pokemon sorted by dex number for empty query', () => {
    const result = searchPokemon('', testData)
    expect(result).toHaveLength(4)
    expect(result.map((p) => p.id)).toEqual([1, 25, 132, 172])
  })

  it('returns results sorted by national dex number', () => {
    const result = searchPokemon('p', testData)
    expect(result.map((p) => p.id)).toEqual([25, 172])
  })

  it('sorts empty-query results even when input is unsorted', () => {
    const result = searchPokemon('', unsortedTestData)
    expect(result).toHaveLength(4)
    expect(result.map((p) => p.id)).toEqual([1, 25, 132, 172])
  })

  it('sorts partial-match results even when input is unsorted', () => {
    const result = searchPokemon('p', unsortedTestData)
    expect(result.map((p) => p.id)).toEqual([25, 172])
  })

  it('sorts partial-match results with multiple matches even when input is unsorted', () => {
    const result = searchPokemon('pi', unsortedTestData)
    expect(result.map((p) => p.id)).toEqual([25, 172])
  })

  it('trims whitespace from the search query', () => {
    expect(searchPokemon('  pikachu  ', testData)).toEqual([testData[1]])
    expect(searchPokemon('  ', testData)).toHaveLength(4)
  })
})
