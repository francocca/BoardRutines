import { StyleSheet } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  photoPicker: {
    borderWidth: 2,
    borderColor: Palette.border,
    borderStyle: 'dashed',
    borderRadius: Radius.large,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.four,
    overflow: 'hidden',
    backgroundColor: Palette.surface,
  },
  photoPreview: {
    width: '100%',
    height: '100%',
  },
  photoIcon: {
    fontSize: 32,
    marginBottom: Spacing.one,
  },
  photoText: {
    color: Palette.primary,
    fontWeight: '700',
  },
  photoHint: {
    color: Palette.navySoft,
    fontSize: 12,
    marginTop: Spacing.half,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.navySoft,
    marginBottom: Spacing.one,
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
  timeValue: {
    fontSize: 15,
    color: Palette.navy,
    fontWeight: '600',
  },
  colorRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginBottom: Spacing.five,
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorSwatchSelected: {
    borderColor: Palette.navy,
  },
  saveButton: {
    backgroundColor: Palette.primary,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: Palette.surface,
    fontSize: 16,
    fontWeight: '700',
  },
});
