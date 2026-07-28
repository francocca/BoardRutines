import { useWindowDimensions } from 'react-native';

import { Spacing } from '@/constants/theme';

/**
 * Métricas de pantalla calculadas en cada render (reacciona a rotación,
 * modo split-screen, tablets, etc.) — nada de anchos/breakpoints fijos.
 * El margen lateral crece proporcional al ancho disponible (con un piso
 * igual al espaciado base de la app) en vez de saltar entre tamaños fijos.
 */
export function useScreenMetrics() {
  const { width, height } = useWindowDimensions();
  const gutter = Math.max(Spacing.four, width * 0.06);

  return { width, height, gutter };
}
