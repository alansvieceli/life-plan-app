import { StyleSheet, View } from 'react-native';

import { colors } from '../../theme/colors';

type ColorSwatchProps = {
  // One stripe per color; empty shows only the outline.
  hexes: string[];
  size: number;
};

export function ColorSwatch({ hexes, size }: ColorSwatchProps) {
  return (
    <View
      style={[styles.swatch, { borderRadius: size * 0.28, height: size, width: size }]}
    >
      {hexes.map((hex, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a color may repeat; order is identity
        <View key={index} style={[styles.stripe, { backgroundColor: hex }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // The outline keeps white and near-white colors visible on the white row.
  swatch: {
    borderColor: colors.textSecondary,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  stripe: {
    flex: 1,
  },
});
