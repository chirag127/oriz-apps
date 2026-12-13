// Firebase is imported only from here and only after a user action or a remembered sign-in.
export async function getFirebaseApp() {
  const { initializeApp, getApps } = await import('firebase/app');
  const existing = getApps()[0];
  if (existing) return existing;
  const e = import.meta.env;
  if (!e.FIREBASE_ORIZ_IN_API_KEY || !e.FIREBASE_ORIZ_IN_PROJECT_ID) {
    throw new Error('Firebase is not configured. Set the FIREBASE_ORIZ_IN_* variables and rebuild.');
  }
  return initializeApp({
    apiKey: e.FIREBASE_ORIZ_IN_API_KEY,
    authDomain: e.FIREBASE_ORIZ_IN_AUTH_DOMAIN,
    projectId: e.FIREBASE_ORIZ_IN_PROJECT_ID,
    appId: e.FIREBASE_ORIZ_IN_APP_ID,
    messagingSenderId: e.FIREBASE_ORIZ_IN_MESSAGING_SENDER_ID,
  });
}
