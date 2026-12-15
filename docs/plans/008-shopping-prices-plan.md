# Plan 008 - Shopping Prices and Totals

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (or superpowers:subagent-driven-development). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Shopping items get an optional price; `Compras` shows how much is left to buy (total and per house), items are added and edited in a form opened by a floating `+` or by tapping the item.

**Architecture:** One optional field (`priceCents`) on `ShoppingItem`, optional when reading so old state and backups load. Pure money helpers in a new `src/lib/money.ts`; totals and edit in `src/lib/shopping.ts`. `useAppState` gains one action. UI reuses `FloatingAddButton` and `ModalShell` from `Semana`.

**Tech Stack:** Expo SDK 56, React Native 0.85, TypeScript strict, Jest (`jest-expo`), Biome, Knip. No new dependencies.

**Spec:** `docs/specs/005-shopping-prices.md` (approved 2026-12-15) and its mockup `docs/specs/005-shopping-prices-mockup.html`.

## Global Constraints

- Android only; no backend; all data on the device; no new dependencies.
- TypeScript strict, no `any`; Biome single quotes, 2 spaces, line width 88; `npm run check` green; `src/lib/` coverage above 80%; duplication at or below 5% (`npm run dup`).
- Standards: `docs/standards/react-native-standards.md` (business rules only in `src/lib/` with tests, named exports, `StyleSheet.create` at the end, colors only from `theme/`, Ionicons only, components ~200 lines max), `docs/standards/ui-copy-policy.md` (pt-BR, sentence case).
- Money in integer cents. `MAX_PRICE_CENTS = 9_999_999` (R$ 99.999,99). Display `R$ 1.234,56` with a plain space after `R$`.
- `priceCents` missing or `0` = no price (shown `Sem preço`, counts as zero). Saving `R$ 0,00` leaves the field out.
- State key `@life-plan-app/state/v1` unchanged; backup `formatVersion` stays `1`.
- UI copy, verbatim from the spec: `Falta comprar`, `Sem preço`, `Novo item`, `Editar item`, `Nome`, `Preço`, `Casa`, `Adicionar`, `Salvar`, `Excluir item`, placeholder `R$ 0,00 (opcional)`, error `Informe o nome.`
- Commits `type: message`, ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Branch: `feat/shopping-prices` from `main`.

## Review Focus

- Backspace in the price field: the visible text `R$ 12,3` must read back as 123 cents (Task 1 test).
- Pasting `R$ 1.234,56` or `1.234,56` into the price field gives 123456 cents (Task 1 test).
- Clearing the price while editing an item removes the price, not keeps the old one (Task 3 test: `updateItem` with `priceCents: null` drops the key).
- Marking an item bought and then unmarking it brings its price back into the totals (Task 3 test).
- A backup written before this spec restores with no prices, and a tampered price fails the hash (Task 2 tests).

---

### Task 1: Money helpers (TDD)

**Files:** Create `src/lib/money.ts`, `src/lib/money.test.ts`.

**Interfaces:**
- Produces: `MAX_PRICE_CENTS: number` (9_999_999); `formatCents(cents: number): string`; `centsFromDigits(text: string): number | null`; `maskCents(cents: number | null): string`; `isValidPriceCents(value: unknown): value is number`.

- [ ] **Step 1: Write the failing tests** in `money.test.ts`:
  - `formatCents`: `0 → 'R$ 0,00'`, `1 → 'R$ 0,01'`, `99 → 'R$ 0,99'`, `100 → 'R$ 1,00'`, `123456 → 'R$ 1.234,56'`, `9999999 → 'R$ 99.999,99'`, `18754288 → 'R$ 187.542,88'`, `100000000 → 'R$ 1.000.000,00'`; and `formatCents(123456).charCodeAt(2) === 32` (plain space).
  - `centsFromDigits`: `'' → null`, `'abc' → null`, `'0' → null`, `'000' → null`, `'1' → 1`, `'12' → 12`, `'1234' → 1234`, `'R$ 12,3' → 123`, `'R$ 1.234,56' → 123456`, `'1.234,56' → 123456`, `'99999999' → 9999999` (8th digit ignored), `'R$ 99.999,991' → 9999999`.
  - `maskCents`: `null → ''`, `1234 → 'R$ 12,34'`.
  - `isValidPriceCents`: true for `0`, `1`, `9999999`; false for `-1`, `1.5`, `10000000`, `'100'`, `NaN`, `undefined`.
- [ ] **Step 2: Run** `npx jest src/lib/money.test.ts` → FAIL (module not found).
- [ ] **Step 3: Implement** in `src/lib/money.ts`. `formatCents` is hand-written (no `Intl`): reais part with `.` every 3 digits from the right, `,`, two-digit cents. `centsFromDigits` keeps digits only, takes the first 7, returns `null` when empty or zero. `maskCents(null)` is `''`, otherwise `formatCents`.
- [ ] **Step 4: Run** `npx jest src/lib/money.test.ts` → PASS.
- [ ] **Step 5: Commit** `feat: add money helpers for shopping prices`.

### Task 2: Price in the state and the backup (TDD)

**Files:** Modify `src/lib/appState.ts` (type `ShoppingItem`, `parseShoppingItem`), `src/lib/appState.test.ts`, `src/lib/backup.test.ts`.

**Interfaces:**
- Consumes: `isValidPriceCents` (Task 1).
- Produces: `ShoppingItem.priceCents?: number` (never `0` after parsing).

- [ ] **Step 1: Write the failing tests.** In `appState.test.ts`, with a state whose items are built in the test:
  - item without `priceCents` → valid, result has no `priceCents` key;
  - item with `priceCents: 1890` → valid, kept;
  - item with `priceCents: 0` → valid, result has no `priceCents` key;
  - `priceCents` of `-1`, `1.5`, `10000000`, `'1890'` → `validateAppState` returns `{ ok: false }`.
  In `backup.test.ts` (`describe('backup with shopping prices')`): round trip of a state with one priced item equals the input; a backup made from a state with no `priceCents` anywhere restores equal; changing `envelope.data.shoppingItems[0].priceCents` after export fails with `'Backup inválido: o conteúdo foi alterado ou está corrompido.'`.
- [ ] **Step 2: Run** `npx jest src/lib/appState.test.ts src/lib/backup.test.ts` → the new tests FAIL.
- [ ] **Step 3: Implement.** `parseShoppingItem`: `priceCents` absent → item without it; present and `isValidPriceCents` → keep when above 0, drop when 0; present and invalid → `null`.
- [ ] **Step 4: Run** the same command → PASS, and `npx jest` → all suites PASS.
- [ ] **Step 5: Commit** `feat: store optional shopping item prices`.

### Task 3: Shopping rules: price on add, edit, totals (TDD)

**Files:** Modify `src/lib/shopping.ts`, `src/lib/shopping.test.ts`.

**Interfaces:**
- Consumes: `isValidPriceCents` (Task 1), `ShoppingItem.priceCents` (Task 2).
- Produces:
  - `addItem(state: AppState, id: string, name: string, houseId: string, priceCents?: number | null): AppState`
  - `type ItemChanges = { name: string; priceCents: number | null; houseId: string }`
  - `updateItem(state: AppState, id: string, changes: ItemChanges): AppState`
  - `pendingTotalCents(state: AppState): number`
  - `type HouseTotal = { house: House; totalCents: number }`
  - `pendingTotalsByHouse(state: AppState): HouseTotal[]`

- [ ] **Step 1: Write the failing tests:**
  - `addItem` with `1890` stores `priceCents: 1890`; with `null`, `0` or omitted stores no `priceCents` key; with `10000000` returns the same state object.
  - `updateItem`: trims the name; changes house; sets a price; `priceCents: null` removes the key; keeps `bought`; empty name, unknown house, unknown id or invalid price return the same state object (`toBe`).
  - `pendingTotalCents`: items `{a: 1000, bought}`, `{b: 250}`, `{c: no price}` → `250`; after `toggleBought` on `a` twice → back to `250`; after one toggle (unbought) → `1250`.
  - `pendingTotalsByHouse`: one entry per house in `state.houses` order, including a house with no items (`0`); values sum per house and ignore bought items.
- [ ] **Step 2: Run** `npx jest src/lib/shopping.test.ts` → the new tests FAIL.
- [ ] **Step 3: Implement** the signatures above. Existing tests of `addItem` (4 arguments) keep passing unchanged.
- [ ] **Step 4: Run** `npx jest src/lib/shopping.test.ts` → PASS.
- [ ] **Step 5: Commit** `feat: add shopping item edit and pending totals`.

### Task 4: Store actions

**Files:** Modify `src/hooks/useAppState.ts`.

**Interfaces:**
- Consumes: `addItem`, `updateItem`, `ItemChanges` (Task 3).
- Produces on `AppStore`: `addShoppingItem(name: string, houseId: string, priceCents: number | null): void` and `updateShoppingItem(id: string, changes: ItemChanges): void`, both through the existing `update`.

- [ ] **Step 1: Change** `addShoppingItem` to pass `priceCents`, add `updateShoppingItem`.
- [ ] **Step 2: Run** `npm run typecheck` → FAIL only at the current call in `ShoppingScreen.tsx` (missing argument); Task 5 replaces that call. To keep this commit green, pass `null` there for now.
- [ ] **Step 3: Run** `npm run typecheck && npx jest` → PASS.
- [ ] **Step 4: Commit** `feat: expose shopping item update action`.

### Task 5: `Compras` UI

**Files:** Create `src/components/shopping/ShoppingSummary.tsx`, `src/components/shopping/ShoppingItemFormModal.tsx`, `src/components/shopping/PriceInput.tsx`. Modify `src/components/shopping/ShoppingScreen.tsx`, `src/components/shopping/ShoppingItemRow.tsx`. Delete `src/components/shopping/AddItemRow.tsx`.

**Interfaces:**
- Consumes: `formatCents`, `maskCents`, `centsFromDigits` (Task 1); `pendingTotalCents`, `pendingTotalsByHouse`, `groupByHouse` (Task 3); store actions (Task 4); `FloatingAddButton`, `ModalShell`, `ChipRow`, `ActionButton`, `confirmAction` (existing).
- `ShoppingItemFormModal` props: `{ editing: ShoppingItem | null; houses: House[]; initialHouseId: string; onSave: (changes: ItemChanges) => void; onDelete: () => void; onClose: () => void }`.
- `PriceInput` props: `{ value: number | null; onChange: (cents: number | null) => void }`; renders a `TextInput` with `keyboardType="number-pad"`, `value={maskCents(value)}`, `onChangeText={(t) => onChange(centsFromDigits(t))}`, placeholder `R$ 0,00 (opcional)`.

- [ ] **Step 1: Build** the screen as in the spec section "Compras tab" and the mockup: summary card (`ShoppingSummary`: total with `numberOfLines={1}` and `adjustsFontSizeToFit`, one line per house with name `numberOfLines={1}` and value never wrapping), filter chips, groups with subtotal (hidden title when a house filter is active, as today), rows with the value on a second line (`Sem preço` in gray italic; bought rows struck through on one line, no value), `Limpar comprados`, `FloatingAddButton` with bottom padding on the list. Numbers use `fontVariant: ['tabular-nums']`; trash touch target 44.
- [ ] **Step 2: Build** `ShoppingItemFormModal` per "Item form": `Novo item`/`Adicionar` or `Editar item`/`Salvar` + `Excluir item` (with `confirmAction`). Empty name shows `Informe o nome.` and does not save. New item starts with the filtered house, else the first house. Tapping the name/value of any row (bought or not) opens edit.
- [ ] **Step 3: Run** `npm run check` → PASS (Knip must not report `AddItemRow`; it is deleted).
- [ ] **Step 4: Manual check on the emulator** (or note it as pending for the owner if no emulator is available): add with and without price, edit name, price and house, toggle bought and watch totals, set the system font to the largest size at the narrowest emulator and confirm no value wraps.
- [ ] **Step 5: Commit** `feat: show shopping prices and totals in Compras`.

### Task 6: Docs and final check

**Files:** Modify `README.md` (line on `Compras`), `docs/app-context.md` (implemented list, state model sentence on `priceCents`, totals behavior).

- [ ] **Step 1: Update** both files per `docs/standards/readme-policy.md` and `docs/standards/app-context-policy.md`: prices are optional, in cents, up to R$ 99.999,99; totals count only items not bought; old backups load without prices.
- [ ] **Step 2: Run** `npm run check` and `npm run dup` → PASS; coverage of `src/lib/` above 80%.
- [ ] **Step 3: Commit** `docs: describe shopping prices and totals`.
