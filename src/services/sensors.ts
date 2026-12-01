import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors';

export async function requestCampusTelemetryPermissions(): Promise<{
  location: boolean;
  sensors: boolean;
}> {
  let locationGranted = false;
  let sensorsGranted = false;

  try {
    const loc = await Location.requestForegroundPermissionsAsync();
    locationGranted = loc.status === 'granted';
  } catch {
    locationGranted = false;
  }

  try {
    const perm = await Pedometer.requestPermissionsAsync();
    sensorsGranted = perm.status === 'granted';
  } catch {
    sensorsGranted = false;
  }

  return { location: locationGranted, sensors: sensorsGranted };
}

export async function subscribeCampusPedometer(
  onStepDelta: (stepsSinceSubscribe: number) => void
): Promise<(() => void) | null> {
  try {
    const available = await Pedometer.isAvailableAsync();
    if (!available) return null;

    const sub = Pedometer.watchStepCount((result) => {
      onStepDelta(result.steps);
    });
    return () => sub.remove();
  } catch {
    return null;
  }
}

/**
 * Haversine distance in kilometers between two lat/lng coordinates.
 */
export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatPace(distanceKm: number, elapsedSeconds: number): string {
  if (distanceKm < 0.02 || elapsedSeconds <= 0) return '--:-- /km';
  const secPerKm = elapsedSeconds / distanceKm;
  const mins = Math.floor(secPerKm / 60);
  const secs = Math.floor(secPerKm % 60);
  return `${mins}:${String(secs).padStart(2, '0')} /km`;
}

export function estimateRunCalories(distanceKm: number, weightKg: number): number {
  return Math.round(distanceKm * weightKg * 1.036);
}

export function estimateStepsFromKm(distanceKm: number): number {
  return Math.round(distanceKm * 1310);
}

export async function startGpsRunWatcher(
  onCoords: (lat: number, lon: number) => void
): Promise<(() => void) | null> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== 'granted') return null;

    const sub = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 2000,
        distanceInterval: 4,
      },
      (loc) => {
        onCoords(loc.coords.latitude, loc.coords.longitude);
      }
    );
    return () => sub.remove();
  } catch {
    return null;
  }
}
