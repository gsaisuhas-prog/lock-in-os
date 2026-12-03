import React, { useEffect, useMemo, useState } from 'react';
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
  BookOpen,
  CheckCircle2,
  Circle as CircleIcon,
  Footprints,
  Headphones,
  MapPin,
  Play,
  Plus,
  Square,
  Timer,
  Trash2,
  X,
  Zap,
} from 'lucide-react-native';
import { COLORS, FONTS, RADII, getHunterRank, getHunterRankColor } from '../theme';
import { ExerciseItem, HomeworkTask, UserProfile } from '../types';
import {
  generateBlendedWorkout,
  generateNightRevision,
  getTodayDayKey,
} from '../data/vitData';
import { AriseBannerSvg, ExerciseSvgIcon } from '../components/HologramPhysiqueViewer';

interface TasksScreenProps {
  profile: UserProfile;
  activeHomework: HomeworkTask | null;
  onAddHomework: (courseCode: string, note: string, endDate: string) => void;
  onToggleHomeworkDone: (id: string) => void;
  onDeleteHomework: (id: string) => void;
  onStartHomeworkMode: (task: HomeworkTask) => void;
  onStopHomeworkMode: () => void;
  onToggleExercise: (exercise: ExerciseItem) => void;
  onOpenDemo: (exercise: ExerciseItem) => void;
  onOpenRunTracker: (exercise: ExerciseItem) => void;
  onToggleRevision: (revisionId: string) => void;
  onLaunchLockIn: (courseCode?: string, minutes?: number) => void;
  onAddSimulatedSteps: () => void;
}

export const TasksScreen: React.FC<TasksScreenProps> = ({
  profile,
  activeHomework,
  onAddHomework,
  onToggleHomeworkDone,
  onDeleteHomework,
  onStartHomeworkMode,
  onStopHomeworkMode,
  onToggleExercise,
  onOpenDemo,
  onOpenRunTracker,
  onToggleRevision,
  onLaunchLockIn,
  onAddSimulatedSteps,
}) => {
  const subjects = useMemo(() => {
    const unique = Array.from(new Set(profile.timetable.map((t) => t.courseCode)));
    return unique.length > 0 ? unique : ['BACSE104', 'BAITE101', 'BAMAT207'];
  }, [profile.timetable]);

  const [addHwOpen, setAddHwOpen] = useState(false);
  const [hwSubject, setHwSubject] = useState(subjects[0]);
  const [hwNoteInput, setHwNoteInput] = useState('');
  const [hwDateInput, setHwDateInput] = useState(
    new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)
  );
  const [hwElapsedSec, setHwElapsedSec] = useState(0);

  useEffect(() => {
    if (!activeHomework) {
      setHwElapsedSec(0);
      return;
    }
    const id = setInterval(() => setHwElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [activeHomework]);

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
          <Text style={styles.revWindowBadge}>21:15 – 22:30 WINDOW</Text>
        </View>
        {revisions.map((rev) => (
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
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onLaunchLockIn(rev.courseCode, rev.estimatedMinutes)}
              style={styles.miniLockBtn}
            >
              <Timer size={12} color={COLORS.cyberCyan} />
              <Text style={styles.miniLockText}>{rev.estimatedMinutes}M</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Homework Checklist & Focus Mode */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <View style={styles.pedHeader}>
          <View style={styles.pedTitleRow}>
            <BookOpen size={15} color={COLORS.cyberCyan} />
            <Text style={styles.cardHeader}>HOMEWORK CHECKLIST</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              setHwSubject(subjects[0]);
              setAddHwOpen(true);
            }}
            style={styles.hwAddPill}
          >
            <Plus size={12} color={COLORS.void} />
            <Text style={styles.hwAddPillText}>Homework</Text>
          </TouchableOpacity>
        </View>

        {(profile.homeworkList ?? []).length === 0 ? (
          <Text style={styles.revPrompt}>
            No homework added yet. Tap + Homework to add an assignment for any subject and launch Homework Mode with focus music.
          </Text>
        ) : (
          (profile.homeworkList ?? []).map((hw) => (
            <View key={hw.id} style={styles.revRow}>
              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync();
                  onToggleHomeworkDone(hw.id);
                }}
                style={styles.revLeft}
              >
                {hw.completed ? (
                  <CheckCircle2 size={19} color={COLORS.success} />
                ) : (
                  <CircleIcon size={19} color={COLORS.textMuted} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.revCode, hw.completed && styles.exNameDone]}>
                    {hw.courseCode} {hw.endDate ? `• Due ${hw.endDate}` : ''}
                  </Text>
                  <Text style={[styles.revPrompt, hw.completed && styles.exNameDone]}>
                    {hw.note}
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    onStartHomeworkMode(hw);
                  }}
                  style={[styles.miniLockBtn, { borderColor: COLORS.cyberCyan }]}
                >
                  <Headphones size={12} color={COLORS.cyberCyan} />
                  <Text style={styles.miniLockText}>Lock In</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onDeleteHomework(hw.id)}
                  style={{ padding: 4 }}
                >
                  <Trash2 size={14} color={COLORS.textMuted} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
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

      {/* Add Homework Modal */}
      <Modal
        visible={addHwOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAddHwOpen(false)}
      >
        <View style={styles.hwBackdrop}>
          <View style={styles.hwModal}>
            <View style={styles.pedHeader}>
              <Text style={styles.cardHeader}>ADD HOMEWORK</Text>
              <TouchableOpacity onPress={() => setAddHwOpen(false)}>
                <X size={18} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {subjects.map((sub) => (
                <TouchableOpacity
                  key={sub}
                  onPress={() => setHwSubject(sub)}
                  style={[
                    styles.hwSubjChip,
                    hwSubject === sub && { backgroundColor: COLORS.cyberCyanSoft, borderColor: COLORS.cyberCyan },
                  ]}
                >
                  <Text
                    style={[
                      styles.miniLockText,
                      { color: hwSubject === sub ? COLORS.cyberCyan : COLORS.textSecondary },
                    ]}
                  >
                    {sub}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              value={hwSubject}
              onChangeText={setHwSubject}
              placeholder="Subject code (e.g. BACSE104)"
              placeholderTextColor={COLORS.textMuted}
              style={styles.hwInput}
            />
            <TextInput
              value={hwNoteInput}
              onChangeText={setHwNoteInput}
              placeholder="Homework task (e.g. Lab 3 & Q1-Q5)"
              placeholderTextColor={COLORS.textMuted}
              style={styles.hwInput}
            />
            <TextInput
              value={hwDateInput}
              onChangeText={setHwDateInput}
              placeholder="End date (YYYY-MM-DD)"
              placeholderTextColor={COLORS.textMuted}
              style={styles.hwInput}
            />
            <TouchableOpacity
              onPress={() => {
                if (!hwNoteInput.trim()) return;
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                onAddHomework(hwSubject, hwNoteInput, hwDateInput);
                setHwNoteInput('');
                setAddHwOpen(false);
              }}
              style={styles.hwSaveBtn}
            >
              <Text style={styles.hwSaveText}>ADD TO CHECKLIST</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Active Homework Lock-In Mode Modal */}
      <Modal
        visible={Boolean(activeHomework)}
        animationType="fade"
        onRequestClose={onStopHomeworkMode}
      >
        <View style={styles.hwModeRoot}>
          <Text style={styles.hwModeTag}>HOMEWORK MODE // BROWN NOISE ACTIVE</Text>
          <Text style={styles.hwModeSubj}>{activeHomework?.courseCode}</Text>
          <Text style={styles.hwModeNote}>{activeHomework?.note}</Text>
          {activeHomework?.endDate ? (
            <Text style={styles.hwModeDue}>Due {activeHomework.endDate}</Text>
          ) : null}

          <View style={styles.hwTimerBox}>
            <Text style={styles.hwTimerDigits}>
              {String(Math.floor(hwElapsedSec / 60)).padStart(2, '0')}:
              {String(hwElapsedSec % 60).padStart(2, '0')}
            </Text>
            <Text style={styles.hwTimerSub}>FOCUS MUSIC PLAYING</Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
            <TouchableOpacity
              onPress={() => {
                if (activeHomework && !activeHomework.completed) {
                  onToggleHomeworkDone(activeHomework.id);
                }
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                onStopHomeworkMode();
              }}
              style={styles.hwModeDoneBtn}
            >
              <CheckCircle2 size={16} color={COLORS.void} />
              <Text style={styles.hwSaveText}>DONE & STOP</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                onStopHomeworkMode();
              }}
              style={styles.hwModeStopBtn}
            >
              <Square size={15} color={COLORS.textPrimary} />
              <Text style={styles.hwClearText}>STOP</Text>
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
    backgroundColor: 'rgba(0,0,0,0.88)',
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
    backgroundColor: COLORS.cyberCyan,
    borderRadius: RADII.button,
    paddingVertical: 12,
    alignItems: 'center',
  },
  hwSaveText: {
    color: COLORS.void,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
  },
  hwAddPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.cyberCyan,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  hwAddPillText: {
    color: COLORS.void,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  hwSubjChip: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  hwModeRoot: {
    flex: 1,
    backgroundColor: COLORS.void,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  hwModeTag: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  hwModeSubj: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 28,
    fontWeight: '800',
  },
  hwModeNote: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  hwModeDue: {
    color: COLORS.warning,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
  },
  hwTimerBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.cardLg,
    borderWidth: 1,
    borderColor: COLORS.cyberCyan,
    paddingHorizontal: 36,
    paddingVertical: 24,
    alignItems: 'center',
    marginVertical: 10,
  },
  hwTimerDigits: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 42,
    fontWeight: '800',
  },
  hwTimerSub: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 10,
    marginTop: 6,
  },
  hwModeDoneBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.cyberCyan,
    borderRadius: RADII.button,
    paddingVertical: 14,
  },
  hwModeStopBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingVertical: 14,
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
