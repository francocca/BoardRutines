import { StyleSheet } from 'react-native';

import { Palette, Spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  content: {
    paddingVertical: Spacing.four,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.navy,
    marginBottom: Spacing.four,
    textAlign: 'center',
  },
});
