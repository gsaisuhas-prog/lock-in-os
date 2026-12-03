export type DayKey = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT';
export type SaturdayDayOrder = 'OFF' | 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI';
export type TabKey = 'TASKS' | 'TIMETABLE' | 'MESS' | 'LOCK-IN' | 'TRAIN';

export type PrimaryObjective = 'LEAN_CUT' | 'MUSCLE_GAIN' | 'ENDURANCE';
export type BodyCompositionTier =
  | 'LEAN_SLIM'
  | 'ATHLETIC_BALANCED'
  | 'SKINNY_FAT_RECOMP'
  | 'HIGHER_BF_BROAD';

export type TrainingFacility = 'GYM' | 'SWIMMING' | 'HOSTEL_ROOM';
export type HostelBlock = 'MH' | 'LH';
export type MessCategory = 'VEG' | 'NON_VEG' | 'SPECIAL';

export interface TimetableSlot {
  id: string;
  day: 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI';
  courseCode: string;
  courseTitle: string;
  slotCode: string;
  venue: string;
  startTime: string; // HH:MM 24h
  endTime: string;   // HH:MM 24h
  type: 'THEORY' | 'LAB';
}

export interface AcademicCalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD or readable date
  title: string;
  type: 'HOLIDAY' | 'DAY_ORDER' | 'EXAM' | 'INSTRUCTIONAL';
  dayOrder?: SaturdayDayOrder;
}

export interface DayGapAnalysis {
  hasOpenMorning: boolean;
  middayGapMinutes: number;
  middayGapWindow: string | null;
  isBusyLabDay: boolean;
  recommendedWindow: string;
}

export type ExerciseAnimType =
  | 'SQUAT'
  | 'PUSHUP'
  | 'PLANK'
  | 'RUN'
  | 'SWIM'
  | 'ROW'
  | 'PRESS'
  | 'LUNGE'
  | 'JUMPING_JACK';

export interface ExerciseItem {
  id: string;
  name: string;
  facility: TrainingFacility | 'CARDIO';
  setsReps: string;
  xp: number;
  formCue: string;
  steps: [string, string, string];
  animType: ExerciseAnimType;
  isRun?: boolean;
  targetKm?: number;
}

export interface WorkoutPlan {
  title: string;
  bannerTheme: 'GYM' | 'SWIMMING' | 'HOSTEL' | 'AWAKENED';
  scheduledWindow: string;
  summary: string;
  exercises: ExerciseItem[];
}

export interface RevisionTask {
  id: string;
  courseCode: string;
  courseTitle: string;
  prompt: string;
  estimatedMinutes: number;
  completed: boolean;
}

export interface HomeworkTask {
  id: string;
  courseCode: string;
  note: string;
  endDate: string;
  completed: boolean;
}

export interface WalletTransaction {
  id: string;
  label: string;
  delta: number;
  timestamp: string;
  category: 'EARN' | 'SPEND' | 'BASE';
}

export interface TreatOption {
  id: string;
  name: string;
  outlet: 'Foodys' | 'DC' | 'Night Canteen';
  cost: number;
  note: string;
}

export interface MessMeal {
  slot: 'BREAKFAST' | 'LUNCH' | 'SNACKS' | 'DINNER';
  timingMH: string;
  timingLH: string;
  weekendBreakfast: string;
  items: string[];
  bestPick: string;
  watchOut: string;
}

export interface AlterEgoConfig {
  codename: string;
  triggerTotem: string;
  mantra: string;
  awakened: boolean;
}

export interface BiometricProfile {
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  objective: PrimaryObjective;
  bodyTier: BodyCompositionTier;
}

export interface UserProfile {
  onboarded: boolean;
  studentName?: string;
  gmail: string | null;
  alterEgo: AlterEgoConfig;
  biometrics: BiometricProfile;
  facilities: TrainingFacility[];
  hostelBlock: HostelBlock;
  messCategory: MessCategory;
  saturdayDayOrder: SaturdayDayOrder;
  timetable: TimetableSlot[];
  academicCalendar: AcademicCalendarEvent[];
  xp: number;
  streakDays: number;
  stepsToday: number;
  stepGoal: number;
  stepRewardClaimedToday: boolean;
  completedExerciseIdsToday: string[];
  workoutBonusClaimedToday: boolean;
  completedRevisionIdsToday: string[];
  homeworkList?: HomeworkTask[];
  loggedMessSlotsToday: string[];
  walletPoints: number;
  walletTransactions: WalletTransaction[];
  deepWorkMinutesToday: number;
  deepWorkSessionsToday: number;
  permissionsGranted: {
    location: boolean;
    sensors: boolean;
  };
  lastActiveDate: string;
  weekStartDate: string;
}

export interface UpdateState {
  otaAvailable: boolean;
  otaChecking: boolean;
  otaError: string | null;
  apkUpdateAvailable: boolean;
  latestApkVersion: string | null;
  apkUrl: string | null;
  apkReleaseNotes: string | null;
}

export interface VtopCaptchaSession {
  jsessionId: string;
  csrfToken: string;
  captchaBase64: string;
}
