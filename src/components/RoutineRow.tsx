import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { useEffect, useRef, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';

import { Celebration } from '@/components/Celebration';
import { Palette, Radius, Spacing } from '@/constants/theme';
import { Routine, useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';

const CELEBRATION_DURATION = 900;

type Props = {
  routine: Routine;
  onToggle: () => void;
};

export function RoutineRow({ routine, onToggle }: Props) {
  const router = useRouter();
  const colors = Palette[routine.color];
  const role = useAuthStore((state) => state.role);
  const deleteRoutine = useAppStore((state) => state.deleteRoutine);
  const isParent = role === 'parent';
  const [celebration, setCelebration] = useState({ visible: false, burstId: 0 });
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (hideTimeout.current) clearTimeout(hideTimeout.current);
  }, []);

  const handleToggle = () => {
    if (!routine.completedToday) {
      if (hideTimeout.current) clearTimeout(hideTimeout.current);
      setCelebration((prev) => ({ visible: true, burstId: prev.burstId + 1 }));
      hideTimeout.current = setTimeout(() => {
        setCelebration((prev) => ({ ...prev, visible: false }));
      }, CELEBRATION_DURATION);
    }
    onToggle();
  };

  const handleDelete = () => {
    Alert.alert('Eliminar rutina', `¿Quieres eliminar "${routine.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteRoutine(routine.id) },
    ]);
  };

  const rowContent = (
    <Pressable
      onPress={
        isParent
          ? () => router.push({ pathname: '/edit-routine', params: { id: routine.id } })
          : undefined
      }
      style={styles.row}
    >
      <Celebration visible={celebration.visible} burstId={celebration.burstId} />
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

      <Pressable onPress={handleToggle} hitSlop={10}>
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
    </Pressable>
  );

  return (
    <View style={styles.itemWrapper}>
      {isParent ? (
        <Swipeable
          renderRightActions={() => (
            <Pressable style={styles.deleteAction} onPress={handleDelete}>
              <Text style={styles.deleteIcon}>🗑️</Text>
            </Pressable>
          )}
          overshootRight={false}
        >
          {rowContent}
        </Swipeable>
      ) : (
        rowContent
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  itemWrapper: {
    marginBottom: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.surface,
    borderRadius: Radius.large,
    padding: Spacing.two,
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
  deleteAction: {
    width: 72,
    marginLeft: Spacing.two,
    borderRadius: Radius.large,
    backgroundColor: '#E5484D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIcon: {
    fontSize: 26,
  },
});
