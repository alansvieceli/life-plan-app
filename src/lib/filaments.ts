import type { AppState, Filament, NamedOption } from './appState';
import { foldText } from './text';

const MAX_SPOOLS = 999;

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
  if (
    colorName === '' ||
    colorHex === null ||
    !isValidSpools(draft.spools) ||
    !state.filamentTypes.some((type) => type.id === draft.typeId) ||
    !state.filamentBrands.some((brand) => brand.id === draft.brandId)
  ) {
    return state;
  }
  const saved: Filament = { ...draft, id: id ?? newId, colorName, colorHex };
  return {
    ...state,
    filaments:
      id === null
        ? [...state.filaments, saved]
        : state.filaments.map((filament) => (filament.id === id ? saved : filament)),
  };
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

export function groupFilaments(state: AppState): FilamentGroup[] {
  const brandNames = new Map(state.filamentBrands.map((b) => [b.id, b.name]));
  const sortKey = (row: FilamentRowData) =>
    foldText(`${row.filament.colorName}\n${row.brandName}`);
  return sortedOptions(state.filamentTypes)
    .map((type) => {
      const data = state.filaments
        .filter((filament) => filament.typeId === type.id)
        .map((filament) => ({
          filament,
          brandName: brandNames.get(filament.brandId) ?? '',
        }))
        .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
      const totalSpools = data.reduce((sum, row) => sum + row.filament.spools, 0);
      return { type, totalSpools, data };
    })
    .filter((group) => group.data.length > 0);
}
