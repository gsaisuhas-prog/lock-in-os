import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { UpdateState } from '../types';

function compareSemver(remote: string, current: string): number {
  const r = remote.replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
  const c = current.replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    const rv = r[i] ?? 0;
    const cv = c[i] ?? 0;
    if (rv > cv) return 1;
    if (rv < cv) return -1;
  }
  return 0;
}

export async function checkHybridUpdates(): Promise<UpdateState> {
  const state: UpdateState = {
    otaAvailable: false,
    otaChecking: false,
    otaError: null,
    apkUpdateAvailable: false,
    latestApkVersion: null,
    apkUrl: null,
    apkReleaseNotes: null,
  };

  // 1. Expo OTA Update Check (only active in compiled EAS builds with real projectId)
  const easProjectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  const updatesConfigured = Boolean(easProjectId && !easProjectId.startsWith('YOUR_'));

  if (!__DEV__ && Updates.isEnabled && updatesConfigured) {
    try {
      const check = await Updates.checkForUpdateAsync();
      if (check.isAvailable) {
        await Updates.fetchUpdateAsync();
        state.otaAvailable = true;
      }
    } catch (err) {
      state.otaError = err instanceof Error ? err.message : 'OTA check skipped';
    }
  }

  // 2. GitHub Releases version.json Check (with 4s timeout)
  const githubVersionUrl = Constants.expoConfig?.extra?.githubVersionUrl as
    | string
    | undefined;
  const currentVersion = Constants.expoConfig?.version ?? '1.0.0';

  if (githubVersionUrl && !githubVersionUrl.includes('YOUR_GITHUB_USER')) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(githubVersionUrl, {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (res.ok) {
        const data = (await res.json()) as {
          latestVersion?: string;
          apkUrl?: string;
          releaseNotes?: string;
        };
        if (
          data.latestVersion &&
          compareSemver(data.latestVersion, currentVersion) > 0
        ) {
          state.apkUpdateAvailable = true;
          state.latestApkVersion = data.latestVersion;
          state.apkUrl = data.apkUrl ?? null;
          state.apkReleaseNotes = data.releaseNotes ?? null;
        }
      }
    } catch {
      // Offline, timeout, or unreachable — stay silent
    } finally {
      clearTimeout(timer);
    }
  }

  return state;
}

export async function applyOtaUpdateNow(): Promise<void> {
  if (!__DEV__ && Updates.isEnabled) {
    await Updates.reloadAsync();
  }
}
