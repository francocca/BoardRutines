import { StyleSheet } from 'react-native';

import { Palette, Radius } from '@/constants/theme';

// Solo reglas que no dependen del tamaño calculado del tablero (colores,
// forma, tipografía). Los anchos/altos/posiciones se calculan en el
// componente a partir del espacio real disponible — ver useScreenMetrics
// y el cálculo de `sizes` en RoutineBoard.tsx.
export const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: Palette.navySoft,
  },
  boardBackground: {
    overflow: 'hidden',
  },
  boardBackgroundOverlay: {
    backgroundColor: 'rgba(243, 246, 253, 0.5)',
  },
  node: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
  },
  nodeLocked: {
    opacity: 0.55,
  },
  shine: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    opacity: 0.5,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  glow: {
    position: 'absolute',
    borderRadius: Radius.pill,
  },
  ribbon: {
    position: 'absolute',
    alignItems: 'center',
  },
  ribbonTime: {
    fontWeight: '700',
    color: '#FFFFFF',
    opacity: 0.9,
  },
  ribbonText: {
    fontWeight: '800',
    color: '#FFFFFF',
  },
  actionsRow: {
    position: 'absolute',
    flexDirection: 'row',
  },
  actionButton: {
    borderRadius: Radius.pill,
    backgroundColor: Palette.surface,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
