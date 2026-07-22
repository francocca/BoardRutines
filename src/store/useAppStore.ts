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

export type Role = 'parent' | 'child';

type AppState = {
  children: Child[];
  routines: Routine[];
  activeChildId: string | null;
  activeRole: Role | null;

  selectChild: (childId: string, role: Role) => void;
  addRoutine: (routine: Omit<Routine, 'id' | 'completedToday'>) => void;
  updateRoutine: (
    routineId: string,
    changes: Partial<Pick<Routine, 'name' | 'time' | 'color' | 'photoUri'>>
  ) => void;
  deleteRoutine: (routineId: string) => void;
  toggleRoutineCompleted: (routineId: string) => void;
  resetSession: () => void;
};

const initialChildren: Child[] = [
  { id: 'child-1', name: 'Sofía', emoji: '👧', color: 'pink', stars: 4 },
  { id: 'child-2', name: 'Mateo', emoji: '👦', color: 'blue', stars: 2 },
];

const allDays = [0, 1, 2, 3, 4, 5, 6];

const initialRoutines: Routine[] = [
  { id: 'r1', childId: 'child-1', name: 'Despertarme', time: '07:00', color: 'yellow', days: allDays, completedToday: true },
  { id: 'r2', childId: 'child-1', name: 'Cepillarme los dientes', time: '07:30', color: 'blue', days: allDays, completedToday: false },
  { id: 'r3', childId: 'child-1', name: 'Desayunar', time: '08:00', color: 'green', days: allDays, completedToday: false },
  { id: 'r4', childId: 'child-1', name: 'Preparar mi mochila', time: '08:30', color: 'purple', days: [1, 2, 3, 4, 5], completedToday: false },
  { id: 'r5', childId: 'child-1', name: 'Ir al colegio', time: '09:00', color: 'pink', days: [1, 2, 3, 4, 5], completedToday: false },
  { id: 'r6', childId: 'child-2', name: 'Despertarme', time: '07:15', color: 'teal', days: allDays, completedToday: false },
];

export const useAppStore = create<AppState>((set) => ({
  children: initialChildren,
  routines: initialRoutines,
  activeChildId: null,
  activeRole: null,

  selectChild: (childId, role) => set({ activeChildId: childId, activeRole: role }),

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

  resetSession: () => set({ activeChildId: null, activeRole: null }),
}));
