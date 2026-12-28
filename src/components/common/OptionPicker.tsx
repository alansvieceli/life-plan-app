import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

type Option = { id: string; name: string };

type OptionPickerProps = {
  options: Option[];
  selectedId: string | null;
  emptyText: string;
  onSelect: (id: string) => void;
};

export function OptionPicker({
  options,
  selectedId,
  emptyText,
  onSelect,
}: OptionPickerProps) {
  if (options.length === 0) return <Text style={styles.empty}>{emptyText}</Text>;
  return (
    <View style={styles.list}>
      {options.map((option) => {
        const isSelected = option.id === selectedId;
        return (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            key={option.id}
            onPress={() => onSelect(option.id)}
            style={[styles.option, isSelected ? styles.optionSelected : null]}
          >
            <Text style={[styles.name, isSelected ? styles.nameSelected : null]}>
              {option.name}
            </Text>
            {isSelected ? (
              <Ionicons color={colors.accent} name="checkmark" size={20} />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  option: {
    alignItems: 'center',
    borderBottomColor: colors.surfaceMuted,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  optionSelected: {
    backgroundColor: colors.surfaceMuted,
  },
  name: {
    color: colors.textPrimary,
    flex: 1,
    ...typography.input,
  },
  nameSelected: {
    fontWeight: typography.cardTitle.fontWeight,
  },
  empty: {
    color: colors.textSecondary,
    ...typography.body,
  },
});
