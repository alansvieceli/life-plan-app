import { useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';

import { useHexSlots } from '../../hooks/useHexSlots';
import type { Filament, NamedOption } from '../../lib/appState';
import type { CatalogColor } from '../../lib/filamentCatalog';
import {
  clampSpools,
  type FilamentDraft,
  filamentHexes,
  MAX_COLORS,
  normalizeHex,
  sortedOptions,
} from '../../lib/filaments';
import { colors } from '../../theme/colors';
import { formStyles } from '../../theme/formStyles';
import { typography } from '../../theme/typography';
import { ActionButton } from '../common/ActionButton';
import { ColorSwatch } from '../common/ColorSwatch';
import { confirmAction } from '../common/confirmAction';
import { ModalShell } from '../common/ModalShell';
import { OptionPicker } from '../common/OptionPicker';
import { SelectField } from '../common/SelectField';
import { Stepper } from '../common/Stepper';
import { ColorPalette } from './ColorPalette';
import { ColorResults } from './ColorResults';
import { ColorSlots } from './ColorSlots';

type FilamentFormModalProps = {
  editing: Filament | null;
  types: NamedOption[];
  brands: NamedOption[];
  onSave: (draft: FilamentDraft) => void;
  onDelete: () => void;
  onClose: () => void;
};

const pickers = {
  type: { title: 'Tipo', empty: 'Nenhum tipo cadastrado. Adicione em Manutenção.' },
  brand: { title: 'Marca', empty: 'Nenhuma marca cadastrada. Adicione em Manutenção.' },
};

export function FilamentFormModal({
  editing,
  types,
  brands,
  onSave,
  onDelete,
  onClose,
}: FilamentFormModalProps) {
  const [typeId, setTypeId] = useState(editing?.typeId ?? null);
  const [brandId, setBrandId] = useState(editing?.brandId ?? null);
  const [colorName, setColorName] = useState(editing?.colorName ?? '');
  const [line, setLine] = useState(editing?.line ?? '');
  // A color without a line clears the one the catalog wrote, never a typed one.
  const [isLineTyped, setIsLineTyped] = useState(editing?.line !== undefined);
  const slots = useHexSlots(editing ? filamentHexes(editing) : ['']);
  const [spools, setSpools] = useState(editing?.spools ?? 1);
  const [picking, setPicking] = useState<'type' | 'brand' | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const typeName = types.find((type) => type.id === typeId)?.name ?? null;
  const brandName = brands.find((brand) => brand.id === brandId)?.name ?? null;

  function openPicker(next: 'type' | 'brand') {
    Keyboard.dismiss();
    setPicking(next);
  }

  function handlePick(id: string) {
    if (picking === 'type') setTypeId(id);
    else setBrandId(id);
    setPicking(null);
    setError(null);
  }

  function handleCatalogColor(color: CatalogColor) {
    Keyboard.dismiss();
    setColorName(color.colorName);
    if (color.productLine !== '' || !isLineTyped) {
      setLine(color.productLine);
      setIsLineTyped(false);
    }
    slots.replaceAll(color.hexes);
    setIsSearching(false);
    setError(null);
  }

  function handlePaletteColor(hex: string) {
    Keyboard.dismiss();
    slots.changeActive(hex);
    setIsSearching(false);
    setError(null);
  }

  function handleSave() {
    if (typeId === null || typeName === null) return setError('Escolha o tipo.');
    if (brandId === null || brandName === null) return setError('Escolha a marca.');
    if (colorName.trim() === '') return setError('Informe o nome da cor.');
    if (slots.filledCount === 0) return setError('Escolha a cor na paleta.');
    if (slots.validHexes.length < slots.filledCount) {
      return setError('O código deve ser como #0A7BE0.');
    }
    const [colorHex, ...extraHexes] = slots.validHexes;
    onSave({ typeId, brandId, colorName, colorHex, extraHexes, line, spools });
  }

  async function handleDelete() {
    const confirmed = await confirmAction(
      'Excluir filamento',
      `Excluir "${editing?.colorName}"?`,
      'Excluir',
    );
    if (confirmed) onDelete();
  }

  if (picking) {
    return (
      <ModalShell
        onBack={() => setPicking(null)}
        onClose={onClose}
        title={pickers[picking].title}
      >
        <OptionPicker
          emptyText={pickers[picking].empty}
          onSelect={handlePick}
          options={sortedOptions(picking === 'type' ? types : brands)}
          selectedId={picking === 'type' ? typeId : brandId}
        />
      </ModalShell>
    );
  }

  return (
    <ModalShell
      onClose={onClose}
      title={editing ? 'Editar filamento' : 'Novo filamento'}
    >
      <View style={styles.selects}>
        <SelectField label="Tipo" onPress={() => openPicker('type')} value={typeName} />
        <SelectField
          label="Marca"
          onPress={() => openPicker('brand')}
          value={brandName}
        />
      </View>
      <Text style={formStyles.label}>Cor</Text>
      <View style={styles.colorField}>
        <ColorSwatch hexes={slots.validHexes} size={24} />
        <TextInput
          accessibilityLabel="Nome da cor"
          autoCorrect={false}
          onChangeText={(text) => {
            setColorName(text);
            setIsSearching(true);
          }}
          placeholder="Digite para pesquisar"
          placeholderTextColor={colors.textSecondary}
          style={styles.colorInput}
          value={colorName}
        />
      </View>
      {isSearching ? (
        <ColorResults
          brandName={brandName ?? ''}
          onSelect={handleCatalogColor}
          query={colorName}
          typeName={typeName ?? ''}
        />
      ) : null}
      <Text style={formStyles.label}>Linha (opcional)</Text>
      <TextInput
        accessibilityLabel="Linha"
        autoCorrect={false}
        onChangeText={(text) => {
          setLine(text);
          setIsLineTyped(text !== '');
        }}
        placeholder="Silk, PLA+, Velvet"
        placeholderTextColor={colors.textSecondary}
        style={formStyles.input}
        value={line}
      />
      <Text style={formStyles.label}>Cores do filamento (até {MAX_COLORS})</Text>
      <ColorSlots slots={slots} />
      <Text style={formStyles.label}>Paleta</Text>
      <ColorPalette
        onSelect={handlePaletteColor}
        selectedHex={normalizeHex(slots.activeText)}
      />
      <Text style={formStyles.label}>Código da cor</Text>
      <TextInput
        accessibilityLabel="Código da cor"
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={7}
        onChangeText={slots.changeActive}
        placeholder="#0A7BE0"
        placeholderTextColor={colors.textSecondary}
        style={formStyles.input}
        value={slots.activeText}
      />
      <Text style={formStyles.label}>Rolos</Text>
      <Stepper
        name="rolos"
        onChange={(delta) => setSpools((current) => clampSpools(current + delta))}
        value={spools}
      />
      {error ? <Text style={formStyles.error}>{error}</Text> : null}
      <ActionButton icon="checkmark" label="Salvar" onPress={handleSave} />
      {editing ? (
        <ActionButton
          icon="trash-outline"
          label="Excluir filamento"
          onPress={handleDelete}
          variant="danger"
        />
      ) : null}
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  selects: {
    flexDirection: 'row',
    gap: 10,
  },
  colorField: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    paddingLeft: 12,
  },
  colorInput: {
    color: colors.textPrimary,
    flex: 1,
    minHeight: 44,
    paddingRight: 12,
    ...typography.input,
  },
});
