import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Pokemon } from '../domain/pokemon';
import { PokeApiGateway } from './poke-api-gateway';

const API = 'https://pokeapi.co/api/v2/pokemon';

const raw = (name: string) => ({
  id: 6,
  name,
  height: 17,
  weight: 905,
  abilities: [{ ability: { name: 'blaze' } }],
  types: [
    { slot: 2, type: { name: 'flying' } },
    { slot: 1, type: { name: 'fire' } },
  ],
  sprites: { front_default: 'front.png' },
  stats: [
    { base_stat: 78, stat: { name: 'hp' } },
    { base_stat: 1, stat: { name: 'luck' } },
  ],
});

describe('PokeApiGateway', () => {
  let gateway: PokeApiGateway;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PokeApiGateway, provideHttpClient(), provideHttpClientTesting()],
    });
    gateway = TestBed.inject(PokeApiGateway);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('gives the Pokémon of a page as they arrive, always in order', () => {
    let page: Pokemon[] = [];
    gateway.page(20, 2).subscribe((pokemons) => (page = pokemons));

    http
      .expectOne(`${API}?offset=20&limit=2`)
      .flush({ results: [{ name: 'charizard' }, { name: 'squirtle' }] });
    http.expectOne(`${API}/squirtle`).flush(raw('squirtle'));
    expect(page.map(({ name }) => name)).toEqual(['squirtle']);
    http.expectOne(`${API}/charizard`).flush(raw('charizard'));

    expect(page.map(({ name }) => name)).toEqual(['charizard', 'squirtle']);
  });

  it('returns an empty page after the last one', () => {
    let page: Pokemon[] | undefined;
    gateway.page(9999, 20).subscribe((pokemons) => (page = pokemons));
    http.expectOne(`${API}?offset=9999&limit=20`).flush({ results: [] });
    expect(page).toEqual([]);
  });

  it('translates the answer of the API to the domain', () => {
    let found: Pokemon | null = null;
    gateway.find('charizard').subscribe((pokemon) => (found = pokemon));
    http.expectOne(`${API}/charizard`).flush(raw('charizard'));

    expect(found).toEqual({
      id: 6,
      name: 'charizard',
      heightInMeters: 1.7,
      weightInKilograms: 90.5,
      abilities: ['blaze'],
      types: ['fire', 'flying'],
      sprite: 'front.png',
      stats: [
        { name: 'HP', value: 78 },
        { name: 'luck', value: 1 },
      ],
    });
  });

  it('tells an unknown Pokémon from a failure', () => {
    let found: Pokemon | null | undefined;
    gateway.find('agumon').subscribe((pokemon) => (found = pokemon));
    http.expectOne(`${API}/agumon`).flush('', { status: 404, statusText: 'Not Found' });
    expect(found).toBeNull();

    let status = 0;
    gateway.find('mew').subscribe({ error: (error) => (status = error.status) });
    http.expectOne(`${API}/mew`).flush('', { status: 500, statusText: 'Error' });
    expect(status).toBe(500);
  });
});
