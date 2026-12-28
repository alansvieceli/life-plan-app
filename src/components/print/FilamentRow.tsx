import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type FilamentRowData, filamentHexes } from '../../lib/filaments';
import { colors } from '../../theme/colors';
import { listStyles } from '../../theme/listStyles';
import { typography } from '../../theme/typography';
import { ColorSwatch } from '../common/ColorSwatch';
import { Stepper } from '../common/Stepper';

type FilamentRowProps = {
  row: FilamentRowData;
  handle: ReactNode;
  isActive: boolean;
  onEdit: () => void;
  onChangeSpools: (delta: number) => void;
};

export function FilamentRow({
  row,
  handle,
  isActive,
  onEdit,
  onChangeSpools,
}: FilamentRowProps) {
  const { filament, brandName } = row;
  return (
    <View style={[listStyles.card, styles.row, isActive ? styles.active : null]}>
      {handle}
      <Pressable
        accessibilityHint="Editar filamento"
        accessibilityRole="button"
        onPress={onEdit}
        style={[styles.body, filament.spools === 0 ? styles.finished : null]}
      >
        <ColorSwatch hexes={filamentHexes(filament)} size={32} />
        <View style={styles.texts}>
          <Text numberOfLines={2} style={styles.name}>
            {filament.colorName}
          </Text>
          <Text numberOfLines={1} style={styles.brand}>
            {filament.line ? `${brandName} · ${filament.line}` : brandName}
          </Text>
        </View>
      </Pressable>
      <Stepper
        name={`rolos de ${filament.colorName}`}
        onChange={onChangeSpools}
        value={filament.spools}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: 6,
  },
  active: {
    elevation: 6,
  },
  body: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 56,
    paddingVertical: 8,
  },
  finished: {
    opacity: 0.45,
  },
  texts: {
    flex: 1,
  },
  name: {
    color: colors.textPrimary,
    ...typography.cardTitle,
  },
  brand: {
    color: colors.textSecondary,
    ...typography.bodySmall,
  },
});
