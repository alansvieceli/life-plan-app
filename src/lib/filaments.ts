import type { AppState, Filament, NamedOption } from './appState';
import { moveInGroup } from './moveById';
import { foldText } from './text';

const MAX_SPOOLS = 999;

export const MAX_COLORS = 4;

export type FilamentDraft = Omit<Filament, 'id'>;

export type OptionList = 'filamentTypes' | 'filamentBrands';

export type FilamentRowData = { filament: Filament; brandName: string };

type FilamentGroup = {
  type: NamedOption;
  totalSpools: number;
  data: FilamentRowData[];
};

const HEX_PATTERN = /^#?([0-9a-f]{6})$/i;

export function normalizeHex(text: string): string | null {
  const match = HEX_PATTERN.exec(text.trim());
  return match ? `#${match[1].toUpperCase()}` : null;
}

// The stored extra colors: [] when there are none, null when they are invalid.
export function normalizeExtraHexes(value: unknown): string[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > MAX_COLORS - 1) return null;
  const hexes = value.map((hex) =>
    typeof hex === 'string' ? normalizeHex(hex) : null,
  );
  return hexes.every((hex) => hex !== null) ? hexes : null;
}

export function filamentHexes(filament: FilamentDraft): string[] {
  return [filament.colorHex, ...(filament.extraHexes ?? [])];
}

export function isValidSpools(value: unknown): value is number {
  return (
    Number.isInteger(value) && (value as number) >= 0 && (value as number) <= MAX_SPOOLS
  );
}

export function sortedOptions(options: NamedOption[]): NamedOption[] {
  return [...options].sort((a, b) => foldText(a.name).localeCompare(foldText(b.name)));
}

export function optionNameError(
  state: AppState,
  list: OptionList,
  id: string | null,
  name: string,
): 'empty' | 'duplicate' | null {
  const folded = foldText(name);
  if (folded === '') return 'empty';
  const isTaken = state[list].some(
    (option) => option.id !== id && foldText(option.name) === folded,
  );
  return isTaken ? 'duplicate' : null;
}

export function saveOption(
  state: AppState,
  list: OptionList,
  id: string | null,
  newId: string,
  name: string,
): AppState {
  if (optionNameError(state, list, id, name) !== null) return state;
  const saved = { id: id ?? newId, name: name.trim() };
  return {
    ...state,
    [list]:
      id === null
        ? [...state[list], saved]
        : state[list].map((option) => (option.id === id ? saved : option)),
  };
}

export function isOptionInUse(state: AppState, list: OptionList, id: string): boolean {
  const key = list === 'filamentTypes' ? 'typeId' : 'brandId';
  return state.filaments.some((filament) => filament[key] === id);
}

export function deleteOption(state: AppState, list: OptionList, id: string): AppState {
  if (isOptionInUse(state, list, id)) return state;
  return { ...state, [list]: state[list].filter((option) => option.id !== id) };
}

export function saveFilament(
  state: AppState,
  id: string | null,
  newId: string,
  draft: FilamentDraft,
): AppState {
  const colorName = draft.colorName.trim();
  const colorHex = normalizeHex(draft.colorHex);
  const extraHexes = normalizeExtraHexes(draft.extraHexes);
  if (
    colorName === '' ||
    colorHex === null ||
    extraHexes === null ||
    !isValidSpools(draft.spools) ||
    !state.filamentTypes.some((type) => type.id === draft.typeId) ||
    !state.filamentBrands.some((brand) => brand.id === draft.brandId)
  ) {
    return state;
  }
  const line = draft.line?.trim();
  const saved: Filament = {
    id: id ?? newId,
    typeId: draft.typeId,
    brandId: draft.brandId,
    colorName,
    colorHex,
    ...(extraHexes.length > 0 ? { extraHexes } : null),
    ...(line ? { line } : null),
    spools: draft.spools,
  };
  const current = state.filaments.find((filament) => filament.id === id);
  // A new filament, or one that changed groups, goes to the top of its group.
  const filaments =
    current?.typeId === saved.typeId
      ? state.filaments.map((filament) => (filament.id === id ? saved : filament))
      : [saved, ...state.filaments.filter((filament) => filament.id !== id)];
  return { ...state, filaments };
}

// Moves a filament among the ones of its type.
export function moveFilament(state: AppState, id: string, toIndex: number): AppState {
  const typeId = state.filaments.find((filament) => filament.id === id)?.typeId;
  const filaments = moveInGroup(
    state.filaments,
    (filament) => filament.typeId === typeId,
    id,
    toIndex,
  );
  return filaments === state.filaments ? state : { ...state, filaments };
}

export function deleteFilament(state: AppState, id: string): AppState {
  return {
    ...state,
    filaments: state.filaments.filter((filament) => filament.id !== id),
  };
}

export function clampSpools(value: number): number {
  return Math.min(Math.max(value, 0), MAX_SPOOLS);
}

export function changeSpools(state: AppState, id: string, delta: number): AppState {
  return {
    ...state,
    filaments: state.filaments.map((filament) =>
      filament.id === id
        ? { ...filament, spools: clampSpools(filament.spools + delta) }
        : filament,
    ),
  };
}

// The order of the list before the user could arrange it.
export function sortFilamentsByColor(
  filaments: Filament[],
  brands: NamedOption[],
): Filament[] {
  const brandNames = new Map(brands.map((b) => [b.id, b.name]));
  const sortKey = (filament: Filament) =>
    foldText(`${filament.colorName}\n${brandNames.get(filament.brandId)}`);
  return [...filaments].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
}

export function groupFilaments(state: AppState): FilamentGroup[] {
  const brandNames = new Map(state.filamentBrands.map((b) => [b.id, b.name]));
  return sortedOptions(state.filamentTypes)
    .map((type) => {
      const data = state.filaments
        .filter((filament) => filament.typeId === type.id)
        .map((filament) => ({
          filament,
          brandName: brandNames.get(filament.brandId) ?? '',
        }));
      const totalSpools = data.reduce((sum, row) => sum + row.filament.spools, 0);
      return { type, totalSpools, data };
    })
    .filter((group) => group.data.length > 0);
}
