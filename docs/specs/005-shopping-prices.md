# Spec 005 - Shopping Prices and Totals

## Objective

Let the user put a price on each shopping item and see, at the top of the `Compras` tab, how much is still left to buy: the total and the total per house. The owner's goal, in his words: "só pra ter uma noção de quanto eu vou gastar" (just to get an idea of how much I will spend). It is an estimate, not accounting.

## Context

- Single user, Android only, offline. All data stays on the device.
- Today a shopping item is `{ id, name, houseId, bought }`. There is no edit: items can only be toggled, deleted one by one, or cleared when bought (`src/lib/shopping.ts`).
- The add row (name input + `+`) and a second row of house chips are always visible at the top of the tab (`ShoppingScreen.tsx`, `AddItemRow.tsx`).
- The `Semana` tab already uses a floating `+` (`components/common/FloatingAddButton.tsx`) and a bottom-sheet form (`ModalShell`) for add and edit. This spec reuses both patterns in `Compras`.
- UI copy is Brazilian Portuguese, sentence case, per `docs/standards/ui-copy-policy.md`.
- Approved mockup (v5, rendered at 360 px and at 320 px with 1.3× font): `docs/specs/005-shopping-prices-mockup.html`. Option A of the review (summary at the top) was chosen.

## Goals

- Each item may have a price, entered when adding or later by editing the item.
- Items can be edited (name, price, house) by tapping them.
- The top of the tab shows the amount left to buy: total and one line per house.
- Each house group title shows that house's subtotal.
- Adding an item moves from always-visible fields to a floating `+` that opens the item form.

## Non-goals

- No quantity, unit price or price history. One price per item.
- No currency other than BRL. No budget, limit or alert.
- No total of what was already bought. Bought items are left out of every sum and their price is not shown.
- No change to the backup `formatVersion`.
- No new dependency (the money field is a small cents mask in `src/lib/`).

## Data Model

```ts
type ShoppingItem = {
  id: string;
  name: string;
  houseId: string;
  bought: boolean;
  priceCents?: number; // integer, 0..999_999_999_999_999 (R$ 0,00 to R$ 9.999.999.999.999,99)
};
```

Rules:

- Money is stored in integer cents, never as a float.
- `priceCents` missing or `0` means "no price": the item counts as zero and shows `Sem preço`.
- Valid range: integer from 0 to 9 999 999. Anything else (negative, fraction, above the maximum, not a number) is rejected on save and makes the item invalid on restore, like the other fields.
- The price is kept when an item is marked bought, and comes back if it is unmarked. `Limpar comprados` removes the item and its price together.
- **Compatibility:** `priceCents` is optional when reading. Stored state and backups written before this spec load with every item at "no price". The backup keeps `formatVersion: 1`; the hash covers the field like the rest of `data`. A backup created by this version and read by an older version loses the prices (the older parser drops the field); this is accepted.

## Totals

Pure functions in `src/lib/shopping.ts`:

- `pendingTotalCents(state)`: sum of `priceCents` of items with `bought === false`.
- `pendingTotalsByHouse(state)`: one entry per house, in the houses' order, with the same sum restricted to that house. Every house appears, even at zero.
- The group subtotal in the list uses the same per-house value.

Sums are integers; the largest possible total (many items at the maximum) stays far below `Number.MAX_SAFE_INTEGER`.

## Money format and input

- Display: `R$ 1.234,56` (pt-BR: dot for thousands, comma for cents, `R$` plus a space). A pure, hand-written `formatCents(cents)` in `src/lib/` does it, with tests (see Small decisions).
- Input: a cents mask. Each digit typed shifts in from the right (`1` → `0,01`, `12` → `0,12`, `1234` → `12,34`). Non-digits are ignored; an edit that would make more than 15 digits keeps the previous value. Pure `nextPriceCents(previous, text)` and `maskCents(cents)` in `src/lib/`, with tests. Keyboard: `number-pad`.
- Empty field means no price.

## UX Behavior

### Compras tab (top to bottom)

1. **Summary card** `Falta comprar`: the total in large serif (`R$` smaller, one line, `adjustsFontSizeToFit` with `numberOfLines={1}` as a safety net), then one line per house: name on the left (one line, ellipsis), value on the right (never wraps). Shown always, also when the total is zero. It always covers all houses, whatever the filter.
2. **House filter chips** `Todas`, `Casa 1`, ... as today.
3. **List grouped by house** as today. The group title shows the house name (one line, ellipsis) and its subtotal on the right (never wraps).
4. **Item row**: check circle (bought), then the name (up to 2 lines, ellipsis) with the value on a second line below it (`R$ 99.999,99`, or `Sem preço` in gray italic when there is no price), and the trash icon on the right. A bought item shows the name struck through on one line and no value.
5. `Limpar comprados` as today.
6. **Floating `+`** (same component as `Semana`), bottom right. The list keeps enough bottom padding so the last item can scroll above it.

The add row and the second row of house chips are removed.

### Item form (new and edit)

A `ModalShell` sheet with the same fields in both modes:

- `Nome` (required, trimmed; empty blocks saving with the same validation style as the task form).
- `Preço` (cents mask, placeholder `R$ 0,00 (opcional)`).
- `Casa` (chips, one selected).

New item (`+`): title `Novo item`, button `Adicionar`. The house starts as the filtered house when a house filter is active, otherwise the first house.
Edit (tap on the name or value of an item): title `Editar item`, buttons `Salvar` and `Excluir item` (with confirmation, like `Excluir tarefa`). Tapping the check circle still toggles bought; the trash icon still deletes at once.

### Layout limits

Values up to `R$ 99.999,99` per item and totals above that must never break across lines, at 320 px width and with the system font scale at 1.3×. Numbers use tabular figures (`fontVariant: ['tabular-nums']`). Touch targets are at least 44 px (the trash icon grows to 44).

### Small decisions (taken while writing the spec)

- With a house filter active, the group title stays hidden, as today; the summary card already shows that house's total.
- Tapping a bought item also opens `Editar item`; its price is shown in the form even though the row hides it.
- In the price field, a digit typed after the 7th is ignored (the field does not clear or show an error).
- Saving `R$ 0,00` stores no price (`priceCents` is left out).
- `formatCents` is hand-written, not `Intl`: `Intl` may print a non-breaking space after `R$`, and the tests (Node) and the device (Hermes) could disagree.
- Empty name message: `Informe o nome.`, following `Informe o título.` of the task form.
- Plan file: `docs/plans/008-shopping-prices-plan.md` (plan numbers run apart from spec numbers).

## Implementation Notes

- `src/lib/appState.ts`: `priceCents` on the type, optional parsing with range check.
- `src/lib/shopping.ts`: `addItem` takes an optional price; new `updateItem(state, id, { name, priceCents, houseId })` (trim, reject empty name, unknown house, or invalid price by returning the same state); `pendingTotalCents`, `pendingTotalsByHouse`.
- `src/lib/money.ts` (new, pure): `formatCents`, `nextPriceCents`, `maskCents`, `isValidPriceCents` (`MAX_PRICE_CENTS` stays internal).
- `useAppState`: `updateShoppingItem` action through the existing `update`; `addShoppingItem` accepts the price.
- Components: `ShoppingSummary.tsx` (card), `ShoppingItemRow.tsx` (two-line body), `ShoppingItemFormModal.tsx` (new/edit, uses `ModalShell`), `PriceInput.tsx` (mask, in `components/common/` only if a second screen needs it, otherwise in `components/shopping/`). `AddItemRow.tsx` is deleted. `ShoppingScreen.tsx` stays under ~200 lines by moving the summary and the form out.
- Houses deleted in `Manutenção` keep the existing rule (a house with items cannot be deleted), so every item's house exists.

## Tests

- `appState`: item without `priceCents` loads as no price; valid price round trips; negative, fractional, above maximum and non-number prices are rejected.
- `backup`: round trip with prices; old backup without prices restores; tampering with a price fails the hash check.
- `money`: `formatCents` (0, 1, 99, 100, 123456, 9 999 999, a total above 10 000 000); `nextPriceCents` (empty, letters ignored, leading zeros, an 8th digit typed anywhere keeps the previous value); `maskCents`.
- `shopping`: add with and without price; `updateItem` (name trim, empty name rejected, house change, unknown house rejected, invalid price rejected, same object when rejected); totals ignore bought items, include zero-price items as zero, list every house in order, sum per house; toggling bought keeps the price.
- Visual components need no tests.

## Acceptance Criteria

- `Compras` shows `Falta comprar` with the total and one line per house, counting only items not bought.
- Each group title shows its house subtotal; each item shows its value or `Sem preço`; bought items show no value.
- The `+` opens `Novo item`; tapping an item opens `Editar item`; name, price and house can be changed; `Excluir item` asks for confirmation.
- Existing items and old backups load with no price.
- Values up to `R$ 99.999,99` and totals above that never wrap at 320 px with 1.3× font (checked on the emulator).
- `npm run check` passes and `src/lib/` coverage stays above 80%.
- `README.md` and `docs/app-context.md` are updated per their policies.

## Delivery Plans

One spec, planned in tasks executed one at a time (details in the plan):

1. Money helpers: `money.ts` and tests.
2. State and backup: `priceCents`, parsing, compatibility tests.
3. Shopping logic: `updateItem`, price on add, totals, tests.
4. Store wiring: `useAppState` actions.
5. `Compras` UI: summary card, two-line rows, item form, floating `+`, removal of the add row.
6. Docs: `README.md`, `docs/app-context.md`.

## Validation

```bash
npm run check
```

Manual check on the emulator: add items with and without price, edit name, price and house, mark bought and see the totals drop, restore a backup from before this spec, set the system font to the largest size and check that no value wraps.
