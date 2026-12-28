import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { IconButton } from './IconButton';

type StepperProps = {
  value: number;
  // What is being counted, for screen readers.
  name: string;
  onChange: (delta: number) => void;
};

export function Stepper({ value, name, onChange }: StepperProps) {
  return (
    <View style={styles.row}>
      <IconButton
        color={colors.accent}
        icon="remove"
        label={`Diminuir ${name}`}
        onPress={() => onChange(-1)}
      />
      <Text accessibilityLabel={`${value} ${name}`} style={styles.value}>
        {value}
      </Text>
      <IconButton
        color={colors.accent}
        icon="add"
        label={`Aumentar ${name}`}
        onPress={() => onChange(1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  value: {
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
    minWidth: 24,
    textAlign: 'center',
    ...typography.cardTitle,
  },
});
