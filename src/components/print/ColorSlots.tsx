import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import type { useHexSlots } from '../../hooks/useHexSlots';
import { MAX_COLORS, normalizeHex } from '../../lib/filaments';
import { colors } from '../../theme/colors';
import { ColorSwatch } from '../common/ColorSwatch';
import { IconButton } from '../common/IconButton';

type ColorSlotsProps = { slots: ReturnType<typeof useHexSlots> };

export function ColorSlots({ slots }: ColorSlotsProps) {
  const { texts, activeIndex } = slots;
  return (
    <View style={styles.row}>
      {texts.map((text, index) => {
        const hex = normalizeHex(text);
        const isActive = index === activeIndex;
        return (
          <Pressable
            accessibilityLabel={`Cor ${index + 1}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: isActive }}
            // biome-ignore lint/suspicious/noArrayIndexKey: a slot is its position
            key={index}
            onPress={() => slots.select(index)}
            style={[styles.slot, isActive ? styles.slotActive : null]}
          >
            <ColorSwatch hexes={hex ? [hex] : []} size={32} />
          </Pressable>
        );
      })}
      {texts.length < MAX_COLORS ? (
        <Pressable
          accessibilityLabel="Adicionar cor"
          accessibilityRole="button"
          onPress={slots.add}
          style={styles.slot}
        >
          <View style={styles.add}>
            <Ionicons color={colors.accent} name="add" size={20} />
          </View>
        </Pressable>
      ) : null}
      <View style={styles.spacer} />
      {texts.length > 1 ? (
        <IconButton
          icon="trash-outline"
          label={`Remover cor ${activeIndex + 1}`}
          onPress={slots.removeActive}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  slot: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: 13,
    borderWidth: 3,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  slotActive: {
    borderColor: colors.accent,
  },
  add: {
    alignItems: 'center',
    borderColor: colors.accent,
    borderRadius: 9,
    borderStyle: 'dashed',
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  spacer: {
    flex: 1,
  },
});
