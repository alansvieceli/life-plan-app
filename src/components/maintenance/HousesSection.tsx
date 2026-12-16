import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NestableDraggableFlatList } from 'react-native-draggable-flatlist';

import type { House } from '../../lib/appState';
import type { DeleteBlock } from '../../lib/houses';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { confirmAction } from '../common/confirmAction';
import { IconButton } from '../common/IconButton';
import { SectionCard } from '../common/SectionCard';
import { HouseRow } from './HouseRow';

type HousesSectionProps = {
  houses: House[];
  onAdd: () => void;
  onRename: (id: string, name: string) => void;
  onMove: (id: string, toIndex: number) => void;
  onDelete: (id: string) => void;
  getDeleteBlock: (id: string) => DeleteBlock | null;
};

const deleteMessages: Record<DeleteBlock, string> = {
  'has-items': 'Mova ou exclua os itens desta casa antes.',
  'last-house': 'É preciso manter ao menos uma casa.',
};

export function HousesSection({
  houses,
  onAdd,
  onRename,
  onMove,
  onDelete,
  getDeleteBlock,
}: HousesSectionProps) {
  const [message, setMessage] = useState<string | null>(null);

  async function handleDelete(house: House) {
    const block = getDeleteBlock(house.id);
    if (block) {
      setMessage(deleteMessages[block]);
      return;
    }
    const confirmed = await confirmAction(
      'Excluir casa',
      `Excluir "${house.name}"?`,
      'Excluir',
    );
    if (!confirmed) return;
    setMessage(null);
    onDelete(house.id);
  }

  return (
    <SectionCard title="Casas">
      <NestableDraggableFlatList
        data={houses}
        keyExtractor={(house) => `${house.id}:${house.name}`}
        onDragEnd={({ from, to }) => {
          if (from !== to) onMove(houses[from].id, to);
        }}
        renderItem={({ item: house, getIndex, drag, isActive }) => (
          <HouseRow
            drag={drag}
            house={house}
            index={getIndex() ?? 0}
            isActive={isActive}
            onDelete={() => handleDelete(house)}
            onMove={(toIndex) => onMove(house.id, toIndex)}
            onRename={onRename}
          />
        )}
      />
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <AddHouseRow onAdd={onAdd} />
    </SectionCard>
  );
}

function AddHouseRow({ onAdd }: { onAdd: () => void }) {
  return (
    <View style={styles.addRow}>
      <IconButton
        color={colors.accent}
        icon="add-circle-outline"
        label="Adicionar casa"
        onPress={onAdd}
      />
      <Text style={styles.addLabel}>Adicionar casa</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    color: colors.negative,
    ...typography.bodySmall,
  },
  addRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  addLabel: {
    color: colors.accent,
    ...typography.button,
  },
});
