import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Palette } from '@/constants/theme';
import { listFamilyChildren } from '@/lib/family';
import { useAuthStore } from '@/store/useAuthStore';
import { Child, useAppStore } from '@/store/useAppStore';
import { styles } from '@/styles/profiles.styles';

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
