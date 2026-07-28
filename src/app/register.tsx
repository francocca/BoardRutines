import { createUserWithEmailAndPassword, getAuth } from '@react-native-firebase/auth';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getAuthErrorMessage } from '@/lib/authErrors';
import { Palette } from '@/constants/theme';
import { useScreenMetrics } from '@/hooks/useScreenMetrics';
import { createParentFamily } from '@/lib/family';
import { useAuthStore } from '@/store/useAuthStore';
import { styles } from '@/styles/register.styles';

export default function RegisterScreen() {
  const router = useRouter();
  const { gutter } = useScreenMetrics();
  const setFamilyMember = useAuthStore((state) => state.setFamilyMember);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setError(null);

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(getAuth(), email.trim(), password);
      await createParentFamily(credential.user.uid);
      // Set this directly instead of relying solely on the root layout's
      // onAuthStateChanged fetch, which can race and read the doc before
      // createParentFamily above has finished writing it.
      setFamilyMember('parent', credential.user.uid);
      router.replace('/profiles');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.content, { paddingHorizontal: gutter }]}>
        <Text style={styles.emoji}>⭐</Text>
        <Text style={styles.title}>Crea tu cuenta familiar</Text>
        <Text style={styles.subtitle}>Una sola cuenta para toda la familia</Text>

        {error && <Text style={styles.errorText}>{error}</Text>}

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
          onPress={handleRegister}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Creando cuenta...' : 'Crear cuenta'}</Text>
        </Pressable>

        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Text style={styles.link}>¿Ya tienes cuenta? Inicia sesión</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
