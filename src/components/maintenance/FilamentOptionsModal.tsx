import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import type { AppStore } from '../../hooks/useAppState';
import type { NamedOption } from '../../lib/appState';
import {
  isOptionInUse,
  type OptionList,
  optionNameError,
  sortedOptions,
} from '../../lib/filaments';
import { colors } from '../../theme/colors';
import { formStyles } from '../../theme/formStyles';
import { listStyles } from '../../theme/listStyles';
import { typography } from '../../theme/typography';
import { ActionButton } from '../common/ActionButton';
import { confirmAction } from '../common/confirmAction';
import { IconButton } from '../common/IconButton';
import { ModalShell } from '../common/ModalShell';

const copy = {
  filamentTypes: {
    title: 'Tipos',
    add: 'Adicionar tipo',
    create: 'Novo tipo',
    edit: 'Editar tipo',
    remove: 'Excluir tipo',
    empty: 'Nenhum tipo cadastrado.',
    duplicate: 'Este tipo já existe.',
    inUse: 'Há filamentos deste tipo. Exclua ou altere os filamentos antes.',
  },
  filamentBrands: {
    title: 'Marcas',
    add: 'Adicionar marca',
    create: 'Nova marca',
    edit: 'Editar marca',
    remove: 'Excluir marca',
    empty: 'Nenhuma marca cadastrada.',
    duplicate: 'Esta marca já existe.',
    inUse: 'Há filamentos desta marca. Exclua ou altere os filamentos antes.',
  },
};

type FilamentOptionsModalProps = {
  list: OptionList;
  store: AppStore;
  onClose: () => void;
};

type OptionForm = { id: string | null; name: string };

export function FilamentOptionsModal({
  list,
  store,
  onClose,
}: FilamentOptionsModalProps) {
  const texts = copy[list];
  const [form, setForm] = useState<OptionForm | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  // The option the user tried to delete while filaments still use it.
  const [blockedId, setBlockedId] = useState<string | null>(null);

  function openForm(next: OptionForm | null) {
    setNameError(null);
    setBlockedId(null);
    setForm(next);
  }

  function handleSave() {
    if (!form) return;
    const error = optionNameError(store.state, list, form.id, form.name);
    if (error) {
      setNameError(error === 'empty' ? 'Informe o nome.' : texts.duplicate);
      return;
    }
    store.saveFilamentOption(list, form.id, form.name);
    openForm(null);
  }

  async function handleDelete(option: NamedOption) {
    if (isOptionInUse(store.state, list, option.id)) {
      setBlockedId(option.id);
      return;
    }
    setBlockedId(null);
    const confirmed = await confirmAction(
      texts.remove,
      `Excluir "${option.name}"?`,
      'Excluir',
    );
    if (confirmed) store.deleteFilamentOption(list, option.id);
  }

  if (form) {
    return (
      <ModalShell
        onBack={() => openForm(null)}
        onClose={onClose}
        title={form.id ? texts.edit : texts.create}
      >
        <TextInput
          accessibilityLabel="Nome"
          autoCorrect={false}
          onChangeText={(name) => setForm({ ...form, name })}
          onSubmitEditing={handleSave}
          placeholder="Nome"
          placeholderTextColor={colors.textSecondary}
          style={formStyles.input}
          value={form.name}
        />
        {nameError ? <Text style={formStyles.error}>{nameError}</Text> : null}
        <ActionButton icon="checkmark" label="Salvar" onPress={handleSave} />
      </ModalShell>
    );
  }

  const options = sortedOptions(store.state[list]);
  return (
    <ModalShell onClose={onClose} title={texts.title}>
      {options.length === 0 ? <Text style={formStyles.note}>{texts.empty}</Text> : null}
      {options.map((option) => (
        <View key={option.id}>
          <View style={[listStyles.card, styles.row]}>
            <Text numberOfLines={1} style={styles.name}>
              {option.name}
            </Text>
            <IconButton
              icon="pencil-outline"
              label={`Editar ${option.name}`}
              onPress={() => openForm(option)}
            />
            <IconButton
              icon="trash-outline"
              label={`Excluir ${option.name}`}
              onPress={() => handleDelete(option)}
            />
          </View>
          {blockedId === option.id ? (
            <Text style={formStyles.error}>{texts.inUse}</Text>
          ) : null}
        </View>
      ))}
      <ActionButton
        icon="add-circle-outline"
        label={texts.add}
        onPress={() => openForm({ id: null, name: '' })}
      />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingLeft: 12,
  },
  name: {
    color: colors.textPrimary,
    flex: 1,
    ...typography.input,
  },
});
