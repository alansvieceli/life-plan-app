import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { AppStore } from '../../hooks/useAppState';
import { ChipRow } from '../common/ChipRow';
import { FilamentsScreen } from './FilamentsScreen';
import { PrintScreen } from './PrintScreen';

type PrintView = 'models' | 'filaments';

const views: { id: PrintView; label: string }[] = [
  { id: 'models', label: 'Modelos' },
  { id: 'filaments', label: 'Filamentos' },
];

export function PrintTab({ store }: { store: AppStore }) {
  const [view, setView] = useState<PrintView>('models');
  return (
    <View style={styles.container}>
      <View>
        <ChipRow onSelect={setView} options={views} selectedId={view} />
      </View>
      {view === 'models' ? (
        <PrintScreen store={store} />
      ) : (
        <FilamentsScreen store={store} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 8,
  },
});
