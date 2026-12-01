import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import {
  CheckCircle2,
  Circle as CircleIcon,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme';
import { UserProfile } from '../types';
import { generateNightRevision, getTodayDayKey } from '../data/vitData';

interface LockInScreenProps {
  profile: UserProfile;
  initialSubject?: string | null;
  initialMinutes?: number | null;
  onCompleteSession: (minutes: number, subject: string) => void;
}

const DEEP_PRESETS = [
  { label: '25m Pomodoro', minutes: 25 },
  { label: '50m Deep Sprint', minutes: 50 },
  { label: '90m Ultradian', minutes: 90 },
];

const REVISION_PRESETS = [
  { label: '15m Quick Review', minutes: 15 },
  { label: '20m Class Recap', minutes: 20 },
  { label: '30m Lab Cleanup', minutes: 30 },
  { label: '45m Deep Revision', minutes: 45 },
];

const FLOW_TRIGGERS = [
  'Phone on DND / Face Down',
  'Water bottle within reach',
  'Alter Ego Trigger Activated',
  'Single VIT subject tab open',
];

export const LockInScreen: React.FC<LockInScreenProps> = ({
  profile,
  initialSubject,
  initialMinutes,
  onCompleteSession,
}) => {
  const subjects = useMemo(() => {
    const unique = Array.from(new Set(profile.timetable.map((t) => t.courseCode)));
    return unique.length > 0 ? unique : ['BCSE202L', 'BMAT202L', 'PLACEMENT-DSA'];
  }, [profile.timetable]);

  const todayRevisions = useMemo(
    () => generateNightRevision(profile, getTodayDayKey()),
    [profile]
  );

  const [mode, setMode] = useState<'DEEP' | 'REVISION'>(
    initialMinutes ? 'REVISION' : 'DEEP'
  );
  const [selectedSubject, setSelectedSubject] = useState(
    initialSubject || subjects[0]
  );
  const [presetMinutes, setPresetMinutes] = useState(initialMinutes || 25);
  const [secondsLeft, setSecondsLeft] = useState((initialMinutes || 25) * 60);
  const [running, setRunning] = useState(false);
  const [tunnelMode, setTunnelMode] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const [checkedTriggers, setCheckedTriggers] = useState<string[]>([]);

  useEffect(() => {
    if (initialSubject) setSelectedSubject(initialSubject);
    if (initialMinutes) {
      setMode('REVISION');
      setRunning(false);
      setPresetMinutes(initialMinutes);
      setSecondsLeft(initialMinutes * 60);
    }
  }, [initialSubject, initialMinutes]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          setTunnelMode(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          onCompleteSession(presetMinutes, selectedSubject);
          return presetMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, presetMinutes, selectedSubject, onCompleteSession]);

  const toggleAmbient = async () => {
    Haptics.selectionAsync();
    const next = !ambientOn;
    setAmbientOn(next);
    if (next) {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
        });
      } catch {
        // Non-blocking audio mode setup
      }
    }
  };

  const selectPreset = (mins: number) => {
    Haptics.selectionAsync();
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const toggleTrigger = (item: string) => {
    Haptics.selectionAsync();
    setCheckedTriggers((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const totalSec = presetMinutes * 60;
  const pct = (totalSec - secondsLeft) / totalSec;
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - pct);
  const mm = Math.floor(secondsLeft / 60);
  const ss = secondsLeft % 60;
  const cardBorder = profile.alterEgo.awakened ? COLORS.awakenedBorder : COLORS.border;

  const renderTimerRing = (fullscreen = false) => (
    <View style={styles.ringWrap}>
      <Svg width={200} height={200} viewBox="0 0 200 200">
        <Circle
          cx="100"
          cy="100"
          r={radius}
          stroke={COLORS.elevated}
          strokeWidth="10"
          fill="none"
        />
        <Circle
          cx="100"
          cy="100"
          r={radius}
          stroke={COLORS.cyberCyan}
          strokeWidth="10"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin="100, 100"
          fill="none"
        />
      </Svg>
      <View style={styles.ringCenter}>
        <Text style={[styles.timerDigits, fullscreen && { fontSize: 38 }]}>
          {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
        </Text>
        <Text style={styles.timerSub}>{selectedSubject}</Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* Daily Deep-Work Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statBox, { borderColor: cardBorder }]}>
          <Text style={styles.statVal}>{profile.deepWorkMinutesToday}m</Text>
          <Text style={styles.statLbl}>DEEP WORK TODAY</Text>
        </View>
        <View style={[styles.statBox, { borderColor: cardBorder }]}>
          <Text style={styles.statVal}>{profile.deepWorkSessionsToday}</Text>
          <Text style={styles.statLbl}>BLOCKS (+25 PTS EA)</Text>
        </View>
      </View>

      {/* Countdown Ring Card */}
      <View style={[styles.card, { borderColor: cardBorder, alignItems: 'center' }]}>
        <View style={styles.modeSwitch}>
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              setMode('DEEP');
              selectPreset(25);
            }}
            style={[styles.modeBtn, mode === 'DEEP' && styles.modeBtnActive]}
          >
            <Text style={[styles.modeText, mode === 'DEEP' && styles.modeTextActive]}>
              DEEP LOCK-IN
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              setMode('REVISION');
              selectPreset(20);
            }}
            style={[styles.modeBtn, mode === 'REVISION' && styles.modeBtnActive]}
          >
            <Text style={[styles.modeText, mode === 'REVISION' && styles.modeTextActive]}>
              REVISION TIMER
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.presetRow}>
          {(mode === 'REVISION' ? REVISION_PRESETS : DEEP_PRESETS).map((p) => (
            <TouchableOpacity
              key={p.minutes}
              onPress={() => selectPreset(p.minutes)}
              style={[
                styles.presetChip,
                presetMinutes === p.minutes && styles.presetChipActive,
              ]}
            >
              <Text
                style={[
                  styles.presetText,
                  presetMinutes === p.minutes && styles.presetTextActive,
                ]}
              >
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {renderTimerRing(false)}

        <View style={styles.controlsRow}>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setRunning((r) => !r);
            }}
            style={styles.primaryBtn}
          >
            {running ? (
              <Pause size={16} color={COLORS.void} />
            ) : (
              <Play size={16} color={COLORS.void} />
            )}
            <Text style={styles.primaryBtnText}>
              {running ? 'PAUSE' : 'START LOCK-IN'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setRunning(false);
              setSecondsLeft(presetMinutes * 60);
            }}
            style={styles.iconBtn}
          >
            <RotateCcw size={16} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setTunnelMode(true)}
            style={styles.iconBtn}
          >
            <Maximize2 size={16} color={COLORS.cyberCyan} />
          </TouchableOpacity>

          <TouchableOpacity onPress={toggleAmbient} style={styles.iconBtn}>
            {ambientOn ? (
              <Volume2 size={16} color={COLORS.cyberCyan} />
            ) : (
              <VolumeX size={16} color={COLORS.textMuted} />
            )}
          </TouchableOpacity>
        </View>
        {ambientOn && (
          <Text style={styles.ambientNote}>
            AMBIENT FOCUS AUDIO ARMED // LOW-STIMULATION MODE
          </Text>
        )}
      </View>

      {/* Today's Night Revision Queue */}
      {mode === 'REVISION' && (
        <View style={[styles.card, { borderColor: COLORS.cyberCyan }]}>
          <Text style={styles.cardHeader}>NIGHT REVISION QUEUE (21:15 – 22:30)</Text>
          {todayRevisions.map((rev) => (
            <TouchableOpacity
              key={rev.id}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedSubject(rev.courseCode);
                selectPreset(rev.estimatedMinutes);
              }}
              style={styles.triggerRow}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.triggerText}>
                  {rev.courseCode} • {rev.estimatedMinutes} min
                </Text>
                <Text style={{ color: COLORS.textSecondary, fontSize: 11 }}>
                  {rev.prompt}
                </Text>
              </View>
              <Text style={styles.loadRevText}>LOAD</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* VIT Subject Selector */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <Text style={styles.cardHeader}>VIT SUBJECT TARGET</Text>
        <View style={styles.subjectRow}>
          {subjects.map((subj) => (
            <TouchableOpacity
              key={subj}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedSubject(subj);
              }}
              style={[
                styles.presetChip,
                selectedSubject === subj && styles.presetChipActive,
              ]}
            >
              <Text
                style={[
                  styles.presetText,
                  selectedSubject === subj && styles.presetTextActive,
                ]}
              >
                {subj}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Pre-Flight Flow Triggers */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <Text style={styles.cardHeader}>PRE-FLIGHT FLOW TRIGGERS</Text>
        {FLOW_TRIGGERS.map((item) => {
          const done = checkedTriggers.includes(item);
          return (
            <TouchableOpacity
              key={item}
              onPress={() => toggleTrigger(item)}
              style={styles.triggerRow}
            >
              {done ? (
                <CheckCircle2 size={18} color={COLORS.success} />
              ) : (
                <CircleIcon size={18} color={COLORS.textMuted} />
              )}
              <Text style={[styles.triggerText, done && styles.triggerDone]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Fullscreen Tunnel Mode */}
      <Modal visible={tunnelMode} animationType="fade" onRequestClose={() => setTunnelMode(false)}>
        <View style={styles.tunnelRoot}>
          <Text style={styles.tunnelTag}>
            TUNNEL MODE // {profile.alterEgo.codename}
          </Text>
          <Text style={styles.tunnelMantra}>“{profile.alterEgo.mantra}”</Text>
          {renderTimerRing(true)}
          <View style={styles.tunnelBtns}>
            <TouchableOpacity
              onPress={() => setRunning((r) => !r)}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>
                {running ? 'PAUSE' : 'RESUME'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setTunnelMode(false)}
              style={styles.exitBtn}
            >
              <Minimize2 size={16} color={COLORS.textPrimary} />
              <Text style={styles.exitBtnText}>EXIT TUNNEL</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.void,
  },
  content: {
    paddingHorizontal: 14,
    paddingBottom: 28,
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
  },
  statVal: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 22,
    fontWeight: '800',
  },
  statLbl: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 9,
    marginTop: 2,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 15,
    gap: 12,
  },
  cardHeader: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  subjectRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  presetChipActive: {
    backgroundColor: COLORS.cyberCyanSoft,
    borderColor: COLORS.cyberCyan,
  },
  presetText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  presetTextActive: {
    color: COLORS.cyberCyan,
  },
  ringWrap: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  timerDigits: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 34,
    fontWeight: '800',
  },
  timerSub: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 11,
    marginTop: 4,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.cyberCyan,
    borderRadius: RADII.button,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  primaryBtnText: {
    color: COLORS.void,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
  },
  iconBtn: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ambientNote: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 10,
  },
  triggerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    padding: 11,
  },
  triggerText: {
    color: COLORS.textPrimary,
    fontSize: 13,
  },
  triggerDone: {
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  tunnelRoot: {
    flex: 1,
    backgroundColor: COLORS.void,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 24,
  },
  tunnelTag: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  tunnelMantra: {
    color: COLORS.textSecondary,
    fontSize: 15,
    textAlign: 'center',
  },
  tunnelBtns: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  exitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  exitBtnText: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    padding: 4,
    width: '100%',
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: COLORS.cyberCyan,
  },
  modeText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  modeTextActive: {
    color: COLORS.void,
    fontWeight: '800',
  },
  loadRevText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
  },
});
