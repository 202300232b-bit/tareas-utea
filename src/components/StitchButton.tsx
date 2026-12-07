import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from './theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';

interface StitchButtonProps {
  titulo: string;
  onPress: () => void;
  variante?: ButtonVariant;
  cargando?: boolean;
  deshabilitado?: boolean;
  icono?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}

export function StitchButton({
  titulo,
  onPress,
  variante = 'primary',
  cargando = false,
  deshabilitado = false,
  icono,
  style,
}: StitchButtonProps) {
  const isDisabled = cargando || deshabilitado;

  const containerStyle = [
    styles.base,
    variante === 'primary' && styles.primary,
    variante === 'secondary' && styles.secondary,
    variante === 'outline' && styles.outline,
    variante === 'danger' && styles.danger,
    isDisabled && styles.disabled,
    style,
  ];

  const textColor = variante === 'outline' ? colors.primary : colors.white;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [containerStyle, pressed && !isDisabled && styles.pressed]}
      accessibilityRole="button"
    >
      {cargando ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <>
          {icono && (
            <Ionicons
              name={icono}
              size={18}
              color={textColor}
              style={styles.icon}
            />
          )}
          <Text style={[styles.text, { color: textColor }]}>{titulo}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.secondary,
  },
  outline: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
  },
  danger: {
    backgroundColor: colors.danger,
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.88,
  },
  icon: {
    marginRight: spacing.sm,
  },
  text: {
    fontSize: 15,
    fontWeight: '700',
  },
});
