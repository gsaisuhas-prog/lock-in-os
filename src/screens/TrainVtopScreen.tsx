import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  CheckCircle2,
  Circle,
  MapPin,
  Play,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Sparkles,
} from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme';
import {
  ExerciseItem,
  TimetableSlot,
  UserProfile,
  VtopCaptchaSession,
} from '../types';
import { generateBlendedWorkout, getTodayDayKey } from '../data/vitData';
import {
  initVtopCaptchaSession,
  loadVtopCredentials,
  loginAndFetchVtopTimetable,
  saveVtopCredentials,
} from '../services/vtopClient';
import { HologramPhysiqueViewer } from '../components/HologramPhysiqueViewer';

interface TrainVtopScreenProps {
  profile: UserProfile;
  onEditSetup: () => void;
  onToggleExercise: (exercise: ExerciseItem) => void;
  onOpenDemo: (exercise: ExerciseItem) => void;
  onOpenRunTracker: (exercise: ExerciseItem) => void;
  onApplySyncedTimetable: (slots: TimetableSlot[]) => void;
}

export const TrainVtopScreen: React.FC<TrainVtopScreenProps> = ({
  profile,
  onEditSetup,
  onToggleExercise,
  onOpenDemo,
  onOpenRunTracker,
  onApplySyncedTimetable,
}) => {
  const [regNo, setRegNo] = useState('');
  const [password, setPassword] = useState('');
  const [captchaText, setCaptchaText] = useState('');
  const [session, setSession] = useState<VtopCaptchaSession | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void loadVtopCredentials().then((creds) => {
      if (creds) {
        setRegNo(creds.regNo);
        setPassword(creds.password);
      }
    });
  }, []);

  const todayKey = getTodayDayKey();
  const workout = useMemo(
    () => generateBlendedWorkout(profile, todayKey),
    [profile, todayKey]
  );

  const bmi = (
    profile.biometrics.currentWeightKg /
    Math.pow(profile.biometrics.heightCm / 100, 2)
  ).toFixed(1);
  const cardBorder = profile.alterEgo.awakened ? COLORS.awakenedBorder : COLORS.border;

  const handleLoadCaptcha = async () => {
    setBusy(true);
    setStatus('Connecting directly to vtop.vit.ac.in...');
    try {
      const s = await initVtopCaptchaSession();
      setSession(s);
      setStatus('CAPTCHA ready. Enter characters below.');
    } catch (err) {
      setStatus(
        err instanceof Error ? err.message : 'Could not reach VTOP right now.'
      );
    }
    setBusy(false);
  };

  const handleSync = async () => {
    if (!session || !regNo || !password || !captchaText) {
      setStatus('Load CAPTCHA and enter Reg No, Password, and CAPTCHA text.');
      return;
    }
    setBusy(true);
    try {
      const slots = await loginAndFetchVtopTimetable({
        regNo,
        password,
        captchaText,
        session,
      });
      await saveVtopCredentials(regNo, password);
      onApplySyncedTimetable(slots);
      setStatus(`Synced ${slots.length} VTOP classes cleanly.`);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'VTOP sync failed.');
    }
    setBusy(false);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <HologramPhysiqueViewer
        tier={profile.biometrics.bodyTier}
        awakened={profile.alterEgo.awakened}
        height={200}
      />

      {/* Biometric & Training Summary */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Sparkles size={15} color={COLORS.cyberCyan} />
            <Text style={styles.cardHeader}>TODAY'S TRAINING</Text>
          </View>
          <TouchableOpacity onPress={onEditSetup} style={styles.editBtn}>
            <Sliders size={12} color={COLORS.cyberCyan} />
            <Text style={styles.editText}>EDIT SETUP</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {profile.biometrics.heightCm} cm • {profile.biometrics.currentWeightKg} kg → {profile.biometrics.targetWeightKg} kg
            </Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>BMI {bmi}</Text>
          </View>
        </View>

        <Text style={styles.summaryText}>
          {workout.title} • {workout.scheduledWindow}
        </Text>

        {workout.exercises.map((ex) => {
          const done = profile.completedExerciseIdsToday.includes(ex.id);
          return (
            <View
              key={ex.id}
              style={[
                styles.exRow,
                done && { borderColor: COLORS.success, borderWidth: 1 },
              ]}
            >
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onToggleExercise(ex);
                }}
                style={{ paddingRight: 4 }}
              >
                {done ? (
                  <CheckCircle2 size={22} color={COLORS.success} />
                ) : (
                  <Circle size={22} color={COLORS.textMuted} />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onToggleExercise(ex);
                }}
                style={{ flex: 1 }}
              >
                <Text
                  style={[
                    styles.exName,
                    done && { textDecorationLine: 'line-through', color: COLORS.textMuted },
                  ]}
                >
                  {ex.name}
                </Text>
                <Text style={styles.exSub}>
                  {ex.setsReps} • +{ex.xp} XP
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => onOpenDemo(ex)}
                style={styles.miniBtn}
              >
                <Play size={11} color={COLORS.cyberCyan} />
                <Text style={styles.miniBtnText}>Demo</Text>
              </TouchableOpacity>
              {ex.isRun && (
                <TouchableOpacity
                  onPress={() => onOpenRunTracker(ex)}
                  style={[styles.miniBtn, { borderColor: COLORS.cyberCyan }]}
                >
                  <MapPin size={11} color={COLORS.cyberCyan} />
                  <Text style={styles.miniBtnText}>GPS</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>

      {/* Direct On-Device VTOP Sync */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardHeader}>DIRECT ON-DEVICE VTOP SYNC</Text>
          <ShieldCheck size={15} color={COLORS.cyberCyan} />
        </View>
        <Text style={styles.vtopSub}>
          Connects straight from your phone to vtop.vit.ac.in. Credentials are encrypted in Android Keystore.
        </Text>

        <TextInput
          value={regNo}
          onChangeText={setRegNo}
          placeholder="VIT Reg No (e.g. 23BCE1042)"
          placeholderTextColor={COLORS.textMuted}
          autoCapitalize="characters"
          style={styles.input}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="VTOP Password"
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry
          style={styles.input}
        />

        <TouchableOpacity
          disabled={busy}
          onPress={handleLoadCaptcha}
          style={styles.outlineBtn}
        >
          <RefreshCw size={14} color={COLORS.cyberCyan} />
          <Text style={styles.outlineBtnText}>
            {busy ? 'CONNECTING...' : 'LOAD VTOP CAPTCHA'}
          </Text>
        </TouchableOpacity>

        {session?.captchaBase64 ? (
          <View style={styles.captchaBox}>
            <Image
              source={{ uri: session.captchaBase64 }}
              style={styles.captchaImg}
              resizeMode="contain"
            />
            <TextInput
              value={captchaText}
              onChangeText={setCaptchaText}
              placeholder="Solve CAPTCHA"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
              style={styles.input}
            />
            <TouchableOpacity
              disabled={busy}
              onPress={handleSync}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>SYNC TIMETABLE NOW</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {status && <Text style={styles.statusText}>{status}</Text>}
      </View>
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
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeader: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  editText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  summaryText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  exRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    padding: 10,
    gap: 8,
  },
  exName: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  exSub: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 1,
  },
  miniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  miniBtnText: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  vtopSub: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  input: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONTS.mono,
    fontSize: 12,
  },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingVertical: 11,
  },
  outlineBtnText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  captchaBox: {
    gap: 8,
  },
  captchaImg: {
    width: '100%',
    height: 64,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  primaryBtn: {
    backgroundColor: COLORS.electricBlue,
    borderRadius: RADII.button,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
  },
  statusText: {
    color: COLORS.cyberCyan,
    fontSize: 12,
  },
});
