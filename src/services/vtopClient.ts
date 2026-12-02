import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { parse } from 'node-html-parser';
import {
  AcademicCalendarEvent,
  SaturdayDayOrder,
  TimetableSlot,
  VtopCaptchaSession,
} from '../types';

const VTOP_BASE = 'https://vtop.vit.ac.in';
const KEY_USER = 'lockin_vtop_regno';
const KEY_PASS = 'lockin_vtop_password';
const UA = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36';

export async function saveVtopCredentials(regNo: string, password: string): Promise<void> {
  const cleanReg = regNo.trim().toUpperCase();
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(KEY_USER, cleanReg);
    return;
  }
  await SecureStore.setItemAsync(KEY_USER, cleanReg);
  await SecureStore.setItemAsync(KEY_PASS, password);
}

export async function loadVtopCredentials(): Promise<{ regNo: string; password: string } | null> {
  if (Platform.OS === 'web') {
    const regNo = await AsyncStorage.getItem(KEY_USER);
    return regNo ? { regNo, password: '' } : null;
  }
  try {
    const regNo = await SecureStore.getItemAsync(KEY_USER);
    const password = await SecureStore.getItemAsync(KEY_PASS);
    if (!regNo || !password) return null;
    return { regNo, password };
  } catch {
    return null;
  }
}

export async function clearVtopCredentials(): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(KEY_USER);
    return;
  }
  await SecureStore.deleteItemAsync(KEY_USER);
  await SecureStore.deleteItemAsync(KEY_PASS);
}

function extractCsrf(html: string): string {
  const root = parse(html);
  return (
    root.querySelector('input[name="_csrf"]')?.getAttribute('value') ||
    root.querySelector('meta[name="_csrf"]')?.getAttribute('content') ||
    html.match(/name="_csrf"\s+value="([^"]+)"/i)?.[1] ||
    ''
  );
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const triple = (a << 16) | (b << 8) | c;
    result += chars[(triple >> 18) & 63];
    result += chars[(triple >> 12) & 63];
    result += i + 1 < bytes.length ? chars[(triple >> 6) & 63] : '=';
    result += i + 2 < bytes.length ? chars[triple & 63] : '=';
  }
  return result;
}

export async function initVtopCaptchaSession(): Promise<VtopCaptchaSession> {
  const openRes = await fetch(`${VTOP_BASE}/vtop/open/page`, {
    method: 'GET',
    credentials: 'include',
    headers: { 'User-Agent': UA },
  });

  if (!openRes.ok) {
    throw new Error(`VTOP returned HTTP ${openRes.status}`);
  }

  const openHtml = await openRes.text();
  let csrfToken = extractCsrf(openHtml);

  // Initialize VTOP prelogin state (required before /vtop/login)
  if (csrfToken) {
    const setupRes = await fetch(`${VTOP_BASE}/vtop/prelogin/setup`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': UA,
      },
      body: new URLSearchParams({ _csrf: csrfToken, flag: 'VTOP' }).toString(),
    });
    if (setupRes.ok) {
      const setupHtml = await setupRes.text();
      const nextCsrf = extractCsrf(setupHtml);
      if (nextCsrf) csrfToken = nextCsrf;
    }
  }

  const captchaRes = await fetch(`${VTOP_BASE}/vtop/get/new/captcha`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'User-Agent': UA,
      'X-Requested-With': 'XMLHttpRequest',
    },
  });

  if (!captchaRes.ok) {
    throw new Error('Could not fetch VTOP CAPTCHA image.');
  }

  const contentType = (captchaRes.headers.get('content-type') ?? '').toLowerCase();
  if (contentType.includes('text/html') || contentType.includes('text/plain')) {
    const captchaHtml = await captchaRes.text();
    const cRoot = parse(captchaHtml);
    const imgSrc =
      cRoot.querySelector('img')?.getAttribute('src') ??
      captchaHtml.match(/src=["'](data:image\/[^"']+)["']/i)?.[1] ??
      '';
    if (!imgSrc.startsWith('data:image')) {
      throw new Error('VTOP CAPTCHA HTML did not contain an image.');
    }
    return { jsessionId: 'native-cookie-jar', csrfToken, captchaBase64: imgSrc };
  }

  const buf = await captchaRes.arrayBuffer();
  const b64 = arrayBufferToBase64(buf);
  return {
    jsessionId: 'native-cookie-jar',
    csrfToken,
    captchaBase64: `data:image/jpeg;base64,${b64}`,
  };
}

export interface VtopSyncResult {
  timetable: TimetableSlot[];
  academicCalendar: AcademicCalendarEvent[];
  detectedSaturdayOrder: SaturdayDayOrder;
}

export async function loginAndSyncVtopAcademicData(params: {
  regNo: string;
  password: string;
  captchaText: string;
  session: VtopCaptchaSession;
  semesterSubId?: string;
}): Promise<VtopSyncResult> {
  const { regNo, password, captchaText, session, semesterSubId } = params;
  const authorizedID = regNo.trim().toUpperCase();

  const loginRes = await fetch(`${VTOP_BASE}/vtop/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': UA,
    },
    body: new URLSearchParams({
      _csrf: session.csrfToken,
      username: authorizedID,
      password,
      captchaStr: captchaText.trim(),
      gResponse: '',
    }).toString(),
  });

  const authHtml = await loginRes.text();
  const lowerAuth = authHtml.toLowerCase();

  if (
    lowerAuth.includes('invalid captcha') ||
    lowerAuth.includes('invalid username') ||
    lowerAuth.includes('vtoploginform') ||
    lowerAuth.includes('prelogin/setup')
  ) {
    throw new Error(
      'VTOP rejected login (invalid credentials, CAPTCHA, or expired session). Reload CAPTCHA and retry.'
    );
  }

  let activeCsrf = extractCsrf(authHtml);
  if (!activeCsrf) {
    const contentRes = await fetch(`${VTOP_BASE}/vtop/content`, {
      method: 'GET',
      credentials: 'include',
      headers: { 'User-Agent': UA },
    });
    if (contentRes.ok) {
      activeCsrf = extractCsrf(await contentRes.text());
    }
  }
  activeCsrf = activeCsrf || session.csrfToken;

  const postHeaders = {
    'Content-Type': 'application/x-www-form-urlencoded',
    'User-Agent': UA,
    'X-Requested-With': 'XMLHttpRequest',
  };

  // 1. Discover available semesters from StudentTimeTable page
  const candidateSemesters: string[] = [];
  if (semesterSubId) candidateSemesters.push(semesterSubId);

  try {
    const ttPageRes = await fetch(`${VTOP_BASE}/vtop/academics/common/StudentTimeTable`, {
      method: 'POST',
      credentials: 'include',
      headers: postHeaders,
      body: new URLSearchParams({
        verifyMenu: 'true',
        authorizedID,
        _csrf: activeCsrf,
        nocache: String(Date.now()),
      }).toString(),
    });
    if (ttPageRes.ok) {
      const ttPageHtml = await ttPageRes.text();
      const ttCsrf = extractCsrf(ttPageHtml);
      if (ttCsrf) activeCsrf = ttCsrf;
      const ttRoot = parse(ttPageHtml);
      ttRoot
        .querySelectorAll('select#semesterSubId option, select[name="semesterSubId"] option')
        .forEach((opt) => {
          const val = opt.getAttribute('value')?.trim();
          if (val && !candidateSemesters.includes(val)) {
            candidateSemesters.push(val);
          }
        });
    }
  } catch {
    // Fall back to standard VIT semester IDs
  }

  for (const fb of ['VL20262705', 'VL20262701', 'VL20252605', 'VL20252601']) {
    if (!candidateSemesters.includes(fb)) candidateSemesters.push(fb);
  }

  // 2. Fetch Timetable across discovered semesters (Winter / Fall)
  let timetable: TimetableSlot[] = [];
  let activeSemesterId = candidateSemesters[0] ?? 'VL20262705';

  for (const semId of candidateSemesters.slice(0, 5)) {
    const ttRes = await fetch(`${VTOP_BASE}/vtop/processViewTimeTable`, {
      method: 'POST',
      credentials: 'include',
      headers: postHeaders,
      body: new URLSearchParams({
        authorizedID,
        semesterSubId: semId,
        _csrf: activeCsrf,
      }).toString(),
    });

    if (ttRes.ok) {
      const ttHtml = await ttRes.text();
      const parsed = parseVtopTimetableHtml(ttHtml);
      if (parsed.length > 0) {
        timetable = parsed;
        activeSemesterId = semId;
        break;
      }
    }
  }

  // 3. Fetch Academic Calendar (Holidays + Saturday Day Orders)
  let academicCalendar: AcademicCalendarEvent[] = [];
  try {
    const calRes = await fetch(`${VTOP_BASE}/vtop/academics/common/CalendarPreview`, {
      method: 'POST',
      credentials: 'include',
      headers: postHeaders,
      body: new URLSearchParams({
        verifyMenu: 'true',
        authorizedID,
        _csrf: activeCsrf,
        nocache: String(Date.now()),
      }).toString(),
    });
    if (calRes.ok) {
      const calHtml = await calRes.text();
      academicCalendar = parseVtopAcademicCalendarHtml(calHtml);
    }

    if (academicCalendar.length === 0) {
      const monthRes = await fetch(`${VTOP_BASE}/vtop/processViewCalendar`, {
        method: 'POST',
        credentials: 'include',
        headers: postHeaders,
        body: new URLSearchParams({
          calDate: new Date().toISOString().slice(0, 10),
          semSubId: activeSemesterId,
          classGroupId: 'ALL',
          authorizedID,
          _csrf: activeCsrf,
        }).toString(),
      });
      if (monthRes.ok) {
        academicCalendar = parseVtopAcademicCalendarHtml(await monthRes.text());
      }
    }
  } catch {
    // Non-blocking: fallback calendar remains if endpoint differs
  }

  if (timetable.length === 0 && academicCalendar.length === 0) {
    throw new Error(
      `Signed in to VTOP, but no timetable rows were found across semesters (${candidateSemesters.slice(0, 3).join(', ')}).`
    );
  }

  const nextOrder =
    academicCalendar.find((e) => e.type === 'DAY_ORDER' && e.dayOrder && e.dayOrder !== 'OFF')
      ?.dayOrder ?? 'OFF';

  return {
    timetable,
    academicCalendar,
    detectedSaturdayOrder: nextOrder,
  };
}

export async function loginAndFetchVtopTimetable(params: {
  regNo: string;
  password: string;
  captchaText: string;
  session: VtopCaptchaSession;
  semesterSubId?: string;
}): Promise<TimetableSlot[]> {
  const res = await loginAndSyncVtopAcademicData(params);
  return res.timetable;
}

export function parseVtopAcademicCalendarHtml(html: string): AcademicCalendarEvent[] {
  const root = parse(html);
  const rows = root.querySelectorAll('table tr');
  const events: AcademicCalendarEvent[] = [];

  rows.forEach((row, idx) => {
    const cells = row.querySelectorAll('td').map((td) => td.text.replace(/\s+/g, ' ').trim());
    if (cells.length < 2) return;
    const text = cells.join(' ');
    const lower = text.toLowerCase();

    const dateMatch = text.match(/\b(\d{2}-[A-Za-z]{3}-\d{4}|\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})\b/);
    const date = dateMatch ? dateMatch[1] : cells[0] || `Row ${idx + 1}`;

    let dayOrder: SaturdayDayOrder | undefined;
    if (lower.includes('monday day order') || lower.includes('mon order')) dayOrder = 'MON';
    else if (lower.includes('tuesday day order') || lower.includes('tue order')) dayOrder = 'TUE';
    else if (lower.includes('wednesday day order') || lower.includes('wed order')) dayOrder = 'WED';
    else if (lower.includes('thursday day order') || lower.includes('thu order')) dayOrder = 'THU';
    else if (lower.includes('friday day order') || lower.includes('fri order')) dayOrder = 'FRI';

    const isHoliday = lower.includes('holiday') || lower.includes('no instructional');
    const isExam = lower.includes('cat') || lower.includes('fat') || lower.includes('exam');

    if (dayOrder || isHoliday || isExam) {
      events.push({
        id: `vtop-cal-${idx}`,
        date,
        title: cells[1] || text.slice(0, 60),
        type: dayOrder ? 'DAY_ORDER' : isHoliday ? 'HOLIDAY' : 'EXAM',
        dayOrder: dayOrder ?? (isHoliday ? 'OFF' : undefined),
      });
    }
  });

  return events;
}

const THEORY_START_TIMES = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '12:50',
  '14:00', '15:00', '16:00', '17:00', '18:00', '19:00',
];

export function parseVtopTimetableHtml(html: string): TimetableSlot[] {
  const root = parse(html);
  const rows = root.querySelectorAll('table tr');
  const titleMap = new Map<string, string>();
  const gridSlots: TimetableSlot[] = [];
  const courseRows: TimetableSlot[] = [];
  const validDays: TimetableSlot['day'][] = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

  rows.forEach((row, idx) => {
    const cells = row.querySelectorAll('td').map((td) => td.text.replace(/\s+/g, ' ').trim());
    if (cells.length < 3) return;

    // 1. Collect Course Code -> Title from registered courses table
    const courseCell = cells.find((c) => /^[A-Z]{3,4}\d{3,4}[A-Z]?(\s|$|-)/.test(c));
    if (courseCell) {
      const code = courseCell.match(/^([A-Z]{3,4}\d{3,4}[A-Z]?)/)?.[1] ?? '';
      if (code) {
        const inline = courseCell.replace(code, '').replace(/^[\s-]+/, '').trim();
        const nextCell = cells[cells.indexOf(courseCell) + 1] ?? '';
        const title = inline || (nextCell.length > 3 ? nextCell : code);
        titleMap.set(code, title);

        const slotCode = cells.find((c) => /^[A-G][12]|^L\d+/.test(c)) ?? 'A1';
        const venue = cells.find((c) => /(SJT|TT|PRP|SMV|CDMM|GDN|MB)-?\w+/i.test(c)) ?? 'SJT';
        const isLab = code.endsWith('P') || slotCode.startsWith('L');
        courseRows.push({
          id: `vtop-c-${idx}-${code}`,
          day: validDays[courseRows.length % validDays.length],
          courseCode: code,
          courseTitle: title,
          slotCode,
          venue,
          startTime: isLab ? '14:00' : '09:00',
          endTime: isLab ? '15:40' : '09:50',
          type: isLab ? 'LAB' : 'THEORY',
        });
      }
    }

    // 2. Parse VTOP Weekly Grid rows (MON..FRI with cells like A1-BCSE202L-TH-SJT-304-ALL)
    const firstUpper = cells[0].toUpperCase().slice(0, 3);
    if (validDays.includes(firstUpper as TimetableSlot['day'])) {
      const day = firstUpper as TimetableSlot['day'];
      cells.slice(1).forEach((cell, colIdx) => {
        const gridMatch = cell.match(/^([A-Z]\d+|L\d+)-([A-Z]{3,4}\d{3,4}[A-Z]?)-([A-Z]+)-([A-Z0-9-]+?)(?:-ALL)?$/i);
        if (!gridMatch) return;
        const [, slotCode, code, kind, venue] = gridMatch;
        const isLab = kind === 'LO' || kind === 'ELA' || slotCode.startsWith('L') || code.endsWith('P');
        const start = THEORY_START_TIMES[Math.min(colIdx, THEORY_START_TIMES.length - 1)];
        const [sh, sm] = start.split(':').map(Number);
        const end = `${String(sh).padStart(2, '0')}:${String(Math.min(55, sm + 50)).padStart(2, '0')}`;
        gridSlots.push({
          id: `vtop-g-${day}-${colIdx}-${code}`,
          day,
          courseCode: code.toUpperCase(),
          courseTitle: titleMap.get(code.toUpperCase()) ?? code.toUpperCase(),
          slotCode,
          venue,
          startTime: start,
          endTime: end,
          type: isLab ? 'LAB' : 'THEORY',
        });
      });
    }
  });

  // Backfill titles on grid slots if course table appeared below the grid
  if (gridSlots.length > 0) {
    return gridSlots.map((s) => ({
      ...s,
      courseTitle: titleMap.get(s.courseCode) ?? s.courseTitle,
    }));
  }

  return courseRows;
}
