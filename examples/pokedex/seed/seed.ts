/**
 * Seed script: fetches Pokemon data from PokeAPI and writes a local dataset.
 *
 * PokeAPI is public, no-auth, no hard rate limit, but its Fair Use Policy
 * mandates local caching. The list endpoint returns only name + url, so each
 * Pokemon requires a detail fetch for its sprite URL.
 *
 * Run: npx tsx seed/seed.ts
 * Output: app/data/pokemon.json
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'

const LIMIT = 200
const CONCURRENCY = 20

interface PokeApiListResponse {
  count: number
  results: { name: string; url: string }[]
}

interface PokeApiDetailResponse {
  id: number
  name: string
  types: { slot: number; type: { name: string } }[]
  sprites: {
    front_default: string | null
    other?: {
      'official-artwork'?: {
        front_default: string | null
      }
    }
  }
}

interface PokemonEntry {
  id: number
  name: string
  types: string[]
  sprite: string
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`)
  }
  return res.json() as Promise<T>
}

async function fetchPokemonList(limit: number): Promise<{ name: string; url: string }[]> {
  // The list endpoint returns name + url only; the ID is the last path segment of url.
  // We fetch the first page with a larger limit to get all names/urls in one call.
  const data = await fetchJson<PokeApiListResponse>(
    `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=0`
  )
  return data.results
}

async function fetchPokemonDetail(url: string): Promise<PokemonEntry> {
  const detail = await fetchJson<PokeApiDetailResponse>(url)
  const sprite =
    detail.sprites.other?.['official-artwork']?.front_default ||
    detail.sprites.front_default ||
    ''

  return {
    id: detail.id,
    name: detail.name,
    types: detail.types.map((t) => t.type.name),
    sprite,
  }
}

async function main(): Promise<void> {
  console.log('Fetching Pokemon list from PokeAPI...')
  const list = await fetchPokemonList(LIMIT)
  console.log(`Got ${list.length} Pokemon entries. Fetching details (concurrency: ${CONCURRENCY})...`)

  const results: PokemonEntry[] = []
  let completed = 0

  for (let i = 0; i < list.length; i += CONCURRENCY) {
    const batch = list.slice(i, i + CONCURRENCY)
    const batchResults = await Promise.all(
      batch.map(async (entry) => {
        const pokemon = await fetchPokemonDetail(entry.url)
        completed++
        process.stdout.write(`\r  [${completed}/${list.length}] ${pokemon.name} (#${pokemon.id})`)
        return pokemon
      })
    )
    results.push(...batchResults)
  }

  process.stdout.write('\n')

  results.sort((a, b) => a.id - b.id)

  const outputPath = resolve(process.cwd(), 'app/data/pokemon.json')
  mkdirSync(dirname(outputPath), { recursive: true })
  writeFileSync(outputPath, JSON.stringify(results, null, 2) + '\n')
  console.log(`\nWrote ${results.length} Pokemon to ${outputPath}`)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
