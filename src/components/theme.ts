import { Platform } from 'react-native';

/**
 * Tokens visuales de TareasUTEA bajo los lineamientos de Google Stitch
 * con identidad universitaria institucional (#0F2C59 / #1D4ED8) y acentos dorados/celestes.
 */
export const colors = {
  primaryDark: '#0F2C59',   // Azul institucional profundo
  primary: '#1D4ED8',       // Azul universitario vibrante
  primaryLight: '#EFF6FF',
  primaryHover: '#1E3A8A',
  secondary: '#0284C7',     // Celeste accesible
  skyAccent: '#38BDF8',     // Celeste claro para acentos sobre azul oscuro
  gold: '#F59E0B',          // Acento dorado universitario
  goldLight: '#FEF3C7',
  background: '#F8FAFC',    // Fondo claro
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  textPrimary: '#0F172A',   // Texto oscuro
  textSecondary: '#475569',
  textMuted: '#64748B',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  success: '#16A34A',
  successBg: '#DCFCE7',
  warning: '#D97706',
  warningBg: '#FEF3C7',
  danger: '#DC2626',
  dangerBg: '#FEE2E2',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  full: 999,
} as const;

export const layout = {
  maxContentWidth: 960,
} as const;

export const shadows = Platform.select({
  web: {
    card: {
      boxShadow: '0px 6px 20px rgba(15, 44, 89, 0.06)',
    },
    floating: {
      boxShadow: '0px 10px 24px rgba(15, 44, 89, 0.28)',
    },
  },
  default: {
    card: {
      shadowColor: '#0F2C59',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 10,
      elevation: 3,
    },
    floating: {
      shadowColor: '#0F2C59',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
      elevation: 5,
    },
  },
});
