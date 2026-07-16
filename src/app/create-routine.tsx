import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Palette, Radius, RoutineColorKey, RoutineColorKeys, Spacing } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

function formatTime(date: Date) {
  return date.toTimeString().slice(0, 5);
}

export default function CreateRoutineScreen() {
  const router = useRouter();
  const activeChildId = useAppStore((state) => state.activeChildId);
  const activeRole = useAppStore((state) => state.activeRole);
  const addRoutine = useAppStore((state) => state.addRoutine);

  const [name, setName] = useState('');
  const [time, setTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [color, setColor] = useState<RoutineColorKey>('yellow');
  const [photoUri, setPhotoUri] = useState<string | undefined>();

  useEffect(() => {
    if (activeRole !== 'parent') {
      router.replace('/home');
    }
  }, [activeRole, router]);

  if (activeRole !== 'parent') {
    return null;
  }

  const handlePickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso necesario', 'Necesitamos acceso a tus fotos para elegir una imagen.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.6,
      allowsEditing: true,
      aspect: [1, 1],
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    if (!activeChildId) return;
    if (!name.trim()) {
      Alert.alert('Falta el nombre', 'Escribe un nombre para la rutina.');
      return;
    }

    addRoutine({
      childId: activeChildId,
      name: name.trim(),
      time: formatTime(time),
      color,
      photoUri,
      days: ALL_DAYS,
    });

    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Agregar rutina ➕</Text>

        <Pressable style={styles.photoPicker} onPress={handlePickPhoto}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photoPreview} />
          ) : (
            <>
              <Text style={styles.photoIcon}>🖼️</Text>
              <Text style={styles.photoText}>Subir imagen</Text>
              <Text style={styles.photoHint}>JPG, PNG o WEBP</Text>
            </>
          )}
        </Pressable>

        <Text style={styles.label}>Nombre de la rutina</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Ej. Lavarme las manos"
          placeholderTextColor={Palette.navySoft}
        />

        <Text style={styles.label}>Hora</Text>
        <Pressable style={styles.input} onPress={() => setShowTimePicker(true)}>
          <Text style={styles.timeValue}>{formatTime(time)}</Text>
        </Pressable>
        {showTimePicker && (
          <DateTimePicker
            value={time}
            mode="time"
            is24Hour
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(_, selected) => {
              setShowTimePicker(Platform.OS === 'ios');
              if (selected) setTime(selected);
            }}
          />
        )}

        <Text style={styles.label}>Color</Text>
        <View style={styles.colorRow}>
          {RoutineColorKeys.map((key) => (
            <Pressable
              key={key}
              onPress={() => setColor(key)}
              style={[
                styles.colorSwatch,
                { backgroundColor: Palette[key].accent },
                color === key && styles.colorSwatchSelected,
              ]}
            />
          ))}
        </View>

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Agregar rutina</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  content: {
    padding: Spacing.four,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Palette.navy,
    marginBottom: Spacing.four,
    textAlign: 'center',
  },
  photoPicker: {
    borderWidth: 2,
    borderColor: Palette.border,
    borderStyle: 'dashed',
    borderRadius: Radius.large,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.four,
    overflow: 'hidden',
    backgroundColor: Palette.surface,
  },
  photoPreview: {
    width: '100%',
    height: '100%',
  },
  photoIcon: {
    fontSize: 32,
    marginBottom: Spacing.one,
  },
  photoText: {
    color: Palette.primary,
    fontWeight: '700',
  },
  photoHint: {
    color: Palette.navySoft,
    fontSize: 12,
    marginTop: Spacing.half,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Palette.navySoft,
    marginBottom: Spacing.one,
  },
  input: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.medium,
    borderWidth: 1,
    borderColor: Palette.border,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    marginBottom: Spacing.three,
    fontSize: 15,
    color: Palette.navy,
  },
  timeValue: {
    fontSize: 15,
    color: Palette.navy,
    fontWeight: '600',
  },
  colorRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginBottom: Spacing.five,
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorSwatchSelected: {
    borderColor: Palette.navy,
  },
  saveButton: {
    backgroundColor: Palette.primary,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  saveButtonText: {
    color: Palette.surface,
    fontSize: 16,
    fontWeight: '700',
  },
});
