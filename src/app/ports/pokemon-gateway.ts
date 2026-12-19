import { Observable } from 'rxjs';
import { Pokemon } from '../domain/pokemon';

/** Where the Pokémon come from. */
export abstract class PokemonGateway {
  abstract page(offset: number, limit: number): Observable<Pokemon[]>;
  /** Emits null when no Pokémon has this name or number. */
  abstract find(nameOrNumber: string): Observable<Pokemon | null>;
}
