import { describe, it, expect } from 'vitest'
import { paginate, validatePage } from '../../src/lib/pagination'
import type { Pokemon } from '../../src/types/pokemon'

const testData: Pokemon[] = Array.from({ length: 45 }, (_, i) => ({
  id: i + 1,
  name: `pokemon-${i + 1}`,
  types: ['normal'],
  sprite: '',
}))

describe('paginate', () => {
  it('returns the first page of 20 items from a 45-item list', () => {
    const result = paginate(testData, 1, 20)
    expect(result.items).toHaveLength(20)
    expect(result.items[0].id).toBe(1)
    expect(result.items[19].id).toBe(20)
  })

  it('returns the second page starting at item 21', () => {
    const result = paginate(testData, 2, 20)
    expect(result.items).toHaveLength(20)
    expect(result.items[0].id).toBe(21)
    expect(result.items[19].id).toBe(40)
  })

  it('returns remaining items on the last page', () => {
    const result = paginate(testData, 3, 20)
    expect(result.items).toHaveLength(5)
    expect(result.items[0].id).toBe(41)
  })

  it('computes total pages correctly for 45 items at 20 per page', () => {
    expect(paginate(testData, 1, 20).totalPages).toBe(3)
  })

  it('computes total pages as 1 for fewer items than page size', () => {
    expect(paginate(testData.slice(0, 5), 1, 20).totalPages).toBe(1)
  })

  it('clamps an out-of-range page to the last available page', () => {
    const result = paginate(testData, 99, 20)
    expect(result.items).toHaveLength(5)
    expect(result.items[0].id).toBe(41)
    expect(result.currentPage).toBe(3)
  })
})

describe('validatePage', () => {
  it('returns valid page numbers unchanged', () => {
    expect(validatePage(1, 10)).toBe(1)
    expect(validatePage(5, 10)).toBe(5)
    expect(validatePage(10, 10)).toBe(10)
  })

  it('passes numeric page through without parseInt truncation', () => {
    expect(validatePage(5.5, 10)).toBe(5.5)
  })

  it('coerces numeric string to integer', () => {
    expect(validatePage('3', 10)).toBe(3)
  })

  it('falls back to 1 for non-numeric string', () => {
    expect(validatePage('abc', 10)).toBe(1)
  })

  it('falls back to 1 for zero', () => {
    expect(validatePage(0, 10)).toBe(1)
  })

  it('falls back to 1 for negative numbers', () => {
    expect(validatePage(-5, 10)).toBe(1)
  })

  it('clamps oversized page to max page', () => {
    expect(validatePage(9999, 10)).toBe(10)
  })
})
