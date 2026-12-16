import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ShoppingItem } from '../../lib/appState';
import { formatCents } from '../../lib/money';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { IconButton } from '../common/IconButton';

type ShoppingItemRowProps = {
  item: ShoppingItem;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function ShoppingItemRow({
  item,
  onToggle,
  onEdit,
  onDelete,
}: ShoppingItemRowProps) {
  const hasPrice = (item.priceCents ?? 0) > 0;
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityLabel={item.name}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.bought }}
        onPress={onToggle}
        style={styles.check}
      >
        <Ionicons
          color={item.bought ? colors.positive : colors.border}
          name={item.bought ? 'checkmark-circle' : 'ellipse-outline'}
          size={24}
        />
      </Pressable>
      <Pressable
        accessibilityHint="Editar item"
        accessibilityRole="button"
        onPress={onEdit}
        style={styles.body}
      >
        <Text
          numberOfLines={item.bought ? 1 : 2}
          style={[styles.name, item.bought ? styles.nameBought : null]}
        >
          {item.name}
        </Text>
        {item.bought ? null : (
          <Text
            adjustsFontSizeToFit
            numberOfLines={1}
            style={[styles.value, hasPrice ? null : styles.noPrice]}
          >
            {hasPrice ? formatCents(item.priceCents ?? 0) : 'Sem preço'}
          </Text>
        )}
      </Pressable>
      <IconButton
        icon="trash-outline"
        label={`Excluir ${item.name}`}
        onPress={onDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 6,
    paddingLeft: 4,
  },
  check: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingVertical: 8,
  },
  name: {
    color: colors.textPrimary,
    ...typography.cardTitle,
  },
  nameBought: {
    color: colors.textSecondary,
    textDecorationLine: 'line-through',
  },
  value: {
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
    ...typography.body,
  },
  noPrice: {
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
});
