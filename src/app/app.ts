import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Pokemon } from './domain/pokemon';
import { PokemonCard } from './features/pokemon-card/pokemon-card';
import { PokemonSheet, PokemonSheetData } from './features/pokemon-sheet/pokemon-sheet';
import { Pokedex, Problem } from './state/pokedex';

/** How close to the end of the list the next page starts to load. */
const NEAR_THE_END_PX = 600;

@Component({
  selector: 'app-root',
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    MatSlideToggleModule,
    PokemonCard,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly sheet = inject(MatBottomSheet);
  protected readonly pokedex = inject(Pokedex);
  protected readonly animated = signal(false);
  protected readonly messages: Record<Problem, string> = {
    'not-found': 'Nenhum Pokémon com esse nome ou número.',
    offline: 'Não foi possível falar com a PokeAPI. Tente de novo em instantes.',
  };

  constructor() {
    this.pokedex.loadMore();
  }

  protected scrolled(event: Event): void {
    const { scrollHeight, scrollTop, clientHeight } = event.target as HTMLElement;
    if (scrollHeight - scrollTop - clientHeight < NEAR_THE_END_PX) {
      this.pokedex.loadMore();
    }
  }

  protected open(pokemon: Pokemon): void {
    const data: PokemonSheetData = { pokemon, animated: this.animated() };
    this.sheet.open(PokemonSheet, { data, ariaLabel: `Detalhes de ${pokemon.name}` });
  }
}
