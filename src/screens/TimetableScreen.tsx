import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Calendar, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme';
import {
  DayKey,
  SaturdayDayOrder,
  TimetableSlot,
  UserProfile,
} from '../types';
import {
  analyzeDayGaps,
  generateBlendedWorkout,
  generateNightRevision,
  getDayClasses,
  getTodayDayKey,
  parsePastedVtopTimetable,
} from '../data/vitData';

interface TimetableScreenProps {
  profile: UserProfile;
  onChangeSaturdayOrder: (order: SaturdayDayOrder) => void;
  onAddClass: (slot: TimetableSlot) => void;
  onReplaceTimetable: (slots: TimetableSlot[]) => void;
  onRemoveClass: (id: string) => void;
}

const DAYS: DayKey[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAY_ORDERS: SaturdayDayOrder[] = ['OFF', 'MON', 'TUE', 'WED', 'THU', 'FRI'];

export const TimetableScreen: React.FC<TimetableScreenProps> = ({
  profile,
  onChangeSaturdayOrder,
  onAddClass,
  onReplaceTimetable,
  onRemoveClass,
}) => {
  const [selectedDay, setSelectedDay] = useState<DayKey>(getTodayDayKey());
  const [showCalendarPanel, setShowCalendarPanel] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showPastePanel, setShowPastePanel] = useState(false);
  const [pasteInput, setPasteInput] = useState('');
  const [pasteMsg, setPasteMsg] = useState<string | null>(null);

  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [venue, setVenue] = useState('SJT-304');
  const [startTime, setStartTime] = useState('11:00');
  const [endTime, setEndTime] = useState('11:50');
  const [slotType, setSlotType] = useState<'THEORY' | 'LAB'>('THEORY');

  const cardBorder = profile.alterEgo.awakened ? COLORS.awakenedBorder : COLORS.border;

  const dayClasses = useMemo(
    () => getDayClasses(profile.timetable, selectedDay, profile.saturdayDayOrder),
    [profile.timetable, selectedDay, profile.saturdayDayOrder]
  );
  const gap = useMemo(() => analyzeDayGaps(dayClasses), [dayClasses]);
  const dayWorkout = useMemo(
    () => generateBlendedWorkout(profile, selectedDay),
    [profile, selectedDay]
  );
  const dayRevisions = useMemo(
    () => generateNightRevision(profile, selectedDay),
    [profile, selectedDay]
  );

  const handleQuickAdd = () => {
    if (!courseCode.trim() || selectedDay === 'SAT') return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onAddClass({
      id: `tt-${Date.now()}`,
      day: selectedDay,
      courseCode: courseCode.trim().toUpperCase(),
      courseTitle: courseTitle.trim() || courseCode.trim().toUpperCase(),
      slotCode: slotType === 'LAB' ? 'L1+L2' : 'CUSTOM',
      venue: venue.trim() || 'SJT',
      startTime: startTime.trim() || '11:00',
      endTime: endTime.trim() || '11:50',
      type: slotType,
    });
    setCourseCode('');
    setCourseTitle('');
    setShowAddForm(false);
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* Clean Calendar-Style Horizontal Day Strip */}
      <View style={styles.dayStrip}>
        {DAYS.map((d) => {
          const count = getDayClasses(
            profile.timetable,
            d,
            profile.saturdayDayOrder
          ).length;
          const active = selectedDay === d;
          return (
            <TouchableOpacity
              key={d}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedDay(d);
              }}
              style={[styles.dayPill, active && styles.dayPillActive]}
            >
              <Text style={[styles.dayText, active && styles.dayTextActive]}>
                {d}
              </Text>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      count > 0
                        ? active
                          ? COLORS.void
                          : COLORS.cyberCyan
                        : 'transparent',
                  },
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Main Chronological Schedule */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <View style={styles.rowBetween}>
          <Text style={styles.title}>
            {selectedDay} Schedule
            {selectedDay === 'SAT' ? ` (${profile.saturdayDayOrder})` : ''}
          </Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TouchableOpacity
              onPress={() => setShowPastePanel((s) => !s)}
              style={styles.pillBtn}
            >
              <Text style={styles.pillBtnText}>Paste VTOP</Text>
            </TouchableOpacity>
            {selectedDay !== 'SAT' && (
              <TouchableOpacity
                onPress={() => setShowAddForm((s) => !s)}
                style={styles.pillBtn}
              >
                <Plus size={13} color={COLORS.cyberCyan} />
                <Text style={styles.pillBtnText}>Add</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {showPastePanel && (
          <View style={{ gap: 8, marginBottom: 4 }}>
            <TextInput
              value={pasteInput}
              onChangeText={setPasteInput}
              placeholder="Paste VTOP timetable here..."
              placeholderTextColor={COLORS.textMuted}
              multiline
              numberOfLines={4}
              style={[styles.input, { minHeight: 85, textAlignVertical: 'top' }]}
            />
            {pasteMsg && <Text style={{ color: COLORS.cyberCyan, fontSize: 11 }}>{pasteMsg}</Text>}
            <TouchableOpacity
              onPress={() => {
                const parsed = parsePastedVtopTimetable(pasteInput);
                if (parsed.length === 0) {
                  setPasteMsg('No VIT slots found. Copy the VTOP Time Table and paste again.');
                  return;
                }
                onReplaceTimetable(parsed);
                setPasteInput('');
                setShowPastePanel(false);
                setPasteMsg(null);
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }}
              style={styles.addBtn}
            >
              <Text style={styles.addBtnText}>Parse & Apply Timetable</Text>
            </TouchableOpacity>
          </View>
        )}

        {dayClasses.length === 0 ? (
          <Text style={styles.emptyText}>
            No classes on {selectedDay}. Great day for recovery or deep work.
          </Text>
        ) : (
          dayClasses.map((c) => (
            <View
              key={c.id}
              style={[
                styles.eventCard,
                {
                  borderLeftColor:
                    c.type === 'LAB' ? COLORS.cyberCyan : COLORS.electricBlue,
                },
              ]}
            >
              <View style={styles.timeCol}>
                <Text style={styles.timeText}>{c.startTime}</Text>
                <Text style={styles.timeSub}>{c.endTime}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.classTitle}>{c.courseTitle}</Text>
                <Text style={styles.classMeta}>
                  {c.courseCode} • {c.venue} • {c.type}
                </Text>
              </View>
              {selectedDay !== 'SAT' && (
                <TouchableOpacity
                  onPress={() => onRemoveClass(c.id)}
                  style={{ padding: 6 }}
                >
                  <Trash2 size={14} color={COLORS.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          ))
        )}

        {/* Compact Workout & Revision Summary */}
        <View style={styles.summaryBox}>
          <Text style={styles.summaryLine}>
            Workout Window: {gap.recommendedWindow} ({dayWorkout.exercises.length} drills)
          </Text>
          <Text style={styles.summarySub}>
            Night Revision: {dayRevisions.length} subject tasks queued
          </Text>
        </View>
      </View>

      {/* Expandable Add Class Form */}
      {showAddForm && selectedDay !== 'SAT' && (
        <View style={[styles.card, { borderColor: COLORS.cyberCyan }]}>
          <Text style={styles.cardHeader}>ADD CLASS TO {selectedDay}</Text>
          <View style={styles.rowInputs}>
            <TextInput
              value={courseCode}
              onChangeText={setCourseCode}
              placeholder="Code (BCSE302L)"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { flex: 1 }]}
            />
            <TextInput
              value={venue}
              onChangeText={setVenue}
              placeholder="Venue"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { width: 92 }]}
            />
          </View>
          <TextInput
            value={courseTitle}
            onChangeText={setCourseTitle}
            placeholder="Course Title"
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
          />
          <View style={styles.rowInputs}>
            <TextInput
              value={startTime}
              onChangeText={setStartTime}
              placeholder="09:00"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { flex: 1 }]}
            />
            <TextInput
              value={endTime}
              onChangeText={setEndTime}
              placeholder="09:50"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { flex: 1 }]}
            />
            <TouchableOpacity
              onPress={() => setSlotType((t) => (t === 'THEORY' ? 'LAB' : 'THEORY'))}
              style={styles.typeBtn}
            >
              <Text style={styles.typeBtnText}>{slotType}</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={handleQuickAdd} style={styles.addBtn}>
            <Text style={styles.addBtnText}>Save Class</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Collapsible Academic Calendar & Saturday Order */}
      <TouchableOpacity
        onPress={() => setShowCalendarPanel((s) => !s)}
        style={[styles.card, { borderColor: cardBorder }]}
      >
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
            <Calendar size={15} color={COLORS.cyberCyan} />
            <Text style={styles.cardHeader}>
              HOLIDAYS & SATURDAY ORDER ({profile.saturdayDayOrder})
            </Text>
          </View>
          {showCalendarPanel ? (
            <ChevronUp size={16} color={COLORS.textSecondary} />
          ) : (
            <ChevronDown size={16} color={COLORS.textSecondary} />
          )}
        </View>

        {showCalendarPanel && (
          <View style={{ gap: 10, marginTop: 4 }}>
            <View style={styles.chipRow}>
              {DAY_ORDERS.map((d) => {
                const active = profile.saturdayDayOrder === d;
                return (
                  <TouchableOpacity
                    key={d}
                    onPress={() => {
                      Haptics.selectionAsync();
                      onChangeSaturdayOrder(d);
                    }}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {d}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {profile.academicCalendar?.slice(0, 5).map((ev) => (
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
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.void },
  content: { paddingHorizontal: 14, paddingBottom: 28, gap: 12 },
  dayStrip: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 6,
    gap: 4,
  },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: RADII.input,
    gap: 4,
  },
  dayPillActive: { backgroundColor: COLORS.cyberCyan },
  dayText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '700' },
  dayTextActive: { color: COLORS.void, fontWeight: '800' },
  dot: { width: 5, height: 5, borderRadius: 3 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 15,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '700' },
  cardHeader: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  pillBtnText: { color: COLORS.cyberCyan, fontSize: 11, fontWeight: '700' },
  emptyText: { color: COLORS.textSecondary, fontSize: 13 },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderLeftWidth: 4,
    padding: 12,
    gap: 12,
  },
  timeCol: { width: 46 },
  timeText: { color: COLORS.textPrimary, fontFamily: FONTS.mono, fontSize: 12, fontWeight: '700' },
  timeSub: { color: COLORS.textMuted, fontFamily: FONTS.mono, fontSize: 10 },
  classTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700' },
  classMeta: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
  summaryBox: {
    backgroundColor: COLORS.void,
    borderRadius: RADII.input,
    padding: 11,
    gap: 3,
  },
  summaryLine: { color: COLORS.cyberCyan, fontSize: 12, fontWeight: '700' },
  summarySub: { color: COLORS.textSecondary, fontSize: 11 },
  rowInputs: { flexDirection: 'row', gap: 8 },
  input: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
    paddingHorizontal: 11,
    paddingVertical: 9,
    fontSize: 13,
  },
  typeBtn: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  typeBtnText: { color: COLORS.cyberCyan, fontSize: 11, fontWeight: '700' },
  addBtn: {
    backgroundColor: COLORS.cyberCyan,
    borderRadius: RADII.button,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addBtnText: { color: COLORS.void, fontSize: 13, fontWeight: '800' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  chipActive: { backgroundColor: COLORS.electricBlue },
  chipText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700' },
  chipTextActive: { color: COLORS.textPrimary },
  calRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  calDate: { color: COLORS.cyberCyan, fontFamily: FONTS.mono, fontSize: 10, width: 78 },
  calTitle: { color: COLORS.textPrimary, fontSize: 11, flex: 1 },
  calTag: { fontFamily: FONTS.mono, fontSize: 10, fontWeight: '800' },
});
