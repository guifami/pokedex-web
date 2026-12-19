import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Pokemon, mainType, picture } from '../../domain/pokemon';

@Component({
  selector: 'app-pokemon-card',
  templateUrl: './pokemon-card.html',
  styleUrl: './pokemon-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PokemonCard {
  readonly pokemon = input.required<Pokemon>();
  readonly animated = input(false);
  readonly opened = output<void>();

  protected readonly type = computed(() => mainType(this.pokemon()));
  protected readonly image = computed(() => picture(this.pokemon(), this.animated()));
}
