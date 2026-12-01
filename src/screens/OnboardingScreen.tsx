import React, { useMemo, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import {
  Check,
  Cloud,
  Dumbbell,
  FileUp,
  Home,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Waves,
  Zap,
} from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme';
import {
  BodyCompositionTier,
  HostelBlock,
  MessCategory,
  PrimaryObjective,
  SaturdayDayOrder,
  TimetableSlot,
  TrainingFacility,
  UserProfile,
  VtopCaptchaSession,
} from '../types';
import {
  analyzeDayGaps,
  getDayClasses,
  parseCsvTimetable,
  parseIcsTimetable,
} from '../data/vitData';
import {
  initVtopCaptchaSession,
  loginAndSyncVtopAcademicData,
  saveVtopCredentials,
} from '../services/vtopClient';
import { requestCampusTelemetryPermissions } from '../services/sensors';
import { HologramPhysiqueViewer } from '../components/HologramPhysiqueViewer';

interface OnboardingScreenProps {
  profile: UserProfile;
  onComplete: (next: UserProfile) => void;
  onOpenGmailSync: () => void;
}

const BODY_TIERS: Array<{ id: BodyCompositionTier; label: string; sub: string }> = [
  { id: 'LEAN_SLIM', label: 'Lean / Slim', sub: '~10–14% BF • Focus on strength & density' },
  { id: 'ATHLETIC_BALANCED', label: 'Athletic / Balanced', sub: '~14–18% BF • Maintain & sharpen' },
  { id: 'SKINNY_FAT_RECOMP', label: 'Skinny-Fat / Recomp', sub: '~19–24% BF • Tighten waist + build lean mass' },
  { id: 'HIGHER_BF_BROAD', label: 'Higher BF / Broad', sub: '~25%+ BF • Joint-safe fat loss & stamina' },
];

const OBJECTIVES: Array<{ id: PrimaryObjective; label: string }> = [
  { id: 'LEAN_CUT', label: 'Lean / Cut' },
  { id: 'MUSCLE_GAIN', label: 'Muscle Gain' },
  { id: 'ENDURANCE', label: 'Endurance' },
];

const DAY_ORDERS: SaturdayDayOrder[] = ['OFF', 'MON', 'TUE', 'WED', 'THU', 'FRI'];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  profile,
  onComplete,
  onOpenGmailSync,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [draft, setDraft] = useState<UserProfile>(profile);

  // Step 1 VTOP & manual slot state
  const [regNo, setRegNo] = useState('');
  const [vtopPass, setVtopPass] = useState('');
  const [captchaText, setCaptchaText] = useState('');
  const [vtopSession, setVtopSession] = useState<VtopCaptchaSession | null>(null);
  const [vtopStatus, setVtopStatus] = useState<string | null>(null);
  const [vtopBusy, setVtopBusy] = useState(false);

  const [newCourseCode, setNewCourseCode] = useState('');
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newDay, setNewDay] = useState<TimetableSlot['day']>('MON');
  const [newTime, setNewTime] = useState('11:00');

  // Step 2 numeric strings
  const [heightStr, setHeightStr] = useState(String(profile.biometrics.heightCm));
  const [currWeightStr, setCurrWeightStr] = useState(String(profile.biometrics.currentWeightKg));
  const [targetWeightStr, setTargetWeightStr] = useState(String(profile.biometrics.targetWeightKg));

  const mondayGap = useMemo(
    () => analyzeDayGaps(getDayClasses(draft.timetable, 'MON', draft.saturdayDayOrder)),
    [draft.timetable, draft.saturdayDayOrder]
  );

  const heightCm = Math.max(120, Math.min(220, Number(heightStr) || 175));
  const currentWeightKg = Math.max(35, Math.min(180, Number(currWeightStr) || 75));
  const targetWeightKg = Math.max(35, Math.min(160, Number(targetWeightStr) || 68));
  const bmi = (currentWeightKg / Math.pow(heightCm / 100, 2)).toFixed(1);
  const weightDelta = Number((targetWeightKg - currentWeightKg).toFixed(1));
  const estWeeks = Math.max(1, Math.round(Math.abs(weightDelta) / 0.5));

  const handleImportFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['text/calendar', 'text/csv', 'text/plain', '*/*'],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets?.[0]) return;
      const uri = res.assets[0].uri;
      const content = await FileSystem.readAsStringAsync(uri);
      const parsed = uri.toLowerCase().endsWith('.ics')
        ? parseIcsTimetable(content)
        : parseCsvTimetable(content);
      if (parsed.length === 0) {
        setVtopStatus('No valid timetable slots found in file. Try .ics or CSV (DAY,CODE,TITLE,SLOT,VENUE,START,END,TYPE).');
        return;
      }
      setDraft((d) => ({ ...d, timetable: parsed }));
      setVtopStatus(`Imported ${parsed.length} timetable slots.`);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      setVtopStatus(err instanceof Error ? err.message : 'File import failed.');
    }
  };

  const handleLoadVtopCaptcha = async () => {
    setVtopBusy(true);
    setVtopStatus('Connecting directly to vtop.vit.ac.in...');
    try {
      const session = await initVtopCaptchaSession();
      setVtopSession(session);
      setVtopStatus('CAPTCHA loaded. Solve it below to sync.');
    } catch (err) {
      setVtopStatus(
        `VTOP unreachable (${err instanceof Error ? err.message : 'network error'}). Mock FFCS slots remain active.`
      );
    }
    setVtopBusy(false);
  };

  const handleVtopSync = async () => {
    if (!vtopSession || !regNo || !vtopPass || !captchaText) {
      setVtopStatus('Fill Reg No, Password, load CAPTCHA, and enter CAPTCHA text.');
      return;
    }
    setVtopBusy(true);
    try {
      const result = await loginAndSyncVtopAcademicData({
        regNo,
        password: vtopPass,
        captchaText,
        session: vtopSession,
      });
      await saveVtopCredentials(regNo, vtopPass);
      setDraft((d) => ({
        ...d,
        timetable: result.timetable.length > 0 ? result.timetable : d.timetable,
        academicCalendar:
          result.academicCalendar.length > 0
            ? result.academicCalendar
            : d.academicCalendar,
        saturdayDayOrder: result.detectedSaturdayOrder,
      }));
      setVtopStatus(
        `Synced ${result.timetable.length} classes & ${result.academicCalendar.length} calendar events (Next Saturday: ${result.detectedSaturdayOrder}).`
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      setVtopStatus(err instanceof Error ? err.message : 'VTOP sync failed.');
    }
    setVtopBusy(false);
  };

  const handleAddManualSlot = () => {
    if (!newCourseCode.trim()) return;
    const slot: TimetableSlot = {
      id: `manual-${Date.now()}`,
      day: newDay,
      courseCode: newCourseCode.trim().toUpperCase(),
      courseTitle: newCourseTitle.trim() || newCourseCode.trim().toUpperCase(),
      slotCode: 'CUSTOM',
      venue: 'SJT',
      startTime: newTime || '11:00',
      endTime: '11:50',
      type: 'THEORY',
    };
    setDraft((d) => ({ ...d, timetable: [...d.timetable, slot] }));
    setNewCourseCode('');
    setNewCourseTitle('');
    Haptics.selectionAsync();
  };

  const toggleFacility = (fac: TrainingFacility) => {
    Haptics.selectionAsync();
    setDraft((d) => {
      const exists = d.facilities.includes(fac);
      const next = exists
        ? d.facilities.filter((f) => f !== fac)
        : [...d.facilities, fac];
      return { ...d, facilities: next.length > 0 ? next : ['HOSTEL_ROOM'] };
    });
  };

  const finishOnboarding = (perms?: { location: boolean; sensors: boolean }) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onComplete({
      ...draft,
      onboarded: true,
      biometrics: {
        ...draft.biometrics,
        heightCm,
        currentWeightKg,
        targetWeightKg,
      },
      permissionsGranted: perms ?? draft.permissionsGranted,
    });
  };

  const handleRequestPermsAndFinish = async () => {
    const perms = await requestCampusTelemetryPermissions();
    finishOnboarding(perms);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* Top Shortcuts */}
      <View style={styles.topActions}>
        <TouchableOpacity
          onPress={() => finishOnboarding()}
          style={styles.shortcutBtn}
        >
          <Zap size={14} color={COLORS.cyberCyan} />
          <Text style={styles.shortcutText}>INSTANT PREVIEW</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onOpenGmailSync} style={styles.shortcutBtn}>
          <Cloud size={14} color={COLORS.electricBlue} />
          <Text style={styles.shortcutText}>
            {profile.gmail ? 'GMAIL LINKED' : 'GMAIL LOGIN'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.brand}>LOCK-IN // OS</Text>
      <Text style={styles.stepTitle}>
        STEP {step}/4 —{' '}
        {step === 1
          ? 'VIT TIMETABLE & VTOP CALENDAR'
          : step === 2
          ? 'BODY & TARGET CALIBRATION'
          : step === 3
          ? 'TRAINING, MESS & ALTER EGO'
          : 'CAMPUS TELEMETRY'}
      </Text>

      {/* Stepper indicator */}
      <View style={styles.stepper}>
        {[1, 2, 3, 4].map((s) => (
          <View
            key={s}
            style={[
              styles.stepBar,
              { backgroundColor: s <= step ? COLORS.cyberCyan : COLORS.elevated },
            ]}
          />
        ))}
      </View>

      {step === 1 && (
        <View style={styles.section}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>PRE-LOADED VIT FFCS TIMETABLE</Text>
            <Text style={styles.cardSub}>
              {draft.timetable.length} slots active • Monday window: {mondayGap.recommendedWindow}
            </Text>
            <View style={styles.rowBtns}>
              <TouchableOpacity onPress={handleImportFile} style={styles.outlineBtn}>
                <FileUp size={14} color={COLORS.cyberCyan} />
                <Text style={styles.outlineBtnText}>IMPORT .ICS / .CSV</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              SIGN IN TO VTOP (CALENDAR, HOLIDAYS & SATURDAY ORDER)
            </Text>
            <Text style={styles.cardSub}>
              Sign in directly to vtop.vit.ac.in to fetch your VIT Academic Calendar, upcoming holidays, Saturday Day Orders, and timetable. Credentials stay encrypted in Android Keystore.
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
              value={vtopPass}
              onChangeText={setVtopPass}
              placeholder="VTOP Password"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry
              style={styles.input}
            />
            <TouchableOpacity
              disabled={vtopBusy}
              onPress={handleLoadVtopCaptcha}
              style={styles.outlineBtn}
            >
              <RefreshCw size={14} color={COLORS.cyberCyan} />
              <Text style={styles.outlineBtnText}>
                {vtopBusy ? 'CONNECTING...' : 'FETCH VTOP CAPTCHA'}
              </Text>
            </TouchableOpacity>

            {vtopSession?.captchaBase64 ? (
              <View style={styles.captchaBox}>
                <Image
                  source={{ uri: vtopSession.captchaBase64 }}
                  style={styles.captchaImg}
                  resizeMode="contain"
                />
                <TextInput
                  value={captchaText}
                  onChangeText={setCaptchaText}
                  placeholder="Enter CAPTCHA"
                  placeholderTextColor={COLORS.textMuted}
                  autoCapitalize="none"
                  style={styles.input}
                />
                <TouchableOpacity
                  disabled={vtopBusy}
                  onPress={handleVtopSync}
                  style={styles.primaryBtn}
                >
                  <Text style={styles.primaryBtnText}>
                    SYNC VTOP CALENDAR & TIMETABLE
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {vtopStatus && <Text style={styles.statusNote}>{vtopStatus}</Text>}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              ACADEMIC CALENDAR, HOLIDAYS & SATURDAY ORDER
            </Text>
            <Text style={styles.cardSub}>
              Auto-detected next Saturday Day Order: {draft.saturdayDayOrder} (tap to override if needed)
            </Text>
            <View style={styles.chipRow}>
              {DAY_ORDERS.map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setDraft((p) => ({ ...p, saturdayDayOrder: d }));
                  }}
                  style={[
                    styles.chip,
                    draft.saturdayDayOrder === d && styles.chipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      draft.saturdayDayOrder === d && styles.chipTextActive,
                    ]}
                  >
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {draft.academicCalendar.slice(0, 5).map((ev) => (
              <View key={ev.id} style={styles.calRow}>
                <Text style={styles.calDate}>{ev.date}</Text>
                <Text style={styles.calTitle} numberOfLines={1}>
                  {ev.title}
                </Text>
                <Text
                  style={[
                    styles.calTag,
                    {
                      color:
                        ev.type === 'HOLIDAY'
                          ? COLORS.warning
                          : COLORS.cyberCyan,
                    },
                  ]}
                >
                  {ev.dayOrder ?? ev.type}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>MANUAL SLOT BUILDER</Text>
            <View style={styles.chipRow}>
              {(['MON', 'TUE', 'WED', 'THU', 'FRI'] as const).map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setNewDay(d)}
                  style={[styles.chip, newDay === d && styles.chipActive]}
                >
                  <Text style={[styles.chipText, newDay === d && styles.chipTextActive]}>
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.rowInputs}>
              <TextInput
                value={newCourseCode}
                onChangeText={setNewCourseCode}
                placeholder="Code (BCSE202L)"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <TextInput
                value={newTime}
                onChangeText={setNewTime}
                placeholder="11:00"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, { width: 85 }]}
              />
            </View>
            <TextInput
              value={newCourseTitle}
              onChangeText={setNewCourseTitle}
              placeholder="Course Title (optional)"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />
            <TouchableOpacity onPress={handleAddManualSlot} style={styles.outlineBtn}>
              <Text style={styles.outlineBtnText}>+ ADD CLASS SLOT</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {step === 2 && (
        <View style={styles.section}>
          <HologramPhysiqueViewer
            tier={draft.biometrics.bodyTier}
            awakened={draft.alterEgo.awakened}
          />

          <View style={styles.summaryStrip}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryVal}>{bmi}</Text>
              <Text style={styles.summaryLbl}>BMI BASELINE</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryVal}>
                {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
              </Text>
              <Text style={styles.summaryLbl}>WEIGHT DELTA</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryVal}>{estWeeks} WKS</Text>
              <Text style={styles.summaryLbl}>AT ~0.5 KG/WK</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>BIOMETRIC INPUTS</Text>
            <View style={styles.rowInputs}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLbl}>HEIGHT (CM)</Text>
                <TextInput
                  value={heightStr}
                  onChangeText={setHeightStr}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLbl}>CURRENT (KG)</Text>
                <TextInput
                  value={currWeightStr}
                  onChangeText={setCurrWeightStr}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLbl}>TARGET (KG)</Text>
                <TextInput
                  value={targetWeightStr}
                  onChangeText={setTargetWeightStr}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.fieldLbl}>PRIMARY OBJECTIVE</Text>
            <View style={styles.chipRow}>
              {OBJECTIVES.map((obj) => (
                <TouchableOpacity
                  key={obj.id}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setDraft((d) => ({
                      ...d,
                      biometrics: { ...d.biometrics, objective: obj.id },
                    }));
                  }}
                  style={[
                    styles.chip,
                    draft.biometrics.objective === obj.id && styles.chipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      draft.biometrics.objective === obj.id && styles.chipTextActive,
                    ]}
                  >
                    {obj.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLbl}>BODY COMPOSITION TIER</Text>
            {BODY_TIERS.map((t) => {
              const active = draft.biometrics.bodyTier === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setDraft((d) => ({
                      ...d,
                      biometrics: { ...d.biometrics, bodyTier: t.id },
                    }));
                  }}
                  style={[styles.tierCard, active && styles.tierCardActive]}
                >
                  <Text style={styles.tierLabel}>{t.label}</Text>
                  <Text style={styles.tierSub}>{t.sub}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {step === 3 && (
        <View style={styles.section}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>TRAINING ACCESS (MULTI-SELECT)</Text>
            <Text style={styles.cardSub}>
              Select all facilities you use. Daily workouts blend them automatically.
            </Text>
            <View style={styles.facRow}>
              {(
                [
                  { id: 'GYM', label: 'Gym', Icon: Dumbbell },
                  { id: 'SWIMMING', label: 'Swimming', Icon: Waves },
                  { id: 'HOSTEL_ROOM', label: 'Hostel Room', Icon: Home },
                ] as const
              ).map(({ id, label, Icon }) => {
                const selected = draft.facilities.includes(id);
                return (
                  <TouchableOpacity
                    key={id}
                    onPress={() => toggleFacility(id)}
                    style={[styles.facCard, selected && styles.facCardActive]}
                  >
                    <Icon
                      size={22}
                      color={selected ? COLORS.cyberCyan : COLORS.textSecondary}
                    />
                    <Text style={styles.facLabel}>{label}</Text>
                    {selected && <Check size={14} color={COLORS.cyberCyan} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>VIT MESS CONFIGURATION</Text>
            <Text style={styles.fieldLbl}>HOSTEL BLOCK</Text>
            <View style={styles.chipRow}>
              {(['MH', 'LH'] as HostelBlock[]).map((b) => (
                <TouchableOpacity
                  key={b}
                  onPress={() => setDraft((d) => ({ ...d, hostelBlock: b }))}
                  style={[styles.chip, draft.hostelBlock === b && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      draft.hostelBlock === b && styles.chipTextActive,
                    ]}
                  >
                    {b === 'MH' ? "Men's Hostel (MH)" : "Ladies' Hostel (LH)"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLbl}>MESS CATEGORY</Text>
            <View style={styles.chipRow}>
              {(['VEG', 'NON_VEG', 'SPECIAL'] as MessCategory[]).map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setDraft((d) => ({ ...d, messCategory: c }))}
                  style={[styles.chip, draft.messCategory === c && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      draft.messCategory === c && styles.chipTextActive,
                    ]}
                  >
                    {c.replace('_', '-')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>ALTER EGO FORGE</Text>
            <Text style={styles.fieldLbl}>CODENAME</Text>
            <TextInput
              value={draft.alterEgo.codename}
              onChangeText={(v) =>
                setDraft((d) => ({ ...d, alterEgo: { ...d.alterEgo, codename: v } }))
              }
              style={styles.input}
            />
            <Text style={styles.fieldLbl}>ACTIVATION TRIGGER / TOTEM</Text>
            <TextInput
              value={draft.alterEgo.triggerTotem}
              onChangeText={(v) =>
                setDraft((d) => ({ ...d, alterEgo: { ...d.alterEgo, triggerTotem: v } }))
              }
              style={styles.input}
            />
            <Text style={styles.fieldLbl}>EXECUTION MANTRA</Text>
            <TextInput
              value={draft.alterEgo.mantra}
              onChangeText={(v) =>
                setDraft((d) => ({ ...d, alterEgo: { ...d.alterEgo, mantra: v } }))
              }
              style={styles.input}
            />
          </View>
        </View>
      )}

      {step === 4 && (
        <View style={styles.section}>
          <View style={styles.card}>
            <View style={styles.permHeader}>
              <MapPin size={22} color={COLORS.cyberCyan} />
              <Text style={styles.cardTitle}>CAMPUS TELEMETRY PERMISSIONS</Text>
            </View>
            <Text style={styles.cardSub}>
              LOCK-IN // OS uses motion sensors and GPS strictly on-device to count your daily VIT campus walks (Hostel → SJT → TT → PRP) and track outdoor run pace.
            </Text>
            <View style={styles.permList}>
              <View style={styles.permItem}>
                <ShieldCheck size={16} color={COLORS.cyberCyan} />
                <Text style={styles.permText}>
                  Motion Pedometer — Passive 8,500-step campus ring
                </Text>
              </View>
              <View style={styles.permItem}>
                <ShieldCheck size={16} color={COLORS.cyberCyan} />
                <Text style={styles.permText}>
                  Foreground GPS — Live Haversine distance & pace for runs
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={handleRequestPermsAndFinish}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>ALLOW TELEMETRY & LAUNCH OS</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => finishOnboarding({ location: false, sensors: false })}
              style={styles.outlineBtn}
            >
              <Text style={styles.outlineBtnText}>SKIP FOR NOW & LAUNCH</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Navigation Footer */}
      <View style={styles.navRow}>
        {step > 1 ? (
          <TouchableOpacity
            onPress={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
            style={styles.backBtn}
          >
            <Text style={styles.backBtnText}>BACK</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ flex: 1 }} />
        )}

        {step < 4 && (
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s));
            }}
            style={styles.nextBtn}
          >
            <Text style={styles.nextBtnText}>NEXT STEP</Text>
          </TouchableOpacity>
        )}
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
    padding: 16,
    paddingBottom: 40,
    gap: 12,
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  shortcutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  shortcutText: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  brand: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 4,
  },
  stepTitle: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 17,
    fontWeight: '800',
  },
  stepper: {
    flexDirection: 'row',
    gap: 6,
  },
  stepBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  section: {
    gap: 12,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    gap: 10,
  },
  cardTitle: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  cardSub: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  rowBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 8,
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
    gap: 8,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  outlineBtnText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  primaryBtn: {
    backgroundColor: COLORS.electricBlue,
    borderRadius: RADII.button,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipActive: {
    backgroundColor: COLORS.cyberCyanSoft,
    borderColor: COLORS.cyberCyan,
  },
  chipText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  chipTextActive: {
    color: COLORS.cyberCyan,
  },
  captchaBox: {
    gap: 8,
    marginTop: 4,
  },
  captchaImg: {
    height: 54,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  statusNote: {
    color: COLORS.cyberCyan,
    fontSize: 12,
    lineHeight: 17,
  },
  calRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  calDate: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
    width: 78,
  },
  calTitle: {
    color: COLORS.textPrimary,
    fontSize: 11,
    flex: 1,
  },
  calTag: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  summaryStrip: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryItem: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    alignItems: 'center',
  },
  summaryVal: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 15,
    fontWeight: '800',
  },
  summaryLbl: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 9,
    marginTop: 3,
  },
  fieldLbl: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
  },
  tierCard: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  tierCardActive: {
    borderColor: COLORS.cyberCyan,
    backgroundColor: COLORS.cyberCyanSoft,
  },
  tierLabel: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  tierSub: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  facRow: {
    flexDirection: 'row',
    gap: 8,
  },
  facCard: {
    flex: 1,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 6,
  },
  facCardActive: {
    borderColor: COLORS.cyberCyan,
    backgroundColor: COLORS.cyberCyanSoft,
  },
  facLabel: {
    color: COLORS.textPrimary,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  permHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  permList: {
    gap: 8,
    marginVertical: 4,
  },
  permItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  permText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    flex: 1,
  },
  navRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  backBtn: {
    flex: 1,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 13,
    alignItems: 'center',
  },
  backBtnText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
  },
  nextBtn: {
    flex: 1.5,
    backgroundColor: COLORS.electricBlue,
    borderRadius: RADII.button,
    paddingVertical: 13,
    alignItems: 'center',
  },
  nextBtnText: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
  },
});
