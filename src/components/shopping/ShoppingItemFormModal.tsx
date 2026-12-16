import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';

import type { House, ShoppingItem } from '../../lib/appState';
import type { ItemChanges } from '../../lib/shopping';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { ActionButton } from '../common/ActionButton';
import { ChipRow } from '../common/ChipRow';
import { confirmAction } from '../common/confirmAction';
import { ModalShell } from '../common/ModalShell';
import { PriceInput } from './PriceInput';

type ShoppingItemFormModalProps = {
  editing: ShoppingItem | null;
  houses: House[];
  initialHouseId: string;
  onSave: (changes: ItemChanges) => void;
  onDelete: () => void;
  onClose: () => void;
};

export function ShoppingItemFormModal({
  editing,
  houses,
  initialHouseId,
  onSave,
  onDelete,
  onClose,
}: ShoppingItemFormModalProps) {
  const [name, setName] = useState(editing?.name ?? '');
  const [priceCents, setPriceCents] = useState<number | null>(
    editing?.priceCents ? editing.priceCents : null,
  );
  const [houseId, setHouseId] = useState(editing?.houseId ?? initialHouseId);
  const [error, setError] = useState<string | null>(null);

  function handleSave() {
    if (name.trim() === '') {
      setError('Informe o nome.');
      return;
    }
    onSave({ name, priceCents, houseId });
  }

  async function handleDelete() {
    if (await confirmAction('Excluir item', 'Excluir este item?', 'Excluir')) {
      onDelete();
    }
  }

  return (
    <ModalShell onClose={onClose} title={editing ? 'Editar item' : 'Novo item'}>
      <Text style={styles.label}>Nome</Text>
      <TextInput
        accessibilityLabel="Nome"
        onChangeText={(text) => {
          setName(text);
          if (text.trim() !== '') setError(null);
        }}
        placeholder="Nome"
        placeholderTextColor={colors.textSecondary}
        style={styles.input}
        value={name}
      />
      <Text style={styles.label}>Preço</Text>
      <PriceInput onChange={setPriceCents} value={priceCents} />
      <Text style={styles.label}>Casa</Text>
      <ChipRow
        onSelect={setHouseId}
        options={houses.map((house) => ({ id: house.id, label: house.name }))}
        selectedId={houseId}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <ActionButton
        icon="checkmark"
        label={editing ? 'Salvar' : 'Adicionar'}
        onPress={handleSave}
      />
      {editing ? (
        <ActionButton
          icon="trash-outline"
          label="Excluir item"
          onPress={handleDelete}
          variant="danger"
        />
      ) : null}
    </ModalShell>
  );
}

const styles = StyleSheet.create({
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
  error: {
    color: colors.negative,
    ...typography.bodySmall,
  },
});
