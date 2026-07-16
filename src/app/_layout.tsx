import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Palette } from '@/constants/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Palette.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="profiles" />
        <Stack.Screen name="home" />
        <Stack.Screen
          name="create-routine"
          options={{ presentation: 'modal' }}
        />
      </Stack>
    </>
  );
}
