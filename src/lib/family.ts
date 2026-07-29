import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  setDoc,
  where,
} from '@react-native-firebase/firestore';

import { RoutineColorKey } from '@/constants/theme';

export type FamilyRole = 'parent' | 'child';

export type FamilyMember = {
  familyId: string;
  role: FamilyRole;
  name?: string;
};

export type FamilyChild = {
  uid: string;
  familyId: string;
  name: string;
  emoji: string;
  color: RoutineColorKey;
};

// Firestore doesn't store an avatar for each child; pick one deterministically
// from their uid so it stays stable across app restarts.
const CHILD_AVATARS: { emoji: string; color: RoutineColorKey }[] = [
  { emoji: '👧', color: 'pink' },
  { emoji: '👦', color: 'blue' },
  { emoji: '🧒', color: 'teal' },
  { emoji: '👶', color: 'yellow' },
  { emoji: '🧑', color: 'purple' },
  { emoji: '👧🏽', color: 'green' },
];

function pickAvatar(uid: string) {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) hash = (hash * 31 + uid.charCodeAt(i)) >>> 0;
  return CHILD_AVATARS[hash % CHILD_AVATARS.length];
}

export async function createParentFamily(uid: string): Promise<FamilyMember> {
  const member: FamilyMember = { familyId: uid, role: 'parent' };
  await setDoc(doc(getFirestore(), 'familyMembers', uid), member);
  return member;
}

export async function addChildToFamily(
  childUid: string,
  familyId: string,
  name: string
): Promise<void> {
  const member: FamilyMember = { familyId, role: 'child', name };
  await setDoc(doc(getFirestore(), 'familyMembers', childUid), member);
}

export async function getFamilyMember(uid: string): Promise<FamilyMember | null> {
  const snapshot = await getDoc(doc(getFirestore(), 'familyMembers', uid));
  if (!snapshot.exists()) return null;
  return snapshot.data() as FamilyMember;
}

function toFamilyChild(uid: string, data: FamilyMember): FamilyChild {
  const avatar = pickAvatar(uid);
  return {
    uid,
    familyId: data.familyId,
    name: data.name ?? 'Niño/a',
    emoji: avatar.emoji,
    color: avatar.color,
  };
}

export async function listFamilyChildren(familyId: string): Promise<FamilyChild[]> {
  const q = query(
    collection(getFirestore(), 'familyMembers'),
    where('familyId', '==', familyId),
    where('role', '==', 'child')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => toFamilyChild(d.id, d.data() as FamilyMember));
}

// Para el rol child: trae solo su propio perfil (nombre/avatar), sin listar
// al resto de la familia.
export async function getSelfChild(uid: string): Promise<FamilyChild | null> {
  const member = await getFamilyMember(uid);
  if (!member || member.role !== 'child') return null;
  return toFamilyChild(uid, member);
}
