import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '../../theme/colors';
import { filamentPalette } from '../../theme/filamentPalette';
import { ColorSwatch } from '../common/ColorSwatch';

type ColorPaletteProps = {
  selectedHex: string | null;
  onSelect: (hex: string) => void;
};

export function ColorPalette({ selectedHex, onSelect }: ColorPaletteProps) {
  return (
    <View style={styles.grid}>
      {filamentPalette.map((color) => {
        const isSelected = color.hex === selectedHex;
        return (
          <Pressable
            accessibilityLabel={color.name}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            key={color.hex}
            onPress={() => onSelect(color.hex)}
            style={[styles.cell, isSelected ? styles.cellSelected : null]}
          >
            <ColorSwatch hexes={[color.hex]} size={32} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: 13,
    borderWidth: 3,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  cellSelected: {
    borderColor: colors.accent,
  },
});
