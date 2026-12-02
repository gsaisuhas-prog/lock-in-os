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

function extractSessionCookies(headers: Headers): string {
  const rawCookie = headers.get('set-cookie') ?? '';
  const jsid = rawCookie.match(/JSESSIONID=([^;]+)/i)?.[1];
  const serverId = rawCookie.match(/SERVERID=([^;]+)/i)?.[1];
  const parts: string[] = [];
  if (jsid) parts.push(`JSESSIONID=${jsid}`);
  if (serverId) parts.push(`SERVERID=${serverId}`);
  return parts.join('; ');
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

function mergeCookies(prev: string, headers: Headers): string {
  const next = extractSessionCookies(headers);
  if (!next) return prev;
  const map = new Map<string, string>();
  for (const part of `${prev}; ${next}`.split(';')) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      map.set(trimmed.slice(0, eq), trimmed.slice(eq + 1));
    }
  }
  return Array.from(map.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

export async function initVtopCaptchaSession(): Promise<VtopCaptchaSession> {
  const loginPageRes = await fetch(`${VTOP_BASE}/vtop/open/page`, {
    method: 'GET',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36',
    },
  });

  if (!loginPageRes.ok) {
    throw new Error(`VTOP returned HTTP ${loginPageRes.status}`);
  }

  const html = await loginPageRes.text();
  const root = parse(html);
  const csrfInput = root.querySelector('input[name="_csrf"]');
  let csrfToken = csrfInput?.getAttribute('value') ?? '';
  let jsessionId = extractSessionCookies(loginPageRes.headers);

  // Initialize VTOP prelogin session state (required before /vtop/login)
  if (csrfToken) {
    try {
      const setupRes = await fetch(`${VTOP_BASE}/vtop/prelogin/setup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36',
          ...(jsessionId ? { Cookie: jsessionId } : {}),
        },
        body: new URLSearchParams({ _csrf: csrfToken, flag: 'VTOP' }).toString(),
      });
      jsessionId = mergeCookies(jsessionId, setupRes.headers);
      if (setupRes.ok) {
        const setupHtml = await setupRes.text();
        const setupCsrf = parse(setupHtml)
          .querySelector('input[name="_csrf"]')
          ?.getAttribute('value');
        if (setupCsrf) csrfToken = setupCsrf;
      }
    } catch {
      // Continue to captcha fetch
    }
  }

  // Extract inline base64 captcha if already present
  const captchaImg = root.querySelector('#captchaBlock img, img[alt*="captcha" i], img[src*="captcha" i]');
  const inlineSrc = captchaImg?.getAttribute('src') ?? '';
  if (inlineSrc.startsWith('data:image')) {
    return { jsessionId, csrfToken, captchaBase64: inlineSrc };
  }

  const captchaRes = await fetch(`${VTOP_BASE}/vtop/get/new/captcha`, {
    method: 'GET',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36',
      ...(jsessionId ? { Cookie: jsessionId } : {}),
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
    return {
      jsessionId: extractSessionCookies(captchaRes.headers) || jsessionId,
      csrfToken,
      captchaBase64: imgSrc,
    };
  }

  const buf = await captchaRes.arrayBuffer();
  const b64 = arrayBufferToBase64(buf);
  return {
    jsessionId: extractSessionCookies(captchaRes.headers) || jsessionId,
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
  const { regNo, password, captchaText, session, semesterSubId = 'VL20252605' } = params;
  const cookieHeader = session.jsessionId.includes('=')
    ? session.jsessionId
    : session.jsessionId
    ? `JSESSIONID=${session.jsessionId}`
    : '';

  const form = new URLSearchParams({
    _csrf: session.csrfToken,
    username: regNo.trim().toUpperCase(),
    password,
    captchaStr: captchaText.trim(),
    gResponse: '',
  });

  const authRes = await fetch(`${VTOP_BASE}/vtop/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36',
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: form.toString(),
  });

  const authHtml = await authRes.text();
  const lowerAuth = authHtml.toLowerCase();
  if (
    lowerAuth.includes('invalid captcha') ||
    lowerAuth.includes('invalid username') ||
    lowerAuth.includes('vtoploginform') ||
    lowerAuth.includes('prelogin/setup')
  ) {
    throw new Error('VTOP login failed: invalid credentials, CAPTCHA, or session expired. Reload CAPTCHA and retry.');
  }

  const nextCookie = mergeCookies(cookieHeader, authRes.headers);
  const authRoot = parse(authHtml);
  const activeCsrf =
    authRoot.querySelector('input[name="_csrf"]')?.getAttribute('value') ||
    authRoot.querySelector('meta[name="_csrf"]')?.getAttribute('content') ||
    session.csrfToken;

  const sharedHeaders = {
    'Content-Type': 'application/x-www-form-urlencoded',
    'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36',
    ...(nextCookie ? { Cookie: nextCookie } : {}),
  };

  // 1. Discover available semesters from StudentTimeTable page
  const candidateSemesters: string[] = [];
  if (semesterSubId && semesterSubId !== 'VL20252605') {
    candidateSemesters.push(semesterSubId);
  }
  try {
    const ttPageRes = await fetch(`${VTOP_BASE}/vtop/academics/common/StudentTimeTable`, {
      method: 'POST',
      headers: sharedHeaders,
      body: new URLSearchParams({
        _csrf: activeCsrf,
        authorizedID: regNo.trim().toUpperCase(),
        verifyMenu: 'true',
      }).toString(),
    });
    if (ttPageRes.ok) {
      const ttPageHtml = await ttPageRes.text();
      const ttRoot = parse(ttPageHtml);
      ttRoot.querySelectorAll('select#semesterSubId option, select[name="semesterSubId"] option').forEach((opt) => {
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

  for (const semId of candidateSemesters.slice(0, 4)) {
    const ttBody = new URLSearchParams({
      _csrf: activeCsrf,
      authorizedID: regNo.trim().toUpperCase(),
      semesterSubId: semId,
    });

    const ttRes = await fetch(`${VTOP_BASE}/vtop/processViewTimeTable`, {
      method: 'POST',
      headers: sharedHeaders,
      body: ttBody.toString(),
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
  const calBody = new URLSearchParams({
    _csrf: activeCsrf,
    authorizedID: regNo.trim().toUpperCase(),
    semSubId: activeSemesterId,
  });

  let academicCalendar: AcademicCalendarEvent[] = [];
  try {
    const calRes = await fetch(`${VTOP_BASE}/vtop/academics/common/CalendarPreview`, {
      method: 'POST',
      headers: sharedHeaders,
      body: calBody.toString(),
    });
    if (calRes.ok) {
      const calHtml = await calRes.text();
      academicCalendar = parseVtopAcademicCalendarHtml(calHtml);
    }
  } catch {
    // Non-blocking: fallback calendar remains if endpoint differs
  }

  if (timetable.length === 0 && academicCalendar.length === 0) {
    throw new Error(
      `Connected to VTOP (checked ${candidateSemesters.slice(0, 3).join(', ')}), but no timetable or calendar rows were parsed.`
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

export function parseVtopTimetableHtml(html: string): TimetableSlot[] {
  const root = parse(html);
  const rows = root.querySelectorAll('table tr');
  const slots: TimetableSlot[] = [];
  const validDays: TimetableSlot['day'][] = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

  rows.forEach((row, idx) => {
    const cells = row.querySelectorAll('td').map((td) => td.text.replace(/\s+/g, ' ').trim());
    if (cells.length < 4) return;

    const courseField = cells.find((c) => /^[A-Z]{3,4}\d{3,4}[A-Z]?/.test(c));
    if (!courseField) return;

    const codeMatch = courseField.match(/^([A-Z]{3,4}\d{3,4}[A-Z]?)/);
    const courseCode = codeMatch ? codeMatch[1] : `COURSE${idx}`;
    const nextCellTitle = cells[cells.indexOf(courseField) + 1] ?? '';
    const inlineTitle = courseField.replace(courseCode, '').replace(/^[\s-]+/, '').trim();
    const courseTitle = inlineTitle || (nextCellTitle.length > 3 ? nextCellTitle : courseCode);
    const slotCode = cells.find((c) => /^[A-G][12]|^L\d+/.test(c)) ?? 'A1';
    const venue = cells.find((c) => /(SJT|TT|PRP|SMV|CDMM|GDN|MB)-?\w+/i.test(c)) ?? 'SJT';
    const isLab = courseCode.endsWith('P') || slotCode.startsWith('L');

    // Infer weekday from row text if present, else distribute cleanly
    const dayCell = cells.find((c) => validDays.includes(c.slice(0, 3).toUpperCase() as TimetableSlot['day']));
    const day = dayCell
      ? (dayCell.slice(0, 3).toUpperCase() as TimetableSlot['day'])
      : validDays[idx % validDays.length];

    slots.push({
      id: `vtop-${idx}-${courseCode}`,
      day,
      courseCode,
      courseTitle,
      slotCode,
      venue,
      startTime: isLab ? '14:00' : '09:00',
      endTime: isLab ? '15:40' : '09:50',
      type: isLab ? 'LAB' : 'THEORY',
    });
  });

  return slots;
}
