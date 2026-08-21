import { describe, it, expect } from 'vitest'
import {
  readBrowseParams,
  shouldCleanPageParam,
  buildSearchParam,
  buildPageParam,
} from '../../app/lib/urlState'

describe('readBrowseParams', () => {
  it('extracts query and raw page from URLSearchParams', () => {
    const params = new URLSearchParams('q=pikachu&page=2')
    expect(readBrowseParams(params)).toEqual({ query: 'pikachu', rawPage: '2' })
  })

  it('defaults query to empty string when absent', () => {
    const params = new URLSearchParams('page=3')
    expect(readBrowseParams(params)).toEqual({ query: '', rawPage: '3' })
  })

  it('defaults rawPage to "1" when page param is absent', () => {
    const params = new URLSearchParams('q=pikachu')
    expect(readBrowseParams(params)).toEqual({ query: 'pikachu', rawPage: '1' })
  })

  it('defaults both when params are absent', () => {
    const params = new URLSearchParams('')
    expect(readBrowseParams(params)).toEqual({ query: '', rawPage: '1' })
  })
})

describe('shouldCleanPageParam', () => {
  it('returns false for valid page numbers', () => {
    expect(shouldCleanPageParam('1')).toBe(false)
    expect(shouldCleanPageParam('2')).toBe(false)
    expect(shouldCleanPageParam('10')).toBe(false)
  })

  it('returns true for non-numeric strings', () => {
    expect(shouldCleanPageParam('abc')).toBe(true)
  })

  it('returns true for zero', () => {
    expect(shouldCleanPageParam('0')).toBe(true)
  })

  it('returns true for negative numbers', () => {
    expect(shouldCleanPageParam('-5')).toBe(true)
  })

  it('returns false for oversized page numbers (clamped at render, not stripped)', () => {
    expect(shouldCleanPageParam('9999')).toBe(false)
  })
})

describe('buildSearchParam', () => {
  it('includes q when query is non-empty', () => {
    expect(buildSearchParam('pikachu')).toEqual({ q: 'pikachu' })
  })

  it('omits page param (new search resets to page 1)', () => {
    const result = buildSearchParam('pikachu')
    expect(result).not.toHaveProperty('page')
  })

  it('returns empty object when query is empty (clears search)', () => {
    expect(buildSearchParam('')).toEqual({})
  })

  it('returns empty object when query is only whitespace', () => {
    expect(buildSearchParam('   ')).toEqual({})
  })
})

describe('buildPageParam', () => {
  it('includes both q and page when query is set and page > 1', () => {
    expect(buildPageParam('pikachu', 3)).toEqual({ q: 'pikachu', page: '3' })
  })

  it('omits page when page is 1 (preserves q)', () => {
    expect(buildPageParam('pikachu', 1)).toEqual({ q: 'pikachu' })
  })

  it('omits page when page is 1 and no query', () => {
    expect(buildPageParam('', 1)).toEqual({})
  })

  it('includes page without q when query is empty', () => {
    expect(buildPageParam('', 5)).toEqual({ page: '5' })
  })

  it('omits page when page is 0 or negative', () => {
    expect(buildPageParam('pikachu', 0)).toEqual({ q: 'pikachu' })
    expect(buildPageParam('pikachu', -3)).toEqual({ q: 'pikachu' })
  })

  it('trims whitespace from the query', () => {
    expect(buildPageParam('  pikachu  ', 3)).toEqual({ q: 'pikachu', page: '3' })
  })
})
