// MaterialIcons only for the six-dot drag grip, which Ionicons lacks (owner-approved exception).
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  type AccessibilityActionEvent,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import type { House } from '../../lib/appState';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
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

const moveActions = [
  { name: 'decrement', label: 'Mover para cima' },
  { name: 'increment', label: 'Mover para baixo' },
];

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

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    onMove(index + (event.nativeEvent.actionName === 'increment' ? 1 : -1));
  }

  function commit() {
    if (draft.trim() === '') {
      setDraft(house.name);
      return;
    }
    onRename(house.id, draft);
  }

  return (
    <View style={[styles.row, isActive ? styles.rowActive : null]}>
      <Pressable
        accessibilityActions={moveActions}
        accessibilityHint="Segure e arraste para mudar a ordem"
        accessibilityLabel={`Mover ${house.name}`}
        accessibilityRole="adjustable"
        delayLongPress={150}
        disabled={isActive}
        onAccessibilityAction={handleAccessibilityAction}
        onLongPress={drag}
        style={styles.handle}
      >
        <MaterialIcons color={colors.textSecondary} name="drag-indicator" size={24} />
      </Pressable>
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
  handle: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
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
