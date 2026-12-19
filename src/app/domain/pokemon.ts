export interface Stat {
  readonly name: string;
  readonly value: number;
}

export interface Pokemon {
  readonly id: number;
  readonly name: string;
  readonly heightInMeters: number;
  readonly weightInKilograms: number;
  readonly abilities: readonly string[];
  /** The main type comes first. */
  readonly types: readonly string[];
  readonly sprite: string | null;
  readonly stats: readonly Stat[];
}

export const mainType = (pokemon: Pokemon): string => pokemon.types[0] ?? 'normal';

/** The animated picture, or the still one when the visitor prefers the classic look. */
export const picture = (pokemon: Pokemon, animated: boolean): string | null =>
  animated ? `https://projectpokemon.org/images/normal-sprite/${pokemon.name}.gif` : pokemon.sprite;
