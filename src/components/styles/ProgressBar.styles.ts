import { StyleSheet } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.three,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.one,
  },
  label: {
    fontSize: 13,
    color: Palette.navySoft,
    fontWeight: '600',
  },
  count: {
    fontSize: 13,
    color: Palette.navy,
    fontWeight: '700',
  },
  track: {
    height: 12,
    borderRadius: Radius.pill,
    backgroundColor: Palette.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: Palette.primary,
  },
});
