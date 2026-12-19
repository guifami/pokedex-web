import { TestBed } from '@angular/core/testing';
import { NEVER, Subject, of, throwError } from 'rxjs';
import { Pokemon } from '../domain/pokemon';
import { PokemonGateway } from '../ports/pokemon-gateway';
import { aPageOf, aPokemon } from '../testing/pokemon';
import { Pokedex } from './pokedex';

describe('Pokedex', () => {
  const gateway = { page: vi.fn(), find: vi.fn() };
  let pokedex: Pokedex;

  beforeEach(() => {
    gateway.page.mockReset().mockReturnValue(of(aPageOf(20)));
    gateway.find.mockReset().mockReturnValue(of(aPokemon({ name: 'zapdos' })));
    TestBed.configureTestingModule({
      providers: [Pokedex, { provide: PokemonGateway, useValue: gateway }],
    });
    pokedex = TestBed.inject(Pokedex);
  });

  it('adds one page after the other until the list ends', () => {
    pokedex.loadMore();
    gateway.page.mockReturnValue(of(aPageOf(3, 21)));
    pokedex.loadMore();
    pokedex.loadMore();

    expect(pokedex.pokemons()).toHaveLength(23);
    expect(gateway.page.mock.calls).toEqual([
      [0, 20],
      [20, 20],
    ]);
  });

  it('asks for one page at a time', () => {
    gateway.page.mockReturnValue(NEVER);
    pokedex.loadMore();
    pokedex.loadMore();
    expect(gateway.page).toHaveBeenCalledOnce();
    expect(pokedex.loading()).toBe(true);
  });

  it('shows each Pokémon as soon as it arrives', () => {
    const page = new Subject<Pokemon[]>();
    gateway.page.mockReturnValue(page);
    pokedex.loadMore();
    page.next(aPageOf(2));
    expect(pokedex.pokemons()).toHaveLength(2);
    expect(pokedex.loading()).toBe(true);

    page.next(aPageOf(20));
    page.complete();
    expect(pokedex.pokemons()).toHaveLength(20);
    expect(pokedex.loading()).toBe(false);
  });

  it('loads the list again when a search interrupted it', () => {
    gateway.page.mockReturnValueOnce(NEVER);
    pokedex.loadMore();
    pokedex.search('zapdos');
    pokedex.search('');
    expect(pokedex.pokemons()).toHaveLength(20);
  });

  it('reports a failure and lets the visitor try again', () => {
    gateway.page.mockReturnValue(throwError(() => new Error('offline')));
    pokedex.loadMore();
    expect(pokedex.problem()).toBe('offline');

    gateway.page.mockReturnValue(of(aPageOf(20)));
    pokedex.loadMore();
    expect(pokedex.problem()).toBeNull();
    expect(pokedex.pokemons()).toHaveLength(20);
  });

  it('shows only the Pokémon of the search and then brings the list back', () => {
    pokedex.loadMore();
    pokedex.search('  ZAPDOS ');
    expect(gateway.find).toHaveBeenCalledWith('zapdos');
    expect(pokedex.pokemons().map(({ name }) => name)).toEqual(['zapdos']);

    pokedex.loadMore();
    expect(gateway.page).toHaveBeenCalledOnce();

    pokedex.search('');
    expect(pokedex.pokemons()).toHaveLength(20);
  });

  it('explains a search without result', () => {
    gateway.find.mockReturnValue(of(null));
    pokedex.search('agumon');
    expect(pokedex.problem()).toBe('not-found');
    expect(pokedex.pokemons()).toEqual([]);

    gateway.find.mockReturnValue(throwError(() => new Error('offline')));
    pokedex.search('mew');
    expect(pokedex.problem()).toBe('offline');
  });

  it('ignores the answer of a search that was replaced', () => {
    const slow = new Subject<Pokemon | null>();
    gateway.find.mockReturnValueOnce(slow);
    pokedex.search('mew');
    pokedex.search('zapdos');
    slow.next(aPokemon({ name: 'mew' }));
    expect(pokedex.pokemons()[0].name).toBe('zapdos');
  });
});
