import {
  addItem,
  clearBought,
  deleteItem,
  groupByHouse,
  pendingTotalCents,
  pendingTotalsByHouse,
  toggleBought,
  updateItem,
} from './shopping';
import { createSampleState } from './stateFixtures';

function stateWithItems() {
  const state = createSampleState();
  state.shoppingItems = [
    { id: 'i1', name: 'Café', houseId: 'house-a', bought: true },
    { id: 'i2', name: 'Pão', houseId: 'house-a', bought: false },
    { id: 'i3', name: 'Leite', houseId: 'house-a', bought: false },
    { id: 'i4', name: 'Lâmpada', houseId: 'house-b', bought: false },
  ];
  return state;
}

describe('addItem', () => {
  it('appends a trimmed, unbought item', () => {
    const state = addItem(createSampleState(), 'i9', '  Arroz ', 'house-b');
    expect(state.shoppingItems.at(-1)).toEqual({
      id: 'i9',
      name: 'Arroz',
      houseId: 'house-b',
      bought: false,
    });
  });

  it('ignores a blank name', () => {
    const sample = createSampleState();
    expect(addItem(sample, 'i9', '   ', 'house-a')).toBe(sample);
  });

  it('ignores a house that does not exist', () => {
    const sample = createSampleState();
    expect(addItem(sample, 'i9', 'Arroz', 'house-zzz')).toBe(sample);
  });
});

describe('toggleBought', () => {
  it('flips only the target item', () => {
    const state = toggleBought(stateWithItems(), 'i2');
    expect(state.shoppingItems.map((item) => item.bought)).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });
});

describe('deleteItem', () => {
  it('removes only the target item', () => {
    const state = deleteItem(stateWithItems(), 'i2');
    expect(state.shoppingItems.map((item) => item.id)).toEqual(['i1', 'i3', 'i4']);
  });
});

describe('clearBought', () => {
  it('removes bought items and keeps the order of the rest', () => {
    const state = clearBought(stateWithItems());
    expect(state.shoppingItems.map((item) => item.id)).toEqual(['i2', 'i3', 'i4']);
  });
});

describe('groupByHouse', () => {
  it('groups by house, unbought first, omitting empty houses for "all"', () => {
    const state = stateWithItems();
    state.houses.push({ id: 'house-c', name: 'Praia' });
    const groups = groupByHouse(state, 'all');
    expect(groups.map((group) => group.house.id)).toEqual(['house-a', 'house-b']);
    expect(groups[0].items.map((item) => item.id)).toEqual(['i2', 'i3', 'i1']);
  });

  it('returns only the filtered house, even when it is empty', () => {
    const state = stateWithItems();
    state.shoppingItems = state.shoppingItems.filter(
      (item) => item.houseId === 'house-a',
    );
    const groups = groupByHouse(state, 'house-b');
    expect(groups).toEqual([{ house: state.houses[1], items: [] }]);
  });

  it('treats an unknown filter as "all"', () => {
    const groups = groupByHouse(stateWithItems(), 'house-zzz');
    expect(groups.map((group) => group.house.id)).toEqual(['house-a', 'house-b']);
  });
});

describe('addItem with price', () => {
  it('stores a valid price', () => {
    const state = addItem(createSampleState(), 'i9', 'Arroz', 'house-a', 1890);
    expect(state.shoppingItems.at(-1)?.priceCents).toBe(1890);
  });

  it.each([null, 0, undefined])('stores no priceCents key for %s', (price) => {
    const state = addItem(createSampleState(), 'i9', 'Arroz', 'house-a', price);
    expect(state.shoppingItems.at(-1)).not.toHaveProperty('priceCents');
  });

  it('ignores a price above the maximum', () => {
    const sample = createSampleState();
    expect(addItem(sample, 'i9', 'Arroz', 'house-a', 1000000000000000)).toBe(sample);
  });
});

describe('updateItem', () => {
  const changes = { name: 'Pão', priceCents: null, houseId: 'house-a' };

  it('trims the name, changes house and keeps bought', () => {
    const state = updateItem(stateWithItems(), 'i1', {
      ...changes,
      name: '  Café forte ',
      houseId: 'house-b',
    });
    expect(state.shoppingItems[0]).toEqual({
      id: 'i1',
      name: 'Café forte',
      houseId: 'house-b',
      bought: true,
    });
  });

  it('sets a price and removes it with null', () => {
    const priced = updateItem(stateWithItems(), 'i2', { ...changes, priceCents: 500 });
    expect(priced.shoppingItems[1].priceCents).toBe(500);
    const cleared = updateItem(priced, 'i2', changes);
    expect(cleared.shoppingItems[1]).not.toHaveProperty('priceCents');
  });

  it('treats a zero price as no price', () => {
    const state = updateItem(stateWithItems(), 'i2', { ...changes, priceCents: 0 });
    expect(state.shoppingItems[1]).not.toHaveProperty('priceCents');
  });

  it.each([
    ['empty name', 'i2', { ...changes, name: '  ' }],
    ['unknown house', 'i2', { ...changes, houseId: 'house-zzz' }],
    ['unknown id', 'nope', changes],
    ['invalid price', 'i2', { ...changes, priceCents: -1 }],
    ['price too high', 'i2', { ...changes, priceCents: 1000000000000000 }],
  ])('returns the same state for %s', (_label, id, bad) => {
    const state = stateWithItems();
    expect(updateItem(state, id, bad)).toBe(state);
  });
});

describe('pending totals', () => {
  function priced() {
    const state = createSampleState();
    state.shoppingItems = [
      { id: 'a', name: 'A', houseId: 'house-a', bought: true, priceCents: 1000 },
      { id: 'b', name: 'B', houseId: 'house-a', bought: false, priceCents: 250 },
      { id: 'c', name: 'C', houseId: 'house-a', bought: false },
    ];
    return state;
  }

  it('sums unbought prices and follows toggles', () => {
    const state = priced();
    expect(pendingTotalCents(state)).toBe(250);
    const once = toggleBought(state, 'a');
    expect(pendingTotalCents(once)).toBe(1250);
    expect(pendingTotalCents(toggleBought(once, 'a'))).toBe(250);
  });

  it('totals per house in order, including empty houses', () => {
    const state = priced();
    state.shoppingItems.push({
      id: 'd',
      name: 'D',
      houseId: 'house-b',
      bought: false,
      priceCents: 700,
    });
    const ids = state.houses.map((h) => h.id);
    expect(pendingTotalsByHouse(state).map((t) => [t.house.id, t.totalCents])).toEqual([
      ['house-a', 250],
      ['house-b', 700],
    ]);
    const onlyB = {
      ...state,
      shoppingItems: state.shoppingItems.filter((i) => i.houseId === 'house-b'),
    };
    expect(pendingTotalsByHouse(onlyB).map((t) => [t.house.id, t.totalCents])).toEqual([
      ['house-a', 0],
      ['house-b', 700],
    ]);
    expect(
      pendingTotalsByHouse({ ...state, shoppingItems: [] }).map((t) => t.house.id),
    ).toEqual(ids);
  });
});
