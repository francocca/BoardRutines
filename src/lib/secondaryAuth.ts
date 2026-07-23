import { deleteApp, getApp, initializeApp } from '@react-native-firebase/app';
import { createUserWithEmailAndPassword, getAuth } from '@react-native-firebase/auth';

/**
 * Creates a new Firebase Auth user on a temporary, secondary app instance so
 * the currently signed-in user's session is left untouched (creating a user
 * on the default app instance would otherwise switch the active session to
 * the newly created account).
 */
export async function createUserWithoutSigningOut(
  email: string,
  password: string
): Promise<string> {
  // @react-native-firebase/app unconditionally requires `databaseURL` to be a
  // string when calling initializeApp, even though this project doesn't use
  // Realtime Database. Supply a placeholder so validation passes.
  const options = { ...getApp().options };
  if (typeof options.databaseURL !== 'string') {
    options.databaseURL = `https://${options.projectId}-default-rtdb.firebaseio.com`;
  }

  const secondaryApp = await initializeApp(options, `secondary-${Date.now()}`);
  try {
    const secondaryAuth = getAuth(secondaryApp);
    const credential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    return credential.user.uid;
  } finally {
    await deleteApp(secondaryApp);
  }
}
