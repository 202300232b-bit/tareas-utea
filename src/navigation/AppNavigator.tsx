import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors, spacing } from '../components';
import { Usuario } from '../models';
import {
  HomeScreen,
  LoginRegisterScreen,
  TaskFormScreen,
} from '../screens';
import { observarSesion } from '../services';
import { AppStackParamList, AuthStackParamList } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();

export function AppNavigator() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  useEffect(() => {
    const unsubscribe = observarSesion((usuarioActual) => {
      setUsuario(usuarioActual);
      setCargandoSesion(false);
    });
    return () => unsubscribe();
  }, []);

  if (cargandoSesion) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.splashText}>Cargando TareasUTEA...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {usuario ? (
        <AppStack.Navigator screenOptions={{ headerShown: false }}>
          <AppStack.Screen name="Home">
            {(props) => <HomeScreen {...props} usuario={usuario} />}
          </AppStack.Screen>
          <AppStack.Screen name="FormularioTarea">
            {(props) => <TaskFormScreen {...props} usuario={usuario} />}
          </AppStack.Screen>
        </AppStack.Navigator>
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen
            name="LoginRegistro"
            component={LoginRegisterScreen}
          />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  splashText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
