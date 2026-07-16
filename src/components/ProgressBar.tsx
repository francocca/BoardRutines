import { MotiView } from 'moti';
import { StyleSheet, Text, View } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';

type Props = {
  completed: number;
  total: number;
};

export function ProgressBar({ completed, total }: Props) {
  const ratio = total === 0 ? 0 : completed / total;

  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>Progreso de hoy</Text>
        <Text style={styles.count}>
          {completed}/{total}
        </Text>
      </View>
      <View style={styles.track}>
        <MotiView
          animate={{ width: `${ratio * 100}%` }}
          transition={{ type: 'timing', duration: 350 }}
          style={styles.fill}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
