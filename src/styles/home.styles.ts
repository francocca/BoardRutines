import { StyleSheet } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.three,
    alignItems: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    alignSelf: 'stretch',
    marginBottom: Spacing.two,
  },
  greeting: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.navy,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  switchProfile: {
    fontSize: 13,
    color: Palette.primary,
    fontWeight: '600',
  },
  logout: {
    fontSize: 13,
    color: '#E5484D',
    fontWeight: '600',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.navy,
    textAlign: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  starsBadge: {
    backgroundColor: Palette.yellow.soft,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
  },
  starsText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.navy,
  },
  roleBadge: {
    backgroundColor: Palette.border,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
  },
  roleBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.navySoft,
  },
  body: {
    flex: 1,
    paddingHorizontal: Spacing.four,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Palette.navySoft,
    marginBottom: Spacing.two,
  },
  fab: {
    position: 'absolute',
    right: Spacing.four,
    bottom: Spacing.four,
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  fabPressed: {
    opacity: 0.85,
  },
  fabText: {
    color: Palette.surface,
    fontSize: 28,
    fontWeight: '700',
    marginTop: -2,
  },
});
