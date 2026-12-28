import { StyleSheet, View } from 'react-native';

import { colors } from '../../theme/colors';

type ColorSwatchProps = { hex: string | null; size: number };

export function ColorSwatch({ hex, size }: ColorSwatchProps) {
  return (
    <View
      style={[
        styles.swatch,
        {
          backgroundColor: hex ?? 'transparent',
          borderRadius: size * 0.28,
          height: size,
          width: size,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  // The outline keeps white and near-white colors visible on the white row.
  swatch: {
    borderColor: colors.textSecondary,
    borderWidth: 1,
  },
});
