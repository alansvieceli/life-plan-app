import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type ActivityDraft, removeActivity, upsertActivity } from '../lib/activities';
import { type AppState, createDefaultState, parseStoredState } from '../lib/appState';
import {
  changeSpools,
  deleteFilament,
  deleteOption,
  type FilamentDraft,
  moveFilament,
  type OptionList,
  saveFilament,
  saveOption,
} from '../lib/filaments';
import {
  addHouse,
  type DeleteBlock,
  deleteBlockReason,
  deleteHouse,
  moveHouse,
  renameHouse,
} from '../lib/houses';
import { createId } from '../lib/ids';
import {
  addPrintItem,
  clearPrinted,
  deletePrintItem,
  movePrintItem,
  togglePrinted,
} from '../lib/printItems';
import {
  countExpiredOneOffs as countExpired,
  purgeOldOneOffs as purgeOneOffs,
} from '../lib/retention';
import {
  addItem,
  clearBought,
  deleteItem,
  type ItemChanges,
  toggleBought,
  updateItem,
} from '../lib/shopping';
import {
  addTask,
  deleteTask,
  rollOverTasks as rollOver,
  toggleTask,
  updateTask,
} from '../lib/tasks';

const STORAGE_KEY = '@life-plan-app/state/v1';
const LOAD_ERROR = 'Não foi possível ler os dados salvos.';
const SAVE_ERROR = 'Não foi possível salvar os dados.';

export function useAppState() {
  const [state, setState] = useState<AppState>(createDefaultState);
  const [isLoaded, setIsLoaded] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  // A failed read must never be followed by a save that overwrites the stored data.
  const canSave = useRef(true);
  // Every action starts from this, never from the rendered state: two actions can fire
  // before the next render, and the second would undo the first.
  const latest = useRef(state);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(async (raw) => {
        const loaded = parseStoredState(raw);
        if (loaded.wasInvalid && raw !== null) {
          await AsyncStorage.setItem(`${STORAGE_KEY}.invalid`, raw);
        }
        latest.current = loaded.state;
        setState(loaded.state);
      })
      .catch(() => {
        canSave.current = false;
        setLoadFailed(true);
        setSaveError(LOAD_ERROR);
      })
      .finally(() => setIsLoaded(true));
  }, []);

  const update = useCallback((next: AppState) => {
    latest.current = next;
    setState(next);
    if (!canSave.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      .then(() => setSaveError(null))
      .catch(() => setSaveError(SAVE_ERROR));
  }, []);

  return {
    state,
    isLoaded,
    loadFailed,
    saveError,
    addHouse: (name: string) =>
      update(addHouse(latest.current, createId('house'), name)),
    renameHouse: (id: string, name: string) =>
      update(renameHouse(latest.current, id, name)),
    moveHouse: (id: string, toIndex: number) =>
      update(moveHouse(latest.current, id, toIndex)),
    deleteHouse: (id: string) => update(deleteHouse(latest.current, id)),
    getDeleteBlock: (id: string): DeleteBlock | null => deleteBlockReason(state, id),
    addShoppingItem: (name: string, houseId: string, priceCents: number | null) =>
      update(addItem(latest.current, createId('item'), name, houseId, priceCents)),
    updateShoppingItem: (id: string, changes: ItemChanges) =>
      update(updateItem(latest.current, id, changes)),
    toggleShoppingItem: (id: string) => update(toggleBought(latest.current, id)),
    deleteShoppingItem: (id: string) => update(deleteItem(latest.current, id)),
    clearBoughtItems: () => update(clearBought(latest.current)),
    saveActivity: (id: string | null, draft: ActivityDraft) =>
      update(upsertActivity(latest.current, id ?? createId(draft.kind), draft)),
    deleteActivity: (kind: 'routine' | 'oneoff', id: string) =>
      update(removeActivity(latest.current, kind, id)),
    purgeOldOneOffs: (keepDays: number) => {
      const next = purgeOneOffs(latest.current, keepDays, new Date());
      if (next !== latest.current) update(next);
    },
    rollOverTasks: () => {
      const next = rollOver(latest.current, new Date());
      if (next !== latest.current) update(next);
    },
    addTask: (title: string, date: string) =>
      update(addTask(latest.current, createId('task'), title, date)),
    updateTask: (id: string, title: string, date: string) =>
      update(updateTask(latest.current, id, title, date)),
    toggleTask: (id: string) => update(toggleTask(latest.current, id)),
    deleteTask: (id: string) => update(deleteTask(latest.current, id)),
    addPrintItem: (title: string, url: string) =>
      update(addPrintItem(latest.current, createId('print'), title, url)),
    togglePrintItem: (id: string) => update(togglePrinted(latest.current, id)),
    movePrintItem: (id: string, toIndex: number) =>
      update(movePrintItem(latest.current, id, toIndex)),
    deletePrintItem: (id: string) => update(deletePrintItem(latest.current, id)),
    clearPrintedItems: () => update(clearPrinted(latest.current)),
    saveFilament: (id: string | null, draft: FilamentDraft) =>
      update(saveFilament(latest.current, id, createId('filament'), draft)),
    moveFilament: (id: string, toIndex: number) =>
      update(moveFilament(latest.current, id, toIndex)),
    changeFilamentSpools: (id: string, delta: number) =>
      update(changeSpools(latest.current, id, delta)),
    deleteFilament: (id: string) => update(deleteFilament(latest.current, id)),
    saveFilamentOption: (list: OptionList, id: string | null, name: string) =>
      update(saveOption(latest.current, list, id, createId('option'), name)),
    deleteFilamentOption: (list: OptionList, id: string) =>
      update(deleteOption(latest.current, list, id)),
    countExpiredOneOffs: (keepDays: number) =>
      countExpired(state, keepDays, new Date()),
    replaceState: update,
    resetState: () => update(createDefaultState()),
  };
}

export type AppStore = ReturnType<typeof useAppState>;
