import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  type CatalogColor,
  hasCatalogColors,
  searchCatalog,
} from '../../lib/filamentCatalog';
import { colors } from '../../theme/colors';
import { formStyles } from '../../theme/formStyles';
import { typography } from '../../theme/typography';
import { ColorSwatch } from '../common/ColorSwatch';

type ColorResultsProps = {
  brandName: string;
  typeName: string;
  query: string;
  onSelect: (color: CatalogColor) => void;
};

export function ColorResults({
  brandName,
  typeName,
  query,
  onSelect,
}: ColorResultsProps) {
  if (query.trim() === '') return null;
  if (brandName === '' || typeName === '') {
    return <Text style={formStyles.note}>Escolha tipo e marca para pesquisar.</Text>;
  }
  if (!hasCatalogColors(brandName, typeName)) {
    return (
      <Text style={formStyles.note}>
        Sem catálogo para {typeName} da {brandName}. Escolha a cor na paleta.
      </Text>
    );
  }
  const results = searchCatalog(brandName, typeName, query);
  if (results.length === 0) {
    return (
      <Text style={formStyles.note}>
        Cor não encontrada no catálogo. Escolha na paleta.
      </Text>
    );
  }
  return (
    <View style={styles.list}>
      {results.map((color) => (
        <Pressable
          accessibilityRole="button"
          key={color.key}
          onPress={() => onSelect(color)}
          style={styles.result}
        >
          <ColorSwatch hex={color.hex} size={24} />
          <Text numberOfLines={2} style={styles.name}>
            {color.name}
          </Text>
          <Text numberOfLines={1} style={styles.detail}>
            {color.isApproximate ? 'aproximada' : color.line}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  result: {
    alignItems: 'center',
    borderBottomColor: colors.surfaceMuted,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  name: {
    color: colors.textPrimary,
    flex: 1,
    ...typography.body,
  },
  detail: {
    color: colors.textSecondary,
    flexShrink: 1,
    maxWidth: '45%',
    ...typography.bodySmall,
  },
});
