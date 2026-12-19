import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** The highest base stat of any Pokémon. */
const HIGHEST = 255;

@Component({
  selector: 'app-stat-bar',
  template: `<span [style.width.%]="width()">{{ value() }}</span>`,
  styleUrl: './stat-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'meter',
    'aria-valuemin': '0',
    'aria-valuemax': '255',
    '[attr.aria-valuenow]': 'value()',
    '[attr.aria-label]': 'label()',
  },
})
export class StatBar {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  protected readonly width = computed(() => (this.value() / HIGHEST) * 100);
}
