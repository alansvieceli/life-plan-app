# App Context

## Purpose

Life Plan is a personal Android app (React Native, Expo, TypeScript) for one user. It helps organize the week and keep a shopping list split across houses.

## Status

Implemented: themed app shell with header (app icon, time-based greeting), four tabs, app icon, native splash held until saved data loads, the `Semana` tab (week navigation, day strip, routines and one-off activities with start time and duration, overlap marker, add/edit/delete, day tasks), the `Compras` tab (items per house with optional price, `Falta comprar` totals, floating add button, tap to edit, filter, bought toggle, clear bought), the `3D` print list tab (links, printed toggle, clear printed) and the `Manutenção` tab (event reminders, past events retention, houses, backup, restore, reset).

## Data

One JSON state document in AsyncStorage (`houses`, `routines`, `oneOffs`, `shoppingItems`, `tasks`, `printItems`; the last two are optional when reading, so older state and backups load with empty lists; a shopping item may carry `priceCents`, optional, so older state and backups load with no prices; backup `formatVersion` stays 1). Houses are a free list with at least one (default `Casa 1` and `Casa 2`); a house with shopping items cannot be deleted. Houses are reordered in `Manutenção` > `Casas` by pressing and holding the six-dot handle on the left and dragging (`react-native-draggable-flatlist`, on `react-native-gesture-handler` and `react-native-reanimated`; or the screen reader actions `Mover para cima`/`Mover para baixo`); the stored order is the order everywhere in `Compras`. Backups are `.lpb` JSON files with a SHA-256 integrity hash; restore asks for confirmation before the file picker opens, validates everything first, is atomic, and always shows its result (success names the backup date). Activities: a routine repeats on chosen weekdays every week; a one-off belongs to one date. Times are 24-hour `HH:mm`, duration is in minutes (1 to 1440), weeks start on Sunday, and activities that cross midnight belong to their start day. Overlaps are flagged, never blocked. Reset returns to the default state. Bought shopping items stay in the list until cleared. Shopping prices are integer cents, up to R$ 9.999.999.999.999,99 (15 digits); saving R$ 0,00 or empty means no price (`Sem preço`). The `Falta comprar` card and each house subtotal sum only items not bought; a bought item keeps its price but hides it and leaves the sums (spec 005).

## Tasks and print list

A task has a title, a date and a done flag (no time, duration or notification). It shows in the `Tarefas` block of its day in `Semana`; the day strip marks days with a pending task. Unfinished tasks from past days move to today on app start (after a successful read) and every time the app returns to the foreground; done tasks stay on their day. Rollover does not run after a restore or reset. A print item has a title, a link (`http://` or `https://` with a host, validated on save and on restore) and a printed flag; the link is only opened in the external browser, the app makes no network call. Pending print items are reordered in the `3D` tab with the same drag handle and screen reader actions as houses (`src/components/common/DragHandle.tsx`); printed items stay at the end, in stored order, without a handle. Print items are never deleted automatically.

The `3D` tab has two views, `Modelos` (the print list) and `Filamentos` (spec 006). A filament has a type, a brand, a color name, one to four `#RRGGBB` colors (`colorHex`, optional `extraHexes`), an optional product line (`line`, free text filled by the catalog) and whole spools (0 to 999); at zero it stays in the list, dimmed. The list is in the user's order, dragged within each type (`moveFilament`); a new filament goes to the top of its type, and data without `filamentOrder` is sorted alphabetically once when read. Types and brands are registered in `Manutenção` > `Filamentos` (defaults: PLA, PETG, Voolt3D, ELEGOO); one in use cannot be deleted. Color names are searched in a catalog bundled with the app (`src/data/filamentCatalog.json`, search in `src/lib/filamentCatalog.ts`), with a palette as fallback; there is no network call. Filaments, types and brands are part of the state document and of the backup.

## Retention

One-off activities and **done** tasks older than a configurable period are deleted automatically so data does not accumulate: on app start and when the period is shortened in `Manutenção` > `Histórico` (7, 10, 15, 30 or 60 days; default 10; a confirmation is asked when something would be deleted). A one-off or done task is deleted when its date is before today minus the period. Pending tasks, routines, houses, shopping items and print items are never affected. The setting (`@life-plan-app/retention/v1`) is a device setting outside the state document and the backup. Restoring a backup does not clean up until the next start.

## Reminders

The app schedules local notifications (no backend) `minutesBefore` minutes before each event: routines repeat weekly on their weekdays, one-offs fire once. The lead time (5, 10, 15, 30 or 60 min; default 5) and an on/off switch (default off) live in `Manutenção` > `Lembretes`. The settings are device settings in AsyncStorage (`@life-plan-app/reminders/v1`), kept outside the state document and outside the backup. Every state or settings change cancels and reschedules all reminders. Reminders need a native Android build (`npm run android`); in Expo Go they are a no-op. Reminders start off. The Android notification permission is requested only when the switch is turned on (if not granted yet); without it nothing is scheduled and a hint is shown.

## Planned Features

- Weekly planner: activities (for example work, reading, video games) with a start time and a duration.
- Shopping list: items to buy, each assigned to one of the two houses.
- Maintenance section: backup and restore of all local data.
- Day tasks and 3D print list (spec 004).
- Filament catalog (spec 006).

## Constraints

- Android only.
- All data is stored locally on the device. No backend, hosting, or authentication.
- Single user.
- Visual identity: calm and cozy (paper tones, sage green, serif titles).
- UI copy in Brazilian Portuguese, following `docs/standards/ui-copy-policy.md`.
- Tooling: TypeScript strict, Biome, Knip.
