import { create } from 'zustand';

import { RoutineColorKey } from '@/constants/theme';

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
  addRoutine: (routine: Omit<Routine, 'id' | 'completedToday'>) => void;
  updateRoutine: (
    routineId: string,
    changes: Partial<Pick<Routine, 'name' | 'time' | 'color' | 'photoUri'>>
  ) => void;
  deleteRoutine: (routineId: string) => void;
  toggleRoutineCompleted: (routineId: string) => void;
  resetSession: () => void;
};

export const useAppStore = create<AppState>((set) => ({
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

  addRoutine: (routine) =>
    set((state) => ({
      routines: [
        ...state.routines,
        { ...routine, id: `r-${Date.now()}`, completedToday: false },
      ],
    })),

  updateRoutine: (routineId, changes) =>
    set((state) => ({
      routines: state.routines.map((r) => (r.id === routineId ? { ...r, ...changes } : r)),
    })),

  deleteRoutine: (routineId) =>
    set((state) => ({
      routines: state.routines.filter((r) => r.id !== routineId),
    })),

  toggleRoutineCompleted: (routineId) =>
    set((state) => {
      const routine = state.routines.find((r) => r.id === routineId);
      if (!routine) return state;

      const nowCompleted = !routine.completedToday;
      const starDelta = nowCompleted ? 1 : -1;

      return {
        routines: state.routines.map((r) =>
          r.id === routineId ? { ...r, completedToday: nowCompleted } : r
        ),
        children: state.children.map((c) =>
          c.id === routine.childId ? { ...c, stars: Math.max(0, c.stars + starDelta) } : c
        ),
      };
    }),

  resetSession: () => set({ activeChildId: null }),
}));
