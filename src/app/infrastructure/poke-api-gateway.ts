import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  Observable,
  catchError,
  combineLatest,
  map,
  of,
  startWith,
  switchMap,
  throwError,
} from 'rxjs';
import { Pokemon } from '../domain/pokemon';
import { PokemonGateway } from '../ports/pokemon-gateway';

const API = 'https://pokeapi.co/api/v2/pokemon';

const STAT_NAMES: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Attack',
  'special-defense': 'Sp. Defense',
  speed: 'Speed',
};

interface PokeApiPokemon {
  id: number;
  name: string;
  /** In decimeters. */
  height: number;
  /** In hectograms. */
  weight: number;
  abilities: { ability: { name: string } }[];
  types: { slot: number; type: { name: string } }[];
  sprites: { front_default: string | null };
  stats: { base_stat: number; stat: { name: string } }[];
}

const toPokemon = (raw: PokeApiPokemon): Pokemon => ({
  id: raw.id,
  name: raw.name,
  heightInMeters: raw.height / 10,
  weightInKilograms: raw.weight / 10,
  abilities: raw.abilities.map(({ ability }) => ability.name),
  types: [...raw.types].sort((a, b) => a.slot - b.slot).map(({ type }) => type.name),
  sprite: raw.sprites.front_default,
  stats: raw.stats.map(({ base_stat, stat }) => ({
    name: STAT_NAMES[stat.name] ?? stat.name,
    value: base_stat,
  })),
});

@Injectable()
export class PokeApiGateway extends PokemonGateway {
  private readonly http = inject(HttpClient);

  override page(offset: number, limit: number): Observable<Pokemon[]> {
    return this.http.get<{ results: { name: string }[] }>(API, { params: { offset, limit } }).pipe(
      switchMap(({ results }) =>
        results.length
          ? combineLatest(results.map(({ name }) => this.detail(name).pipe(startWith(null))))
          : of([]),
      ),
      map((arrived) => arrived.filter((pokemon) => pokemon !== null)),
    );
  }

  override find(nameOrNumber: string): Observable<Pokemon | null> {
    return this.detail(nameOrNumber).pipe(
      catchError((error: HttpErrorResponse) =>
        error.status === 404 ? of(null) : throwError(() => error),
      ),
    );
  }

  private detail(nameOrNumber: string): Observable<Pokemon> {
    return this.http
      .get<PokeApiPokemon>(`${API}/${encodeURIComponent(nameOrNumber)}`)
      .pipe(map(toPokemon));
  }
}
