import {
  AcademicCalendarEvent,
  DayGapAnalysis,
  DayKey,
  ExerciseItem,
  HostelBlock,
  MessCategory,
  MessMeal,
  RevisionTask,
  SaturdayDayOrder,
  TimetableSlot,
  TreatOption,
  UserProfile,
  WorkoutPlan,
} from '../types';

export const MOCK_ACADEMIC_CALENDAR: AcademicCalendarEvent[] = [
  {
    id: 'cal-1',
    date: '2026-12-05',
    title: 'Saturday — Monday Day Order',
    type: 'DAY_ORDER',
    dayOrder: 'MON',
  },
  {
    id: 'cal-2',
    date: '2026-12-12',
    title: 'Second Saturday — No Instructional Day',
    type: 'HOLIDAY',
    dayOrder: 'OFF',
  },
  {
    id: 'cal-3',
    date: '2026-12-19',
    title: 'Saturday — Wednesday Day Order',
    type: 'DAY_ORDER',
    dayOrder: 'WED',
  },
  {
    id: 'cal-4',
    date: '2026-12-25',
    title: 'Christmas Holiday',
    type: 'HOLIDAY',
    dayOrder: 'OFF',
  },
  {
    id: 'cal-5',
    date: '2027-01-14',
    title: 'Pongal / Makar Sankranti Break',
    type: 'HOLIDAY',
    dayOrder: 'OFF',
  },
];

export function getNextSaturdayOrderFromCalendar(
  calendar: AcademicCalendarEvent[]
): SaturdayDayOrder {
  const dayOrderEvent = calendar.find(
    (e) => e.type === 'DAY_ORDER' && e.dayOrder && e.dayOrder !== 'OFF'
  );
  return dayOrderEvent?.dayOrder ?? 'OFF';
}

export const MOCK_VIT_TIMETABLE: TimetableSlot[] = [
  {
    id: 'mon-1',
    day: 'MON',
    courseCode: 'BCSE202L',
    courseTitle: 'Data Structures & Algorithms',
    slotCode: 'A1',
    venue: 'SJT-304',
    startTime: '08:00',
    endTime: '08:50',
    type: 'THEORY',
  },
  {
    id: 'mon-2',
    day: 'MON',
    courseCode: 'BMAT202L',
    courseTitle: 'Probability & Statistics',
    slotCode: 'F1',
    venue: 'TT-412',
    startTime: '09:00',
    endTime: '09:50',
    type: 'THEORY',
  },
  {
    id: 'mon-3',
    day: 'MON',
    courseCode: 'BCSE202P',
    courseTitle: 'DSA Lab',
    slotCode: 'L31+L32',
    venue: 'SJT-G14',
    startTime: '14:00',
    endTime: '15:40',
    type: 'LAB',
  },
  {
    id: 'tue-1',
    day: 'TUE',
    courseCode: 'BCSE301L',
    courseTitle: 'Software Engineering',
    slotCode: 'B1',
    venue: 'PRP-108',
    startTime: '08:00',
    endTime: '08:50',
    type: 'THEORY',
  },
  {
    id: 'tue-2',
    day: 'TUE',
    courseCode: 'BECE204L',
    courseTitle: 'Microprocessors & Interfacing',
    slotCode: 'G1',
    venue: 'TT-205',
    startTime: '10:00',
    endTime: '10:50',
    type: 'THEORY',
  },
  {
    id: 'tue-3',
    day: 'TUE',
    courseCode: 'BECE204P',
    courseTitle: 'Microprocessors Lab',
    slotCode: 'L39+L40',
    venue: 'TT-518',
    startTime: '15:50',
    endTime: '17:30',
    type: 'LAB',
  },
  {
    id: 'wed-1',
    day: 'WED',
    courseCode: 'BCSE202L',
    courseTitle: 'Data Structures & Algorithms',
    slotCode: 'A1',
    venue: 'SJT-304',
    startTime: '09:00',
    endTime: '09:50',
    type: 'THEORY',
  },
  {
    id: 'wed-2',
    day: 'WED',
    courseCode: 'BSTS201P',
    courseTitle: 'Qualitative Skills Practice',
    slotCode: 'C1',
    venue: 'PRP-214',
    startTime: '11:00',
    endTime: '11:50',
    type: 'THEORY',
  },
  {
    id: 'thu-1',
    day: 'THU',
    courseCode: 'BMAT202L',
    courseTitle: 'Probability & Statistics',
    slotCode: 'F1',
    venue: 'TT-412',
    startTime: '08:00',
    endTime: '08:50',
    type: 'THEORY',
  },
  {
    id: 'thu-2',
    day: 'THU',
    courseCode: 'BCSE301L',
    courseTitle: 'Software Engineering',
    slotCode: 'B1',
    venue: 'PRP-108',
    startTime: '09:00',
    endTime: '09:50',
    type: 'THEORY',
  },
  {
    id: 'thu-3',
    day: 'THU',
    courseCode: 'BCSE301P',
    courseTitle: 'Software Engineering Lab',
    slotCode: 'L45+L46',
    venue: 'SJT-212',
    startTime: '14:00',
    endTime: '17:30',
    type: 'LAB',
  },
  {
    id: 'fri-1',
    day: 'FRI',
    courseCode: 'BECE204L',
    courseTitle: 'Microprocessors & Interfacing',
    slotCode: 'G1',
    venue: 'TT-205',
    startTime: '10:00',
    endTime: '10:50',
    type: 'THEORY',
  },
  {
    id: 'fri-2',
    day: 'FRI',
    courseCode: 'BSTS201P',
    courseTitle: 'Qualitative Skills Practice',
    slotCode: 'C1',
    venue: 'PRP-214',
    startTime: '11:00',
    endTime: '11:50',
    type: 'THEORY',
  },
];

export function getTodayDayKey(date = new Date()): DayKey {
  const idx = date.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const map: Record<number, DayKey> = {
    0: 'MON',
    1: 'MON',
    2: 'TUE',
    3: 'WED',
    4: 'THU',
    5: 'FRI',
    6: 'SAT',
  };
  return map[idx] ?? 'MON';
}

export function resolveEffectiveWeekday(
  day: DayKey,
  saturdayDayOrder: SaturdayDayOrder
): 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | null {
  if (day !== 'SAT') return day;
  if (saturdayDayOrder === 'OFF') return null;
  return saturdayDayOrder;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10) || 0);
  return h * 60 + m;
}

export function getDayClasses(
  timetable: TimetableSlot[],
  day: DayKey,
  saturdayDayOrder: SaturdayDayOrder
): TimetableSlot[] {
  const effective = resolveEffectiveWeekday(day, saturdayDayOrder);
  if (!effective) return [];
  return timetable
    .filter((s) => s.day === effective)
    .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));
}

export function analyzeDayGaps(classes: TimetableSlot[]): DayGapAnalysis {
  if (classes.length === 0) {
    return {
      hasOpenMorning: true,
      middayGapMinutes: 180,
      middayGapWindow: '11:00 – 14:00',
      isBusyLabDay: false,
      recommendedWindow: '07:00 – 08:00 Morning Slot',
    };
  }

  const firstStart = toMinutes(classes[0].startTime);
  const hasOpenMorning = firstStart >= toMinutes('09:30');
  const labMinutes = classes
    .filter((c) => c.type === 'LAB')
    .reduce((acc, c) => acc + (toMinutes(c.endTime) - toMinutes(c.startTime)), 0);
  const isBusyLabDay = labMinutes >= 150 || classes.length >= 4;

  let bestGap = 0;
  let bestWindow: string | null = null;
  for (let i = 0; i < classes.length - 1; i++) {
    const gap = toMinutes(classes[i + 1].startTime) - toMinutes(classes[i].endTime);
    if (gap > bestGap) {
      bestGap = gap;
      bestWindow = `${classes[i].endTime} – ${classes[i + 1].startTime}`;
    }
  }

  let recommendedWindow = '17:45 – 18:35 Evening Window';
  if (hasOpenMorning) {
    recommendedWindow = '07:15 – 08:05 Open Morning';
  } else if (bestGap >= 90 && bestWindow) {
    recommendedWindow = `${bestWindow} Midday Gap`;
  } else if (isBusyLabDay) {
    recommendedWindow = '18:00 – 18:35 Post-Lab Express';
  }

  return {
    hasOpenMorning,
    middayGapMinutes: bestGap,
    middayGapWindow: bestWindow,
    isBusyLabDay,
    recommendedWindow,
  };
}

export function parseCsvTimetable(csvText: string): TimetableSlot[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const parsed: TimetableSlot[] = [];

  for (let i = 0; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 5) continue;
    const dayUpper = cols[0].toUpperCase().slice(0, 3);
    if (!['MON', 'TUE', 'WED', 'THU', 'FRI'].includes(dayUpper)) continue;
    parsed.push({
      id: `csv-${i}-${Date.now()}`,
      day: dayUpper as TimetableSlot['day'],
      courseCode: cols[1] || 'VIT101',
      courseTitle: cols[2] || 'Imported Course',
      slotCode: cols[3] || 'A1',
      venue: cols[4] || 'SJT',
      startTime: cols[5] || '09:00',
      endTime: cols[6] || '09:50',
      type: (cols[7] || '').toUpperCase().includes('LAB') ? 'LAB' : 'THEORY',
    });
  }
  return parsed;
}

type SlotSchedule = { day: TimetableSlot['day']; startTime: string; endTime: string; type: 'THEORY' | 'LAB' };

const VIT_FFCS_SLOT_MAP: Record<string, SlotSchedule[]> = {
  A1: [{ day: 'MON', startTime: '08:00', endTime: '08:50', type: 'THEORY' }, { day: 'WED', startTime: '09:00', endTime: '09:50', type: 'THEORY' }],
  B1: [{ day: 'TUE', startTime: '08:00', endTime: '08:50', type: 'THEORY' }, { day: 'THU', startTime: '09:00', endTime: '09:50', type: 'THEORY' }],
  C1: [{ day: 'WED', startTime: '08:00', endTime: '08:50', type: 'THEORY' }, { day: 'FRI', startTime: '09:00', endTime: '09:50', type: 'THEORY' }],
  D1: [{ day: 'THU', startTime: '08:00', endTime: '08:50', type: 'THEORY' }, { day: 'MON', startTime: '10:00', endTime: '10:50', type: 'THEORY' }],
  E1: [{ day: 'FRI', startTime: '08:00', endTime: '08:50', type: 'THEORY' }, { day: 'TUE', startTime: '10:00', endTime: '10:50', type: 'THEORY' }],
  F1: [{ day: 'MON', startTime: '09:00', endTime: '09:50', type: 'THEORY' }, { day: 'WED', startTime: '10:00', endTime: '10:50', type: 'THEORY' }],
  G1: [{ day: 'TUE', startTime: '09:00', endTime: '09:50', type: 'THEORY' }, { day: 'THU', startTime: '10:00', endTime: '10:50', type: 'THEORY' }],
  TA1: [{ day: 'FRI', startTime: '10:00', endTime: '10:50', type: 'THEORY' }],
  TB1: [{ day: 'MON', startTime: '11:00', endTime: '11:50', type: 'THEORY' }],
  TC1: [{ day: 'TUE', startTime: '11:00', endTime: '11:50', type: 'THEORY' }],
  TD1: [{ day: 'WED', startTime: '11:00', endTime: '11:50', type: 'THEORY' }],
  TE1: [{ day: 'THU', startTime: '11:00', endTime: '11:50', type: 'THEORY' }],
  TF1: [{ day: 'FRI', startTime: '11:00', endTime: '11:50', type: 'THEORY' }],
  TG1: [{ day: 'MON', startTime: '12:00', endTime: '12:50', type: 'THEORY' }],
  TAA1: [{ day: 'TUE', startTime: '12:00', endTime: '12:50', type: 'THEORY' }],
  TCC1: [{ day: 'THU', startTime: '12:00', endTime: '12:50', type: 'THEORY' }],
  A2: [{ day: 'MON', startTime: '14:00', endTime: '14:50', type: 'THEORY' }, { day: 'WED', startTime: '15:00', endTime: '15:50', type: 'THEORY' }],
  B2: [{ day: 'TUE', startTime: '14:00', endTime: '14:50', type: 'THEORY' }, { day: 'THU', startTime: '15:00', endTime: '15:50', type: 'THEORY' }],
  C2: [{ day: 'WED', startTime: '14:00', endTime: '14:50', type: 'THEORY' }, { day: 'FRI', startTime: '15:00', endTime: '15:50', type: 'THEORY' }],
  D2: [{ day: 'THU', startTime: '14:00', endTime: '14:50', type: 'THEORY' }, { day: 'MON', startTime: '16:00', endTime: '16:50', type: 'THEORY' }],
  E2: [{ day: 'FRI', startTime: '14:00', endTime: '14:50', type: 'THEORY' }, { day: 'TUE', startTime: '16:00', endTime: '16:50', type: 'THEORY' }],
  F2: [{ day: 'MON', startTime: '15:00', endTime: '15:50', type: 'THEORY' }, { day: 'WED', startTime: '16:00', endTime: '16:50', type: 'THEORY' }],
  G2: [{ day: 'TUE', startTime: '15:00', endTime: '15:50', type: 'THEORY' }, { day: 'THU', startTime: '16:00', endTime: '16:50', type: 'THEORY' }],
  TA2: [{ day: 'FRI', startTime: '16:00', endTime: '16:50', type: 'THEORY' }],
  TB2: [{ day: 'MON', startTime: '17:00', endTime: '17:50', type: 'THEORY' }],
  TC2: [{ day: 'TUE', startTime: '17:00', endTime: '17:50', type: 'THEORY' }],
  TD2: [{ day: 'WED', startTime: '17:00', endTime: '17:50', type: 'THEORY' }],
  TE2: [{ day: 'THU', startTime: '17:00', endTime: '17:50', type: 'THEORY' }],
  TF2: [{ day: 'FRI', startTime: '17:00', endTime: '17:50', type: 'THEORY' }],
  TG2: [{ day: 'MON', startTime: '18:00', endTime: '18:50', type: 'THEORY' }],
};

function resolveLabSchedule(labToken: string): SlotSchedule | null {
  const num = parseInt(labToken.replace(/^L/i, ''), 10);
  if (Number.isNaN(num) || num < 1 || num > 60) return null;
  const days: TimetableSlot['day'][] = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const isEvening = num >= 31;
  const offset = isEvening ? num - 31 : num - 1;
  const dayIdx = Math.floor(offset / 6) % 5;
  const slotInHalf = offset % 6;
  const morningTimes = ['08:00', '08:50', '09:50', '10:40', '11:40', '12:30'];
  const eveningTimes = ['14:00', '14:50', '15:50', '16:40', '17:40', '18:30'];
  const startTime = (isEvening ? eveningTimes : morningTimes)[slotInHalf] ?? '14:00';
  const [h, m] = startTime.split(':').map(Number);
  const endMinutes = h * 60 + m + 50;
  const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;
  return { day: days[dayIdx], startTime, endTime, type: 'LAB' };
}

/**
 * Parses copy-pasted VTOP timetable text (supporting VTOP Weekly Grid copy-paste,
 * VTOP Registered Courses table with FFCS slots like A1+TA1 / L31+L32, or CSV/TSV).
 */
export function parsePastedVtopTimetable(rawText: string): TimetableSlot[] {
  const text = rawText.trim();
  if (!text) return [];

  const titleMap = new Map<string, string>();
  const slots: TimetableSlot[] = [];
  const seen = new Set<string>();
  const validDays: TimetableSlot['day'][] = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const gridTimes = ['08:00', '09:00', '10:00', '11:00', '12:00', '12:50', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  // Pass 1: Extract course titles from course-list lines (e.g. "BCSE202L - Data Structures ...")
  for (const line of lines) {
    const cols = line.split(/\t+|\s{2,}/).map((c) => c.trim()).filter(Boolean);
    const codeCol = cols.find((c) => /^[A-Z]{3,4}\d{3,4}[A-Z]?(\s|$|-)/.test(c));
    if (codeCol) {
      const code = codeCol.match(/^([A-Z]{3,4}\d{3,4}[A-Z]?)/)?.[1] ?? '';
      if (code) {
        const inline = codeCol.replace(code, '').replace(/^[\s-]+/, '').trim();
        const next = cols[cols.indexOf(codeCol) + 1] ?? '';
        titleMap.set(code, inline || (next.length > 3 ? next : code));
      }
    }
  }

  // Pass 2A: Parse VTOP Grid cells (e.g. "A1-BCSE202L-TH-SJT-304-ALL")
  let currentDay: TimetableSlot['day'] | null = null;
  for (const line of lines) {
    const firstWord = line.split(/\s+/)[0]?.toUpperCase().slice(0, 3);
    if (validDays.includes(firstWord as TimetableSlot['day'])) {
      currentDay = firstWord as TimetableSlot['day'];
    }
    const gridMatches = [...line.matchAll(/([A-Z]\d+|L\d+)-([A-Z]{3,4}\d{3,4}[A-Z]?)-([A-Z]+)-([A-Z0-9-]+?)(?:-ALL|\s|$)/gi)];
    gridMatches.forEach((m, idx) => {
      const [, slotCode, code, kind, venue] = m;
      const upperCode = code.toUpperCase();
      const upperSlot = slotCode.toUpperCase();
      const mapped = VIT_FFCS_SLOT_MAP[upperSlot]?.[0] ?? (upperSlot.startsWith('L') ? resolveLabSchedule(upperSlot) : null);
      const day = currentDay ?? mapped?.day ?? validDays[idx % validDays.length];
      const startTime = mapped?.startTime ?? gridTimes[idx % gridTimes.length];
      const [h, min] = startTime.split(':').map(Number);
      const endTime = mapped?.endTime ?? `${String(h).padStart(2, '0')}:${String(Math.min(55, min + 50)).padStart(2, '0')}`;
      const type: 'THEORY' | 'LAB' = kind === 'LO' || kind === 'ELA' || upperSlot.startsWith('L') || upperCode.endsWith('P') ? 'LAB' : 'THEORY';
      const key = `${day}-${startTime}-${upperCode}`;
      if (!seen.has(key)) {
        seen.add(key);
        slots.push({
          id: `paste-g-${key}`,
          day,
          courseCode: upperCode,
          courseTitle: titleMap.get(upperCode) ?? upperCode,
          slotCode: upperSlot,
          venue,
          startTime,
          endTime,
          type,
        });
      }
    });
  }

  if (slots.length > 0) return slots;

  // Pass 2B: Parse VTOP Registered Courses lines using FFCS slot-to-day/time mapping (e.g. "A1+TA1", "L31+L32")
  for (const line of lines) {
    const cols = line.split(/\t+|\s{2,}/).map((c) => c.trim()).filter(Boolean);
    const codeMatch = line.match(/\b([A-Z]{3,4}\d{3,4}[A-Z]?)\b/);
    const slotMatch = line.match(/\b((?:T?[A-G][12]|L\d{1,2})(?:\+(?:T?[A-G][12]|L\d{1,2}))*)\b/);
    if (!codeMatch || !slotMatch) continue;

    const code = codeMatch[1].toUpperCase();
    const slotExpr = slotMatch[1].toUpperCase();
    const venueMatch = line.match(/\b((?:SJT|TT|PRP|SMV|CDMM|GDN|MB)-?[A-Z0-9]+)\b/i);
    const venue = venueMatch ? venueMatch[1].toUpperCase() : 'VIT';
    const title = titleMap.get(code) ?? (cols.find((c) => c.length > 5 && !c.includes(code) && !c.includes(slotExpr)) || code);

    const subSlots = slotExpr.split('+');
    for (const sub of subSlots) {
      const schedules = VIT_FFCS_SLOT_MAP[sub] ?? (sub.startsWith('L') ? [resolveLabSchedule(sub)].filter(Boolean) as SlotSchedule[] : []);
      for (const sch of schedules) {
        const key = `${sch.day}-${sch.startTime}-${code}`;
        if (!seen.has(key)) {
          seen.add(key);
          slots.push({
            id: `paste-s-${key}`,
            day: sch.day,
            courseCode: code,
            courseTitle: title,
            slotCode: sub,
            venue,
            startTime: sch.startTime,
            endTime: sch.endTime,
            type: sch.type,
          });
        }
      }
    }
  }

  if (slots.length > 0) return slots;

  // Pass 2C: Fallback to CSV
  return parseCsvTimetable(text);
}

export function parseIcsTimetable(icsText: string): TimetableSlot[] {
  const events = icsText.split('BEGIN:VEVENT').slice(1);
  const parsed: TimetableSlot[] = [];
  const dayNames: TimetableSlot['day'][] = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

  events.forEach((ev, idx) => {
    const summaryMatch = ev.match(/SUMMARY:(.+)/i);
    const locMatch = ev.match(/LOCATION:(.+)/i);
    const startMatch = ev.match(/DTSTART[^:]*:(\d{8}T\d{4})/i);
    const endMatch = ev.match(/DTEND[^:]*:(\d{8}T\d{4})/i);
    if (!summaryMatch || !startMatch) return;

    const rawStart = startMatch[1];
    const hh = rawStart.slice(9, 11);
    const mm = rawStart.slice(11, 13);
    const startTime = `${hh}:${mm}`;

    let endTime = `${String(Math.min(22, Number(hh) + 1)).padStart(2, '0')}:${mm}`;
    if (endMatch) {
      const rawEnd = endMatch[1];
      endTime = `${rawEnd.slice(9, 11)}:${rawEnd.slice(11, 13)}`;
    }

    const y = Number(rawStart.slice(0, 4));
    const m = Number(rawStart.slice(4, 6)) - 1;
    const d = Number(rawStart.slice(6, 8));
    const wd = new Date(y, m, d).getDay();
    const day = wd >= 1 && wd <= 5 ? dayNames[wd - 1] : 'MON';

    const title = summaryMatch[1].trim();
    const codePart = title.split(/[\s-]+/)[0] || `COURSE${idx + 1}`;
    parsed.push({
      id: `ics-${idx}-${Date.now()}`,
      day,
      courseCode: codePart.slice(0, 10).toUpperCase(),
      courseTitle: title,
      slotCode: 'ICS',
      venue: locMatch ? locMatch[1].trim() : 'VIT Campus',
      startTime,
      endTime,
      type: title.toLowerCase().includes('lab') ? 'LAB' : 'THEORY',
    });
  });

  return parsed;
}

type SlotSchedule = { day: TimetableSlot['day']; startTime: string; endTime: string; type: 'THEORY' | 'LAB' };

const VIT_FFCS_SLOT_MAP: Record<string, SlotSchedule[]> = {
  A1: [{ day: 'MON', startTime: '08:00', endTime: '08:50', type: 'THEORY' }, { day: 'WED', startTime: '09:00', endTime: '09:50', type: 'THEORY' }],
  B1: [{ day: 'TUE', startTime: '08:00', endTime: '08:50', type: 'THEORY' }, { day: 'THU', startTime: '09:00', endTime: '09:50', type: 'THEORY' }],
  C1: [{ day: 'WED', startTime: '08:00', endTime: '08:50', type: 'THEORY' }, { day: 'FRI', startTime: '09:00', endTime: '09:50', type: 'THEORY' }],
  D1: [{ day: 'THU', startTime: '08:00', endTime: '08:50', type: 'THEORY' }, { day: 'MON', startTime: '10:00', endTime: '10:50', type: 'THEORY' }],
  E1: [{ day: 'FRI', startTime: '08:00', endTime: '08:50', type: 'THEORY' }, { day: 'TUE', startTime: '10:00', endTime: '10:50', type: 'THEORY' }],
  F1: [{ day: 'MON', startTime: '09:00', endTime: '09:50', type: 'THEORY' }, { day: 'WED', startTime: '10:00', endTime: '10:50', type: 'THEORY' }],
  G1: [{ day: 'TUE', startTime: '09:00', endTime: '09:50', type: 'THEORY' }, { day: 'THU', startTime: '10:00', endTime: '10:50', type: 'THEORY' }],
  TA1: [{ day: 'FRI', startTime: '10:00', endTime: '10:50', type: 'THEORY' }],
  TB1: [{ day: 'MON', startTime: '11:00', endTime: '11:50', type: 'THEORY' }],
  TC1: [{ day: 'TUE', startTime: '11:00', endTime: '11:50', type: 'THEORY' }],
  TD1: [{ day: 'WED', startTime: '11:00', endTime: '11:50', type: 'THEORY' }],
  TE1: [{ day: 'THU', startTime: '11:00', endTime: '11:50', type: 'THEORY' }],
  TF1: [{ day: 'FRI', startTime: '11:00', endTime: '11:50', type: 'THEORY' }],
  TG1: [{ day: 'MON', startTime: '12:00', endTime: '12:50', type: 'THEORY' }],
  TAA1: [{ day: 'TUE', startTime: '12:00', endTime: '12:50', type: 'THEORY' }],
  TCC1: [{ day: 'THU', startTime: '12:00', endTime: '12:50', type: 'THEORY' }],
  A2: [{ day: 'MON', startTime: '14:00', endTime: '14:50', type: 'THEORY' }, { day: 'WED', startTime: '15:00', endTime: '15:50', type: 'THEORY' }],
  B2: [{ day: 'TUE', startTime: '14:00', endTime: '14:50', type: 'THEORY' }, { day: 'THU', startTime: '15:00', endTime: '15:50', type: 'THEORY' }],
  C2: [{ day: 'WED', startTime: '14:00', endTime: '14:50', type: 'THEORY' }, { day: 'FRI', startTime: '15:00', endTime: '15:50', type: 'THEORY' }],
  D2: [{ day: 'THU', startTime: '14:00', endTime: '14:50', type: 'THEORY' }, { day: 'MON', startTime: '16:00', endTime: '16:50', type: 'THEORY' }],
  E2: [{ day: 'FRI', startTime: '14:00', endTime: '14:50', type: 'THEORY' }, { day: 'TUE', startTime: '16:00', endTime: '16:50', type: 'THEORY' }],
  F2: [{ day: 'MON', startTime: '15:00', endTime: '15:50', type: 'THEORY' }, { day: 'WED', startTime: '16:00', endTime: '16:50', type: 'THEORY' }],
  G2: [{ day: 'TUE', startTime: '15:00', endTime: '15:50', type: 'THEORY' }, { day: 'THU', startTime: '16:00', endTime: '16:50', type: 'THEORY' }],
  TA2: [{ day: 'FRI', startTime: '16:00', endTime: '16:50', type: 'THEORY' }],
  TB2: [{ day: 'MON', startTime: '17:00', endTime: '17:50', type: 'THEORY' }],
  TC2: [{ day: 'TUE', startTime: '17:00', endTime: '17:50', type: 'THEORY' }],
  TD2: [{ day: 'WED', startTime: '17:00', endTime: '17:50', type: 'THEORY' }],
  TE2: [{ day: 'THU', startTime: '17:00', endTime: '17:50', type: 'THEORY' }],
  TF2: [{ day: 'FRI', startTime: '17:00', endTime: '17:50', type: 'THEORY' }],
  TG2: [{ day: 'MON', startTime: '18:00', endTime: '18:50', type: 'THEORY' }],
};

function resolveLabSchedule(labToken: string): SlotSchedule | null {
  const num = parseInt(labToken.replace(/^L/i, ''), 10);
  if (Number.isNaN(num) || num < 1 || num > 60) return null;
  const days: TimetableSlot['day'][] = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const isEvening = num >= 31;
  const offset = isEvening ? num - 31 : num - 1;
  const dayIdx = Math.floor(offset / 6) % 5;
  const slotInHalf = offset % 6;
  const morningTimes = ['08:00', '08:50', '09:50', '10:40', '11:40', '12:30'];
  const eveningTimes = ['14:00', '14:50', '15:50', '16:40', '17:40', '18:30'];
  const startTime = (isEvening ? eveningTimes : morningTimes)[slotInHalf] ?? '14:00';
  const [h, m] = startTime.split(':').map(Number);
  const endMinutes = h * 60 + m + 50;
  const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;
  return { day: days[dayIdx], startTime, endTime, type: 'LAB' };
}

/**
 * Parses copy-pasted VTOP timetable text (supporting VTOP Weekly Grid copy-paste,
 * VTOP Registered Courses table with FFCS slots like A1+TA1 / L31+L32, or CSV/TSV).
 */
export function parsePastedVtopTimetable(rawText: string): TimetableSlot[] {
  const text = rawText.trim();
  if (!text) return [];

  const titleMap = new Map<string, string>();
  const slots: TimetableSlot[] = [];
  const seen = new Set<string>();
  const validDays: TimetableSlot['day'][] = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const gridTimes = ['08:00', '09:00', '10:00', '11:00', '12:00', '12:50', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  // Pass 1: Extract course titles from course-list lines (e.g. "BCSE202L - Data Structures ...")
  for (const line of lines) {
    const cols = line.split(/\t+|\s{2,}/).map((c) => c.trim()).filter(Boolean);
    const codeCol = cols.find((c) => /^[A-Z]{3,4}\d{3,4}[A-Z]?(\s|$|-)/.test(c));
    if (codeCol) {
      const code = codeCol.match(/^([A-Z]{3,4}\d{3,4}[A-Z]?)/)?.[1] ?? '';
      if (code) {
        const inline = codeCol.replace(code, '').replace(/^[\s-]+/, '').trim();
        const next = cols[cols.indexOf(codeCol) + 1] ?? '';
        titleMap.set(code, inline || (next.length > 3 ? next : code));
      }
    }
  }

  // Pass 2A: Parse VTOP Grid cells (e.g. "A1-BCSE202L-TH-SJT-304-ALL")
  let currentDay: TimetableSlot['day'] | null = null;
  for (const line of lines) {
    const firstWord = line.split(/\s+/)[0]?.toUpperCase().slice(0, 3);
    if (validDays.includes(firstWord as TimetableSlot['day'])) {
      currentDay = firstWord as TimetableSlot['day'];
    }
    const gridMatches = [...line.matchAll(/([A-Z]\d+|L\d+)-([A-Z]{3,4}\d{3,4}[A-Z]?)-([A-Z]+)-([A-Z0-9-]+?)(?:-ALL|\s|$)/gi)];
    gridMatches.forEach((m, idx) => {
      const [, slotCode, code, kind, venue] = m;
      const upperCode = code.toUpperCase();
      const upperSlot = slotCode.toUpperCase();
      const mapped = VIT_FFCS_SLOT_MAP[upperSlot]?.[0] ?? (upperSlot.startsWith('L') ? resolveLabSchedule(upperSlot) : null);
      const day = currentDay ?? mapped?.day ?? validDays[idx % validDays.length];
      const startTime = mapped?.startTime ?? gridTimes[idx % gridTimes.length];
      const [h, min] = startTime.split(':').map(Number);
      const endTime = mapped?.endTime ?? `${String(h).padStart(2, '0')}:${String(Math.min(55, min + 50)).padStart(2, '0')}`;
      const type: 'THEORY' | 'LAB' = kind === 'LO' || kind === 'ELA' || upperSlot.startsWith('L') || upperCode.endsWith('P') ? 'LAB' : 'THEORY';
      const key = `${day}-${startTime}-${upperCode}`;
      if (!seen.has(key)) {
        seen.add(key);
        slots.push({
          id: `paste-g-${key}`,
          day,
          courseCode: upperCode,
          courseTitle: titleMap.get(upperCode) ?? upperCode,
          slotCode: upperSlot,
          venue,
          startTime,
          endTime,
          type,
        });
      }
    });
  }

  if (slots.length > 0) return slots;

  // Pass 2B: Parse VTOP Registered Courses lines using FFCS slot-to-day/time mapping (e.g. "A1+TA1", "L31+L32")
  for (const line of lines) {
    const cols = line.split(/\t+|\s{2,}/).map((c) => c.trim()).filter(Boolean);
    const codeMatch = line.match(/\b([A-Z]{3,4}\d{3,4}[A-Z]?)\b/);
    const slotMatch = line.match(/\b((?:T?[A-G][12]|L\d{1,2})(?:\+(?:T?[A-G][12]|L\d{1,2}))*)\b/);
    if (!codeMatch || !slotMatch) continue;

    const code = codeMatch[1].toUpperCase();
    const slotExpr = slotMatch[1].toUpperCase();
    const venueMatch = line.match(/\b((?:SJT|TT|PRP|SMV|CDMM|GDN|MB)-?[A-Z0-9]+)\b/i);
    const venue = venueMatch ? venueMatch[1].toUpperCase() : 'VIT';
    const title = titleMap.get(code) ?? (cols.find((c) => c.length > 5 && !c.includes(code) && !c.includes(slotExpr)) || code);

    const subSlots = slotExpr.split('+');
    for (const sub of subSlots) {
      const schedules = VIT_FFCS_SLOT_MAP[sub] ?? (sub.startsWith('L') ? [resolveLabSchedule(sub)].filter(Boolean) as SlotSchedule[] : []);
      for (const sch of schedules) {
        const key = `${sch.day}-${sch.startTime}-${code}`;
        if (!seen.has(key)) {
          seen.add(key);
          slots.push({
            id: `paste-s-${key}`,
            day: sch.day,
            courseCode: code,
            courseTitle: title,
            slotCode: sub,
            venue,
            startTime: sch.startTime,
            endTime: sch.endTime,
            type: sch.type,
          });
        }
      }
    }
  }

  if (slots.length > 0) return slots;

  // Pass 2C: Fallback to CSV
  return parseCsvTimetable(text);
}

const GENERAL_EXERCISES: Record<'SQUAT' | 'PUSHUP' | 'PLANK' | 'RUN' | 'LUNGE' | 'JACKS', ExerciseItem> = {
  SQUAT: {
    id: 'ex-bw-squat',
    name: 'Bodyweight Squats',
    facility: 'HOSTEL_ROOM',
    setsReps: '3 sets × 15 reps',
    xp: 45,
    formCue: 'Sit back like a chair, keep chest proud and knees over toes.',
    steps: [
      'Stand with feet shoulder-width apart and toes slightly turned out.',
      'Push your hips back and bend knees until thighs are parallel to the floor.',
      'Drive through your heels to stand tall and squeeze glutes at the top.',
    ],
    animType: 'SQUAT',
  },
  PUSHUP: {
    id: 'ex-ctrl-pushup',
    name: 'Controlled Push-Ups',
    facility: 'HOSTEL_ROOM',
    setsReps: '3 sets × 10–14 reps',
    xp: 50,
    formCue: 'Keep body in one straight line; lower for 2 full seconds.',
    steps: [
      'Place hands slightly wider than shoulders, core tight, legs straight.',
      'Lower chest toward the floor with elbows angled at 45 degrees.',
      'Press palms firmly into the floor to return to the top position.',
    ],
    animType: 'PUSHUP',
  },
  PLANK: {
    id: 'ex-floor-core',
    name: 'Floor Core Holds',
    facility: 'HOSTEL_ROOM',
    setsReps: '3 sets × 40 sec',
    xp: 40,
    formCue: 'Brace stomach like taking a light tap; do not let hips sag.',
    steps: [
      'Rest on forearms and toes with elbows stacked directly under shoulders.',
      'Squeeze glutes and pull belly button gently toward your spine.',
      'Breathe steadily through your nose for the entire hold.',
    ],
    animType: 'PLANK',
  },
  RUN: {
    id: 'ex-campus-run',
    name: 'Campus Jog / Run (2.0 km)',
    facility: 'CARDIO',
    setsReps: '2.0 km steady pace',
    xp: 80,
    formCue: 'Relaxed shoulders, light midfoot landing, conversational pace.',
    steps: [
      'Start with a 2-minute brisk walk from your Hostel block toward SJT/TT.',
      'Settle into a steady, sustainable jog keeping arms bent at 90 degrees.',
      'Cool down with 2 minutes of easy walking and deep breaths at the finish.',
    ],
    animType: 'RUN',
    isRun: true,
    targetKm: 2.0,
  },
  LUNGE: {
    id: 'ex-step-lunge',
    name: 'Alternating Step Lunges',
    facility: 'HOSTEL_ROOM',
    setsReps: '3 sets × 10 each leg',
    xp: 45,
    formCue: 'Take a long comfortable step; keep front heel planted.',
    steps: [
      'Stand tall with hands on hips or at your sides.',
      'Step forward with one leg and lower back knee gently toward the floor.',
      'Push back through the front heel and switch legs smoothly.',
    ],
    animType: 'LUNGE',
  },
  JACKS: {
    id: 'ex-metabolic-jacks',
    name: 'NTC-Style Cardio Intervals',
    facility: 'HOSTEL_ROOM',
    setsReps: '4 rounds × 40s on / 20s rest',
    xp: 55,
    formCue: 'Light on your toes, steady breathing; step-out jacks for low impact.',
    steps: [
      'Stand tall with arms at your sides and core lightly braced.',
      'Jump feet out while raising arms overhead, then return smoothly.',
      'Keep a crisp, repeatable pace for 40 seconds and rest 20 seconds.',
    ],
    animType: 'JUMPING_JACK',
  },
};

const GYM_EXERCISES: Record<'PRESS' | 'ROW' | 'GOBLET' | 'OVERHEAD', ExerciseItem> = {
  PRESS: {
    id: 'ex-gym-press',
    name: 'Dumbbell Chest Press',
    facility: 'GYM',
    setsReps: '3 sets × 10–12 reps',
    xp: 55,
    formCue: 'Keep shoulder blades tucked into the bench; move smoothly.',
    steps: [
      'Lie flat on the bench with dumbbells held at chest level, palms forward.',
      'Press weights straight up until arms are nearly extended without locking elbows.',
      'Lower slowly for 2 seconds back to chest height.',
    ],
    animType: 'PRESS',
  },
  ROW: {
    id: 'ex-gym-row',
    name: 'Seated Cable / Dumbbell Row',
    facility: 'GYM',
    setsReps: '3 sets × 12 reps',
    xp: 55,
    formCue: 'Pull elbows toward your back pockets, not up to your ears.',
    steps: [
      'Sit tall with chest up and hold the handle or dumbbells with arms extended.',
      'Pull weight toward your lower ribs while squeezing your upper back together.',
      'Control the return until your arms are straight without rounding your back.',
    ],
    animType: 'ROW',
  },
  GOBLET: {
    id: 'ex-gym-goblet',
    name: 'Goblet Squats (Dumbbell)',
    facility: 'GYM',
    setsReps: '3 sets × 10–12 reps',
    xp: 60,
    formCue: 'Hold one dumbbell tight at your chest; elbows inside knees at bottom.',
    steps: [
      'Hold one dumbbell vertically against your upper chest with both hands.',
      'Sit hips down between your knees while keeping your back flat.',
      'Drive through mid-foot to stand tall; add weight only when all reps stay clean.',
    ],
    animType: 'SQUAT',
  },
  OVERHEAD: {
    id: 'ex-gym-ohp',
    name: 'Dumbbell Shoulder Press',
    facility: 'GYM',
    setsReps: '3 sets × 10 reps',
    xp: 50,
    formCue: 'Squeeze glutes and abs so your lower back does not arch.',
    steps: [
      'Hold dumbbells at shoulder height with palms facing forward.',
      'Press straight overhead until arms are tall without shrugging.',
      'Lower under control for 2 seconds back to shoulder level.',
    ],
    animType: 'PRESS',
  },
};

const SWIM_EXERCISES: Record<'INTERVALS' | 'ENDURANCE' | 'RECOVERY', ExerciseItem> = {
  INTERVALS: {
    id: 'ex-swim-intervals',
    name: 'Pool Fat-Burn Intervals',
    facility: 'SWIMMING',
    setsReps: '10 × 25m brisk (30s rest)',
    xp: 80,
    formCue: 'Swim strong for 25m, catch your breath at the wall, repeat.',
    steps: [
      'Warm up with 2 easy laps of freestyle or breaststroke.',
      'Swim 25m at a brisk 7/10 effort, keeping hips high and exhaling underwater.',
      'Rest 30 seconds at the wall between lengths so every lap stays crisp.',
    ],
    animType: 'SWIM',
  },
  ENDURANCE: {
    id: 'ex-swim-pyramid',
    name: 'Pyramid Endurance Swim',
    facility: 'SWIMMING',
    setsReps: '25m–50m–75m–50m–25m',
    xp: 85,
    formCue: 'Smooth, long strokes; breathe every 2–3 strokes without rushing.',
    steps: [
      'Push off in a long streamline glide before starting your stroke.',
      'Complete 25m, 50m, 75m, 50m, and 25m with 30–45s rest between sets.',
      'Finish with 1 easy cool-down lap focusing on relaxed breathing.',
    ],
    animType: 'SWIM',
  },
  RECOVERY: {
    id: 'ex-swim-recovery',
    name: 'Low-Impact Pool Conditioning',
    facility: 'SWIMMING',
    setsReps: '6 × 25m steady (45s rest)',
    xp: 65,
    formCue: 'Keep effort light (5/10) so you recover well for your next gym lift.',
    steps: [
      'Use easy freestyle or breaststroke to loosen tight shoulders and back.',
      'Keep breathing rhythmic and unhurried across each 25m length.',
      'Rest 45 seconds at the wall to keep heart rate in the recovery zone.',
    ],
    animType: 'SWIM',
  },
};

export function generateBlendedWorkout(
  profile: UserProfile,
  day: DayKey
): WorkoutPlan {
  const classes = getDayClasses(
    profile.timetable,
    day,
    profile.saturdayDayOrder
  );
  const gap = analyzeDayGaps(classes);
  const facilities = profile.facilities.length > 0 ? profile.facilities : ['HOSTEL_ROOM'];
  const isJointSafe = profile.biometrics.bodyTier === 'HIGHER_BF_BROAD';
  const obj = profile.biometrics.objective;

  const exercises: ExerciseItem[] = [];
  const hasGym = facilities.includes('GYM');
  const hasSwim = facilities.includes('SWIMMING');
  const hasHostel = facilities.includes('HOSTEL_ROOM');

  // 1. Primary Resistance / Strength Block (tailored to Goal + Facility)
  if (hasGym) {
    exercises.push({
      ...GYM_EXERCISES.PRESS,
      setsReps: obj === 'MUSCLE_GAIN' ? '4 sets × 8–10 reps' : '3 sets × 12 reps',
    });
    exercises.push({
      ...GYM_EXERCISES.ROW,
      setsReps: obj === 'MUSCLE_GAIN' ? '4 sets × 8–10 reps' : '3 sets × 12–15 reps',
    });
    exercises.push({
      ...GYM_EXERCISES.GOBLET,
      setsReps: obj === 'MUSCLE_GAIN' ? '4 sets × 8–10 reps' : '3 sets × 12 reps',
    });
    if (obj === 'MUSCLE_GAIN' && !hasSwim) {
      exercises.push(GYM_EXERCISES.OVERHEAD);
    }
  } else {
    // No Gym selected: proven NTC-style bodyweight compound strength
    exercises.push({
      ...GENERAL_EXERCISES.SQUAT,
      setsReps: isJointSafe ? '3 sets × 12 slow reps' : obj === 'MUSCLE_GAIN' ? '4 sets × 15–18 slow reps' : '3 sets × 18 reps',
      formCue: isJointSafe
        ? 'Use a chair behind you for support if needed; smooth knees-friendly tempo.'
        : GENERAL_EXERCISES.SQUAT.formCue,
    });
    exercises.push({
      ...GENERAL_EXERCISES.PUSHUP,
      name: isJointSafe ? 'Incline / Knee Push-Ups' : 'Controlled Push-Ups',
      setsReps: isJointSafe ? '3 sets × 10 incline reps' : obj === 'MUSCLE_GAIN' ? '4 sets × 12–15 reps' : '3 sets × 12 reps',
    });
    exercises.push(GENERAL_EXERCISES.LUNGE);
  }

  // 2. Blended Hostel / Core Finisher (especially when Hostel Room is combined with Gym/Swim)
  if (hasHostel || !hasGym) {
    if (hasGym) {
      // Gym + Hostel: add bodyweight push-up finisher + core
      exercises.push({
        ...GENERAL_EXERCISES.PUSHUP,
        name: isJointSafe ? 'Incline Push-Up Finisher' : 'Tempo Push-Up Finisher',
        setsReps: '2 sets × max clean reps',
      });
    }
    exercises.push({
      ...GENERAL_EXERCISES.PLANK,
      setsReps: obj === 'ENDURANCE' ? '3 sets × 50 sec' : '3 sets × 40 sec',
    });
  } else {
    exercises.push(GENERAL_EXERCISES.PLANK);
  }

  // 3. Conditioning / Fat-Loss / Endurance Block (smartly avoids redundant cardio)
  if (hasSwim) {
    // When Gym + Swimming are both selected for Muscle Gain, keep swim low-impact recovery
    if (hasGym && obj === 'MUSCLE_GAIN') {
      exercises.push(SWIM_EXERCISES.RECOVERY);
    } else if (obj === 'ENDURANCE') {
      exercises.push(SWIM_EXERCISES.ENDURANCE);
    } else {
      exercises.push(SWIM_EXERCISES.INTERVALS);
    }
  } else {
    // No Swimming: add metabolic hostel cardio (for Lean Cut) + Campus Run
    if (obj === 'LEAN_CUT' && hasHostel && !isJointSafe) {
      exercises.push(GENERAL_EXERCISES.JACKS);
    }
    const targetKm = obj === 'ENDURANCE' ? 3.0 : obj === 'LEAN_CUT' ? 2.5 : 1.5;
    exercises.push({
      ...GENERAL_EXERCISES.RUN,
      name: isJointSafe
        ? `Campus Brisk Walk / Jog (${targetKm.toFixed(1)} km)`
        : obj === 'MUSCLE_GAIN'
        ? `Light Zone-2 Recovery Jog (${targetKm.toFixed(1)} km)`
        : `Campus Jog / Run (${targetKm.toFixed(1)} km)`,
      setsReps: `${targetKm.toFixed(1)} km steady pace`,
      targetKm,
    });
  }

  // Trim 1 auxiliary movement on busy lab days so it stays realistic
  const finalExercises = gap.isBusyLabDay ? exercises.slice(0, 5) : exercises;

  let bannerTheme: WorkoutPlan['bannerTheme'] = 'HOSTEL';
  if (profile.alterEgo.awakened) bannerTheme = 'AWAKENED';
  else if (hasGym) bannerTheme = 'GYM';
  else if (hasSwim) bannerTheme = 'SWIMMING';

  const facilityLabels = facilities
    .map((f) =>
      f === 'GYM' ? 'Gym' : f === 'SWIMMING' ? 'Pool' : 'Hostel Room'
    )
    .join(' + ');

  const goalTag =
    obj === 'LEAN_CUT'
      ? 'Fat-Loss & Muscle Retention'
      : obj === 'MUSCLE_GAIN'
      ? 'Hypertrophy & Progressive Overload'
      : 'Stamina & Aerobic Capacity';

  return {
    title: `${facilityLabels} • ${goalTag}`,
    bannerTheme,
    scheduledWindow: gap.recommendedWindow,
    summary: gap.isBusyLabDay
      ? 'Compact lab-day protocol: high-return compounds + targeted conditioning.'
      : `Proven ${goalTag.toLowerCase()} blend tailored to your selected access.`,
    exercises: finalExercises,
  };
}

export function generateNightRevision(
  profile: UserProfile,
  day: DayKey
): RevisionTask[] {
  const classes = getDayClasses(
    profile.timetable,
    day,
    profile.saturdayDayOrder
  );

  if (classes.length === 0) {
    return [
      {
        id: 'rev-off-1',
        courseCode: 'WEEKLY-SYNC',
        courseTitle: 'Backlog & Flashcard Sweep',
        prompt: 'Review weak topics from this week in one 25-min Lock-In block.',
        estimatedMinutes: 25,
        completed: profile.completedRevisionIdsToday.includes('rev-off-1'),
      },
    ];
  }

  const seen = new Set<string>();
  const tasks: RevisionTask[] = [];

  for (const c of classes) {
    if (seen.has(c.courseCode)) continue;
    seen.add(c.courseCode);
    const id = `rev-${c.courseCode}`;
    tasks.push({
      id,
      courseCode: c.courseCode,
      courseTitle: c.courseTitle,
      prompt:
        c.type === 'LAB'
          ? `Clean up ${c.courseCode} lab code & observations (20 min).`
          : `Summarize today's ${c.courseCode} notes into 5 bullet takeaways.`,
      estimatedMinutes: c.type === 'LAB' ? 25 : 20,
      completed: profile.completedRevisionIdsToday.includes(id),
    });
  }

  return tasks;
}

export const MESS_TIMINGS: Record<HostelBlock, {
  BREAKFAST: string;
  LUNCH: string;
  SNACKS: string;
  DINNER: string;
  WEEKEND_BREAKFAST: string;
}> = {
  MH: {
    BREAKFAST: '07:00 – 09:00',
    LUNCH: '12:30 – 14:30',
    SNACKS: '16:30 – 18:15',
    DINNER: '19:00 – 21:00',
    WEEKEND_BREAKFAST: '07:30 – 09:30',
  },
  LH: {
    BREAKFAST: '07:00 – 09:00',
    LUNCH: '12:00 – 14:00',
    SNACKS: '16:30 – 18:00',
    DINNER: '19:00 – 21:00',
    WEEKEND_BREAKFAST: '07:30 – 09:30',
  },
};

const BASE_MENUS: Record<DayKey, Record<MessCategory, Record<'BREAKFAST' | 'LUNCH' | 'SNACKS' | 'DINNER', { items: string[]; bestPick: string; watchOut: string }>>> = {
  MON: {
    VEG: {
      BREAKFAST: { items: ['Idli, Vada & Sambar', 'Coconut Chutney', 'Boiled Sprouts / Banana', 'Milk / Coffee'], bestPick: '3 Idlis + Sprouts + Sambar', watchOut: 'Limit Medu Vada to 1 piece' },
      LUNCH: { items: ['Phulka / Chapati', 'Dal Tadka', 'Aloo Gobi', 'Steamed Rice & Curd', 'Green Salad'], bestPick: '2 Phulkas + Double Dal + Curd', watchOut: 'Keep white rice to 1 small scoop' },
      SNACKS: { items: ['Onion Pakoda', 'Roasted Chana', 'Tea / Black Coffee'], bestPick: 'Roasted Chana + Black Coffee', watchOut: 'Skip deep-fried pakodas on cut days' },
      DINNER: { items: ['Chapati', 'Paneer Butter Masala', 'Jeera Rice', 'Mixed Veg'], bestPick: '2 Chapatis + Paneer cubes (drain excess gravy)', watchOut: 'Avoid extra butter naan/rice' },
    },
    NON_VEG: {
      BREAKFAST: { items: ['Idli & Sambar', '2 Boiled Eggs', 'Bread Toast', 'Coffee / Milk'], bestPick: '2 Boiled Eggs + 2 Idlis', watchOut: 'Skip jam on toast' },
      LUNCH: { items: ['Chapati', 'Dal Fry', 'Curd', 'Rice & Rasam', 'Cucumber Salad'], bestPick: '2 Chapatis + Dal + Curd + Salad', watchOut: 'Avoid sugary drinks after lunch' },
      SNACKS: { items: ['Samosa', 'Boiled Corn', 'Tea / Coffee'], bestPick: 'Boiled Corn + Unsweetened Tea', watchOut: 'Samosa costs extra calories' },
      DINNER: { items: ['Chapati', 'Chicken Curry', 'Steamed Rice', 'Dal'], bestPick: 'Chicken pieces + 2 Chapatis', watchOut: 'Go easy on oily curry gravy' },
    },
    SPECIAL: {
      BREAKFAST: { items: ['Masala Dosa', '2 Boiled Eggs / Paneer Bhurji', 'Cut Fruits', 'Cold/Hot Coffee'], bestPick: 'Paneer Bhurji / Eggs + Fruits', watchOut: 'Watch extra ghee on dosa' },
      LUNCH: { items: ['Butter Roti', 'Rajma Masala', 'Paneer Do Pyaza', 'Curd & Salad'], bestPick: '2 Rotis + Rajma + Paneer + Salad', watchOut: 'Skip sweet lassi/gulab jamun' },
      SNACKS: { items: ['Pav Bhaji', 'Roasted Peanuts', 'Lemon Tea'], bestPick: 'Roasted Peanuts + Lemon Tea', watchOut: 'Buttered pav adds fast calories' },
      DINNER: { items: ['Tandoori Roti', 'Kadai Chicken / Mushroom', 'Dal Makhani', 'Salad'], bestPick: 'Tandoori Roti + Kadai Protein', watchOut: 'Limit creamy Dal Makhani' },
    },
  },
  TUE: {
    VEG: {
      BREAKFAST: { items: ['Poha with Peanuts', 'Moong Sprouts', 'Banana', 'Tea / Milk'], bestPick: 'Poha + Extra Sprouts', watchOut: 'Skip extra sev topping' },
      LUNCH: { items: ['Chapati', 'Rajma', 'Bhindi Fry', 'Curd & Rice'], bestPick: '2 Chapatis + Rajma + Curd', watchOut: 'Keep rice portion small' },
      SNACKS: { items: ['Veg Puff', 'Sprout Chaat', 'Coffee'], bestPick: 'Sprout Chaat + Black Coffee', watchOut: 'Puff pastry is mostly trans-fat' },
      DINNER: { items: ['Phulka', 'Chana Masala', 'Cabbage Poriyal', 'Buttermilk'], bestPick: '2 Phulkas + Chana Masala + Buttermilk', watchOut: 'Avoid late-night second helpings' },
    },
    NON_VEG: {
      BREAKFAST: { items: ['Poha', 'Omelette (2 Eggs)', 'Banana', 'Coffee'], bestPick: '2-Egg Omelette + Banana', watchOut: 'Ask for minimal oil on omelette' },
      LUNCH: { items: ['Chapati', 'Rajma', 'Curd', 'Rice & Sambar'], bestPick: '2 Chapatis + Rajma + Curd', watchOut: 'Skip fried papad' },
      SNACKS: { items: ['Bhel Puri', 'Tea'], bestPick: 'Light Bhel (skip sweet chutney)', watchOut: 'Avoid fried sev overload' },
      DINNER: { items: ['Chapati', 'Egg Curry', 'Veg Pulao', 'Raita'], bestPick: '2 Boiled Eggs from curry + 2 Chapatis', watchOut: 'Watch pulao oil' },
    },
    SPECIAL: {
      BREAKFAST: { items: ['Aloo Paratha', 'Curd', 'Boiled Eggs / Sprouts', 'Fruit Bowl'], bestPick: 'Eggs / Sprouts + 1 Paratha + Curd', watchOut: 'Skip extra butter cubes' },
      LUNCH: { items: ['Roti', 'Chole', 'Paneer Tikka Masala', 'Salad'], bestPick: '2 Rotis + Paneer Tikka + Salad', watchOut: 'Avoid heavy sweets' },
      SNACKS: { items: ['Veg Sandwich', 'Fruit Juice', 'Coffee'], bestPick: 'Grilled Veg Sandwich + Coffee', watchOut: 'Skip mayo spread' },
      DINNER: { items: ['Roti', 'Chicken Roast / Soya Chaap', 'Dal', 'Salad'], bestPick: 'Chicken Roast / Soya + Salad', watchOut: 'Keep carbs moderate at night' },
    },
  },
  WED: {
    VEG: {
      BREAKFAST: { items: ['Upma', 'Boiled Chana', 'Chutney', 'Milk / Coffee'], bestPick: 'Boiled Chana + Small Upma', watchOut: 'Upma is carb-dense—pair with protein' },
      LUNCH: { items: ['Chapati', 'Soya Chunk Curry', 'Dal', 'Curd & Rice'], bestPick: 'Soya Chunk Curry + 2 Chapatis', watchOut: 'Skip fried chips' },
      SNACKS: { items: ['Bread Pakoda', 'Roasted Makhana', 'Tea'], bestPick: 'Roasted Makhana + Tea', watchOut: 'Avoid Bread Pakoda' },
      DINNER: { items: ['Phulka', 'Palak Paneer', 'Dal', 'Salad'], bestPick: 'Palak Paneer + 2 Phulkas', watchOut: 'Skip dessert counter' },
    },
    NON_VEG: {
      BREAKFAST: { items: ['Upma', '2 Boiled Eggs', 'Toast', 'Coffee'], bestPick: '2 Boiled Eggs + 1 Toast', watchOut: 'Skip buttered toast' },
      LUNCH: { items: ['Chapati', 'Dal', 'Curd', 'Rice'], bestPick: '2 Chapatis + Double Dal + Curd', watchOut: 'Watch rice portion' },
      SNACKS: { items: ['Chana Chaat', 'Tea'], bestPick: 'Chana Chaat + Tea', watchOut: 'Keep tea sugar low' },
      DINNER: { items: ['Chapati', 'Pepper Chicken', 'Rasam Rice', 'Salad'], bestPick: 'Pepper Chicken + Salad + 1 Chapati', watchOut: 'Great high-protein night—skip sweets' },
    },
    SPECIAL: {
      BREAKFAST: { items: ['Uttapam', 'Boiled Eggs / Paneer', 'Fruits', 'Coffee'], bestPick: 'Eggs / Paneer + Fruits', watchOut: 'Limit uttapam to 1' },
      LUNCH: { items: ['Roti', 'Dal Tadka', 'Mixed Veg', 'Curd'], bestPick: '2 Rotis + Dal + Curd', watchOut: 'Skip ice cream' },
      SNACKS: { items: ['Cutlet', 'Sprouts', 'Green Tea'], bestPick: 'Sprouts + Green Tea', watchOut: 'Cutlet is deep-fried' },
      DINNER: { items: ['Roti', 'Butter Chicken / Shahi Paneer', 'Jeera Rice', 'Salad'], bestPick: 'Chicken / Paneer pieces + 2 Rotis', watchOut: 'Drain creamy gravy' },
    },
  },
  THU: {
    VEG: {
      BREAKFAST: { items: ['Pongal / Khichdi', 'Sambar', 'Sprouts', 'Coffee'], bestPick: 'Sprouts + Sambar + Small Khichdi', watchOut: 'Watch ghee in Pongal' },
      LUNCH: { items: ['Chapati', 'Kadi Pakoda', 'Aloo Matar', 'Rice'], bestPick: '2 Chapatis + Salad + Curd', watchOut: 'Kadi pakoda is calorie-dense' },
      SNACKS: { items: ['Biscuits', 'Roasted Corn', 'Tea'], bestPick: 'Roasted Corn + Tea', watchOut: 'Skip cream biscuits' },
      DINNER: { items: ['Phulka', 'Matar Paneer', 'Dal', 'Salad'], bestPick: 'Matar Paneer + 2 Phulkas', watchOut: 'Keep rice out at dinner' },
    },
    NON_VEG: {
      BREAKFAST: { items: ['Bread & Scrambled Eggs', 'Banana', 'Coffee'], bestPick: 'Scrambled Eggs + Banana', watchOut: 'Limit bread to 2 slices' },
      LUNCH: { items: ['Chapati', 'Dal', 'Curd', 'Veg Sabzi'], bestPick: '2 Chapatis + Dal + Curd', watchOut: 'Skip papad' },
      SNACKS: { items: ['Sweet Corn', 'Black Coffee'], bestPick: 'Sweet Corn + Black Coffee', watchOut: 'Go light on butter' },
      DINNER: { items: ['Chapati', 'Chicken Masala', 'Rice', 'Salad'], bestPick: 'Chicken Masala + 2 Chapatis + Salad', watchOut: 'Leave oily gravy behind' },
    },
    SPECIAL: {
      BREAKFAST: { items: ['Chole Bhature (mini)', 'Eggs / Sprouts', 'Fruit', 'Milk'], bestPick: 'Eggs / Sprouts + Fruit', watchOut: 'Skip fried bhature on cut days' },
      LUNCH: { items: ['Roti', 'Dal', 'Veg Kofta', 'Curd'], bestPick: '2 Rotis + Dal + Curd', watchOut: 'Kofta is fried—limit to 1' },
      SNACKS: { items: ['Dhokla', 'Tea / Coffee'], bestPick: 'Steamed Dhokla + Black Coffee', watchOut: 'Light snack, good pick!' },
      DINNER: { items: ['Roti', 'Grilled Fish / Paneer', 'Dal', 'Salad'], bestPick: 'Grilled Fish / Paneer + Salad', watchOut: 'Cleanest dinner of the week' },
    },
  },
  FRI: {
    VEG: {
      BREAKFAST: { items: ['Dosa', 'Sambar & Chutney', 'Sprouts', 'Coffee'], bestPick: '1 Plain Dosa + Sprouts + Sambar', watchOut: 'Skip coconut chutney excess' },
      LUNCH: { items: ['Chapati', 'Veg Biryani', 'Raita', 'Dal'], bestPick: 'Raita + 2 Chapatis + Dal', watchOut: 'Keep biryani to 1 modest plate' },
      SNACKS: { items: ['Samosa', 'Roasted Chana', 'Tea'], bestPick: 'Roasted Chana + Tea', watchOut: 'Skip samosa' },
      DINNER: { items: ['Phulka', 'Dal Makhani', 'Gobhi Masala', 'Salad'], bestPick: '2 Phulkas + Gobhi + Salad', watchOut: 'Go light on Dal Makhani' },
    },
    NON_VEG: {
      BREAKFAST: { items: ['Dosa', '2 Boiled Eggs', 'Sambar', 'Coffee'], bestPick: '2 Boiled Eggs + 1 Dosa', watchOut: 'Skip sugary tea' },
      LUNCH: { items: ['Chicken Biryani', 'Raita', 'Boiled Egg'], bestPick: 'Chicken pieces + Boiled Egg + Raita', watchOut: 'Keep biryani rice to half plate' },
      SNACKS: { items: ['Boiled Peanuts', 'Coffee'], bestPick: 'Boiled Peanuts + Coffee', watchOut: 'Great clean snack!' },
      DINNER: { items: ['Chapati', 'Egg Bhurji', 'Dal', 'Salad'], bestPick: 'Egg Bhurji + 2 Chapatis', watchOut: 'Avoid extra rice' },
    },
    SPECIAL: {
      BREAKFAST: { items: ['Puri Bhaji', 'Boiled Eggs / Paneer', 'Fruit', 'Coffee'], bestPick: 'Eggs / Paneer + Fruit', watchOut: 'Puri is deep-fried' },
      LUNCH: { items: ['Hyderabadi Biryani', 'Raita', 'Paneer / Chicken'], bestPick: 'Protein pieces + Raita + Salad', watchOut: 'Watch second rice helping' },
      SNACKS: { items: ['Spring Roll', 'Fruit Bowl', 'Tea'], bestPick: 'Fruit Bowl + Tea', watchOut: 'Skip spring roll' },
      DINNER: { items: ['Roti', 'Chicken Curry / Kadai Paneer', 'Dal', 'Salad'], bestPick: 'Chicken / Paneer + 2 Rotis', watchOut: 'Skip Friday dessert' },
    },
  },
  SAT: {
    VEG: {
      BREAKFAST: { items: ['Aloo Paratha', 'Curd', 'Sprouts', 'Coffee'], bestPick: '1 Paratha + Curd + Sprouts', watchOut: 'Weekend breakfast starts 07:30' },
      LUNCH: { items: ['Chapati', 'Chole', 'Jeera Rice', 'Salad'], bestPick: 'Chole + 2 Chapatis + Salad', watchOut: 'Limit rice' },
      SNACKS: { items: ['Poha / Bhel', 'Tea'], bestPick: 'Light Poha + Tea', watchOut: 'Skip fried sev' },
      DINNER: { items: ['Phulka', 'Paneer Bhurji', 'Dal', 'Buttermilk'], bestPick: 'Paneer Bhurji + 2 Phulkas', watchOut: 'Clean high-protein dinner' },
    },
    NON_VEG: {
      BREAKFAST: { items: ['Paratha', '2-Egg Omelette', 'Curd', 'Coffee'], bestPick: '2-Egg Omelette + Curd', watchOut: 'Weekend breakfast starts 07:30' },
      LUNCH: { items: ['Chapati', 'Dal', 'Curd', 'Veg Curry'], bestPick: '2 Chapatis + Dal + Curd', watchOut: 'Keep portion steady' },
      SNACKS: { items: ['Roasted Corn', 'Coffee'], bestPick: 'Roasted Corn + Black Coffee', watchOut: 'Great pre-workout fuel' },
      DINNER: { items: ['Chapati', 'Tandoori Chicken / Egg Curry', 'Salad'], bestPick: 'Tandoori Chicken + Salad', watchOut: 'Skip late-night fries' },
    },
    SPECIAL: {
      BREAKFAST: { items: ['Bread Omelette / Paneer Sandwich', 'Fruits', 'Milk'], bestPick: 'Protein Sandwich + Fruits', watchOut: 'Weekend breakfast 07:30–09:30' },
      LUNCH: { items: ['Roti', 'Rajma Chawal', 'Curd', 'Salad'], bestPick: 'Rajma + 2 Rotis + Curd', watchOut: 'Keep rice moderate' },
      SNACKS: { items: ['Paneer Pakoda', 'Sprouts', 'Tea'], bestPick: 'Sprouts + Tea', watchOut: 'Skip pakoda' },
      DINNER: { items: ['Roti', 'Chicken Tikka / Paneer Tikka', 'Dal', 'Salad'], bestPick: 'Tikka + Salad + 1 Roti', watchOut: 'Great macro split' },
    },
  },
};

export function getMessMenuForDay(
  day: DayKey,
  block: HostelBlock,
  category: MessCategory
): MessMeal[] {
  const timings = MESS_TIMINGS[block];
  const dayData = BASE_MENUS[day]?.[category] ?? BASE_MENUS.MON.VEG;
  const slots: Array<'BREAKFAST' | 'LUNCH' | 'SNACKS' | 'DINNER'> = [
    'BREAKFAST',
    'LUNCH',
    'SNACKS',
    'DINNER',
  ];

  return slots.map((slot) => ({
    slot,
    timingMH: day === 'SAT' && slot === 'BREAKFAST' ? MESS_TIMINGS.MH.WEEKEND_BREAKFAST : MESS_TIMINGS.MH[slot],
    timingLH: day === 'SAT' && slot === 'BREAKFAST' ? MESS_TIMINGS.LH.WEEKEND_BREAKFAST : MESS_TIMINGS.LH[slot],
    weekendBreakfast: timings.WEEKEND_BREAKFAST,
    items: dayData[slot].items,
    bestPick: dayData[slot].bestPick,
    watchOut: dayData[slot].watchOut,
  }));
}

export const TREAT_OPTIONS: TreatOption[] = [
  { id: 'treat-coffee', name: 'Cold Coffee', outlet: 'DC', cost: 25, note: 'Iced boost between classes' },
  { id: 'treat-samosa', name: 'Samosa (2 pcs)', outlet: 'Foodys', cost: 20, note: 'Quick evening crunch' },
  { id: 'treat-dessert', name: 'Brownie / Ice Cream', outlet: 'DC', cost: 30, note: 'Post-workout sweet treat' },
  { id: 'treat-maggi', name: 'Masala Maggi', outlet: 'Night Canteen', cost: 35, note: 'Late-night hostel classic' },
  { id: 'treat-roll', name: 'Chicken / Paneer Roll', outlet: 'Foodys', cost: 45, note: 'High-satiety campus wrap' },
  { id: 'treat-biryani', name: 'Biryani / Loaded Burger', outlet: 'Foodys', cost: 65, note: 'Weekend boss reward' },
];

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultProfile(): UserProfile {
  const today = getTodayIsoDate();
  return {
    onboarded: false,
    gmail: null,
    alterEgo: {
      codename: 'ROOT // KERNEL',
      triggerTotem: 'Cold water + headphones on',
      mantra: 'Execute the next rep. Zero negotiation.',
      awakened: false,
    },
    biometrics: {
      heightCm: 175,
      currentWeightKg: 76,
      targetWeightKg: 69,
      objective: 'LEAN_CUT',
      bodyTier: 'SKINNY_FAT_RECOMP',
    },
    facilities: ['GYM', 'HOSTEL_ROOM'],
    hostelBlock: 'MH',
    messCategory: 'NON_VEG',
    saturdayDayOrder: getNextSaturdayOrderFromCalendar(MOCK_ACADEMIC_CALENDAR),
    timetable: MOCK_VIT_TIMETABLE,
    academicCalendar: MOCK_ACADEMIC_CALENDAR,
    xp: 320,
    streakDays: 3,
    stepsToday: 2450,
    stepGoal: 8500,
    stepRewardClaimedToday: false,
    completedExerciseIdsToday: [],
    workoutBonusClaimedToday: false,
    completedRevisionIdsToday: [],
    loggedMessSlotsToday: [],
    walletPoints: 150,
    walletTransactions: [
      {
        id: 'tx-base-1',
        label: 'Weekly Base Food Treat Allowance',
        delta: 150,
        timestamp: today,
        category: 'BASE',
      },
    ],
    deepWorkMinutesToday: 0,
    deepWorkSessionsToday: 0,
    permissionsGranted: {
      location: false,
      sensors: false,
    },
    lastActiveDate: today,
    weekStartDate: today,
  };
}
