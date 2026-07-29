import { useFocusEffect } from '@react-navigation/native';
import { getAuth, signOut } from '@react-native-firebase/auth';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProgressBar } from '@/components/ProgressBar';
import { RoutineBoard } from '@/components/RoutineBoard';
import { Palette } from '@/constants/theme';
import { useScreenMetrics } from '@/hooks/useScreenMetrics';
import { getTodayCompletions, listRoutinesForChild } from '@/lib/routines';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { styles } from '@/styles/home.styles';

export default function HomeScreen() {
  const router = useRouter();
  const { gutter } = useScreenMetrics();
  const activeChildId = useAppStore((state) => state.activeChildId);
  const role = useAuthStore((state) => state.role);
  const familyId = useAuthStore((state) => state.familyId);
  const children = useAppStore((state) => state.children);
  const routines = useAppStore((state) => state.routines);
  const setChildRoutines = useAppStore((state) => state.setChildRoutines);
  const toggleRoutineCompleted = useAppStore((state) => state.toggleRoutineCompleted);
  const resetSession = useAppStore((state) => state.resetSession);
  const isParent = role === 'parent';
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    await signOut(getAuth());
    resetSession();
    router.replace('/');
  };

  const activeChild = children.find((c) => c.id === activeChildId) ?? children[0];

  useFocusEffect(
    useCallback(() => {
      if (!activeChild?.id || !familyId) return;

      let cancelled = false;
      setLoading(true);
      Promise.all([
        listRoutinesForChild(familyId, activeChild.id),
        getTodayCompletions(activeChild.id),
      ])
        .then(([definitions, completions]) => {
          if (cancelled) return;
          setChildRoutines(
            definitions.map((r) => ({
              ...r,
              completedToday: completions[r.id] ?? false,
            }))
          );
        })
        .catch((err) => console.error('listRoutinesForChild error:', err))
        .finally(() => {
          if (!cancelled) setLoading(false);
        });

      return () => {
        cancelled = true;
      };
    }, [activeChild?.id, familyId, setChildRoutines])
  );

  const todaysRoutines = useMemo(
    () =>
      routines
        .filter((r) => r.childId === activeChild?.id)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [routines, activeChild?.id]
  );

  const completedCount = todaysRoutines.filter((r) => r.completedToday).length;

  if (!activeChild) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { paddingHorizontal: gutter }]}>
        <View style={styles.headerTop}>
          <Text style={styles.greeting}>¡Hola, {activeChild.name}! {activeChild.emoji}</Text>
          <View style={styles.headerActions}>
            {isParent && (
              <>
                <Pressable onPress={() => router.push('/profiles')}>
                  <Text style={styles.switchProfile}>Cambiar perfil</Text>
                </Pressable>
                <Pressable onPress={handleLogout}>
                  <Text style={styles.logout}>Cerrar sesión</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
        <Text style={styles.title}>⭐ Mi Tablero de Rutinas ⭐</Text>
        <View style={styles.badgeRow}>
          <View style={styles.starsBadge}>
            <Text style={styles.starsText}>⭐ {completedCount} estrellas</Text>
          </View>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {isParent ? '👨‍👩‍👧 Modo papá/mamá' : '🧒 Modo niño/a'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={{ paddingHorizontal: gutter }}>
          <ProgressBar completed={completedCount} total={todaysRoutines.length} />

          <Text style={styles.sectionTitle}>MI DÍA ☀️</Text>
        </View>

        {loading && todaysRoutines.length === 0 ? (
          <ActivityIndicator style={styles.loading} color={Palette.primary} />
        ) : (
          <RoutineBoard
            routines={todaysRoutines}
            isParent={isParent}
            onToggle={toggleRoutineCompleted}
          />
        )}
      </View>

      {isParent && (
        <Pressable
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          onPress={() => router.push('/create-routine')}
        >
          <Text style={styles.fabText}>+</Text>
        </Pressable>
      )}
    </SafeAreaView>
  );
}
