import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

type GroupHeaderProps = { name: string; total: string };

export function GroupHeader({ name, total }: GroupHeaderProps) {
  return (
    <View style={styles.header}>
      <Text numberOfLines={1} style={styles.name}>
        {name}
      </Text>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.total}>
        {total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: 12,
    marginBottom: 6,
    marginTop: 8,
  },
  name: {
    color: colors.textPrimary,
    flex: 1,
    ...typography.sectionTitle,
  },
  total: {
    color: colors.textPrimary,
    flexShrink: 0,
    fontVariant: ['tabular-nums'],
    ...typography.body,
    fontWeight: '700',
  },
});
