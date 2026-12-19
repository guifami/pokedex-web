import { Pokemon } from '../domain/pokemon';

export const aPokemon = (change: Partial<Pokemon> = {}): Pokemon => ({
  id: 1,
  name: 'bulbasaur',
  heightInMeters: 0.7,
  weightInKilograms: 6.9,
  abilities: ['overgrow', 'chlorophyll'],
  types: ['grass', 'poison'],
  sprite: 'bulbasaur.png',
  stats: [
    { name: 'HP', value: 45 },
    { name: 'Attack', value: 49 },
  ],
  ...change,
});

export const aPageOf = (size: number, firstId = 1): Pokemon[] =>
  Array.from({ length: size }, (_, index) =>
    aPokemon({ id: firstId + index, name: `pokemon-${firstId + index}` }),
  );
