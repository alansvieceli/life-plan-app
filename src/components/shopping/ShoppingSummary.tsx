import { StyleSheet, Text, View } from 'react-native';

import { formatCents } from '../../lib/money';
import type { HouseTotal } from '../../lib/shopping';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

type ShoppingSummaryProps = { totalCents: number; houseTotals: HouseTotal[] };

export function ShoppingSummary({ totalCents, houseTotals }: ShoppingSummaryProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Falta comprar</Text>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.total}>
        <Text style={styles.currency}>R$ </Text>
        {formatCents(totalCents).slice(3)}
      </Text>
      <View style={styles.houses}>
        {houseTotals.map(({ house, totalCents: cents }) => (
          <View key={house.id} style={styles.houseLine}>
            <Text numberOfLines={1} style={styles.houseName}>
              {house.name}
            </Text>
            <Text adjustsFontSizeToFit numberOfLines={1} style={styles.houseValue}>
              {formatCents(cents)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  label: {
    color: colors.textSecondary,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    ...typography.label,
  },
  total: {
    color: colors.textPrimary,
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 28,
    fontVariant: ['tabular-nums'],
    lineHeight: 34,
    marginBottom: 6,
    marginTop: 2,
  },
  currency: {
    fontSize: 16,
  },
  houses: {
    borderColor: colors.border,
    borderTopWidth: 1,
    paddingTop: 6,
  },
  houseLine: {
    alignItems: 'baseline',
    flexDirection: 'row',
    gap: 12,
    minHeight: 24,
  },
  houseName: {
    color: colors.textSecondary,
    flex: 1,
    ...typography.body,
  },
  houseValue: {
    color: colors.textPrimary,
    flexShrink: 0,
    fontVariant: ['tabular-nums'],
    ...typography.body,
    fontWeight: '700',
  },
});
