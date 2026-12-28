import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import { formStyles } from '../../theme/formStyles';
import { typography } from '../../theme/typography';

type SelectFieldProps = {
  label: string;
  // Name of the chosen option; null while nothing is chosen.
  value: string | null;
  onPress: () => void;
};

export function SelectField({ label, value, onPress }: SelectFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={formStyles.label}>{label}</Text>
      <Pressable
        accessibilityLabel={`${label}: ${value ?? 'escolher'}`}
        accessibilityRole="button"
        onPress={onPress}
        style={styles.field}
      >
        <Text
          numberOfLines={1}
          style={[styles.value, value ? null : styles.placeholder]}
        >
          {value ?? 'Escolher'}
        </Text>
        <Ionicons color={colors.textSecondary} name="chevron-down" size={18} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 12,
  },
  field: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  value: {
    color: colors.textPrimary,
    flex: 1,
    ...typography.input,
  },
  placeholder: {
    color: colors.textSecondary,
  },
});
