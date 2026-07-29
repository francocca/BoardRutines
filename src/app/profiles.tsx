import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Palette, Spacing } from '@/constants/theme';
import { useScreenMetrics } from '@/hooks/useScreenMetrics';
import { getSelfChild, listFamilyChildren } from '@/lib/family';
import { getTodayCompletedCount } from '@/lib/routines';
import { useAuthStore } from '@/store/useAuthStore';
import { Child, useAppStore } from '@/store/useAppStore';
import { styles } from '@/styles/profiles.styles';

// Ancho mínimo cómodo para una tarjeta de perfil (no un breakpoint de
// pantalla): a partir de aquí se calculan las columnas que realmente caben.
const MIN_CARD_WIDTH = 200;

export default function ProfilesScreen() {
  const router = useRouter();
  const { width, gutter } = useScreenMetrics();
  const children = useAppStore((state) => state.children);
  const selectChild = useAppStore((state) => state.selectChild);
  const setFamilyChildren = useAppStore((state) => state.setFamilyChildren);
  const role = useAuthStore((state) => state.role);
  const familyId = useAuthStore((state) => state.familyId);
  const user = useAuthStore((state) => state.user);
  const isParent = role === 'parent';
  const isChild = role === 'child';
  const [loading, setLoading] = useState(true);
  const [childStars, setChildStars] = useState<Record<string, number>>({});

  const availableWidth = width - gutter * 2;
  const numColumns = Math.max(
    1,
    Math.floor((availableWidth + Spacing.three) / (MIN_CARD_WIDTH + Spacing.three))
  );

  // Un niño/a no debe ver los perfiles de sus hermanos — se trae solo su
  // propio perfil (nombre/avatar), se selecciona y pasa directo a sus rutinas.
  useFocusEffect(
    useCallback(() => {
      if (!isChild || !user?.uid) return;

      let cancelled = false;
      getSelfChild(user.uid)
        .then((self) => {
          if (cancelled || !self) return;
          setFamilyChildren([
            { id: self.uid, name: self.name, emoji: self.emoji, color: self.color },
          ]);
          selectChild(self.uid);
          router.replace('/home');
        })
        .catch((err) => console.error('getSelfChild error:', err));

      return () => {
        cancelled = true;
      };
    }, [isChild, user?.uid, setFamilyChildren, selectChild, router])
  );

  useFocusEffect(
    useCallback(() => {
      if (!familyId || isChild) return;

      let cancelled = false;
      setLoading(true);
      listFamilyChildren(familyId)
        .then(async (familyChildren) => {
          if (cancelled) return;
          setFamilyChildren(
            familyChildren.map((c) => ({
              id: c.uid,
              name: c.name,
              emoji: c.emoji,
              color: c.color,
            }))
          );

          const entries = await Promise.all(
            familyChildren.map(
              async (c) => [c.uid, await getTodayCompletedCount(c.uid)] as const
            )
          );
          if (!cancelled) setChildStars(Object.fromEntries(entries));
        })
        .catch((err) => console.error('listFamilyChildren error:', err))
        .finally(() => {
          if (!cancelled) setLoading(false);
        });

      return () => {
        cancelled = true;
      };
    }, [familyId, isChild, setFamilyChildren])
  );

  const handleSelect = (child: Child) => {
    selectChild(child.id);
    router.push('/home');
  };

  if (isChild) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator style={styles.loading} color={Palette.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.content, { paddingHorizontal: gutter }]}>
        <Text style={styles.title}>¿Quién eres? 👋</Text>
        <Text style={styles.subtitle}>Elige tu perfil para ver tus rutinas</Text>

        {loading && children.length === 0 ? (
          <ActivityIndicator style={styles.loading} color={Palette.primary} />
        ) : (
          <FlatList
            key={numColumns}
            data={children}
            keyExtractor={(item) => item.id}
            numColumns={numColumns}
            columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              isParent ? (
                <Text style={styles.emptyText}>Aún no hay niños/as. ¡Agrega el primero! 👇</Text>
              ) : null
            }
            renderItem={({ item }) => (
              <Pressable
                style={({ pressed }) => [
                  styles.card,
                  numColumns > 1 && styles.cardGrid,
                  pressed && styles.cardPressed,
                ]}
                onPress={() => handleSelect(item)}
              >
                <View style={[styles.avatar, { backgroundColor: Palette[item.color].soft }]}>
                  <Text style={styles.avatarEmoji}>{item.emoji}</Text>
                </View>
                <Text style={styles.name}>{item.name}</Text>
                <View style={styles.starsRow}>
                  <Text style={styles.starsText}>⭐ {childStars[item.id] ?? 0}</Text>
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
      </View>
    </SafeAreaView>
  );
}
