import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { NamedOption } from '../../lib/appState';
import type { OptionList } from '../../lib/filaments';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { SectionCard } from '../common/SectionCard';

const rows: { list: OptionList; label: string; none: string; many: string }[] = [
  { list: 'filamentTypes', label: 'Tipos', none: 'Nenhum', many: 'cadastrados' },
  { list: 'filamentBrands', label: 'Marcas', none: 'Nenhuma', many: 'cadastradas' },
];

const MAX_NAMES = 3;

function summaryOf(options: NamedOption[], none: string, many: string): string {
  if (options.length === 0) return none;
  if (options.length > MAX_NAMES) return `${options.length} ${many}`;
  return options.map((option) => option.name).join(', ');
}

type FilamentsSectionProps = {
  options: Record<OptionList, NamedOption[]>;
  onOpen: (list: OptionList) => void;
};

export function FilamentsSection({ options, onOpen }: FilamentsSectionProps) {
  return (
    <SectionCard title="Filamentos">
      {rows.map(({ list, label, none, many }) => (
        <Pressable
          accessibilityRole="button"
          key={list}
          onPress={() => onOpen(list)}
          style={styles.row}
        >
          <View style={styles.texts}>
            <Text style={styles.label}>{label}</Text>
            <Text numberOfLines={1} style={styles.summary}>
              {summaryOf(options[list], none, many)}
            </Text>
          </View>
          <Ionicons color={colors.textSecondary} name="chevron-forward" size={20} />
        </Pressable>
      ))}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    borderTopColor: colors.surfaceMuted,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 56,
    paddingTop: 8,
  },
  texts: {
    flex: 1,
  },
  label: {
    color: colors.textPrimary,
    ...typography.cardTitle,
  },
  summary: {
    color: colors.textSecondary,
    ...typography.bodySmall,
  },
});
