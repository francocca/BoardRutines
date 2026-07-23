import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RoutineForm } from '@/components/RoutineForm';
import { Palette, Spacing } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export default function CreateRoutineScreen() {
  const router = useRouter();
  const activeChildId = useAppStore((state) => state.activeChildId);
  const role = useAuthStore((state) => state.role);
  const addRoutine = useAppStore((state) => state.addRoutine);

  useEffect(() => {
    if (role !== 'parent') {
      router.replace('/home');
    }
  }, [role, router]);

  if (role !== 'parent') {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Agregar rutina ➕</Text>

        <RoutineForm
          submitLabel="Agregar rutina"
          onSubmit={(values) => {
            if (!activeChildId) return;
            addRoutine({ childId: activeChildId, days: ALL_DAYS, ...values });
            router.back();
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  content: {
    padding: Spacing.four,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.navy,
    marginBottom: Spacing.four,
    textAlign: 'center',
  },
});
