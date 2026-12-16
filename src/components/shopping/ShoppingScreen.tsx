import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { AppStore } from '../../hooks/useAppState';
import type { ShoppingItem } from '../../lib/appState';
import { formatCents } from '../../lib/money';
import {
  groupByHouse,
  type ItemChanges,
  pendingTotalCents,
  pendingTotalsByHouse,
} from '../../lib/shopping';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { ActionButton } from '../common/ActionButton';
import { ChipRow } from '../common/ChipRow';
import { confirmAction } from '../common/confirmAction';
import { FloatingAddButton } from '../common/FloatingAddButton';
import { ShoppingItemFormModal } from './ShoppingItemFormModal';
import { ShoppingItemRow } from './ShoppingItemRow';
import { ShoppingSummary } from './ShoppingSummary';

const ALL = 'all';

type ItemForm = { editing: ShoppingItem | null };

export function ShoppingScreen({ store }: { store: AppStore }) {
  const { houses, shoppingItems } = store.state;
  const [filterId, setFilterId] = useState(ALL);
  const [form, setForm] = useState<ItemForm | null>(null);

  // The filter can point to a house that was deleted in Manutenção; fall back safely.
  const filter = houses.some((house) => house.id === filterId) ? filterId : ALL;
  const initialHouseId = filter === ALL ? houses[0].id : filter;

  const groups = groupByHouse(store.state, filter);
  const houseTotals = pendingTotalsByHouse(store.state);
  const hasBought = shoppingItems.some((item) => item.bought);
  const isEmpty = groups.every((group) => group.items.length === 0);

  function subtotalOf(houseId: string): string {
    const entry = houseTotals.find((total) => total.house.id === houseId);
    return formatCents(entry?.totalCents ?? 0);
  }

  function handleSave(changes: ItemChanges) {
    if (form?.editing) store.updateShoppingItem(form.editing.id, changes);
    else store.addShoppingItem(changes.name, changes.houseId, changes.priceCents);
    setForm(null);
  }

  function handleDelete() {
    if (form?.editing) store.deleteShoppingItem(form.editing.id);
    setForm(null);
  }

  async function handleClearBought() {
    const confirmed = await confirmAction(
      'Limpar comprados',
      'Remover da lista todos os itens comprados?',
      'Limpar',
    );
    if (confirmed) store.clearBoughtItems();
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ShoppingSummary
          houseTotals={houseTotals}
          totalCents={pendingTotalCents(store.state)}
        />
        <ChipRow
          onSelect={setFilterId}
          options={[
            { id: ALL, label: 'Todas' },
            ...houses.map((house) => ({ id: house.id, label: house.name })),
          ]}
          selectedId={filter}
        />
        {isEmpty ? <Text style={styles.empty}>Nenhum item na lista.</Text> : null}
        {groups.map((group) => (
          <View key={group.house.id}>
            {filter === ALL ? (
              <View style={styles.groupHeader}>
                <Text numberOfLines={1} style={styles.groupName}>
                  {group.house.name}
                </Text>
                <Text adjustsFontSizeToFit numberOfLines={1} style={styles.groupTotal}>
                  {subtotalOf(group.house.id)}
                </Text>
              </View>
            ) : null}
            {group.items.map((item) => (
              <ShoppingItemRow
                item={item}
                key={item.id}
                onDelete={() => store.deleteShoppingItem(item.id)}
                onEdit={() => setForm({ editing: item })}
                onToggle={() => store.toggleShoppingItem(item.id)}
              />
            ))}
          </View>
        ))}
        {hasBought ? (
          <ActionButton
            icon="trash-bin-outline"
            label="Limpar comprados"
            onPress={handleClearBought}
          />
        ) : null}
      </ScrollView>
      <FloatingAddButton
        label="Adicionar item"
        onPress={() => setForm({ editing: null })}
      />
      {form ? (
        <ShoppingItemFormModal
          editing={form.editing}
          houses={houses}
          initialHouseId={initialHouseId}
          onClose={() => setForm(null)}
          onDelete={handleDelete}
          onSave={handleSave}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    gap: 8,
    paddingBottom: 80,
  },
  groupHeader: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: 12,
    marginBottom: 6,
    marginTop: 8,
  },
  groupName: {
    color: colors.textPrimary,
    flex: 1,
    ...typography.sectionTitle,
  },
  groupTotal: {
    color: colors.textPrimary,
    flexShrink: 0,
    fontVariant: ['tabular-nums'],
    ...typography.body,
    fontWeight: '700',
  },
  empty: {
    color: colors.textSecondary,
    ...typography.body,
  },
});
