import type { AppState, House, ShoppingItem } from './appState';
import { isValidPriceCents } from './money';

export type HouseGroup = { house: House; items: ShoppingItem[] };

// null, 0 or omitted means no price; anything else must be a valid price.
function priceField(priceCents: number | null | undefined) {
  if (priceCents == null || priceCents === 0) return {};
  return isValidPriceCents(priceCents) ? { priceCents } : null;
}

export function addItem(
  state: AppState,
  id: string,
  name: string,
  houseId: string,
  priceCents?: number | null,
): AppState {
  const trimmed = name.trim();
  const price = priceField(priceCents);
  if (
    trimmed === '' ||
    price === null ||
    !state.houses.some((house) => house.id === houseId)
  ) {
    return state;
  }
  return {
    ...state,
    shoppingItems: [
      ...state.shoppingItems,
      { id, name: trimmed, houseId, bought: false, ...price },
    ],
  };
}

export type ItemChanges = { name: string; priceCents: number | null; houseId: string };

export function updateItem(
  state: AppState,
  id: string,
  changes: ItemChanges,
): AppState {
  const name = changes.name.trim();
  const price = priceField(changes.priceCents);
  if (
    name === '' ||
    price === null ||
    !state.houses.some((house) => house.id === changes.houseId) ||
    !state.shoppingItems.some((item) => item.id === id)
  ) {
    return state;
  }
  return {
    ...state,
    shoppingItems: state.shoppingItems.map((item) => {
      if (item.id !== id) return item;
      const { priceCents: _old, ...rest } = item;
      return { ...rest, name, houseId: changes.houseId, ...price };
    }),
  };
}

function pendingCents(items: ShoppingItem[]): number {
  return items.reduce(
    (sum, item) => sum + (item.bought ? 0 : (item.priceCents ?? 0)),
    0,
  );
}

export function pendingTotalCents(state: AppState): number {
  return pendingCents(state.shoppingItems);
}

export type HouseTotal = { house: House; totalCents: number };

export function pendingTotalsByHouse(state: AppState): HouseTotal[] {
  return state.houses.map((house) => ({
    house,
    totalCents: pendingCents(state.shoppingItems.filter((i) => i.houseId === house.id)),
  }));
}

export function toggleBought(state: AppState, id: string): AppState {
  return {
    ...state,
    shoppingItems: state.shoppingItems.map((item) =>
      item.id === id ? { ...item, bought: !item.bought } : item,
    ),
  };
}

export function deleteItem(state: AppState, id: string): AppState {
  return {
    ...state,
    shoppingItems: state.shoppingItems.filter((item) => item.id !== id),
  };
}

export function clearBought(state: AppState): AppState {
  return {
    ...state,
    shoppingItems: state.shoppingItems.filter((item) => !item.bought),
  };
}

export function groupByHouse(state: AppState, filter: string): HouseGroup[] {
  const isHouseFilter = state.houses.some((house) => house.id === filter);
  const houses = isHouseFilter
    ? state.houses.filter((house) => house.id === filter)
    : state.houses;
  const groups = houses.map((house) => {
    const items = state.shoppingItems.filter((item) => item.houseId === house.id);
    return {
      house,
      items: [
        ...items.filter((item) => !item.bought),
        ...items.filter((item) => item.bought),
      ],
    };
  });
  return isHouseFilter ? groups : groups.filter((group) => group.items.length > 0);
}
