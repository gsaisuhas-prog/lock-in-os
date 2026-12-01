# LOCK-IN // OS — Antigravity Architecture Guide

## Overview
**LOCK-IN // OS** is a production-ready Expo (React Native + TypeScript) Android application tailored for a VIT Vellore student, uniting:
- **Nothing OS × Solo Leveling: Arise** dark matte UI (`#0A0A0C` void, `#121216` surface, `#18181E` elevated, `#007AFF` / `#00E5FF` electric/cyber blue accents, monospace telemetry).
- **Alter Ego Psychology**: Persistent top status bar (`AlterEgoHeader.tsx`) with one-tap Awaken toggle, Hunter Rank (`C-RANK` → `S-RANK`), XP, Streak, Readiness Score, and Weekly Food Wallet pill.
- **VIT Vellore FFCS & Direct On-Device VTOP Sync**: `src/services/vtopClient.ts` connects directly to `vtop.vit.ac.in` on-device, fetches `JSESSIONID` + `_csrf` + base64 CAPTCHA, stores credentials in Android Keystore via `expo-secure-store`, and parses HTML tables with `node-html-parser`.
- **Smart Blended Workout Engine & 2D/GPS Tools**: `src/data/vitData.ts` analyzes timetable gaps/labs and blends selected facilities (`GYM`, `SWIMMING`, `HOSTEL_ROOM`) with bodyweight & campus cardio. Every exercise uses plain-English 3-step guides, 60fps 2D SVG demos (`ExerciseDemoModal.tsx`), and live Haversine GPS run tracking (`RunTrackerModal.tsx` + `src/services/sensors.ts`).
- **MessIT & Weekly Food Treat Wallet**: Official MH/LH mess timings, MON–SAT Veg/Non-Veg/Special menus, 0 PTS regular mess meals (`+10 PTS` clean meal log), and a 150 PTS weekly treat wallet for Foodys, DC, and Night Canteen.
- **Hybrid Updates**: `src/services/updateManager.ts` + `UpdateBanner.tsx` combine Expo OTA (`expo-updates`) with GitHub Releases `version.json` major APK alerts.

## Directory Map
- `App.tsx` — Root state, daily reset logic, anti-double-claim point protection, pedometer subscription, 5-tab shell.
- `src/theme.ts` — Design tokens, colors, radii, fonts, Hunter Rank helpers.
- `src/types.ts` — Shared TypeScript interfaces.
- `src/data/vitData.ts` — Mock FFCS timetable, `.ics`/`.csv` parsers, gap analyzer, blended workout generator, night revision generator, MessIT menus & timings.
- `src/services/` — `vtopClient.ts`, `firebaseAuth.ts`, `sensors.ts`, `updateManager.ts`.
- `src/components/` — `AlterEgoHeader.tsx`, `UpdateBanner.tsx`, `ExerciseDemoModal.tsx`, `RunTrackerModal.tsx`, `GmailAuthModal.tsx`, `HologramPhysiqueViewer.tsx`.
- `src/screens/` — `OnboardingScreen.tsx`, `TasksScreen.tsx`, `TimetableScreen.tsx`, `MessScreen.tsx`, `LockInScreen.tsx`, `TrainVtopScreen.tsx`.

## Rules for Future Sessions
1. Keep all fitness copy beginner-friendly and plain-English.
2. Never fabricate API keys, Firebase credentials, or EAS `projectId`s — keep clearly labeled placeholders.
3. Preserve anti-double-claim protections on exercises, mess logs, step goals, and Lock-In sessions.
4. Run `npx tsc --noEmit` and `npx expo-doctor` after any edits.
