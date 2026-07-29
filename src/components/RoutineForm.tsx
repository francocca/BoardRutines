import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, Image, Platform, Pressable, Text, TextInput, View } from 'react-native';

import { Palette, RoutineColorKey, RoutineColorKeys } from '@/constants/theme';
import { styles } from './styles/RoutineForm.styles';

export type RoutineFormValues = {
  name: string;
  time: string; // "HH:mm"
  color: RoutineColorKey;
  photoUri?: string;
};

type Props = {
  initialValues?: Partial<RoutineFormValues>;
  submitLabel: string;
  onSubmit: (values: RoutineFormValues) => void | Promise<void>;
};

function timeStringToDate(time?: string) {
  const date = new Date();
  const [hours, minutes] = (time ?? '').split(':').map(Number);
  if (!Number.isNaN(hours) && !Number.isNaN(minutes)) {
    date.setHours(hours, minutes, 0, 0);
  }
  return date;
}

function formatTime(date: Date) {
  return date.toTimeString().slice(0, 5);
}

export function RoutineForm({ initialValues, submitLabel, onSubmit }: Props) {
  const [name, setName] = useState(initialValues?.name ?? '');
  const [time, setTime] = useState(() => timeStringToDate(initialValues?.time));
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [color, setColor] = useState<RoutineColorKey>(initialValues?.color ?? 'yellow');
  const [photoUri, setPhotoUri] = useState<string | undefined>(initialValues?.photoUri);
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Falta el nombre', 'Escribe un nombre para la rutina.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ name: name.trim(), time: formatTime(time), color, photoUri });
    } catch (err) {
      console.error('RoutineForm onSubmit error:', err);
      Alert.alert('Ocurrió un error', 'No se pudo guardar la rutina. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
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

      <Pressable
        style={[styles.saveButton, submitting && styles.saveButtonDisabled]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        <Text style={styles.saveButtonText}>{submitting ? 'Guardando...' : submitLabel}</Text>
      </Pressable>
    </>
  );
}
