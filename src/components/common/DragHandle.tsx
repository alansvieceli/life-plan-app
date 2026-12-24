// MaterialIcons only for the six-dot drag grip, which Ionicons lacks (owner-approved exception).
import { MaterialIcons } from '@expo/vector-icons';
import { type AccessibilityActionEvent, Pressable, StyleSheet } from 'react-native';

import { colors } from '../../theme/colors';

type DragHandleProps = {
  name: string;
  index: number;
  isActive: boolean;
  drag: () => void;
  onMove: (toIndex: number) => void;
};

const moveActions = [
  { name: 'decrement', label: 'Mover para cima' },
  { name: 'increment', label: 'Mover para baixo' },
];

export function DragHandle({ name, index, isActive, drag, onMove }: DragHandleProps) {
  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    onMove(index + (event.nativeEvent.actionName === 'increment' ? 1 : -1));
  }

  return (
    <Pressable
      accessibilityActions={moveActions}
      accessibilityHint="Segure e arraste para mudar a ordem"
      accessibilityLabel={`Mover ${name}`}
      accessibilityRole="adjustable"
      delayLongPress={150}
      disabled={isActive}
      onAccessibilityAction={handleAccessibilityAction}
      onLongPress={drag}
      style={styles.handle}
    >
      <MaterialIcons color={colors.textSecondary} name="drag-indicator" size={24} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  handle: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
});
