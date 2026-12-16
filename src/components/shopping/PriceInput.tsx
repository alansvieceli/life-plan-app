import { StyleSheet, TextInput } from 'react-native';

import { maskCents, nextPriceCents } from '../../lib/money';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

type PriceInputProps = {
  value: number | null;
  onChange: (cents: number | null) => void;
};

export function PriceInput({ value, onChange }: PriceInputProps) {
  return (
    <TextInput
      accessibilityLabel="Preço"
      keyboardType="number-pad"
      onChangeText={(text) => onChange(nextPriceCents(value, text))}
      placeholder="R$ 0,00 (opcional)"
      placeholderTextColor={colors.textSecondary}
      style={styles.input}
      value={maskCents(value)}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
    minHeight: 44,
    paddingHorizontal: 12,
    ...typography.input,
  },
});
