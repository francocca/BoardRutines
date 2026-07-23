import { getAuth, signOut } from '@react-native-firebase/auth';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProgressBar } from '@/components/ProgressBar';
import { RoutineRow } from '@/components/RoutineRow';
import { Palette, Radius, Spacing } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';

export default function HomeScreen() {
  const router = useRouter();
  const activeChildId = useAppStore((state) => state.activeChildId);
  const role = useAuthStore((state) => state.role);
  const children = useAppStore((state) => state.children);
  const routines = useAppStore((state) => state.routines);
  const toggleRoutineCompleted = useAppStore((state) => state.toggleRoutineCompleted);
  const resetSession = useAppStore((state) => state.resetSession);
  const isParent = role === 'parent';

  const handleLogout = async () => {
    await signOut(getAuth());
    resetSession();
    router.replace('/');
  };

  const activeChild = children.find((c) => c.id === activeChildId) ?? children[0];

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
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.greeting}>¡Hola, {activeChild.name}! {activeChild.emoji}</Text>
          <View style={styles.headerActions}>
            <Pressable onPress={() => router.push('/profiles')}>
              <Text style={styles.switchProfile}>Cambiar perfil</Text>
            </Pressable>
            {isParent && (
              <Pressable onPress={handleLogout}>
                <Text style={styles.logout}>Cerrar sesión</Text>
              </Pressable>
            )}
          </View>
        </View>
        <Text style={styles.title}>⭐ Mi Tablero de Rutinas ⭐</Text>
        <View style={styles.badgeRow}>
          <View style={styles.starsBadge}>
            <Text style={styles.starsText}>⭐ {activeChild.stars} estrellas</Text>
          </View>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {isParent ? '👨‍👩‍👧 Modo papá/mamá' : '🧒 Modo niño/a'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <ProgressBar completed={completedCount} total={todaysRoutines.length} />

        <Text style={styles.sectionTitle}>MI DÍA ☀️</Text>

        <FlatList
          data={todaysRoutines}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <RoutineRow routine={item} onToggle={() => toggleRoutineCompleted(item.id)} />
          )}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Aún no tienes rutinas. ¡Agrega la primera! 👇</Text>
          }
        />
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.three,
    alignItems: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    alignSelf: 'stretch',
    marginBottom: Spacing.two,
  },
  greeting: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.navy,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  switchProfile: {
    fontSize: 13,
    color: Palette.primary,
    fontWeight: '600',
  },
  logout: {
    fontSize: 13,
    color: '#E5484D',
    fontWeight: '600',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.navy,
    textAlign: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  starsBadge: {
    backgroundColor: Palette.yellow.soft,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
  },
  starsText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.navy,
  },
  roleBadge: {
    backgroundColor: Palette.border,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
  },
  roleBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.navySoft,
  },
  body: {
    flex: 1,
    paddingHorizontal: Spacing.four,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Palette.navySoft,
    marginBottom: Spacing.two,
  },
  list: {
    paddingBottom: Spacing.six,
  },
  emptyText: {
    textAlign: 'center',
    color: Palette.navySoft,
    marginTop: Spacing.five,
  },
  fab: {
    position: 'absolute',
    right: Spacing.four,
    bottom: Spacing.four,
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  fabPressed: {
    opacity: 0.85,
  },
  fabText: {
    color: Palette.surface,
    fontSize: 28,
    fontWeight: '700',
    marginTop: -2,
  },
});
