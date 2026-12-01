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
import { Calendar, Plus, Trash2 } from 'lucide-react-native';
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
} from '../data/vitData';

interface TimetableScreenProps {
  profile: UserProfile;
  onChangeSaturdayOrder: (order: SaturdayDayOrder) => void;
  onAddClass: (slot: TimetableSlot) => void;
  onRemoveClass: (id: string) => void;
}

const DAYS: DayKey[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAY_ORDERS: SaturdayDayOrder[] = ['OFF', 'MON', 'TUE', 'WED', 'THU', 'FRI'];

export const TimetableScreen: React.FC<TimetableScreenProps> = ({
  profile,
  onChangeSaturdayOrder,
  onAddClass,
  onRemoveClass,
}) => {
  const [selectedDay, setSelectedDay] = useState<DayKey>(getTodayDayKey());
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
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* Saturday Day Order Picker */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <View style={styles.rowHeader}>
          <Calendar size={15} color={COLORS.cyberCyan} />
          <Text style={styles.cardHeader}>VIT SATURDAY DAY ORDER</Text>
        </View>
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
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {d}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {profile.academicCalendar?.length > 0 && (
          <View style={styles.calList}>
            <Text style={styles.autoLabel}>ACADEMIC CALENDAR & HOLIDAYS</Text>
            {profile.academicCalendar.slice(0, 5).map((ev) => (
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
      </View>

      {/* 6-Day Weekly Grid (MON-SAT) */}
      <View style={styles.grid}>
        {DAYS.map((d) => {
          const classes = getDayClasses(
            profile.timetable,
            d,
            profile.saturdayDayOrder
          );
          const wk = generateBlendedWorkout(profile, d);
          const rv = generateNightRevision(profile, d);
          const active = selectedDay === d;

          return (
            <TouchableOpacity
              key={d}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedDay(d);
              }}
              style={[
                styles.gridCell,
                { borderColor: active ? COLORS.cyberCyan : cardBorder },
                active && styles.gridCellActive,
              ]}
            >
              <Text style={styles.gridDay}>{d}</Text>
              <Text style={styles.gridStat}>{classes.length} CLS</Text>
              <Text style={styles.gridSub} numberOfLines={1}>
                {wk.scheduledWindow.split(' ')[0]}
              </Text>
              <Text style={styles.gridRev}>{rv.length} REV</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Detailed Chronological Day Timeline */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <Text style={styles.cardHeader}>
          {selectedDay} CHRONOLOGICAL TIMELINE
          {selectedDay === 'SAT' ? ` (ORDER: ${profile.saturdayDayOrder})` : ''}
        </Text>
        <Text style={styles.gapNote}>
          Auto-Workout Window: {gap.recommendedWindow}
          {gap.isBusyLabDay ? ' • Busy Lab Day' : ''}
        </Text>

        {dayClasses.length === 0 ? (
          <Text style={styles.emptyText}>
            No scheduled VIT classes on {selectedDay}. Open recovery & deep-work day.
          </Text>
        ) : (
          dayClasses.map((c) => (
            <View key={c.id} style={styles.timelineItem}>
              <View style={styles.timeCol}>
                <Text style={styles.timeText}>{c.startTime}</Text>
                <Text style={styles.timeSub}>{c.endTime}</Text>
              </View>
              <View style={styles.classBody}>
                <Text style={styles.classCode}>
                  {c.courseCode} • {c.slotCode} ({c.type})
                </Text>
                <Text style={styles.classTitle}>{c.courseTitle}</Text>
                <Text style={styles.classVenue}>{c.venue}</Text>
              </View>
              {selectedDay !== 'SAT' && (
                <TouchableOpacity
                  onPress={() => onRemoveClass(c.id)}
                  style={styles.delBtn}
                >
                  <Trash2 size={14} color={COLORS.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          ))
        )}

        <View style={styles.autoBlock}>
          <Text style={styles.autoLabel}>AUTO-SCHEDULED WORKOUT</Text>
          <Text style={styles.autoText}>
            {dayWorkout.scheduledWindow} — {dayWorkout.title} ({dayWorkout.exercises.length} drills)
          </Text>
        </View>

        <View style={styles.autoBlock}>
          <Text style={styles.autoLabel}>NIGHT REVISION ({dayRevisions.length} TASKS)</Text>
          {dayRevisions.map((r) => (
            <Text key={r.id} style={styles.autoSub}>
              • {r.courseCode}: {r.prompt}
            </Text>
          ))}
        </View>
      </View>

      {/* Quick Add Class Form */}
      {selectedDay !== 'SAT' && (
        <View style={[styles.card, { borderColor: cardBorder }]}>
          <Text style={styles.cardHeader}>QUICK ADD CLASS ({selectedDay})</Text>
          <View style={styles.rowInputs}>
            <TextInput
              value={courseCode}
              onChangeText={setCourseCode}
              placeholder="Course Code (BCSE302L)"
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
            <Plus size={15} color={COLORS.void} />
            <Text style={styles.addBtnText}>ADD TO {selectedDay}</Text>
          </TouchableOpacity>
        </View>
      )}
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
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardHeader: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 6,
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gridCell: {
    width: '31.5%',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.input,
    borderWidth: 1,
    padding: 10,
    gap: 3,
  },
  gridCellActive: {
    backgroundColor: COLORS.cyberCyanSoft,
  },
  gridDay: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
  },
  gridStat: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  gridSub: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 10,
  },
  gridRev: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 9,
  },
  gapNote: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 11,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    padding: 10,
    gap: 10,
  },
  timeCol: {
    width: 48,
  },
  timeText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
  },
  timeSub: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 10,
  },
  classBody: {
    flex: 1,
  },
  classCode: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  classTitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 1,
  },
  classVenue: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 10,
    marginTop: 2,
  },
  delBtn: {
    padding: 6,
  },
  autoBlock: {
    backgroundColor: COLORS.void,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    gap: 4,
  },
  autoLabel: {
    color: COLORS.electricBlue,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  autoText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  autoSub: {
    color: COLORS.textSecondary,
    fontSize: 11,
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
    paddingHorizontal: 11,
    paddingVertical: 9,
    fontFamily: FONTS.mono,
    fontSize: 12,
  },
  typeBtn: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  typeBtnText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.cyberCyan,
    borderRadius: RADII.button,
    paddingVertical: 12,
  },
  addBtnText: {
    color: COLORS.void,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
  },
  calList: {
    gap: 6,
    marginTop: 4,
  },
  calRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    paddingHorizontal: 10,
    paddingVertical: 7,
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
});
