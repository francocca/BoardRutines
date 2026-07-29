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
  allDoneOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11, 37, 89, 0.45)',
  },
  allDoneCard: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.large,
    paddingVertical: 28,
    paddingHorizontal: 32,
    alignItems: 'center',
    maxWidth: '80%',
  },
  allDoneEmoji: {
    fontSize: 48,
  },
  allDoneTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.navy,
    marginTop: 8,
  },
  allDoneSubtitle: {
    fontSize: 14,
    color: Palette.navySoft,
    textAlign: 'center',
    marginTop: 4,
  },
});
