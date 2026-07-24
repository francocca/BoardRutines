import { StyleSheet } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';

export const NODE_SIZE = 64;
export const NODE_R = NODE_SIZE / 2;
export const COL_LEFT = 56;
export const COL_RIGHT = 244;
export const BOARD_WIDTH = 300;
export const ROW_HEIGHT = 120;
export const TOP_PAD = 56;
export const BOTTOM_PAD = 40;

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
    paddingHorizontal: Spacing.five,
  },
  glow: {
    position: 'absolute',
    left: -12,
    top: -12,
    width: NODE_SIZE + 24,
    height: NODE_SIZE + 24,
    borderRadius: Radius.pill,
  },
  node: {
    width: NODE_SIZE,
    height: NODE_SIZE,
    borderRadius: Radius.pill,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  nodeLocked: {
    opacity: 0.55,
  },
  shine: {
    position: 'absolute',
    left: 8,
    top: 6,
    width: 18,
    height: 12,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    opacity: 0.5,
  },
  nodeEmoji: {
    fontSize: 26,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  lockBadge: {
    position: 'absolute',
    fontSize: 16,
  },
  doneBadge: {
    position: 'absolute',
    right: -2,
    top: -2,
    fontSize: 16,
  },
  ribbon: {
    position: 'absolute',
    top: NODE_SIZE + 4,
    left: -20,
    width: NODE_SIZE + 40,
    borderRadius: Radius.small,
    paddingVertical: 3,
    alignItems: 'center',
  },
  ribbonTime: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
    opacity: 0.9,
  },
  ribbonText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    maxWidth: NODE_SIZE + 32,
  },
  actionsRow: {
    position: 'absolute',
    top: -10,
    left: -10,
    flexDirection: 'row',
    gap: 4,
  },
  actionButton: {
    width: 24,
    height: 24,
    borderRadius: Radius.pill,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 12,
  },
  avatarWrapper: {
    position: 'absolute',
    width: NODE_SIZE,
    height: NODE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    fontSize: 40,
  },
});
