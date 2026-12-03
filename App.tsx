import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  initialWindowMetrics,
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import {
  Calendar,
  CheckSquare,
  Dumbbell,
  Timer,
  Utensils,
} from 'lucide-react-native';
import { COLORS, FONTS } from './src/theme';
import {
  ExerciseItem,
  HomeworkTask,
  SaturdayDayOrder,
  TabKey,
  TimetableSlot,
  TreatOption,
  UpdateState,
  UserProfile,
} from './src/types';
import {
  createDefaultProfile,
  generateBlendedWorkout,
  getTodayDayKey,
  getTodayIsoDate,
  MOCK_ACADEMIC_CALENDAR,
} from './src/data/vitData';
import {
  loadProfileLocally,
  saveProfileLocally,
  syncProfileToCloud,
} from './src/services/firebaseAuth';
import { subscribeCampusPedometer } from './src/services/sensors';
import { checkHybridUpdates } from './src/services/updateManager';
import { startBrownNoise, stopBrownNoise } from './src/services/focusAudio';
import { AlterEgoHeader } from './src/components/AlterEgoHeader';
import { UpdateBanner } from './src/components/UpdateBanner';
import { ExerciseDemoModal } from './src/components/ExerciseDemoModal';
import { RunTrackerModal } from './src/components/RunTrackerModal';
import { GmailAuthModal } from './src/components/GmailAuthModal';
import { GuideModal } from './src/components/GuideModal';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { TasksScreen } from './src/screens/TasksScreen';
import { TimetableScreen } from './src/screens/TimetableScreen';
import { MessScreen } from './src/screens/MessScreen';
import { LockInScreen } from './src/screens/LockInScreen';
import { TrainVtopScreen } from './src/screens/TrainVtopScreen';

const TABS: Array<{ key: TabKey; label: string; Icon: typeof CheckSquare }> = [
  { key: 'TASKS', label: 'TASKS', Icon: CheckSquare },
  { key: 'TIMETABLE', label: 'TIMETABLE', Icon: Calendar },
  { key: 'MESS', label: 'MESS', Icon: Utensils },
  { key: 'LOCK-IN', label: 'LOCK-IN', Icon: Timer },
  { key: 'TRAIN', label: 'TRAIN', Icon: Dumbbell },
];

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <View style={styles.loadingRoot}>
          <Text style={[styles.loadingText, { fontSize: 15, fontWeight: '800' }]}>
            LOCK-IN // OS RECOVERY
          </Text>
          <Text style={{ color: '#A1A1AA', fontSize: 12, textAlign: 'center', paddingHorizontal: 24 }}>
            {this.state.error.message}
          </Text>
          <TouchableOpacity
            onPress={() => this.setState({ error: null })}
            style={{
              backgroundColor: COLORS.cyberCyan,
              paddingHorizontal: 18,
              paddingVertical: 10,
              borderRadius: 12,
              marginTop: 8,
            }}
          >
            <Text style={{ color: COLORS.void, fontWeight: '800' }}>RETRY</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() => createDefaultProfile());
  const [activeTab, setActiveTab] = useState<TabKey>('TASKS');
  const [recalibrating, setRecalibrating] = useState(false);
  const [lockInSubject, setLockInSubject] = useState<string | null>(null);
  const [lockInMinutes, setLockInMinutes] = useState<number | null>(null);
  const [demoExercise, setDemoExercise] = useState<ExerciseItem | null>(null);
  const [runExercise, setRunExercise] = useState<ExerciseItem | null>(null);
  const [gmailModalOpen, setGmailModalOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [activeHomework, setActiveHomework] = useState<HomeworkTask | null>(null);
  const [updateState, setUpdateState] = useState<UpdateState>({
    otaAvailable: false,
    otaChecking: false,
    otaError: null,
    apkUpdateAvailable: false,
    latestApkVersion: null,
    apkUrl: null,
    apkReleaseNotes: null,
  });

  useEffect(() => {
    void (async () => {
      try {
        const saved = await loadProfileLocally();
        const today = getTodayIsoDate();
        if (!saved) {
          setProfile(createDefaultProfile());
        } else if (saved.lastActiveDate !== today) {
          setProfile({
            ...saved,
            academicCalendar: saved.academicCalendar ?? MOCK_ACADEMIC_CALENDAR,
            lastActiveDate: today,
            stepsToday: 0,
            stepRewardClaimedToday: false,
            completedExerciseIdsToday: [],
            workoutBonusClaimedToday: false,
            completedRevisionIdsToday: [],
            loggedMessSlotsToday: [],
            deepWorkMinutesToday: 0,
            deepWorkSessionsToday: 0,
          });
        } else {
          setProfile({
            ...saved,
            academicCalendar: saved.academicCalendar ?? MOCK_ACADEMIC_CALENDAR,
          });
        }
      } catch {
        setProfile(createDefaultProfile());
      }
    })();

    void checkHybridUpdates().then(setUpdateState).catch(() => {});
  }, []);

  const persistProfile = useCallback((updater: (prev: UserProfile) => UserProfile) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      void saveProfileLocally(next);
      return next;
    });
  }, []);

  // Passive Campus Pedometer subscription
  useEffect(() => {
    if (!profile?.onboarded || !profile.permissionsGranted.sensors) return;
    let lastDelta = 0;
    let unsub: (() => void) | null = null;
    void subscribeCampusPedometer((stepsSinceSub) => {
      const inc = Math.max(0, stepsSinceSub - lastDelta);
      lastDelta = stepsSinceSub;
      if (inc > 0) {
        persistProfile((prev) => {
          const stepsToday = prev.stepsToday + inc;
          const hitGoal = stepsToday >= prev.stepGoal && !prev.stepRewardClaimedToday;
          return {
            ...prev,
            stepsToday,
            stepRewardClaimedToday: prev.stepRewardClaimedToday || hitGoal,
            walletPoints: hitGoal ? prev.walletPoints + 20 : prev.walletPoints,
            walletTransactions: hitGoal
              ? [
                  {
                    id: `tx-step-${Date.now()}`,
                    label: '8,500 Campus Steps Goal',
                    delta: 20,
                    timestamp: getTodayIsoDate(),
                    category: 'EARN',
                  },
                  ...prev.walletTransactions,
                ]
              : prev.walletTransactions,
          };
        });
      }
    }).then((fn) => {
      unsub = fn;
    });

    return () => {
      unsub?.();
    };
  }, [profile?.onboarded, profile?.permissionsGranted.sensors, persistProfile]);

  const readinessScore = useMemo(() => {
    if (!profile) return 75;
    const stepRatio = Math.min(1, profile.stepsToday / profile.stepGoal);
    const workoutRatio = Math.min(1, profile.completedExerciseIdsToday.length / 4);
    const focusRatio = Math.min(1, profile.deepWorkSessionsToday / 2);
    const base = 45 + stepRatio * 20 + workoutRatio * 20 + focusRatio * 15;
    return Math.min(100, Math.round(base));
  }, [profile]);

  const handleToggleExercise = (ex: ExerciseItem) => {
    persistProfile((prev) => {
      const alreadyDone = prev.completedExerciseIdsToday.includes(ex.id);
      const nextCompleted = alreadyDone
        ? prev.completedExerciseIdsToday.filter((id) => id !== ex.id)
        : [...prev.completedExerciseIdsToday, ex.id];

      const todayWorkout = generateBlendedWorkout(prev, getTodayDayKey());
      const allDone = todayWorkout.exercises.every((item) =>
        nextCompleted.includes(item.id)
      );
      const claimWorkoutBonus = allDone && !prev.workoutBonusClaimedToday;

      return {
        ...prev,
        completedExerciseIdsToday: nextCompleted,
        xp: alreadyDone ? Math.max(0, prev.xp - ex.xp) : prev.xp + ex.xp,
        workoutBonusClaimedToday:
          prev.workoutBonusClaimedToday || claimWorkoutBonus,
        walletPoints: claimWorkoutBonus
          ? prev.walletPoints + 40
          : prev.walletPoints,
        walletTransactions: claimWorkoutBonus
          ? [
              {
                id: `tx-wk-${Date.now()}`,
                label: 'Daily Workout Protocol Completed',
                delta: 40,
                timestamp: getTodayIsoDate(),
                category: 'EARN',
              },
              ...prev.walletTransactions,
            ]
          : prev.walletTransactions,
      };
    });
  };

  const handleFinishRun = (exerciseId: string, distanceKm: number, addedSteps: number) => {
    persistProfile((prev) => {
      const alreadyDone = prev.completedExerciseIdsToday.includes(exerciseId);
      const nextCompleted = alreadyDone
        ? prev.completedExerciseIdsToday
        : [...prev.completedExerciseIdsToday, exerciseId];
      const nextSteps = prev.stepsToday + addedSteps;
      const hitSteps = nextSteps >= prev.stepGoal && !prev.stepRewardClaimedToday;
      const todayWorkout = generateBlendedWorkout(prev, getTodayDayKey());
      const allDone = todayWorkout.exercises.every((item) =>
        nextCompleted.includes(item.id)
      );
      const claimWorkoutBonus = allDone && !prev.workoutBonusClaimedToday;

      let extraPts = 0;
      const newTxs = [...prev.walletTransactions];
      if (hitSteps) {
        extraPts += 20;
        newTxs.unshift({
          id: `tx-step-${Date.now()}`,
          label: '8,500 Campus Steps Goal',
          delta: 20,
          timestamp: getTodayIsoDate(),
          category: 'EARN',
        });
      }
      if (claimWorkoutBonus) {
        extraPts += 40;
        newTxs.unshift({
          id: `tx-wk-${Date.now() + 1}`,
          label: 'Daily Workout Protocol Completed',
          delta: 40,
          timestamp: getTodayIsoDate(),
          category: 'EARN',
        });
      }

      return {
        ...prev,
        stepsToday: nextSteps,
        stepRewardClaimedToday: prev.stepRewardClaimedToday || hitSteps,
        completedExerciseIdsToday: nextCompleted,
        workoutBonusClaimedToday:
          prev.workoutBonusClaimedToday || claimWorkoutBonus,
        xp: alreadyDone ? prev.xp : prev.xp + Math.round(distanceKm * 40),
        walletPoints: prev.walletPoints + extraPts,
        walletTransactions: newTxs,
      };
    });
  };

  const handleToggleRevision = (revisionId: string) => {
    persistProfile((prev) => {
      const done = prev.completedRevisionIdsToday.includes(revisionId);
      return {
        ...prev,
        completedRevisionIdsToday: done
          ? prev.completedRevisionIdsToday.filter((id) => id !== revisionId)
          : [...prev.completedRevisionIdsToday, revisionId],
        xp: done ? Math.max(0, prev.xp - 20) : prev.xp + 20,
      };
    });
  };

  const handleCompleteLockIn = (minutes: number, subject: string) => {
    persistProfile((prev) => ({
      ...prev,
      deepWorkMinutesToday: prev.deepWorkMinutesToday + minutes,
      deepWorkSessionsToday: prev.deepWorkSessionsToday + 1,
      xp: prev.xp + 60,
      walletPoints: prev.walletPoints + 25,
      walletTransactions: [
        {
          id: `tx-lockin-${Date.now()}`,
          label: `Lock-In Block (${subject} • ${minutes}m)`,
          delta: 25,
          timestamp: getTodayIsoDate(),
          category: 'EARN',
        },
        ...prev.walletTransactions,
      ],
    }));
  };

  const handleLogMessMeal = (slot: string) => {
    persistProfile((prev) => {
      if (prev.loggedMessSlotsToday.includes(slot)) return prev;
      return {
        ...prev,
        loggedMessSlotsToday: [...prev.loggedMessSlotsToday, slot],
        walletPoints: prev.walletPoints + 10,
        walletTransactions: [
          {
            id: `tx-mess-${Date.now()}`,
            label: `Clean Mess Meal (${slot})`,
            delta: 10,
            timestamp: getTodayIsoDate(),
            category: 'EARN',
          },
          ...prev.walletTransactions,
        ],
      };
    });
  };

  const handleRedeemTreat = (treat: TreatOption) => {
    persistProfile((prev) => {
      if (prev.walletPoints < treat.cost) return prev;
      return {
        ...prev,
        walletPoints: prev.walletPoints - treat.cost,
        walletTransactions: [
          {
            id: `tx-treat-${Date.now()}`,
            label: `${treat.name} (${treat.outlet})`,
            delta: -treat.cost,
            timestamp: getTodayIsoDate(),
            category: 'SPEND',
          },
          ...prev.walletTransactions,
        ],
      };
    });
  };

  const handleResetWeekWallet = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    persistProfile((prev) => ({
      ...prev,
      walletPoints: 150,
      weekStartDate: getTodayIsoDate(),
      walletTransactions: [
        {
          id: `tx-reset-${Date.now()}`,
          label: 'Weekly Base Allowance Reset',
          delta: 150,
          timestamp: getTodayIsoDate(),
          category: 'BASE',
        },
      ],
    }));
  };

  const handleAddHomework = useCallback(
    (courseCode: string, note: string, endDate: string) => {
      if (!note.trim()) return;
      persistProfile((prev) => ({
        ...prev,
        homeworkList: [
          {
            id: `hw-${Date.now()}`,
            courseCode: courseCode.trim().toUpperCase(),
            note: note.trim(),
            endDate: endDate.trim(),
            completed: false,
          },
          ...(prev.homeworkList ?? []),
        ],
      }));
    },
    [persistProfile]
  );

  const handleToggleHomeworkDone = useCallback(
    (id: string) => {
      persistProfile((prev) => ({
        ...prev,
        homeworkList: (prev.homeworkList ?? []).map((hw) =>
          hw.id === id ? { ...hw, completed: !hw.completed } : hw
        ),
      }));
    },
    [persistProfile]
  );

  const handleDeleteHomework = useCallback(
    (id: string) => {
      persistProfile((prev) => ({
        ...prev,
        homeworkList: (prev.homeworkList ?? []).filter((hw) => hw.id !== id),
      }));
    },
    [persistProfile]
  );

  const handleStartHomeworkMode = useCallback(async (task: HomeworkTask) => {
    await startBrownNoise();
    setActiveHomework(task);
  }, []);

  const handleStopHomeworkMode = useCallback(async () => {
    await stopBrownNoise();
    setActiveHomework(null);
  }, []);

  const showOnboarding = !profile.onboarded || recalibrating;

  return (
    <AppErrorBoundary>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <StatusBar style="light" />

        <UpdateBanner updateState={updateState} />

        {showOnboarding ? (
          <OnboardingScreen
            profile={profile}
            onOpenGmailSync={() => setGmailModalOpen(true)}
            onOpenGuide={() => setGuideOpen(true)}
            onComplete={(next) => {
              setRecalibrating(false);
              setProfile(next);
              void syncProfileToCloud(next);
            }}
          />
        ) : (
          <View style={styles.shell}>
            <AlterEgoHeader
              profile={profile}
              readinessScore={readinessScore}
              onToggleAwaken={() =>
                persistProfile((prev) => ({
                  ...prev,
                  alterEgo: {
                    ...prev.alterEgo,
                    awakened: !prev.alterEgo.awakened,
                  },
                }))
              }
              onOpenGmailSync={() => setGmailModalOpen(true)}
              onOpenRecalibrate={() => setRecalibrating(true)}
              onOpenGuide={() => setGuideOpen(true)}
            />

            <View style={styles.screenArea}>
              {activeTab === 'TASKS' && (
                <TasksScreen
                  profile={profile}
                  activeHomework={activeHomework}
                  onAddHomework={handleAddHomework}
                  onToggleHomeworkDone={handleToggleHomeworkDone}
                  onDeleteHomework={handleDeleteHomework}
                  onStartHomeworkMode={handleStartHomeworkMode}
                  onStopHomeworkMode={handleStopHomeworkMode}
                  onToggleExercise={handleToggleExercise}
                  onOpenDemo={(ex) => setDemoExercise(ex)}
                  onOpenRunTracker={(ex) => setRunExercise(ex)}
                  onToggleRevision={handleToggleRevision}
                  onLaunchLockIn={(subject, minutes) => {
                    setLockInSubject(subject ?? null);
                    setLockInMinutes(minutes ?? null);
                    setActiveTab('LOCK-IN');
                  }}
                  onAddSimulatedSteps={() =>
                    persistProfile((prev) => {
                      const stepsToday = prev.stepsToday + 500;
                      const hit =
                        stepsToday >= prev.stepGoal && !prev.stepRewardClaimedToday;
                      return {
                        ...prev,
                        stepsToday,
                        stepRewardClaimedToday: prev.stepRewardClaimedToday || hit,
                        walletPoints: hit
                          ? prev.walletPoints + 20
                          : prev.walletPoints,
                        walletTransactions: hit
                          ? [
                              {
                                id: `tx-step-${Date.now()}`,
                                label: '8,500 Campus Steps Goal',
                                delta: 20,
                                timestamp: getTodayIsoDate(),
                                category: 'EARN',
                              },
                              ...prev.walletTransactions,
                            ]
                          : prev.walletTransactions,
                      };
                    })
                  }
                />
              )}

              {activeTab === 'TIMETABLE' && (
                <TimetableScreen
                  profile={profile}
                  onChangeSaturdayOrder={(order: SaturdayDayOrder) =>
                    persistProfile((prev) => ({
                      ...prev,
                      saturdayDayOrder: order,
                    }))
                  }
                  onAddClass={(slot: TimetableSlot) =>
                    persistProfile((prev) => ({
                      ...prev,
                      timetable: [...prev.timetable, slot],
                    }))
                  }
                  onReplaceTimetable={(slots: TimetableSlot[]) =>
                    persistProfile((prev) => ({
                      ...prev,
                      timetable: slots,
                    }))
                  }
                  onRemoveClass={(id: string) =>
                    persistProfile((prev) => ({
                      ...prev,
                      timetable: prev.timetable.filter((s) => s.id !== id),
                    }))
                  }
                />
              )}

              {activeTab === 'MESS' && (
                <MessScreen
                  profile={profile}
                  onLogMessMeal={handleLogMessMeal}
                  onRedeemTreat={handleRedeemTreat}
                  onResetWeekWallet={handleResetWeekWallet}
                />
              )}

              {activeTab === 'LOCK-IN' && (
                <LockInScreen
                  profile={profile}
                  initialSubject={lockInSubject}
                  initialMinutes={lockInMinutes}
                  onCompleteSession={handleCompleteLockIn}
                />
              )}

              {activeTab === 'TRAIN' && (
                <TrainVtopScreen
                  profile={profile}
                  onEditSetup={() => setRecalibrating(true)}
                  onToggleExercise={handleToggleExercise}
                  onOpenDemo={(ex) => setDemoExercise(ex)}
                  onOpenRunTracker={(ex) => setRunExercise(ex)}
                  onApplySyncedTimetable={(slots) =>
                    persistProfile((prev) => ({ ...prev, timetable: slots }))
                  }
                />
              )}
            </View>

            {/* Bottom 5-Tab Navigation */}
            <View style={styles.tabBar}>
              {TABS.map(({ key, label, Icon }) => {
                const active = activeTab === key;
                return (
                  <TouchableOpacity
                    key={key}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setActiveTab(key);
                    }}
                    style={styles.tabBtn}
                  >
                    <Icon
                      size={18}
                      color={active ? COLORS.cyberCyan : COLORS.textMuted}
                    />
                    <Text
                      style={[
                        styles.tabLabel,
                        active && { color: COLORS.cyberCyan },
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        <ExerciseDemoModal
          visible={Boolean(demoExercise)}
          exercise={demoExercise}
          onClose={() => setDemoExercise(null)}
        />

        <RunTrackerModal
          visible={Boolean(runExercise)}
          exercise={runExercise}
          weightKg={profile.biometrics.currentWeightKg}
          onClose={() => setRunExercise(null)}
          onFinishRun={handleFinishRun}
        />

        <GmailAuthModal
          visible={gmailModalOpen}
          profile={profile}
          onClose={() => setGmailModalOpen(false)}
          onUpdateProfile={(next) => {
            setProfile(next);
            void saveProfileLocally(next);
          }}
        />

        <GuideModal
          visible={guideOpen}
          onClose={() => setGuideOpen(false)}
        />
        </SafeAreaView>
      </SafeAreaProvider>
    </AppErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.void,
  },
  loadingRoot: {
    flex: 1,
    backgroundColor: COLORS.void,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 12,
    letterSpacing: 1,
  },
  shell: {
    flex: 1,
  },
  screenArea: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 9,
    fontWeight: '700',
  },
});
