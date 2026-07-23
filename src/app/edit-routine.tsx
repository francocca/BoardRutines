import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RoutineForm } from '@/components/RoutineForm';
import { Palette, Spacing } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';

export default function EditRoutineScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const role = useAuthStore((state) => state.role);
  const routine = useAppStore((state) => state.routines.find((r) => r.id === id));
  const updateRoutine = useAppStore((state) => state.updateRoutine);

  const canEdit = role === 'parent' && !!routine;

  useEffect(() => {
    if (!canEdit) {
      router.replace('/home');
    }
  }, [canEdit, router]);

  if (!canEdit || !routine) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Editar rutina ✏️</Text>

        <RoutineForm
          initialValues={{
            name: routine.name,
            time: routine.time,
            color: routine.color,
            photoUri: routine.photoUri,
          }}
          submitLabel="Guardar cambios"
          onSubmit={(values) => {
            updateRoutine(routine.id, values);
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
