import pokemonData from '../data/pokemon.json'
import type { Pokemon } from '../types/pokemon'
import { validatePokemon } from './isPokemon'

export const pokemonList: Pokemon[] = validatePokemon(pokemonData)
