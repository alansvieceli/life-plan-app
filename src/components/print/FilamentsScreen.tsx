import { Fragment, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  NestableDraggableFlatList,
  NestableScrollContainer,
} from 'react-native-draggable-flatlist';

import type { AppStore } from '../../hooks/useAppState';
import type { Filament } from '../../lib/appState';
import { type FilamentDraft, groupFilaments } from '../../lib/filaments';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { DragHandle } from '../common/DragHandle';
import { FloatingAddButton } from '../common/FloatingAddButton';
import { GroupHeader } from '../common/GroupHeader';
import { FilamentFormModal } from './FilamentFormModal';
import { FilamentRow } from './FilamentRow';

type FilamentForm = { editing: Filament | null };

export function FilamentsScreen({ store }: { store: AppStore }) {
  const [form, setForm] = useState<FilamentForm | null>(null);
  const groups = groupFilaments(store.state);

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
      <NestableScrollContainer contentContainerStyle={styles.content}>
        {groups.length === 0 ? (
          <Text style={styles.empty}>Nenhum filamento cadastrado.</Text>
        ) : null}
        {groups.map(({ type, totalSpools, data }) => (
          // No wrapping View: the list measures its place in the scroll content, and
          // inside one it would miss the groups above it growing.
          <Fragment key={type.id}>
            <GroupHeader
              name={type.name}
              total={totalSpools === 1 ? '1 rolo' : `${totalSpools} rolos`}
            />
            <NestableDraggableFlatList
              data={data}
              keyExtractor={(row) => row.filament.id}
              onDragEnd={({ from, to }) => {
                if (from !== to) store.moveFilament(data[from].filament.id, to);
              }}
              renderItem={({ item: row, getIndex, drag, isActive }) => (
                <FilamentRow
                  handle={
                    <DragHandle
                      drag={drag}
                      index={getIndex() ?? 0}
                      isActive={isActive}
                      name={row.filament.colorName}
                      onMove={(toIndex) => store.moveFilament(row.filament.id, toIndex)}
                    />
                  }
                  isActive={isActive}
                  onChangeSpools={(delta) =>
                    store.changeFilamentSpools(row.filament.id, delta)
                  }
                  onEdit={() => setForm({ editing: row.filament })}
                  row={row}
                />
              )}
            />
          </Fragment>
        ))}
      </NestableScrollContainer>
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
