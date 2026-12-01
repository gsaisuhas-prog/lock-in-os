import React, { useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { CheckCircle2, MapPin, Play, Square, X } from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme';
import { ExerciseItem } from '../types';
import {
  estimateRunCalories,
  estimateStepsFromKm,
  formatPace,
  haversineKm,
  startGpsRunWatcher,
} from '../services/sensors';

interface RunTrackerModalProps {
  visible: boolean;
  exercise: ExerciseItem | null;
  weightKg: number;
  onClose: () => void;
  onFinishRun: (exerciseId: string, distanceKm: number, addedSteps: number) => void;
}

export const RunTrackerModal: React.FC<RunTrackerModalProps> = ({
  visible,
  exercise,
  weightKg,
  onClose,
  onFinishRun,
}) => {
  const [running, setRunning] = useState(false);
  const [indoorSim, setIndoorSim] = useState(false);
  const [distanceKm, setDistanceKm] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [gpsStatus, setGpsStatus] = useState('READY // STANDING BY');
  const lastCoordRef = useRef<{ lat: number; lon: number } | null>(null);
  const stopWatcherRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!visible) {
      stopWatcherRef.current?.();
      stopWatcherRef.current = null;
      setRunning(false);
      return;
    }
    setDistanceKm(0);
    setElapsedSec(0);
    lastCoordRef.current = null;
    setGpsStatus('READY // STANDING BY');
  }, [visible, exercise?.id]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setElapsedSec((s) => s + 1);
      if (indoorSim) {
        // ~9.5 km/h simulated campus jog
        setDistanceKm((d) => Number((d + 0.0026).toFixed(3)));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [running, indoorSim]);

  const handleToggleStart = async () => {
    if (running) {
      stopWatcherRef.current?.();
      stopWatcherRef.current = null;
      setRunning(false);
      setGpsStatus('PAUSED');
      Haptics.selectionAsync();
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setRunning(true);

    if (indoorSim) {
      setGpsStatus('INDOOR SIMULATION ACTIVE');
      return;
    }

    setGpsStatus('LOCKING SATELLITES...');
    const unsub = await startGpsRunWatcher((lat, lon) => {
      setGpsStatus('GPS LOCKED // TRACKING');
      if (lastCoordRef.current) {
        const delta = haversineKm(
          lastCoordRef.current.lat,
          lastCoordRef.current.lon,
          lat,
          lon
        );
        if (delta > 0.002 && delta < 0.15) {
          setDistanceKm((prev) => Number((prev + delta).toFixed(3)));
        }
      }
      lastCoordRef.current = { lat, lon };
    });

    if (!unsub) {
      setGpsStatus('GPS UNAVAILABLE — ENABLE INDOOR SIM');
      setRunning(false);
    } else {
      stopWatcherRef.current = unsub;
    }
  };

  const handleComplete = () => {
    if (!exercise) return;
    stopWatcherRef.current?.();
    stopWatcherRef.current = null;
    setRunning(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const finalKm = Math.max(distanceKm, 0.25);
    onFinishRun(exercise.id, finalKm, estimateStepsFromKm(finalKm));
    onClose();
  };

  if (!exercise) return null;

  const targetKm = exercise.targetKm ?? 2.0;
  const pct = Math.min(100, Math.round((distanceKm / targetKm) * 100));
  const mins = Math.floor(elapsedSec / 60);
  const secs = elapsedSec % 60;
  const kcal = estimateRunCalories(distanceKm, weightKg);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <MapPin size={18} color={COLORS.cyberCyan} />
              <Text style={styles.title}>LIVE GPS RUN MONITOR</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.subTitle}>{exercise.name}</Text>
          <Text style={styles.statusText}>{gpsStatus}</Text>

          <View style={styles.metricsGrid}>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{distanceKm.toFixed(2)}</Text>
              <Text style={styles.metricLbl}>KM / {targetKm.toFixed(1)}</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </Text>
              <Text style={styles.metricLbl}>ELAPSED</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{formatPace(distanceKm, elapsedSec)}</Text>
              <Text style={styles.metricLbl}>PACE</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{kcal}</Text>
              <Text style={styles.metricLbl}>KCAL BURNED</Text>
            </View>
          </View>

          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${pct}%` }]} />
            </View>
            <Text style={styles.progressPct}>{pct}% OF TARGET</Text>
          </View>

          <View style={styles.simRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.simTitle}>Indoor Simulation Mode</Text>
              <Text style={styles.simSub}>Use for treadmill or indoor testing</Text>
            </View>
            <Switch
              value={indoorSim}
              onValueChange={(v) => {
                setIndoorSim(v);
                if (running) {
                  stopWatcherRef.current?.();
                  stopWatcherRef.current = null;
                  setRunning(false);
                }
              }}
              trackColor={{ false: COLORS.elevated, true: COLORS.electricBlue }}
              thumbColor={COLORS.textPrimary}
            />
          </View>

          <View style={styles.btnRow}>
            <TouchableOpacity onPress={handleToggleStart} style={styles.startBtn}>
              {running ? (
                <Square size={16} color={COLORS.void} />
              ) : (
                <Play size={16} color={COLORS.void} />
              )}
              <Text style={styles.startBtnText}>
                {running ? 'PAUSE RUN' : 'START RUN'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleComplete} style={styles.finishBtn}>
              <CheckCircle2 size={16} color={COLORS.cyberCyan} />
              <Text style={styles.finishBtnText}>FINISH & LOG</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADII.cardLg,
    borderTopRightRadius: RADII.cardLg,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    padding: 18,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
  },
  closeBtn: {
    padding: 4,
  },
  subTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  statusText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 11,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metricBox: {
    width: '48%',
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  metricVal: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 18,
    fontWeight: '800',
  },
  metricLbl: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 10,
    marginTop: 2,
  },
  progressWrap: {
    gap: 6,
  },
  progressTrack: {
    height: 8,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.cyberCyan,
  },
  progressPct: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 10,
    textAlign: 'right',
  },
  simRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  simTitle: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  simSub: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  startBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.cyberCyan,
    borderRadius: RADII.button,
    paddingVertical: 13,
  },
  startBtnText: {
    color: COLORS.void,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
  },
  finishBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: COLORS.cyberCyan,
    paddingVertical: 13,
  },
  finishBtnText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
  },
});
