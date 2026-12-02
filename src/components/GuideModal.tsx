import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BookOpen, X } from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme';

interface GuideModalProps {
  visible: boolean;
  onClose: () => void;
}

const GUIDE_SECTIONS = [
  {
    title: '1. Top Status Bar & Alter Ego',
    items: [
      'AWAKEN: Tap anytime to switch into high-focus mode (glows cyan across all cards).',
      'RDY %: Live Readiness Score combining your daily steps, completed workouts, and deep-work blocks.',
      'GMAIL & CALIBRATE: Link your Gmail for cloud backup, or tap CALIBRATE to re-open the 4-step setup & Alter Ego Forge.',
    ],
  },
  {
    title: '2. TASKS Tab (Daily Command)',
    items: [
      'Blended Workout: Auto-scheduled into your VIT timetable gaps. Tap any exercise to mark it done and earn XP (+40 Food PTS when all are done).',
      'Demo & GPS Run: Tap Demo for a 60fps 2D form guide (0.5x / 1.0x speed), or GPS Run to track live outdoor distance & pace.',
      'Night Revision & Homework: Tap 20M/25M to open the Revision Timer, or tap Homework to turn on calming Brown Noise while studying.',
      'Campus Pedometer: Tracks your daily 8,500-step walk across Hostel → SJT → TT → PRP (+20 Food PTS).',
    ],
  },
  {
    title: '3. TIMETABLE Tab',
    items: [
      'Tap MON–SAT at the top to view classes, your recommended workout window, and queued revision tasks.',
      'Use + Add Class to add extra slots, or expand Holidays & Saturday Order to check VIT day orders.',
    ],
  },
  {
    title: '4. MESS Tab & Food Treat Wallet',
    items: [
      'Regular VIT mess meals are 0 PTS (Free). Tap Log +10 PTS after eating a clean mess meal.',
      'Earn PTS from workouts (+40), Lock-In blocks (+25), and 8,500 steps (+20).',
      'Tap Withdraw on the wallet card to spend points guilt-free at Foodys, DC, or Night Canteen.',
    ],
  },
  {
    title: '5. LOCK-IN Tab (Focus & Revision Timer)',
    items: [
      'Switch between DEEP LOCK-IN (25m / 50m / 90m) and REVISION TIMER (15m / 20m / 30m / 45m).',
      'Load any subject from your Night Revision Queue, toggle Brown Noise audio, or enter fullscreen Tunnel Mode.',
    ],
  },
  {
    title: '6. TRAIN Tab & VTOP Sync',
    items: [
      'Drag the 3D physique hologram to inspect your target build, check off exercises, or edit setup.',
      'Sign in directly to VTOP (on Android) to sync your timetable, academic calendar, holidays, and Saturday day orders.',
    ],
  },
];

export const GuideModal: React.FC<GuideModalProps> = ({ visible, onClose }) => {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <BookOpen size={18} color={COLORS.cyberCyan} />
              <Text style={styles.title}>LOCK-IN // OS GUIDE</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Text style={styles.intro}>
              Everything you need to run your VIT schedule, workouts, mess nutrition, and study sessions in one place.
            </Text>

            {GUIDE_SECTIONS.map((sec) => (
              <View key={sec.title} style={styles.sectionBox}>
                <Text style={styles.secTitle}>{sec.title}</Text>
                {sec.items.map((line, i) => (
                  <Text key={i} style={styles.secLine}>
                    • {line}
                  </Text>
                ))}
              </View>
            ))}
          </ScrollView>

          <TouchableOpacity onPress={onClose} style={styles.doneBtn}>
            <Text style={styles.doneBtnText}>GOT IT</Text>
          </TouchableOpacity>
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
    maxHeight: '86%',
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
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  closeBtn: {
    padding: 4,
  },
  scrollContent: {
    gap: 10,
    paddingBottom: 6,
  },
  intro: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  sectionBox: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 6,
  },
  secTitle: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  secLine: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  doneBtn: {
    backgroundColor: COLORS.cyberCyan,
    borderRadius: RADII.button,
    paddingVertical: 12,
    alignItems: 'center',
  },
  doneBtnText: {
    color: COLORS.void,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
  },
});
