// Loaded only on click: keeps Firebase out of the initial bundle.
export async function signIn(kind: 'google' | 'github') {
  const [{ initializeApp, getApps }, a] = await Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
  ]);
  const e = import.meta.env;
  const app =
    getApps()[0] ??
    initializeApp({
      apiKey: e.FIREBASE_ORIZ_IN_API_KEY,
      authDomain: e.FIREBASE_ORIZ_IN_AUTH_DOMAIN,
      projectId: e.FIREBASE_ORIZ_IN_PROJECT_ID,
      appId: e.FIREBASE_ORIZ_IN_APP_ID,
    });
  const p = kind === 'google' ? new a.GoogleAuthProvider() : new a.GithubAuthProvider();
  return (await a.signInWithPopup(a.getAuth(app), p)).user;
}
