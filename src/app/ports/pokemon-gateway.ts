import { Observable } from 'rxjs';
import { Pokemon } from '../domain/pokemon';

/** Where the Pokémon come from. */
export abstract class PokemonGateway {
  /** Emits what has already arrived, in order, and completes with the whole page. */
  abstract page(offset: number, limit: number): Observable<Pokemon[]>;
  /** Emits null when no Pokémon has this name or number. */
  abstract find(nameOrNumber: string): Observable<Pokemon | null>;
}
