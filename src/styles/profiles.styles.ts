import { StyleSheet } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  content: {
    flex: 1,
    paddingTop: Spacing.five,
  },
  row: {
    gap: Spacing.three,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Palette.navy,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: Palette.navySoft,
    textAlign: 'center',
    marginTop: Spacing.one,
    marginBottom: Spacing.five,
  },
  list: {
    gap: Spacing.three,
  },
  loading: {
    marginTop: Spacing.six,
  },
  emptyText: {
    textAlign: 'center',
    color: Palette.navySoft,
    marginTop: Spacing.five,
  },
  card: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.large,
    padding: Spacing.four,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.border,
  },
  cardGrid: {
    flex: 1,
  },
  cardPressed: {
    opacity: 0.8,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  avatarEmoji: {
    fontSize: 36,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.navy,
  },
  starsRow: {
    marginTop: Spacing.one,
  },
  starsText: {
    fontSize: 14,
    color: Palette.navySoft,
    fontWeight: '600',
  },
  addChildButton: {
    borderRadius: Radius.pill,
    borderWidth: 2,
    borderColor: Palette.primary,
    borderStyle: 'dashed',
    paddingVertical: Spacing.three,
    alignItems: 'center',
    marginTop: Spacing.four,
    marginBottom: Spacing.four,
  },
  addChildButtonPressed: {
    opacity: 0.7,
  },
  addChildButtonText: {
    color: Palette.primary,
    fontSize: 15,
    fontWeight: '700',
  },
});
