import { Platform } from 'react-native';

/**
 * Tokens visuales de TareasUTEA bajo los lineamientos de Google Stitch
 * y la paleta institucional definida en project-rules.md.
 */
export const colors = {
  primary: '#1E3A8A',       // Azul Institucional
  primaryLight: '#EFF6FF',
  primaryHover: '#172554',
  secondary: '#3B82F6',     // Celeste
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
  maxContentWidth: 680,
} as const;

export const shadows = Platform.select({
  web: {
    card: {
      boxShadow: '0px 4px 14px rgba(15, 23, 42, 0.06)',
    },
    floating: {
      boxShadow: '0px 8px 20px rgba(30, 58, 138, 0.28)',
    },
  },
  default: {
    card: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    floating: {
      shadowColor: '#1E3A8A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
      elevation: 5,
    },
  },
});
