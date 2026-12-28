import { useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';

import type { AppStore } from '../../hooks/useAppState';
import type { Filament } from '../../lib/appState';
import { type FilamentDraft, groupFilaments } from '../../lib/filaments';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { FloatingAddButton } from '../common/FloatingAddButton';
import { GroupHeader } from '../common/GroupHeader';
import { FilamentFormModal } from './FilamentFormModal';
import { FilamentRow } from './FilamentRow';

type FilamentForm = { editing: Filament | null };

export function FilamentsScreen({ store }: { store: AppStore }) {
  const [form, setForm] = useState<FilamentForm | null>(null);

  function handleSave(draft: FilamentDraft) {
    store.saveFilament(form?.editing?.id ?? null, draft);
    setForm(null);
  }

  function handleDelete() {
    if (form?.editing) store.deleteFilament(form.editing.id);
    setForm(null);
  }

  return (
    <View style={styles.container}>
      <SectionList
        contentContainerStyle={styles.content}
        keyExtractor={(row) => row.filament.id}
        ListEmptyComponent={
          <Text style={styles.empty}>Nenhum filamento cadastrado.</Text>
        }
        renderItem={({ item: row }) => (
          <FilamentRow
            onChangeSpools={(delta) =>
              store.changeFilamentSpools(row.filament.id, delta)
            }
            onEdit={() => setForm({ editing: row.filament })}
            row={row}
          />
        )}
        renderSectionHeader={({ section }) => (
          <GroupHeader
            name={section.type.name}
            total={
              section.totalSpools === 1 ? '1 rolo' : `${section.totalSpools} rolos`
            }
          />
        )}
        sections={groupFilaments(store.state)}
        stickySectionHeadersEnabled={false}
      />
      <FloatingAddButton
        label="Adicionar filamento"
        onPress={() => setForm({ editing: null })}
      />
      {form ? (
        <FilamentFormModal
          brands={store.state.filamentBrands}
          editing={form.editing}
          onClose={() => setForm(null)}
          onDelete={handleDelete}
          onSave={handleSave}
          types={store.state.filamentTypes}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 80,
  },
  empty: {
    color: colors.textSecondary,
    ...typography.body,
  },
});
