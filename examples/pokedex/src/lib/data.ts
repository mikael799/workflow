import pokemonData from '../data/pokemon.json'
import type { Pokemon } from '../types/pokemon'

export const pokemonList: Pokemon[] = pokemonData as unknown as Pokemon[]
