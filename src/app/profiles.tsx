import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Palette, Radius, Spacing } from '@/constants/theme';
import { Child, Role, useAppStore } from '@/store/useAppStore';

export default function ProfilesScreen() {
  const router = useRouter();
  const children = useAppStore((state) => state.children);
  const selectChild = useAppStore((state) => state.selectChild);
  const [role, setRole] = useState<Role>('child');

  const handleSelect = (child: Child) => {
    selectChild(child.id, role);
    router.push('/home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>¿Quién eres? 👋</Text>
      <Text style={styles.subtitle}>Elige tu perfil para ver tus rutinas</Text>

      <View style={styles.roleToggle}>
        <Pressable
          style={[styles.roleOption, role === 'child' && styles.roleOptionActive]}
          onPress={() => setRole('child')}
        >
          <Text style={[styles.roleText, role === 'child' && styles.roleTextActive]}>🧒 Niño/a</Text>
        </Pressable>
        <Pressable
          style={[styles.roleOption, role === 'parent' && styles.roleOptionActive]}
          onPress={() => setRole('parent')}
        >
          <Text style={[styles.roleText, role === 'parent' && styles.roleTextActive]}>
            👨‍👩‍👧 Papá o mamá
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={children}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() => handleSelect(item)}
          >
            <View style={[styles.avatar, { backgroundColor: Palette[item.color].soft }]}>
              <Text style={styles.avatarEmoji}>{item.emoji}</Text>
            </View>
            <Text style={styles.name}>{item.name}</Text>
            <View style={styles.starsRow}>
              <Text style={styles.starsText}>⭐ {item.stars}</Text>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Palette.navy,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: Palette.navySoft,
    textAlign: 'center',
    marginTop: Spacing.one,
    marginBottom: Spacing.four,
  },
  roleToggle: {
    flexDirection: 'row',
    backgroundColor: Palette.surface,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.half,
    marginBottom: Spacing.five,
  },
  roleOption: {
    flex: 1,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    alignItems: 'center',
  },
  roleOptionActive: {
    backgroundColor: Palette.primary,
  },
  roleText: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.navySoft,
  },
  roleTextActive: {
    color: Palette.surface,
  },
  list: {
    gap: Spacing.three,
  },
  card: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.large,
    padding: Spacing.four,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.border,
  },
  cardPressed: {
    opacity: 0.8,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  avatarEmoji: {
    fontSize: 36,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: Palette.navy,
  },
  starsRow: {
    marginTop: Spacing.one,
  },
  starsText: {
    fontSize: 14,
    color: Palette.navySoft,
    fontWeight: '600',
  },
});
