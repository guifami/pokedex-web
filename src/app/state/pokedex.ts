import { Injectable, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { Pokemon } from '../domain/pokemon';
import { PokemonGateway } from '../ports/pokemon-gateway';

const PAGE_SIZE = 20;

export type Problem = 'not-found' | 'offline';

/** The pages already loaded and the current search. */
@Injectable()
export class Pokedex {
  private readonly gateway = inject(PokemonGateway);
  private readonly loaded = signal<readonly Pokemon[]>([]);
  /** The part of the next page that is already here. A slow Pokémon does not hide the others. */
  private readonly arriving = signal<readonly Pokemon[]>([]);
  private readonly found = signal<Pokemon | null>(null);
  private readonly searching = signal(false);
  private complete = false;
  private request?: Subscription;

  readonly loading = signal(false);
  readonly problem = signal<Problem | null>(null);
  readonly pokemons = computed(() => {
    const found = this.found();
    return this.searching() ? (found ? [found] : []) : [...this.loaded(), ...this.arriving()];
  });

  loadMore(): void {
    if (this.loading() || this.searching() || this.complete) {
      return;
    }
    this.start();
    this.request = this.gateway.page(this.loaded().length, PAGE_SIZE).subscribe({
      next: (page) => this.arriving.set(page),
      complete: () => {
        const page = this.arriving();
        this.complete = page.length < PAGE_SIZE;
        this.loaded.update((loaded) => [...loaded, ...page]);
        this.arriving.set([]);
        this.loading.set(false);
      },
      error: () => this.fail('offline'),
    });
  }

  /** An empty text brings the whole list back. */
  search(text: string): void {
    const term = text.trim().toLowerCase();
    this.request?.unsubscribe();
    this.arriving.set([]);
    this.loading.set(false);
    this.problem.set(null);
    this.found.set(null);
    this.searching.set(term !== '');
    if (!term) {
      if (!this.loaded().length) {
        this.loadMore();
      }
      return;
    }
    this.start();
    this.request = this.gateway.find(term).subscribe({
      next: (pokemon) => {
        this.found.set(pokemon);
        this.loading.set(false);
        this.problem.set(pokemon ? null : 'not-found');
      },
      error: () => this.fail('offline'),
    });
  }

  private start(): void {
    this.loading.set(true);
    this.problem.set(null);
  }

  private fail(problem: Problem): void {
    this.arriving.set([]);
    this.loading.set(false);
    this.problem.set(problem);
  }
}
