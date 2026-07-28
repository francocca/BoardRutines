import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RoutineForm } from '@/components/RoutineForm';
import { useScreenMetrics } from '@/hooks/useScreenMetrics';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { styles } from '@/styles/edit-routine.styles';

export default function EditRoutineScreen() {
  const router = useRouter();
  const { gutter } = useScreenMetrics();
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
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: gutter }]}>
        <Text style={styles.title}>Editar rutina ✏️</Text>

        <RoutineForm
          initialValues={{
            name: routine.name,
            time: routine.time,
            color: routine.color,
            photoUri: routine.photoUri,
          }}
          submitLabel="Guardar cambios"
          onSubmit={async (values) => {
            await updateRoutine(routine.id, { days: routine.days, ...values });
            router.back();
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
