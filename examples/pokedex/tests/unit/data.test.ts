import { describe, it, expect } from 'vitest'
import { isPokemon, validatePokemon } from '../../app/lib/isPokemon'

describe('isPokemon', () => {
  const valid = { id: 25, name: 'pikachu', types: ['electric'], sprite: 'https://raw.githubusercontent.com/test.png' }

  it('returns true for a valid Pokemon entry', () => {
    expect(isPokemon(valid)).toBe(true)
  })

  it('returns false for non-object input', () => {
    expect(isPokemon(null)).toBe(false)
    expect(isPokemon(undefined)).toBe(false)
    expect(isPokemon('string')).toBe(false)
    expect(isPokemon(42)).toBe(false)
  })

  it('returns false when id is missing or not a number', () => {
    expect(isPokemon({ name: 'pikachu', types: ['electric'], sprite: 'https://x.png' })).toBe(false)
    expect(isPokemon({ ...valid, id: '25' })).toBe(false)
    expect(isPokemon({ ...valid, id: undefined })).toBe(false)
  })

  it('returns false when name is missing or not a string', () => {
    expect(isPokemon({ id: 25, types: ['electric'], sprite: 'https://x.png' })).toBe(false)
    expect(isPokemon({ ...valid, name: 25 })).toBe(false)
  })

  it('returns false when types is missing or not an array', () => {
    expect(isPokemon({ id: 25, name: 'pikachu', sprite: 'https://x.png' })).toBe(false)
    expect(isPokemon({ ...valid, types: 'electric' })).toBe(false)
    expect(isPokemon({ ...valid, types: [1, 2] })).toBe(false)
  })

  it('returns false when types contains a non-string (mixed array)', () => {
    expect(isPokemon({ ...valid, types: ['electric', 1] })).toBe(false)
  })

  it('returns false when sprite is missing or not a string', () => {
    expect(isPokemon({ id: 25, name: 'pikachu', types: ['electric'] })).toBe(false)
    expect(isPokemon({ ...valid, sprite: 123 })).toBe(false)
  })
})

describe('validatePokemon', () => {
  const valid = { id: 25, name: 'pikachu', types: ['electric'], sprite: 'https://x.png' }

  it('returns the array as Pokemon[] when all entries are valid', () => {
    const result = validatePokemon([valid, { id: 1, name: 'bulbasaur', types: ['grass', 'poison'], sprite: 'https://y.png' }])
    expect(result).toHaveLength(2)
    expect(result[0].id).toBe(25)
  })

  it('throws when input is not an array', () => {
    expect(() => validatePokemon({ id: 1 })).toThrow('not an array')
  })

  it('throws with the offending index on invalid entry', () => {
    expect(() => validatePokemon([valid, { id: 'bad', name: 'x', types: [], sprite: '' }])).toThrow('index 1')
  })
})
