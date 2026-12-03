import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import {
  Calendar,
  CheckCircle2,
  Circle as CircleIcon,
  Footprints,
  Headphones,
  MapPin,
  Play,
  Timer,
  X,
  Zap,
} from 'lucide-react-native';
import { COLORS, FONTS, RADII, getHunterRank, getHunterRankColor } from '../theme';
import { ExerciseItem, UserProfile } from '../types';
import {
  generateBlendedWorkout,
  generateNightRevision,
  getTodayDayKey,
} from '../data/vitData';
import { AriseBannerSvg, ExerciseSvgIcon } from '../components/HologramPhysiqueViewer';

interface TasksScreenProps {
  profile: UserProfile;
  brownNoiseCourse: string | null;
  onToggleHomework: (courseCode: string) => void;
  onSaveHomework: (courseCode: string, note: string, endDate: string) => void;
  onToggleExercise: (exercise: ExerciseItem) => void;
  onOpenDemo: (exercise: ExerciseItem) => void;
  onOpenRunTracker: (exercise: ExerciseItem) => void;
  onToggleRevision: (revisionId: string) => void;
  onLaunchLockIn: (courseCode?: string, minutes?: number) => void;
  onAddSimulatedSteps: () => void;
}

export const TasksScreen: React.FC<TasksScreenProps> = ({
  profile,
  brownNoiseCourse,
  onToggleHomework,
  onSaveHomework,
  onToggleExercise,
  onOpenDemo,
  onOpenRunTracker,
  onToggleRevision,
  onLaunchLockIn,
  onAddSimulatedSteps,
}) => {
  const [editingHwCourse, setEditingHwCourse] = useState<string | null>(null);
  const [hwNoteInput, setHwNoteInput] = useState('');
  const [hwDateInput, setHwDateInput] = useState('');

  const todayKey = getTodayDayKey();
  const workout = useMemo(() => generateBlendedWorkout(profile, todayKey), [profile, todayKey]);
  const revisions = useMemo(() => generateNightRevision(profile, todayKey), [profile, todayKey]);

  const rank = getHunterRank(profile.xp);
  const rankColor = getHunterRankColor(rank);
  const awakened = profile.alterEgo.awakened;
  const cardBorder = awakened ? COLORS.awakenedBorder : COLORS.border;

  const stepPct = Math.min(1, profile.stepsToday / profile.stepGoal);
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - stepPct);
  const stepKm = (profile.stepsToday / 1310).toFixed(2);
  const stepKcal = Math.round(profile.stepsToday * 0.042);

  const landmark =
    profile.stepsToday >= 8500
      ? 'PRP → HOSTEL COMPLETE'
      : profile.stepsToday >= 5500
      ? 'TT → PRP SECTOR'
      : profile.stepsToday >= 2500
      ? 'SJT → TT SECTOR'
      : 'HOSTEL → SJT SECTOR';

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* Arise Alter Ego Hero Banner */}
      <View style={[styles.heroCard, { borderColor: cardBorder }]}>
        <View style={styles.heroTop}>
          <View style={[styles.rankBadge, { borderColor: rankColor }]}>
            <Text style={[styles.rankText, { color: rankColor }]}>{rank}</Text>
          </View>
          <Text style={styles.xpText}>{profile.xp} TOTAL XP</Text>
        </View>
        <Text style={styles.heroMantra}>“{profile.alterEgo.mantra}”</Text>
        <View style={styles.heroFooter}>
          <Text style={styles.totemText}>TRIGGER: {profile.alterEgo.triggerTotem}</Text>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              onLaunchLockIn();
            }}
            style={styles.quickLockBtn}
          >
            <Zap size={13} color={COLORS.void} />
            <Text style={styles.quickLockText}>LOCK IN</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Today's Auto-Scheduled Blended Workout */}
      <View style={styles.section}>
        <AriseBannerSvg
          theme={workout.bannerTheme}
          title={workout.title}
          subtitle={`${workout.scheduledWindow} • ${workout.summary}`}
        />

        {workout.exercises.map((ex) => {
          const done = profile.completedExerciseIdsToday.includes(ex.id);
          return (
            <View
              key={ex.id}
              style={[
                styles.exerciseCard,
                { borderColor: done ? COLORS.success : cardBorder },
              ]}
            >
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onToggleExercise(ex);
                }}
                style={styles.checkArea}
              >
                {done ? (
                  <CheckCircle2 size={22} color={COLORS.success} />
                ) : (
                  <CircleIcon size={22} color={COLORS.textMuted} />
                )}
              </TouchableOpacity>

              <ExerciseSvgIcon type={ex.animType} />

              <View style={styles.exBody}>
                <View style={styles.exTitleRow}>
                  <Text style={[styles.exName, done && styles.exNameDone]}>
                    {ex.name}
                  </Text>
                  <View style={styles.xpPill}>
                    <Text style={styles.xpPillText}>+{ex.xp} XP</Text>
                  </View>
                </View>
                <Text style={styles.exMeta}>
                  {ex.setsReps} • {ex.formCue}
                </Text>

                <View style={styles.exActions}>
                  <TouchableOpacity
                    onPress={() => {
                      Haptics.selectionAsync();
                      onOpenDemo(ex);
                    }}
                    style={styles.actionPill}
                  >
                    <Play size={11} color={COLORS.cyberCyan} />
                    <Text style={styles.actionPillText}>Demo</Text>
                  </TouchableOpacity>

                  {ex.isRun && (
                    <TouchableOpacity
                      onPress={() => {
                        Haptics.selectionAsync();
                        onOpenRunTracker(ex);
                      }}
                      style={[styles.actionPill, styles.gpsPill]}
                    >
                      <MapPin size={11} color={COLORS.void} />
                      <Text style={styles.gpsPillText}>GPS Run</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          );
        })}
      </View>

      {/* Night Revision Checklist */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <View style={styles.pedHeader}>
          <Text style={styles.cardHeader}>NIGHT REVISION ({todayKey})</Text>
          <Text style={styles.revWindowBadge}>
            {brownNoiseCourse ? `BROWN NOISE • ${brownNoiseCourse}` : '21:15 – 22:30 WINDOW'}
          </Text>
        </View>
        {revisions.map((rev) => {
          const hwActive = brownNoiseCourse === rev.courseCode;
          const savedHw = profile.homeworkByCourse?.[rev.courseCode];
          return (
            <View key={rev.id} style={styles.revRow}>
              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync();
                  onToggleRevision(rev.id);
                }}
                style={styles.revLeft}
              >
                {rev.completed ? (
                  <CheckCircle2 size={19} color={COLORS.success} />
                ) : (
                  <CircleIcon size={19} color={COLORS.textMuted} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.revCode, rev.completed && styles.exNameDone]}>
                    {rev.courseCode} • {rev.estimatedMinutes} min timer
                  </Text>
                  <Text style={styles.revPrompt}>{rev.prompt}</Text>
                  {savedHw?.note ? (
                    <Text style={styles.hwSavedText}>
                      HW: {savedHw.note} {savedHw.endDate ? `• Due ${savedHw.endDate}` : ''}
                    </Text>
                  ) : null}
                </View>
              </TouchableOpacity>

              <View style={styles.revBtnsCol}>
                <TouchableOpacity
                  onPress={() => onLaunchLockIn(rev.courseCode, rev.estimatedMinutes)}
                  style={styles.miniLockBtn}
                >
                  <Timer size={12} color={COLORS.cyberCyan} />
                  <Text style={styles.miniLockText}>{rev.estimatedMinutes}M</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    onToggleHomework(rev.courseCode);
                  }}
                  style={[
                    styles.miniLockBtn,
                    hwActive && { backgroundColor: COLORS.cyberCyan, borderColor: COLORS.cyberCyan },
                  ]}
                >
                  <Headphones size={12} color={hwActive ? COLORS.void : COLORS.electricBlue} />
                  <Text style={[styles.miniLockText, hwActive && { color: COLORS.void }]}>
                    {hwActive ? 'HW ON' : 'Noise'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    Haptics.selectionAsync();
                    setEditingHwCourse(rev.courseCode);
                    setHwNoteInput(savedHw?.note ?? '');
                    setHwDateInput(savedHw?.endDate ?? new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10));
                  }}
                  style={styles.miniLockBtn}
                >
                  <Calendar size={11} color={COLORS.textSecondary} />
                  <Text style={styles.miniLockText}>{savedHw?.note ? 'Edit HW' : 'Add HW'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>

      {/* Nothing-Style Dot-Matrix Campus Pedometer */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <View style={styles.pedHeader}>
          <View style={styles.pedTitleRow}>
            <Footprints size={16} color={COLORS.cyberCyan} />
            <Text style={styles.cardHeader}>CAMPUS PEDOMETER // 8,500 GOAL</Text>
          </View>
          <TouchableOpacity onPress={onAddSimulatedSteps} style={styles.simStepBtn}>
            <Text style={styles.simStepText}>+500 STEPS</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.pedBody}>
          <View style={styles.ringWrap}>
            <Svg width={104} height={104} viewBox="0 0 104 104">
              <Circle
                cx="52"
                cy="52"
                r={ringRadius}
                stroke={COLORS.elevated}
                strokeWidth="8"
                fill="none"
              />
              <G transform="rotate(-90 52 52)">
                <Circle
                  cx="52"
                  cy="52"
                  r={ringRadius}
                  stroke={profile.stepsToday >= profile.stepGoal ? COLORS.success : COLORS.cyberCyan}
                  strokeWidth="8"
                  strokeDasharray={`${ringCircumference} ${ringCircumference}`}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                  fill="none"
                />
              </G>
            </Svg>
            <View style={styles.ringCenter}>
              <Text style={styles.ringSteps}>{profile.stepsToday}</Text>
              <Text style={styles.ringSub}>STEPS</Text>
            </View>
          </View>

          <View style={styles.pedStats}>
            <Text style={styles.landmarkText}>{landmark}</Text>
            <Text style={styles.pedStatLine}>{stepKm} km walked today</Text>
            <Text style={styles.pedStatLine}>{stepKcal} kcal active burn</Text>
            <Text style={styles.pedBonus}>
              {profile.stepRewardClaimedToday
                ? '✓ +20 PTS Step Goal Claimed'
                : 'Reach 8,500 steps for +20 Food PTS'}
            </Text>
          </View>
        </View>
      </View>

      {/* Homework & End Date Editor Modal */}
      <Modal
        visible={Boolean(editingHwCourse)}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingHwCourse(null)}
      >
        <View style={styles.hwBackdrop}>
          <View style={styles.hwModal}>
            <View style={styles.pedHeader}>
              <Text style={styles.cardHeader}>
                HOMEWORK // {editingHwCourse}
              </Text>
              <TouchableOpacity onPress={() => setEditingHwCourse(null)}>
                <X size={18} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            <TextInput
              value={hwNoteInput}
              onChangeText={setHwNoteInput}
              placeholder="Today's homework (e.g. Finish Lab 3 & Q1-Q5)"
              placeholderTextColor={COLORS.textMuted}
              style={styles.hwInput}
            />
            <TextInput
              value={hwDateInput}
              onChangeText={setHwDateInput}
              placeholder="End date (YYYY-MM-DD, e.g. 2026-12-06)"
              placeholderTextColor={COLORS.textMuted}
              style={styles.hwInput}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity
                onPress={() => {
                  if (editingHwCourse) {
                    onSaveHomework(editingHwCourse, '', '');
                  }
                  setEditingHwCourse(null);
                }}
                style={styles.hwClearBtn}
              >
                <Text style={styles.hwClearText}>CLEAR</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  if (editingHwCourse) {
                    onSaveHomework(editingHwCourse, hwNoteInput.trim(), hwDateInput.trim());
                  }
                  setEditingHwCourse(null);
                }}
                style={styles.hwSaveBtn}
              >
                <Text style={styles.hwSaveText}>SAVE HOMEWORK</Text>
              </TouchableOpacity>
            </View>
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
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.cardLg,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rankBadge: {
    borderWidth: 1,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: COLORS.elevated,
  },
  rankText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
  },
  xpText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  heroMantra: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  totemText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 10,
    flex: 1,
  },
  quickLockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.cyberCyan,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  quickLockText: {
    color: COLORS.void,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
  },
  section: {
    gap: 8,
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  checkArea: {
    padding: 2,
  },
  exBody: {
    flex: 1,
    gap: 4,
  },
  exTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  exName: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  exNameDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  xpPill: {
    backgroundColor: COLORS.electricBlueSoft,
    borderRadius: RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  xpPillText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  exMeta: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  exActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  actionPill: {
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
  actionPillText: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  gpsPill: {
    backgroundColor: COLORS.cyberCyan,
    borderColor: COLORS.cyberCyan,
  },
  gpsPillText: {
    color: COLORS.void,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cardHeader: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  revRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    padding: 10,
    gap: 8,
  },
  revLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  revCode: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  revPrompt: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  miniLockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  miniLockText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  revWindowBadge: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  revBtnsCol: {
    gap: 5,
    alignItems: 'flex-end',
  },
  hwSavedText: {
    color: COLORS.cyberCyan,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  hwBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    padding: 20,
  },
  hwModal: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    padding: 16,
    gap: 10,
  },
  hwInput: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  hwClearBtn: {
    flex: 1,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.button,
    paddingVertical: 11,
    alignItems: 'center',
  },
  hwClearText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  hwSaveBtn: {
    flex: 2,
    backgroundColor: COLORS.cyberCyan,
    borderRadius: RADII.button,
    paddingVertical: 11,
    alignItems: 'center',
  },
  hwSaveText: {
    color: COLORS.void,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
  },
  pedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  simStepBtn: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  simStepText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 9,
    fontWeight: '700',
  },
  pedBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  ringWrap: {
    width: 104,
    height: 104,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  ringSteps: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 16,
    fontWeight: '800',
  },
  ringSub: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 9,
  },
  pedStats: {
    flex: 1,
    gap: 4,
  },
  landmarkText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
  },
  pedStatLine: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  pedBonus: {
    color: COLORS.success,
    fontFamily: FONTS.mono,
    fontSize: 10,
    marginTop: 2,
  },
});
