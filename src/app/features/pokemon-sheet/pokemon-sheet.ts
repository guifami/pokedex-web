import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { MatTabsModule } from '@angular/material/tabs';
import { Pokemon, mainType, picture } from '../../domain/pokemon';
import { StatBar } from '../stat-bar/stat-bar';

export interface PokemonSheetData {
  readonly pokemon: Pokemon;
  readonly animated: boolean;
}

@Component({
  selector: 'app-pokemon-sheet',
  imports: [DecimalPipe, MatTabsModule, StatBar],
  templateUrl: './pokemon-sheet.html',
  styleUrl: './pokemon-sheet.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-type]': 'type' },
})
export class PokemonSheet {
  private readonly data = inject<PokemonSheetData>(MAT_BOTTOM_SHEET_DATA);

  protected readonly pokemon = this.data.pokemon;
  protected readonly type = mainType(this.pokemon);
  protected readonly image = picture(this.pokemon, this.data.animated);
  protected readonly abilities = this.pokemon.abilities.join(', ');
}
