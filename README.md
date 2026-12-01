# LOCK-IN // OS

A Nothing OS × Solo Leveling: Arise inspired productivity, fitness, VIT FFCS timetable, MessIT nutrition, and Weekly Food Treat Wallet Android app built with Expo (React Native + TypeScript).

## Features
- **Persistent Alter Ego Bar**: Codename, one-tap Awaken toggle, Daily Streak, Weekly Food Points, Readiness Score, Gmail Sync, and Recalibrate.
- **4-Step Onboarding**: Pre-loaded VIT FFCS timetable, `.ics`/`.csv` import, Saturday Day Order, Direct On-Device VTOP Sync (`expo-secure-store` + `node-html-parser`), 3D/SVG physique hologram, facility multi-select, MessIT block/category, and campus sensor permissions.
- **5 Core Tabs**: `TASKS`, `TIMETABLE`, `MESS`, `LOCK-IN`, `TRAIN`.
- **2D Animated Exercise Demos & Live GPS Run Monitor**: 60fps looping motion guide + Haversine GPS distance/pace/calories + Indoor Simulation mode.
- **Hybrid Updates**: Expo OTA (`expo-updates`) + GitHub Releases `version.json` major APK alerts.

## Placeholders to Configure Before Production Build
1. **EAS Project ID** in `app.json` (`expo.extra.eas.projectId` and `expo.updates.url`).
2. **GitHub Releases `version.json` URL** in `app.json` (`expo.extra.githubVersionUrl`).
3. **Firebase Web Config** in `src/services/firebaseAuth.ts` (`FIREBASE_CONFIG`).

## Build & Update Commands
```bash
npm install
npx tsc --noEmit
npx expo-doctor
eas login
eas update:configure
eas build -p android --profile preview
eas update --channel production
```
