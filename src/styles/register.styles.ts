import { StyleSheet } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  emoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: Spacing.two,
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
  errorText: {
    color: '#E5484D',
    textAlign: 'center',
    marginBottom: Spacing.three,
    fontSize: 14,
  },
  input: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.medium,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    marginBottom: Spacing.three,
    fontSize: 15,
    color: Palette.navy,
  },
  button: {
    backgroundColor: Palette.primary,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: Palette.surface,
    fontSize: 16,
    fontWeight: '700',
  },
  link: {
    color: Palette.primary,
    textAlign: 'center',
    marginTop: Spacing.four,
    fontSize: 14,
    fontWeight: '600',
  },
});
