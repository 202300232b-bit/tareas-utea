import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  StitchButton,
  StitchInput,
  colors,
  layout,
  radius,
  shadows,
  spacing,
} from '../components';
import {
  iniciarSesion,
  isFirebaseConfigured,
  registrarEstudiante,
} from '../services';

type ModoAuth = 'login' | 'registro';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginRegisterScreen() {
  const [modo, setModo] = useState<ModoAuth>('login');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');

  const [erroresCampos, setErroresCampos] = useState<{
    nombre?: string;
    correo?: string;
    password?: string;
  }>({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [cargando, setCargando] = useState(false);

  const firebaseListo = isFirebaseConfigured();

  function cambiarModo(nuevoModo: ModoAuth) {
    setModo(nuevoModo);
    setErroresCampos({});
    setErrorGeneral('');
  }

  function validarFormulario(): boolean {
    const nuevosErrores: {
      nombre?: string;
      correo?: string;
      password?: string;
    } = {};

    if (modo === 'registro' && !nombre.trim()) {
      nuevosErrores.nombre = 'Ingresa tu nombre completo.';
    }

    if (!correo.trim()) {
      nuevosErrores.correo = 'Ingresa tu correo electrónico.';
    } else if (!EMAIL_REGEX.test(correo.trim())) {
      nuevosErrores.correo = 'El formato del correo electrónico no es válido.';
    }

    if (!password) {
      nuevosErrores.password = 'Ingresa tu contraseña.';
    } else if (modo === 'registro' && password.length < 6) {
      nuevosErrores.password = 'La contraseña debe tener al menos 6 caracteres.';
    }

    setErroresCampos(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }

  async function manejarEnvio() {
    setErrorGeneral('');
    if (!validarFormulario()) {
      return;
    }

    setCargando(true);
    try {
      if (modo === 'login') {
        await iniciarSesion(correo, password);
      } else {
        await registrarEstudiante(nombre, correo, password);
      }
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : 'No se pudo completar la operación. Inténtalo nuevamente.';
      setErrorGeneral(mensaje);
    } finally {
      setCargando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.wrapper}>
            <View style={styles.brandHeader}>
              <View style={styles.logoCircle}>
                <Ionicons name="school" size={32} color={colors.gold} />
              </View>
              <Text style={styles.appTitle}>TareasUTEA</Text>
              <Text style={styles.appSubtitle}>
                Organiza tus trabajos, prácticas y exámenes en un solo lugar.
              </Text>
            </View>

            {!firebaseListo && (
              <View style={styles.configBanner}>
                <Ionicons name="information-circle" size={20} color={colors.warning} />
                <Text style={styles.configBannerText}>
                  Firebase aún no está configurado. Pega tus credenciales en{' '}
                  <Text style={styles.bold}>src/services/firebaseConfig.ts</Text> o en tu
                  archivo <Text style={styles.bold}>.env</Text> para habilitar el acceso.
                </Text>
              </View>
            )}

            <View style={styles.card}>
              <View style={styles.modeSwitch}>
                <Pressable
                  onPress={() => cambiarModo('login')}
                  style={[styles.modeTab, modo === 'login' && styles.modeTabActive]}
                >
                  <Text
                    style={[
                      styles.modeTabText,
                      modo === 'login' && styles.modeTabTextActive,
                    ]}
                  >
                    Iniciar sesión
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => cambiarModo('registro')}
                  style={[styles.modeTab, modo === 'registro' && styles.modeTabActive]}
                >
                  <Text
                    style={[
                      styles.modeTabText,
                      modo === 'registro' && styles.modeTabTextActive,
                    ]}
                  >
                    Crear cuenta
                  </Text>
                </Pressable>
              </View>

              <Text style={styles.formHeading}>
                {modo === 'login' ? 'Bienvenido de vuelta' : 'Registra tu cuenta UTEA'}
              </Text>
              <Text style={styles.formSubheading}>
                {modo === 'login'
                  ? 'Ingresa con tu correo y contraseña para ver tus tareas.'
                  : 'Crea tu perfil estudiantil para guardar tus entregas en la nube.'}
              </Text>

              {Boolean(errorGeneral) && (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle" size={18} color={colors.danger} />
                  <Text style={styles.errorBannerText}>{errorGeneral}</Text>
                </View>
              )}

              {modo === 'registro' && (
                <StitchInput
                  label="Nombre completo"
                  placeholder="Ej. María Quispe Huamán"
                  value={nombre}
                  onChangeText={(text) => {
                    setNombre(text);
                    if (erroresCampos.nombre) {
                      setErroresCampos((prev) => ({ ...prev, nombre: undefined }));
                    }
                  }}
                  error={erroresCampos.nombre}
                  autoCapitalize="words"
                />
              )}

              <StitchInput
                label="Correo electrónico"
                placeholder="estudiante@utea.edu.pe"
                value={correo}
                onChangeText={(text) => {
                  setCorreo(text);
                  if (erroresCampos.correo) {
                    setErroresCampos((prev) => ({ ...prev, correo: undefined }));
                  }
                }}
                error={erroresCampos.correo}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <StitchInput
                label="Contraseña"
                placeholder={
                  modo === 'registro' ? 'Mínimo 6 caracteres' : 'Ingresa tu contraseña'
                }
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (erroresCampos.password) {
                    setErroresCampos((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                error={erroresCampos.password}
                esContrasena
                autoCapitalize="none"
              />

              <StitchButton
                titulo={modo === 'login' ? 'Iniciar sesión' : 'Registrarme'}
                onPress={manejarEnvio}
                cargando={cargando}
                icono={modo === 'login' ? 'log-in-outline' : 'person-add-outline'}
                style={styles.submitButton}
              />

              <Pressable
                onPress={() => cambiarModo(modo === 'login' ? 'registro' : 'login')}
                style={styles.switchLink}
              >
                <Text style={styles.switchLinkText}>
                  {modo === 'login'
                    ? '¿Aún no tienes cuenta? Regístrate aquí'
                    : '¿Ya tienes cuenta? Inicia sesión aquí'}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  wrapper: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: radius.xl,
    backgroundColor: colors.primaryDark,
    borderWidth: 2,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    ...shadows?.floating,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primaryDark,
    letterSpacing: -0.4,
  },
  appSubtitle: {
    marginTop: spacing.xs,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: layout.maxContentWidth,
  },
  configBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.warningBg,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  configBannerText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  bold: {
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows?.card,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.xs,
    marginBottom: spacing.lg,
  },
  modeTab: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.sm + 2,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: colors.primary,
  },
  modeTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  modeTabTextActive: {
    color: colors.white,
  },
  formHeading: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  formSubheading: {
    fontSize: 13.5,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    lineHeight: 19,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerBg,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    color: colors.danger,
    fontWeight: '600',
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  switchLink: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  switchLinkText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.secondary,
  },
});
