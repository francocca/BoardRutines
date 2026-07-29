import { create } from 'zustand';

import { RoutineColorKey } from '@/constants/theme';
import {
  createRoutine,
  deleteRoutineDefinition,
  RoutineInput,
  setCompletion,
  updateRoutineDefinition,
} from '@/lib/routines';

export type Child = {
  id: string;
  name: string;
  emoji: string;
  color: RoutineColorKey;
  stars: number;
};

export type Routine = {
  id: string;
  childId: string;
  name: string;
  time: string; // "HH:mm"
  color: RoutineColorKey;
  photoUri?: string;
  days: number[]; // 0 = domingo ... 6 = sábado
  completedToday: boolean;
};

type AppState = {
  children: Child[];
  routines: Routine[];
  activeChildId: string | null;

  selectChild: (childId: string) => void;
  setFamilyChildren: (children: Omit<Child, 'stars'>[]) => void;
  setChildRoutines: (routines: Routine[]) => void;
  addRoutine: (familyId: string, childId: string, values: RoutineInput) => Promise<void>;
  updateRoutine: (routineId: string, values: RoutineInput) => Promise<void>;
  deleteRoutine: (routineId: string) => Promise<void>;
  toggleRoutineCompleted: (routineId: string) => void;
  resetSession: () => void;
};

export const useAppStore = create<AppState>((set, get) => ({
  children: [],
  routines: [],
  activeChildId: null,

  selectChild: (childId) => set({ activeChildId: childId }),

  // Merges the real family children (fetched from Firestore) into the local
  // store, keeping each child's existing local stars/routines untouched.
  setFamilyChildren: (familyChildren) =>
    set((state) => {
      const starsByChildId = new Map(state.children.map((c) => [c.id, c.stars]));
      return {
        children: familyChildren.map((c) => ({ ...c, stars: starsByChildId.get(c.id) ?? 0 })),
      };
    }),

  // Reemplaza las rutinas del niño activo con lo que viene de Firestore
  // (definiciones + completado de hoy ya combinados por quien llama esto).
  setChildRoutines: (routines) => set({ routines }),

  addRoutine: async (familyId, childId, values) => {
    const id = await createRoutine(familyId, childId, values);
    set((state) => ({
      routines: [...state.routines, { ...values, id, childId, completedToday: false }],
    }));
  },

  updateRoutine: async (routineId, values) => {
    await updateRoutineDefinition(routineId, values);
    set((state) => ({
      routines: state.routines.map((r) => (r.id === routineId ? { ...r, ...values } : r)),
    }));
  },

  deleteRoutine: async (routineId) => {
    await deleteRoutineDefinition(routineId);
    set((state) => ({
      routines: state.routines.filter((r) => r.id !== routineId),
    }));
  },

  // Actualiza el estado local de inmediato (para que la animación del
  // tablero no espere a la red) y persiste el cambio en segundo plano.
  // Las "estrellas" ya no son un contador local: se muestran como la
  // cantidad de rutinas completadas hoy, calculada directamente de
  // `routines` (que sí está persistido), para que nunca queden
  // desincronizadas del dato real tras cerrar y abrir la app.
  toggleRoutineCompleted: (routineId) => {
    const routine = get().routines.find((r) => r.id === routineId);
    if (!routine) return;

    const nowCompleted = !routine.completedToday;

    set((state) => ({
      routines: state.routines.map((r) =>
        r.id === routineId ? { ...r, completedToday: nowCompleted } : r
      ),
    }));

    setCompletion(routineId, routine.childId, nowCompleted).catch((err) => {
      console.error('setCompletion error:', err);
    });
  },

  resetSession: () => set({ activeChildId: null, children: [], routines: [] }),
}));
