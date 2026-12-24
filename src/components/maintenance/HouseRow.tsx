import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import type { House } from '../../lib/appState';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { DragHandle } from '../common/DragHandle';
import { IconButton } from '../common/IconButton';

type HouseRowProps = {
  house: House;
  index: number;
  isActive: boolean;
  drag: () => void;
  onRename: (id: string, name: string) => void;
  onDelete: () => void;
  onMove: (toIndex: number) => void;
};

export function HouseRow({
  house,
  index,
  isActive,
  drag,
  onRename,
  onDelete,
  onMove,
}: HouseRowProps) {
  const [draft, setDraft] = useState(house.name);

  function commit() {
    if (draft.trim() === '') {
      setDraft(house.name);
      return;
    }
    onRename(house.id, draft);
  }

  return (
    <View style={[styles.row, isActive ? styles.rowActive : null]}>
      <DragHandle
        drag={drag}
        index={index}
        isActive={isActive}
        name={house.name}
        onMove={onMove}
      />
      <TextInput
        accessibilityLabel={`Nome da casa ${house.name}`}
        onChangeText={setDraft}
        onEndEditing={commit}
        style={styles.input}
        value={draft}
      />
      <IconButton
        icon="trash-outline"
        label={`Excluir ${house.name}`}
        onPress={onDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 4,
    paddingVertical: 4,
  },
  rowActive: {
    elevation: 6,
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    color: colors.textPrimary,
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    ...typography.input,
  },
});
