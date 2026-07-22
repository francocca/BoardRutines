import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Palette, Radius, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';

export default function WelcomeScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const initializing = useAuthStore((state) => state.initializing);

  const handlePress = () => {
    router.push(user ? '/profiles' : '/login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.emoji}>🌟</Text>
        <Text style={styles.title}>Mi Tablero de Rutinas</Text>
        <Text style={styles.subtitle}>¡Pequeños pasos, grandes logros! 💙</Text>
      </View>

      {initializing ? (
        <ActivityIndicator color={Palette.primary} />
      ) : (
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          onPress={handlePress}
        >
          <Text style={styles.buttonText}>Comenzar</Text>
        </Pressable>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.six,
    paddingHorizontal: Spacing.four,
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.two,
  },
  emoji: {
    fontSize: 72,
    marginBottom: Spacing.three,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Palette.navy,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: Palette.navySoft,
    textAlign: 'center',
  },
  button: {
    backgroundColor: Palette.primary,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.six,
    borderRadius: Radius.pill,
    width: '100%',
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: Palette.surface,
    fontSize: 18,
    fontWeight: '700',
  },
});
