import { StyleSheet } from 'react-native';

import { colors } from './colors';
import { typography } from './typography';

export const formStyles = StyleSheet.create({
  label: {
    color: colors.textSecondary,
    marginBottom: -6,
    textTransform: 'uppercase',
    ...typography.label,
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.textPrimary,
    minHeight: 44,
    paddingHorizontal: 12,
    ...typography.input,
  },
  note: {
    color: colors.textSecondary,
    ...typography.bodySmall,
  },
  error: {
    color: colors.negative,
    ...typography.bodySmall,
  },
});
