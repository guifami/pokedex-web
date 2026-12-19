import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { App } from './app';
import { appConfig } from './app.config';
import { PokemonGateway } from './ports/pokemon-gateway';
import { PokeApiGateway } from './infrastructure/poke-api-gateway';
import { aPageOf, aPokemon } from './testing/pokemon';

describe('App', () => {
  const gateway = { page: vi.fn(), find: vi.fn() };

  const open = async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return { fixture, page: fixture.nativeElement as HTMLElement };
  };

  beforeEach(() => {
    gateway.page
      .mockReset()
      .mockReturnValueOnce(of([aPokemon(), ...aPageOf(19, 2)]))
      .mockReturnValue(of([]));
    gateway.find.mockReset().mockReturnValue(of(null));
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, { provide: PokemonGateway, useValue: gateway }],
    });
  });

  it('uses PokeAPI outside of the tests', () => {
    TestBed.resetTestingModule().configureTestingModule({ providers: appConfig.providers });
    expect(TestBed.inject(PokemonGateway)).toBeInstanceOf(PokeApiGateway);
  });

  it('opens with the first page', async () => {
    const { page } = await open();
    expect(page.querySelectorAll('app-pokemon-card')).toHaveLength(20);
    expect(page.querySelector('.name')?.textContent).toBe('bulbasaur');
    expect(page.querySelector<HTMLElement>('app-pokemon-card button')?.dataset['type']).toBe(
      'grass',
    );
  });

  it('loads more only near the end of the list', async () => {
    const { page } = await open();
    const list = page.querySelector('main')!;
    const scrollTo = (scrollHeight: number) => {
      Object.defineProperty(list, 'scrollHeight', { value: scrollHeight, configurable: true });
      list.dispatchEvent(new Event('scroll'));
    };
    scrollTo(5000);
    expect(gateway.page).toHaveBeenCalledOnce();
    scrollTo(300);
    expect(gateway.page).toHaveBeenCalledTimes(2);
  });

  it('searches on enter and shows everything again when the field is cleared', async () => {
    const { fixture, page } = await open();
    const input = page.querySelector('input')!;
    input.value = 'agumon';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await fixture.whenStable();
    expect(page.querySelector('[role=alert]')?.textContent).toContain('Nenhum Pokémon');

    input.value = '';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(page.querySelectorAll('app-pokemon-card')).toHaveLength(20);
  });

  it('switches to the animated pictures', async () => {
    const { fixture, page } = await open();
    page.querySelector<HTMLButtonElement>('mat-slide-toggle button')!.click();
    await fixture.whenStable();
    expect(page.querySelector<HTMLImageElement>('.picture')!.src).toContain('bulbasaur.gif');
  });

  it('opens the details of a Pokémon', async () => {
    const { fixture, page } = await open();
    page.querySelector<HTMLButtonElement>('app-pokemon-card button')!.click();
    await fixture.whenStable();
    const sheet = document.querySelector('app-pokemon-sheet')!;
    expect(sheet.textContent).toContain('0,7 m');
    expect(sheet.textContent).toContain('overgrow, chlorophyll');

    sheet.querySelectorAll<HTMLElement>('[role=tab]')[1].click();
    const hp = await vi.waitFor(() => {
      const bar = sheet.querySelector('app-stat-bar');
      expect(bar).not.toBeNull();
      return bar!;
    });
    expect(hp.getAttribute('aria-label')).toBe('HP');
    expect(hp.getAttribute('aria-valuenow')).toBe('45');
  });

  it('shows a Pokémon without picture', async () => {
    gateway.page.mockReset().mockReturnValue(of([aPokemon({ sprite: null })]));
    const { fixture, page } = await open();
    expect(page.querySelector('.picture')).toBeNull();
    page.querySelector<HTMLButtonElement>('app-pokemon-card button')!.click();
    await fixture.whenStable();
    expect(document.querySelector('app-pokemon-sheet img')).toBeNull();
  });
});
