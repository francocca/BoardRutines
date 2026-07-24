import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Celebration } from '@/components/Celebration';
import { Palette, Radius, Spacing } from '@/constants/theme';
import { Routine, useAppStore } from '@/store/useAppStore';

const NODE_SIZE = 64;
const NODE_R = NODE_SIZE / 2;
const COL_LEFT = 56;
const COL_RIGHT = 244;
const BOARD_WIDTH = 300;
const ROW_HEIGHT = 120;
const TOP_PAD = 56;
const BOTTOM_PAD = 40;

type Props = {
  routines: Routine[];
  isParent: boolean;
  onToggle: (routineId: string) => void;
};

function nodeX(index: number) {
  return index % 2 === 0 ? COL_LEFT : COL_RIGHT;
}

function nodeY(index: number) {
  return TOP_PAD + index * ROW_HEIGHT;
}

function buildPathD(count: number) {
  if (count < 2) return '';
  let d = `M ${nodeX(0)} ${nodeY(0)}`;
  for (let i = 1; i < count; i++) {
    const x1 = nodeX(i - 1);
    const y1 = nodeY(i - 1);
    const x2 = nodeX(i);
    const y2 = nodeY(i);
    const midY = (y1 + y2) / 2;
    d += ` C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
  }
  return d;
}

export function RoutineBoard({ routines, isParent, onToggle }: Props) {
  const router = useRouter();
  const deleteRoutine = useAppStore((state) => state.deleteRoutine);
  const scrollRef = useRef<ScrollView>(null);
  const [celebration, setCelebration] = useState({ routineId: '', burstId: 0 });
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (hideTimeout.current) clearTimeout(hideTimeout.current);
  }, []);

  const currentIndex = useMemo(() => {
    const idx = routines.findIndex((r) => !r.completedToday);
    return idx === -1 ? routines.length - 1 : idx;
  }, [routines]);

  const boardHeight = useMemo(
    () => (routines.length === 0 ? 0 : TOP_PAD + (routines.length - 1) * ROW_HEIGHT + NODE_R + BOTTOM_PAD),
    [routines.length]
  );

  const pathD = useMemo(() => buildPathD(routines.length), [routines.length]);

  const avatarX = useSharedValue(nodeX(0));
  const avatarY = useSharedValue(nodeY(0));
  const hop = useSharedValue(0);

  useEffect(() => {
    hop.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 420 }),
        withTiming(0, { duration: 420 })
      ),
      -1,
      true
    );
    // Runs once; the hop keeps looping independently of position changes below.
  }, [hop]);

  useEffect(() => {
    if (currentIndex < 0) return;
    avatarX.value = withTiming(nodeX(currentIndex), { duration: 500 });
    avatarY.value = withTiming(nodeY(currentIndex), { duration: 500 });

    scrollRef.current?.scrollTo({
      y: Math.max(0, nodeY(currentIndex) - 180),
      animated: true,
    });
  }, [currentIndex, avatarX, avatarY]);

  const avatarPositionStyle = useAnimatedStyle(() => ({
    left: avatarX.value - NODE_R,
    top: avatarY.value - NODE_R - 24,
  }));

  const avatarHopStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: hop.value }, { rotate: `${hop.value * 0.6}deg` }],
  }));

  const handleToggle = (routine: Routine) => {
    if (!routine.completedToday) {
      if (hideTimeout.current) clearTimeout(hideTimeout.current);
      setCelebration((prev) => ({ routineId: routine.id, burstId: prev.burstId + 1 }));
      hideTimeout.current = setTimeout(() => {
        setCelebration((prev) => ({ ...prev, routineId: '' }));
      }, 900);
    }
    onToggle(routine.id);
  };

  const handleDelete = (routine: Routine) => {
    Alert.alert('Eliminar rutina', `¿Quieres eliminar "${routine.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteRoutine(routine.id) },
    ]);
  };

  if (routines.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Aún no tienes rutinas. ¡Agrega la primera! 👇</Text>
      </View>
    );
  }

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scroll}
      contentContainerStyle={{ width: BOARD_WIDTH, alignSelf: 'center', height: boardHeight }}
      showsVerticalScrollIndicator={false}
    >
      <Svg width={BOARD_WIDTH} height={boardHeight} style={StyleSheet.absoluteFill}>
        <Path d={pathD} stroke={Palette.border} strokeWidth={14} strokeLinecap="round" fill="none" />
        <Path
          d={pathD}
          stroke="#FFFFFF"
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray="2 16"
          fill="none"
        />
      </Svg>

      {routines.map((routine, index) => {
        const colors = Palette[routine.color];
        const state = routine.completedToday ? 'done' : index === currentIndex ? 'current' : 'locked';
        const x = nodeX(index);
        const y = nodeY(index);

        return (
          <View
            key={routine.id}
            style={{
              position: 'absolute',
              left: x - NODE_R,
              top: y - NODE_R,
              width: NODE_SIZE,
              height: NODE_SIZE,
            }}
          >
            {state === 'current' && (
              <MotiView
                style={[styles.glow, { backgroundColor: colors.accent }]}
                from={{ opacity: 0.55, scale: 1 }}
                animate={{ opacity: 0.15, scale: 1.35 }}
                transition={{ type: 'timing', duration: 900, loop: true }}
              />
            )}

            <Celebration visible={celebration.routineId === routine.id} burstId={celebration.burstId} />

            <Pressable
              onPress={() => handleToggle(routine)}
              style={[
                styles.node,
                { backgroundColor: colors.soft, borderColor: colors.accent },
                state === 'locked' && styles.nodeLocked,
              ]}
            >
              <View style={styles.shine} />
              {routine.photoUri ? (
                <Image source={{ uri: routine.photoUri }} style={styles.photo} />
              ) : (
                <Text style={styles.nodeEmoji}>🧒</Text>
              )}
              {state === 'locked' && <Text style={styles.lockBadge}>🔒</Text>}
              {state === 'done' && <Text style={styles.doneBadge}>✅</Text>}
            </Pressable>

            <View style={[styles.ribbon, { backgroundColor: colors.accent }]}>
              <Text style={styles.ribbonTime}>{routine.time}</Text>
              <Text style={styles.ribbonText} numberOfLines={1}>
                {routine.name}
              </Text>
            </View>

            {isParent && (
              <View style={styles.actionsRow}>
                <Pressable
                  style={styles.actionButton}
                  onPress={() => router.push({ pathname: '/edit-routine', params: { id: routine.id } })}
                  hitSlop={6}
                >
                  <Text style={styles.actionIcon}>✏️</Text>
                </Pressable>
                <Pressable
                  style={styles.actionButton}
                  onPress={() => handleDelete(routine)}
                  hitSlop={6}
                >
                  <Text style={styles.actionIcon}>🗑️</Text>
                </Pressable>
              </View>
            )}
          </View>
        );
      })}

      <Animated.View style={[styles.avatarWrapper, avatarPositionStyle]}>
        <Animated.Text style={[styles.avatar, avatarHopStyle]}>🧒</Animated.Text>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
