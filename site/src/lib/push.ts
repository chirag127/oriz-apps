import { getFirebaseApp } from './firebase';

const TOKEN_KEY = 'oriz-push-token';
const get = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
export const pushToken = get;

export async function pushSupported(): Promise<boolean> {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return false;
  const m = await import('firebase/messaging');
  return m.isSupported();
}

// A browser cannot subscribe itself to an FCM topic. The registration document lists the
// token and chosen topics; the scheduled GitHub Action reads it and subscribes the token.
async function register(uid: string, token: string, topics: string[]) {
  const { getFirestore, doc, setDoc } = await import('firebase/firestore');
  await setDoc(doc(getFirestore(await getFirebaseApp()), 'pushRegistrations', token), {
    uid,
    topics,
    updatedAt: Date.now(),
  });
}

export async function enablePush(uid: string, topics: string[]): Promise<string> {
  if (!(await pushSupported())) throw new Error('This browser does not support web push.');
  const vapidKey = import.meta.env.FIREBASE_ORIZ_IN_VAPID_KEY;
  if (!vapidKey) throw new Error('Push is not configured. Set FIREBASE_ORIZ_IN_VAPID_KEY and rebuild.');
  if ((await Notification.requestPermission()) !== 'granted') {
    throw new Error('Notification permission was not granted.');
  }
  const m = await import('firebase/messaging');
  const reg = await navigator.serviceWorker.ready;
  const token = await m.getToken(m.getMessaging(await getFirebaseApp()), {
    vapidKey,
    serviceWorkerRegistration: reg,
  });
  await register(uid, token, topics);
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {}
  return token;
}

export async function updateTopics(uid: string, topics: string[]) {
  const token = get();
  if (token) await register(uid, token, topics);
}

export async function disablePush() {
  const token = get();
  if (!token) return;
  const m = await import('firebase/messaging');
  const fs = await import('firebase/firestore');
  const app = await getFirebaseApp();
  await fs.deleteDoc(fs.doc(fs.getFirestore(app), 'pushRegistrations', token));
  await m.deleteToken(m.getMessaging(app));
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {}
}
