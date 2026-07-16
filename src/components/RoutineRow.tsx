import { MotiView } from 'moti';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Palette, Radius, Spacing } from '@/constants/theme';
import { Routine } from '@/store/useAppStore';

type Props = {
  routine: Routine;
  onToggle: () => void;
};

export function RoutineRow({ routine, onToggle }: Props) {
  const colors = Palette[routine.color];

  return (
    <View style={styles.row}>
      <View style={[styles.timeBadge, { backgroundColor: colors.soft }]}>
        <Text style={styles.timeText}>{routine.time}</Text>
      </View>

      <View style={[styles.iconCircle, { backgroundColor: colors.soft }]}>
        {routine.photoUri ? (
          <Image source={{ uri: routine.photoUri }} style={styles.photo} />
        ) : (
          <Text style={styles.iconEmoji}>🧒</Text>
        )}
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {routine.name}
      </Text>

      <Pressable onPress={onToggle} hitSlop={10}>
        <MotiView
          from={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: 'timing', duration: 180 }}
          key={String(routine.completedToday)}
          style={[
            styles.check,
            routine.completedToday
              ? { backgroundColor: Palette.success, borderColor: Palette.success }
              : { backgroundColor: Palette.surface, borderColor: Palette.border },
          ]}
        >
          {routine.completedToday && <Text style={styles.checkMark}>✓</Text>}
        </MotiView>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.surface,
    borderRadius: Radius.large,
    padding: Spacing.two,
    marginBottom: Spacing.two,
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: Palette.border,
  },
  timeBadge: {
    borderRadius: Radius.small,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
    minWidth: 64,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Palette.navy,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  iconEmoji: {
    fontSize: 22,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Palette.navy,
  },
  check: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: Palette.surface,
    fontSize: 16,
    fontWeight: '800',
  },
});
