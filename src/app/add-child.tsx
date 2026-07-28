import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Palette } from '@/constants/theme';
import { useScreenMetrics } from '@/hooks/useScreenMetrics';
import { getAuthErrorMessage } from '@/lib/authErrors';
import { addChildToFamily } from '@/lib/family';
import { createUserWithoutSigningOut } from '@/lib/secondaryAuth';
import { useAuthStore } from '@/store/useAuthStore';
import { styles } from '@/styles/add-child.styles';

export default function AddChildScreen() {
  const router = useRouter();
  const { gutter } = useScreenMetrics();
  const role = useAuthStore((state) => state.role);
  const familyId = useAuthStore((state) => state.familyId);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const canAdd = role === 'parent' && !!familyId;

  useEffect(() => {
    if (!canAdd) {
      router.replace('/profiles');
    }
  }, [canAdd, router]);

  if (!canAdd) {
    return null;
  }

  const handleCreate = async () => {
    setError(null);

    if (!name.trim()) {
      setError('Escribe el nombre del niño o niña.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      const childUid = await createUserWithoutSigningOut(email.trim(), password);
      await addChildToFamily(childUid, familyId!, name.trim());
      router.back();
    } catch (err) {
      console.error('add-child error:', err);
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.content, { paddingHorizontal: gutter }]}>
        <Text style={styles.emoji}>🧒</Text>
        <Text style={styles.title}>Agregar niño/a</Text>
        <Text style={styles.subtitle}>Crea su cuenta para iniciar sesión</Text>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Nombre"
          placeholderTextColor={Palette.navySoft}
        />
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Correo electrónico"
          placeholderTextColor={Palette.navySoft}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Contraseña (mínimo 6 caracteres)"
          placeholderTextColor={Palette.navySoft}
          secureTextEntry
        />
        <TextInput
          style={styles.input}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Confirmar contraseña"
          placeholderTextColor={Palette.navySoft}
          secureTextEntry
        />

        <Pressable
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleCreate}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Creando...' : 'Crear cuenta'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
