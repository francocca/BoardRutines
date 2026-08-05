import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  query,
  setDoc,
  updateDoc,
  where,
} from '@react-native-firebase/firestore';

import { RoutineColorKey } from '@/constants/theme';

export type RoutineInput = {
  name: string;
  time: string;
  color: RoutineColorKey;
  days: number[];
  photoUri?: string;
};

export type RoutineDefinition = RoutineInput & {
  id: string;
  familyId: string;
  childId: string;
};

// Fecha local del dispositivo en formato YYYY-MM-DD, usada como parte del id
// del documento de completado — la base para el calendario que se agregará
// más adelante (una fila por rutina y día).
export function todayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function createRoutine(
  familyId: string,
  childId: string,
  values: RoutineInput
): Promise<string> {
  const ref = doc(collection(getFirestore(), 'routines'));
  // Solo los campos declarados explícitamente — el objeto que llega desde
  // el formulario puede traer photoUri undefined si no se eligió imagen,
  // y Firestore rechaza valores undefined en un documento, así que se
  // agrega solo cuando sí hay una imagen elegida.
  await setDoc(ref, {
    familyId,
    childId,
    name: values.name,
    time: values.time,
    color: values.color,
    days: values.days,
    ...(values.photoUri ? { photoUri: values.photoUri } : {}),
  });
  return ref.id;
}

export async function updateRoutineDefinition(routineId: string, values: RoutineInput): Promise<void> {
  await updateDoc(doc(getFirestore(), 'routines', routineId), {
    name: values.name,
    time: values.time,
    color: values.color,
    days: values.days,
    ...(values.photoUri ? { photoUri: values.photoUri } : {}),
  });
}

export async function deleteRoutineDefinition(routineId: string): Promise<void> {
  await deleteDoc(doc(getFirestore(), 'routines', routineId));
}

export async function listRoutinesForChild(familyId: string, childId: string): Promise<RoutineDefinition[]> {
  // Las reglas de Firestore validan resource.data.familyId; para que una
  // consulta de lista sea "comprobable" hay que filtrar también por
  // familyId aquí (no solo por childId), igual que listFamilyChildren.
  const q = query(
    collection(getFirestore(), 'routines'),
    where('familyId', '==', familyId),
    where('childId', '==', childId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RoutineDefinition, 'id'>) }));
}

// Mapa routineId -> completado, solo para la fecha de hoy.
export async function getTodayCompletions(childId: string): Promise<Record<string, boolean>> {
  const date = todayDateString();
  const q = query(
    collection(getFirestore(), 'routineCompletions'),
    where('childId', '==', childId),
    where('date', '==', date)
  );
  const snapshot = await getDocs(q);
  const map: Record<string, boolean> = {};
  snapshot.docs.forEach((d) => {
    const data = d.data() as { routineId: string; completed: boolean };
    map[data.routineId] = data.completed;
  });
  return map;
}

// Cantidad de rutinas completadas hoy — lo que se muestra como "estrellas"
// en la tarjeta de perfil de cada niño.
export async function getTodayCompletedCount(childId: string): Promise<number> {
  const completions = await getTodayCompletions(childId);
  return Object.values(completions).filter(Boolean).length;
}

export async function setCompletion(
  routineId: string,
  childId: string,
  completed: boolean
): Promise<void> {
  const date = todayDateString();
  const ref = doc(getFirestore(), 'routineCompletions', `${routineId}_${date}`);
  await setDoc(ref, { routineId, childId, date, completed });
}
