import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RoutineForm } from '@/components/RoutineForm';
import { useScreenMetrics } from '@/hooks/useScreenMetrics';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import { styles } from '@/styles/create-routine.styles';

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export default function CreateRoutineScreen() {
  const router = useRouter();
  const { gutter } = useScreenMetrics();
  const activeChildId = useAppStore((state) => state.activeChildId);
  const role = useAuthStore((state) => state.role);
  const familyId = useAuthStore((state) => state.familyId);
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
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: gutter }]}>
        <Text style={styles.title}>Agregar rutina ➕</Text>

        <RoutineForm
          submitLabel="Agregar rutina"
          onSubmit={async (values) => {
            if (!activeChildId || !familyId) return;
            await addRoutine(familyId, activeChildId, { days: ALL_DAYS, ...values });
            router.back();
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
