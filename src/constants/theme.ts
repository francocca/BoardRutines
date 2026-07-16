import { Platform } from 'react-native';

/**
 * Paleta fija (sin modo oscuro) basada en el mockup de "Mi Tablero de Rutinas".
 */
export const Palette = {
  background: '#F3F6FD',
  surface: '#FFFFFF',
  navy: '#0B2559',
  navySoft: '#3A4B6E',
  star: '#FFC94A',
  primary: '#3B7BF5',
  success: '#3DBE5D',
  border: '#E7ECF6',

  // Colores de tarjetas/horarios (pastel + acento), en el mismo orden que el selector de "Color"
  yellow: { soft: '#FDECC8', accent: '#F5B93F' },
  blue: { soft: '#D7ECFB', accent: '#5BA8F5' },
  green: { soft: '#DFF3E3', accent: '#6FCF7B' },
  purple: { soft: '#E6E0F8', accent: '#B18AF0' },
  pink: { soft: '#FBE1EA', accent: '#F783B0' },
  teal: { soft: '#DAF4F1', accent: '#5AD0C6' },
} as const;

export type RoutineColorKey = 'yellow' | 'blue' | 'green' | 'purple' | 'pink' | 'teal';

export const RoutineColorKeys: RoutineColorKey[] = ['yellow', 'blue', 'green', 'purple', 'pink', 'teal'];

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    rounded: 'ui-rounded',
  },
  default: {
    sans: 'normal',
    rounded: 'normal',
  },
  web: {
    sans: 'var(--font-display)',
    rounded: 'var(--font-rounded)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  small: 12,
  medium: 16,
  large: 20,
  pill: 999,
} as const;
