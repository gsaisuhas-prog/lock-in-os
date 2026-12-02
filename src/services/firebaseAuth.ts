import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { FirebaseApp } from 'firebase/app';
import { UserProfile } from '../types';

const STORAGE_KEY = 'lockin_os_profile_v1';

/**
 * Replace these placeholders with your real Firebase Web App config
 * from Firebase Console -> Project Settings -> General.
 */
export const FIREBASE_CONFIG = {
  apiKey: 'YOUR_FIREBASE_API_KEY',
  authDomain: 'YOUR_FIREBASE_PROJECT.firebaseapp.com',
  projectId: 'YOUR_FIREBASE_PROJECT_ID',
  storageBucket: 'YOUR_FIREBASE_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_FIREBASE_APP_ID',
};

export function isFirebaseConfigured(): boolean {
  return !FIREBASE_CONFIG.apiKey.startsWith('YOUR_');
}

async function getFirebaseApp(): Promise<FirebaseApp | null> {
  if (!isFirebaseConfigured()) return null;
  const { initializeApp, getApps } = await import('firebase/app');
  if (getApps().length > 0) return getApps()[0];
  return initializeApp(FIREBASE_CONFIG);
}

function gmailToDocId(gmail: string): string {
  return gmail.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '_');
}

export async function saveProfileLocally(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

export async function loadProfileLocally(): Promise<UserProfile | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export async function syncProfileToCloud(
  profile: UserProfile
): Promise<{ synced: boolean; mode: 'FIRESTORE' | 'LOCAL_ONLY'; message: string }> {
  await saveProfileLocally(profile);

  if (!profile.gmail) {
    return {
      synced: false,
      mode: 'LOCAL_ONLY',
      message: 'Saved locally. Link a Gmail address to enable cloud backup.',
    };
  }

  const app = await getFirebaseApp();
  if (!app) {
    return {
      synced: false,
      mode: 'LOCAL_ONLY',
      message:
        'Firebase placeholders active — profile saved locally for ' + profile.gmail,
    };
  }

  try {
    const { getFirestore, doc, setDoc } = await import('firebase/firestore');
    const db = getFirestore(app);
    const ref = doc(db, 'lockin_profiles', gmailToDocId(profile.gmail));
    await setDoc(ref, { ...profile, updatedAt: new Date().toISOString() }, { merge: true });
    return {
      synced: true,
      mode: 'FIRESTORE',
      message: `Synced to Firestore for ${profile.gmail}`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Firestore sync error';
    return {
      synced: false,
      mode: 'LOCAL_ONLY',
      message: `Offline fallback saved locally (${msg})`,
    };
  }
}

export async function pullProfileFromCloud(
  gmail: string
): Promise<UserProfile | null> {
  const app = await getFirebaseApp();
  if (!app) return null;
  try {
    const { getFirestore, doc, getDoc } = await import('firebase/firestore');
    const db = getFirestore(app);
    const ref = doc(db, 'lockin_profiles', gmailToDocId(gmail));
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch {
    return null;
  }
}

export async function exportProfileJsonBackup(profile: UserProfile): Promise<string> {
  const backupFile = new File(Paths.document, 'lockin-os-backup.json');
  backupFile.write(JSON.stringify(profile, null, 2));
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(backupFile.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Export LOCK-IN // OS Backup',
    });
  }
  return backupFile.uri;
}
