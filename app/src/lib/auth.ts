import type { User } from 'firebase/auth';

const FLAG = 'oriz-signed-in';
const TOKEN = 'oriz-drive-token';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';

export type Who = { uid: string; name: string; email: string | null };
export const who = (u: User): Who => ({
  uid: u.uid,
  name: u.displayName ?? u.email ?? 'Signed-in user',
  email: u.email,
});

const ls = {
  get: (k: string, s = localStorage) => {
    try {
      return s.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string | null, s = localStorage) => {
    try {
      if (v === null) s.removeItem(k);
      else s.setItem(k, v);
    } catch {}
  },
};
export const wasSignedIn = () => ls.get(FLAG) === '1';
export const driveToken = () => ls.get(TOKEN, sessionStorage);
export const clearDriveToken = () => ls.set(TOKEN, null, sessionStorage);

async function load() {
  const [fb, a] = await Promise.all([import('./firebase'), import('firebase/auth')]);
  return { a, auth: a.getAuth(await fb.getFirebaseApp()) };
}

export async function signInPopup(kind: 'google' | 'github'): Promise<Who> {
  const { a, auth } = await load();
  let res: Awaited<ReturnType<typeof a.signInWithPopup>>;
  if (kind === 'google') {
    const p = new a.GoogleAuthProvider();
    p.addScope(DRIVE_SCOPE);
    res = await a.signInWithPopup(auth, p);
    const token = a.GoogleAuthProvider.credentialFromResult(res)?.accessToken;
    if (token) ls.set(TOKEN, token, sessionStorage);
  } else {
    res = await a.signInWithPopup(auth, new a.GithubAuthProvider());
  }
  ls.set(FLAG, '1');
  return who(res.user);
}

export async function signInEmail(email: string, password: string, create: boolean): Promise<Who> {
  const { a, auth } = await load();
  const res = create
    ? await a.createUserWithEmailAndPassword(auth, email, password)
    : await a.signInWithEmailAndPassword(auth, email, password);
  ls.set(FLAG, '1');
  return who(res.user);
}

export async function resetPassword(email: string) {
  const { a, auth } = await load();
  await a.sendPasswordResetEmail(auth, email);
}

export async function signOutUser() {
  const { a, auth } = await load();
  await a.signOut(auth);
  ls.set(FLAG, null);
  clearDriveToken();
}

export async function watchAuth(cb: (u: Who | null) => void): Promise<() => void> {
  const { a, auth } = await load();
  return a.onAuthStateChanged(auth, (u) => cb(u ? who(u) : null));
}

export function friendlyError(e: unknown): string {
  const code = (e as { code?: string }).code;
  const map: Record<string, string> = {
    'auth/popup-closed-by-user': 'The sign-in window was closed.',
    'auth/popup-blocked': 'The browser blocked the sign-in window. Allow pop-ups and try again.',
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/email-already-in-use': 'That email already has an account. Sign in instead.',
    'auth/weak-password': 'Use a password with at least 6 characters.', // betterleaks:allow
    'auth/invalid-email': 'That email address is not valid.',
    'auth/account-exists-with-different-credential':
      'That email is already used with another sign-in method. Use that method.',
    'auth/network-request-failed': 'You are offline. Connect to the internet and try again.',
  };
  if (code && map[code]) return map[code];
  return e instanceof Error ? e.message : String(e);
}
