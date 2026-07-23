import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Palette, Radius, Spacing } from '@/constants/theme';
import { listFamilyChildren } from '@/lib/family';
import { useAuthStore } from '@/store/useAuthStore';
import { Child, useAppStore } from '@/store/useAppStore';

export default function ProfilesScreen() {
  const router = useRouter();
  const children = useAppStore((state) => state.children);
  const selectChild = useAppStore((state) => state.selectChild);
  const setFamilyChildren = useAppStore((state) => state.setFamilyChildren);
  const role = useAuthStore((state) => state.role);
  const familyId = useAuthStore((state) => state.familyId);
  const isParent = role === 'parent';
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!familyId) return;

      let cancelled = false;
      setLoading(true);
      listFamilyChildren(familyId)
        .then((familyChildren) => {
          if (!cancelled) {
            setFamilyChildren(
              familyChildren.map((c) => ({
                id: c.uid,
                name: c.name,
                emoji: c.emoji,
                color: c.color,
              }))
            );
          }
        })
        .catch((err) => console.error('listFamilyChildren error:', err))
        .finally(() => {
          if (!cancelled) setLoading(false);
        });

      return () => {
        cancelled = true;
      };
    }, [familyId, setFamilyChildren])
  );

  const handleSelect = (child: Child) => {
    selectChild(child.id);
    router.push('/home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>¿Quién eres? 👋</Text>
      <Text style={styles.subtitle}>Elige tu perfil para ver tus rutinas</Text>

      {loading && children.length === 0 ? (
        <ActivityIndicator style={styles.loading} color={Palette.primary} />
      ) : (
        <FlatList
          data={children}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            isParent ? (
              <Text style={styles.emptyText}>Aún no hay niños/as. ¡Agrega el primero! 👇</Text>
            ) : null
          }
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
      )}

      {isParent && (
        <Pressable
          style={({ pressed }) => [styles.addChildButton, pressed && styles.addChildButtonPressed]}
          onPress={() => router.push('/add-child')}
        >
          <Text style={styles.addChildButtonText}>➕ Agregar niño/a</Text>
        </Pressable>
      )}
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
    marginBottom: Spacing.five,
  },
  list: {
    gap: Spacing.three,
  },
  loading: {
    marginTop: Spacing.six,
  },
  emptyText: {
    textAlign: 'center',
    color: Palette.navySoft,
    marginTop: Spacing.five,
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
  addChildButton: {
    borderRadius: Radius.pill,
    borderWidth: 2,
    borderColor: Palette.primary,
    borderStyle: 'dashed',
    paddingVertical: Spacing.three,
    alignItems: 'center',
    marginTop: Spacing.four,
    marginBottom: Spacing.four,
  },
  addChildButtonPressed: {
    opacity: 0.7,
  },
  addChildButtonText: {
    color: Palette.primary,
    fontSize: 15,
    fontWeight: '700',
  },
});
