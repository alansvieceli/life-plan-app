import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useKeyboardVisible } from '../../hooks/useKeyboardVisible';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { IconButton } from './IconButton';

type ModalShellProps = {
  title: string;
  onClose: () => void;
  // Set while the window shows an inner step, such as the options of a SelectField.
  onBack?: () => void;
  children: ReactNode;
};

export function ModalShell({ title, onClose, onBack, children }: ModalShellProps) {
  const isKeyboardVisible = useKeyboardVisible();
  return (
    <Modal animationType="fade" onRequestClose={onBack ?? onClose} transparent visible>
      {/* The modal is its own Android window and edge-to-edge does not resize it, so
          `softwareKeyboardLayoutMode: resize` has no effect here: lift the sheet.
          Enabled only with the keyboard open: on Android the hide event leaves the
          height of the system bar behind as a gap. */}
      <KeyboardAvoidingView
        behavior="padding"
        enabled={isKeyboardVisible}
        style={styles.overlay}
      >
        <Pressable
          accessibilityLabel="Fechar"
          onPress={onClose}
          style={styles.backdrop}
        />
        <View style={styles.card}>
          <View style={styles.header}>
            {onBack ? (
              <IconButton icon="chevron-back" label="Voltar" onPress={onBack} />
            ) : null}
            <Text style={styles.title}>{title}</Text>
            <IconButton icon="close" label="Fechar" onPress={onClose} />
          </View>
          {/* Each step starts at its top. */}
          <ScrollView
            contentContainerStyle={styles.body}
            key={title}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    backgroundColor: colors.overlay,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  card: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.textPrimary,
    flex: 1,
    ...typography.screenTitle,
  },
  body: {
    gap: 12,
    paddingBottom: 24,
  },
});
