import type { AppState } from './appState';
import {
  changeSpools,
  deleteFilament,
  deleteOption,
  type FilamentDraft,
  filamentHexes,
  groupFilaments,
  isOptionInUse,
  moveFilament,
  normalizeHex,
  optionNameError,
  saveFilament,
  saveOption,
  sortedOptions,
} from './filaments';
import { createSampleState } from './stateFixtures';

const draft = (changes: Partial<FilamentDraft> = {}): FilamentDraft => ({
  typeId: 'type-petg',
  brandId: 'brand-elegoo',
  colorName: 'Black',
  colorHex: '#000000',
  spools: 1,
  ...changes,
});

const petgIds = (state: AppState) =>
  state.filaments.filter((f) => f.typeId === 'type-petg').map((f) => f.id);

// The PLA sample plus three PETG, added in the order a, b, c.
const petgState = () =>
  ['a', 'b', 'c'].reduce(
    (state, id) => saveFilament(state, null, id, draft()),
    createSampleState(),
  );

describe('normalizeHex', () => {
  it.each([
    ['#0a7be0', '#0A7BE0'],
    ['0A7BE0', '#0A7BE0'],
    [' #0a7be0 ', '#0A7BE0'],
  ])('reads %p', (text, expected) => {
    expect(normalizeHex(text)).toBe(expected);
  });

  it.each(['', '#', '#12345', '#1234567', 'azul', '#GGGGGG'])('rejects %p', (text) => {
    expect(normalizeHex(text)).toBeNull();
  });
});

describe('types and brands', () => {
  it('adds a trimmed name', () => {
    const next = saveOption(
      createSampleState(),
      'filamentBrands',
      null,
      'b1',
      ' SUNLU ',
    );
    expect(next.filamentBrands).toContainEqual({ id: 'b1', name: 'SUNLU' });
  });

  it('renames in place', () => {
    const next = saveOption(
      createSampleState(),
      'filamentTypes',
      'type-pla',
      'x',
      'PLA+',
    );
    expect(next.filamentTypes[0]).toEqual({ id: 'type-pla', name: 'PLA+' });
    expect(next.filamentTypes).toHaveLength(2);
  });

  it('rejects blank and repeated names, ignoring case and accents', () => {
    const state = createSampleState();
    expect(optionNameError(state, 'filamentTypes', null, '  ')).toBe('empty');
    expect(optionNameError(state, 'filamentTypes', null, ' pla ')).toBe('duplicate');
    expect(saveOption(state, 'filamentTypes', null, 'x', 'pla')).toBe(state);
    expect(saveOption(state, 'filamentTypes', null, 'x', '')).toBe(state);
  });

  it('lets an option keep its own name with another case', () => {
    const state = createSampleState();
    expect(optionNameError(state, 'filamentTypes', 'type-pla', 'Pla')).toBeNull();
  });

  it('does not delete an option in use', () => {
    const state = createSampleState();
    expect(isOptionInUse(state, 'filamentTypes', 'type-pla')).toBe(true);
    expect(isOptionInUse(state, 'filamentBrands', 'brand-voolt3d')).toBe(true);
    expect(deleteOption(state, 'filamentTypes', 'type-pla')).toBe(state);
  });

  it('deletes an option that no filament uses', () => {
    const next = deleteOption(createSampleState(), 'filamentTypes', 'type-petg');
    expect(next.filamentTypes.map((type) => type.name)).toEqual(['PLA']);
  });

  it('sorts by name without changing the source', () => {
    const options = [
      { id: '1', name: 'Voolt3D' },
      { id: '2', name: 'eSUN' },
      { id: '3', name: 'ELEGOO' },
    ];
    expect(sortedOptions(options).map((option) => option.name)).toEqual([
      'ELEGOO',
      'eSUN',
      'Voolt3D',
    ]);
    expect(options[0].name).toBe('Voolt3D');
  });
});

describe('saveFilament', () => {
  it('adds a filament with normalized values', () => {
    const next = saveFilament(
      createSampleState(),
      null,
      'f2',
      draft({ colorName: ' Black ', colorHex: '#00aa00' }),
    );
    expect(next.filaments[0]).toEqual({
      id: 'f2',
      ...draft({ colorHex: '#00AA00' }),
    });
  });

  it('updates in place', () => {
    const next = saveFilament(petgState(), 'b', 'x', draft({ colorName: 'White' }));
    expect(petgIds(next)).toEqual(['c', 'b', 'a']);
    expect(next.filaments[1].colorName).toBe('White');
  });

  it('puts a new filament, or one that changed type, at the top of its group', () => {
    const state = petgState();
    expect(petgIds(state)).toEqual(['c', 'b', 'a']);
    const next = saveFilament(state, 'filament-1', 'x', draft());
    expect(petgIds(next)).toEqual(['filament-1', 'c', 'b', 'a']);
    expect(next.filaments).toHaveLength(4);
  });

  it('stores the line trimmed, and nothing when it is blank', () => {
    const add = (line: string) =>
      saveFilament(createSampleState(), null, 'f2', draft({ line })).filaments[0];
    expect(add(' Silk ').line).toBe('Silk');
    expect('line' in add('  ')).toBe(false);
  });

  const invalid: Partial<FilamentDraft>[] = [
    { typeId: 'nope' },
    { brandId: 'nope' },
    { colorName: ' ' },
    { colorHex: '#12' },
    { spools: -1 },
    { spools: 1.5 },
    { spools: 1000 },
  ];
  it.each(invalid)('ignores an invalid draft %p', (changes) => {
    const state = createSampleState();
    expect(saveFilament(state, null, 'f2', draft(changes))).toBe(state);
  });

  it('keeps up to four colors, normalized', () => {
    const next = saveFilament(
      createSampleState(),
      null,
      'f2',
      draft({ extraHexes: ['c0c0c0', '#00aa00', '#0000FF'] }),
    );
    expect(filamentHexes(next.filaments[0])).toEqual([
      '#000000',
      '#C0C0C0',
      '#00AA00',
      '#0000FF',
    ]);
  });

  it('stores no extra colors for a single-color filament', () => {
    const next = saveFilament(
      createSampleState(),
      null,
      'f2',
      draft({ extraHexes: [] }),
    );
    expect(next.filaments[0]).toEqual({ id: 'f2', ...draft() });
    expect('extraHexes' in next.filaments[0]).toBe(false);
  });

  it.each([[['#12']], [['#111111', '#222222', '#333333', '#444444']]])(
    'ignores a draft with invalid extra colors %p',
    (extraHexes) => {
      const state = createSampleState();
      expect(saveFilament(state, null, 'f2', draft({ extraHexes }))).toBe(state);
    },
  );

  it('deletes only the given filament', () => {
    const two = saveFilament(createSampleState(), null, 'f2', draft());
    expect(deleteFilament(two, 'filament-1').filaments.map((f) => f.id)).toEqual([
      'f2',
    ]);
  });
});

describe('changeSpools', () => {
  it('adds and removes spools', () => {
    const state = createSampleState();
    expect(changeSpools(state, 'filament-1', 1).filaments[0].spools).toBe(3);
    expect(changeSpools(state, 'filament-1', -1).filaments[0].spools).toBe(1);
  });

  it('keeps the filament at zero and never goes below', () => {
    const empty = changeSpools(createSampleState(), 'filament-1', -2);
    expect(empty.filaments[0].spools).toBe(0);
    expect(changeSpools(empty, 'filament-1', -1).filaments[0].spools).toBe(0);
  });

  it('never goes above 999', () => {
    const full = changeSpools(createSampleState(), 'filament-1', 5000);
    expect(full.filaments[0].spools).toBe(999);
  });
});

describe('moveFilament', () => {
  it('moves among the filaments of the same type only', () => {
    let state = petgState();
    state = saveFilament(state, null, 'pla', draft({ typeId: 'type-pla' }));
    const next = moveFilament(state, 'c', 2);
    expect(petgIds(next)).toEqual(['b', 'a', 'c']);
    expect(groupFilaments(next)[1].data.map((row) => row.filament.id)).toEqual([
      'pla',
      'filament-1',
    ]);
  });

  it('returns the same state when nothing moves', () => {
    const state = petgState();
    expect(moveFilament(state, 'c', 0)).toBe(state);
    expect(moveFilament(state, 'c', -1)).toBe(state);
    expect(moveFilament(state, 'nope', 1)).toBe(state);
  });
});

describe('groupFilaments', () => {
  it('groups by type with totals, in the stored order', () => {
    let state = createSampleState();
    state = saveFilament(state, null, 'f2', draft({ colorName: 'Preto', spools: 0 }));
    state = saveFilament(state, null, 'f3', draft({ colorName: 'Black', spools: 4 }));
    state = saveFilament(state, null, 'f4', {
      ...draft({ colorName: 'Black' }),
      brandId: 'brand-voolt3d',
    });
    const groups = groupFilaments(state);
    expect(groups.map((g) => [g.type.name, g.totalSpools])).toEqual([
      ['PETG', 5],
      ['PLA', 2],
    ]);
    expect(groups[0].data.map((row) => [row.filament.id, row.brandName])).toEqual([
      ['f4', 'Voolt3D'],
      ['f3', 'ELEGOO'],
      ['f2', 'ELEGOO'],
    ]);
  });

  it('leaves out types without filaments', () => {
    expect(groupFilaments(createSampleState()).map((g) => g.type.name)).toEqual([
      'PLA',
    ]);
  });
});
