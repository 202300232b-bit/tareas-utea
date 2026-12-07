import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StitchButton } from './StitchButton';
import { colors, radius, shadows, spacing } from './theme';

interface ConfirmModalProps {
  visible: boolean;
  titulo: string;
  mensaje: string;
  cargando?: boolean;
  onCancelar: () => void;
  onConfirmar: () => void;
}

export function ConfirmModal({
  visible,
  titulo,
  mensaje,
  cargando = false,
  onCancelar,
  onConfirmar,
}: ConfirmModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancelar}
    >
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <View style={styles.iconCircle}>
            <Ionicons name="warning-outline" size={26} color={colors.danger} />
          </View>
          <Text style={styles.title}>{titulo}</Text>
          <Text style={styles.message}>{mensaje}</Text>

          <View style={styles.buttons}>
            <StitchButton
              titulo="Cancelar"
              variante="outline"
              onPress={onCancelar}
              deshabilitado={cargando}
              style={styles.buttonItem}
            />
            <StitchButton
              titulo="Eliminar"
              variante="danger"
              onPress={onConfirmar}
              cargando={cargando}
              style={styles.buttonItem}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows?.card,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  message: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  buttons: {
    flexDirection: 'row',
    width: '100%',
    gap: spacing.md,
  },
  buttonItem: {
    flex: 1,
  },
});
