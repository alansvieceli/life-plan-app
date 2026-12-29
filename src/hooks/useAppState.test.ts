import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppState } from '../lib/appState';
import { useAppState } from './useAppState';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(() => Promise.resolve(null)),
    setItem: jest.fn(() => Promise.resolve()),
  },
}));

// One render only: every action below runs from the same, already stale, render.
jest.mock('react', () => ({
  ...jest.requireActual('react'),
  useCallback: (callback: unknown) => callback,
  useEffect: () => {},
  useRef: (current: unknown) => ({ current }),
  useState: (initial: unknown) => [
    typeof initial === 'function' ? initial() : initial,
    () => {},
  ],
}));

function saved(): AppState {
  const [, json] = jest.mocked(AsyncStorage.setItem).mock.lastCall ?? [];
  return JSON.parse(json ?? 'null');
}

describe('useAppState actions fired from the same render', () => {
  it('keep every house and shopping item change', () => {
    const store = useAppState();
    store.addHouse('A');
    store.addHouse('B');
    expect(saved().houses.map((house) => house.name)).toEqual([
      'Casa 1',
      'Casa 2',
      'A',
      'B',
    ]);
    const [first, second] = saved().houses.slice(-2);
    store.renameHouse(first.id, 'A2');
    store.moveHouse(second.id, 0);
    store.addShoppingItem('Mesa', first.id, 100);
    store.addShoppingItem('Cama', first.id, 200);
    store.addShoppingItem('Copo', first.id, 300);
    const [table, bed, cup] = saved().shoppingItems;
    store.updateShoppingItem(table.id, {
      name: 'Mesa nova',
      houseId: first.id,
      priceCents: 100,
    });
    store.toggleShoppingItem(bed.id);
    store.clearBoughtItems();
    store.deleteShoppingItem(cup.id);

    expect(saved().houses[0].name).toBe('B');
    expect(saved().houses.map((house) => house.name)).toContain('A2');
    expect(saved().shoppingItems.map((item) => item.name)).toEqual(['Mesa nova']);

    store.deleteHouse(second.id);
    expect(saved().houses.map((house) => house.name)).not.toContain('B');
    expect(saved().shoppingItems).toHaveLength(1);
  });

  it('keep every activity, task and print item change', () => {
    const store = useAppState();
    const draft = { title: 'Médico', startTime: '10:00', durationMin: 60 };
    store.saveActivity(null, { ...draft, kind: 'oneoff', date: '2026-12-30' });
    store.saveActivity(null, { ...draft, kind: 'routine', weekdays: [1] });
    store.addTask('Pagar', '2026-12-30');
    store.addTask('Ligar', '2026-12-30');
    store.addPrintItem('Vaso', 'https://site.com/Vaso');
    store.addPrintItem('Gancho', 'https://site.com/Gancho');
    store.addPrintItem('Caixa', 'https://site.com/Caixa');
    const { oneOffs, tasks, printItems } = saved();
    store.deleteActivity('oneoff', oneOffs[0].id);
    store.updateTask(tasks[0].id, 'Pagar luz', '2026-12-31');
    store.toggleTask(tasks[0].id);
    store.deleteTask(tasks[1].id);
    const idOf = (title: string) => printItems.find((item) => item.title === title)?.id;
    store.movePrintItem(idOf('Caixa') ?? '', 0);
    store.togglePrintItem(idOf('Vaso') ?? '');
    store.clearPrintedItems();
    store.deletePrintItem(idOf('Gancho') ?? '');

    expect(saved().oneOffs).toEqual([]);
    expect(saved().routines).toHaveLength(1);
    expect(saved().tasks).toEqual([
      expect.objectContaining({ title: 'Pagar luz', date: '2026-12-31', done: true }),
    ]);
    expect(saved().printItems.map((item) => item.title)).toEqual(['Caixa']);
  });
});
