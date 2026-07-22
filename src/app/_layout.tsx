import { getAuth, onAuthStateChanged, signOut } from '@react-native-firebase/auth';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Palette } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';

export default function RootLayout() {
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    const auth = getAuth();
    let unsubscribe: () => void;

    // Firebase Auth persists sessions natively by default; sign out on every
    // fresh app launch so the family always has to re-enter credentials.
    signOut(auth)
      .catch(() => {})
      .finally(() => {
        unsubscribe = onAuthStateChanged(auth, setUser);
      });

    return () => unsubscribe?.();
  }, [setUser]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Palette.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="profiles" />
        <Stack.Screen name="home" />
        <Stack.Screen
          name="create-routine"
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="edit-routine"
          options={{ presentation: 'modal' }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}
