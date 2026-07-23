import { User } from '@react-native-firebase/auth';
import { create } from 'zustand';

import { FamilyRole } from '@/lib/family';

type AuthState = {
  user: User | null;
  initializing: boolean;
  role: FamilyRole | null;
  familyId: string | null;
  setUser: (user: User | null) => void;
  setFamilyMember: (role: FamilyRole | null, familyId: string | null) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  initializing: true,
  role: null,
  familyId: null,
  setUser: (user) => set({ user, initializing: false }),
  setFamilyMember: (role, familyId) => set({ role, familyId }),
}));
