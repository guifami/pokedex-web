import { aPokemon } from '../testing/pokemon';
import { mainType, picture } from './pokemon';

describe('Pokemon', () => {
  it('is colored by its first type', () => {
    expect(mainType(aPokemon())).toBe('grass');
    expect(mainType(aPokemon({ types: [] }))).toBe('normal');
  });

  it('has a still and an animated picture', () => {
    expect(picture(aPokemon(), false)).toBe('bulbasaur.png');
    expect(picture(aPokemon(), true)).toContain('/bulbasaur.gif');
  });
});
