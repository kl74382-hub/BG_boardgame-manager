import { Meetup, MeetupCategory, MeetupColor, MeetupStatus, MeetupVisibility, Play } from '@/types';

export interface MeetupColorStyle {
  id: MeetupColor;
  label: string;
  barBg: string;
  barCompletedBg: string;
  barText: string;
  dot: string;
  badge: string;
  border: string;
  ring: string;
  hex: string;
}

export const MEETUP_COLOR_MAP: Record<MeetupColor, MeetupColorStyle> = {
  rose: {
    id: 'rose',
    label: '크림슨',
    barBg: 'bg-rose-600/90 hover:bg-rose-500 text-white',
    barCompletedBg: 'bg-rose-950/80 hover:bg-rose-900/80 text-rose-200 border border-rose-500/40',
    barText: 'text-rose-300',
    dot: 'bg-rose-500',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    border: 'border-rose-500/40',
    ring: 'ring-rose-500',
    hex: '#e11d48',
  },
  indigo: {
    id: 'indigo',
    label: '인디고',
    barBg: 'bg-indigo-600/90 hover:bg-indigo-500 text-white',
    barCompletedBg: 'bg-indigo-950/80 hover:bg-indigo-900/80 text-indigo-200 border border-indigo-500/40',
    barText: 'text-indigo-300',
    dot: 'bg-indigo-500',
    badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    border: 'border-indigo-500/40',
    ring: 'ring-indigo-500',
    hex: '#4f46e5',
  },
  sky: {
    id: 'sky',
    label: '블루',
    barBg: 'bg-sky-600/90 hover:bg-sky-500 text-white',
    barCompletedBg: 'bg-sky-950/80 hover:bg-sky-900/80 text-sky-200 border border-sky-500/40',
    barText: 'text-sky-300',
    dot: 'bg-sky-500',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    border: 'border-sky-500/40',
    ring: 'ring-sky-500',
    hex: '#0284c7',
  },
  emerald: {
    id: 'emerald',
    label: '에메랄드',
    barBg: 'bg-emerald-600/90 hover:bg-emerald-500 text-white',
    barCompletedBg: 'bg-emerald-950/80 hover:bg-emerald-900/80 text-emerald-200 border border-emerald-500/40',
    barText: 'text-emerald-300',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    border: 'border-emerald-500/40',
    ring: 'ring-emerald-500',
    hex: '#059669',
  },
  amber: {
    id: 'amber',
    label: '앰버',
    barBg: 'bg-amber-600/90 hover:bg-amber-500 text-white',
    barCompletedBg: 'bg-amber-950/80 hover:bg-amber-900/80 text-amber-200 border border-amber-500/40',
    barText: 'text-amber-300',
    dot: 'bg-amber-500',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    border: 'border-amber-500/40',
    ring: 'ring-amber-500',
    hex: '#d97706',
  },
  violet: {
    id: 'violet',
    label: '바이올렛',
    barBg: 'bg-violet-600/90 hover:bg-violet-500 text-white',
    barCompletedBg: 'bg-violet-950/80 hover:bg-violet-900/80 text-violet-200 border border-violet-500/40',
    barText: 'text-violet-300',
    dot: 'bg-violet-500',
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    border: 'border-violet-500/40',
    ring: 'ring-violet-500',
    hex: '#7c3aed',
  },
};

export const MEETUP_COLORS: MeetupColor[] = ['rose', 'sky', 'indigo', 'emerald', 'amber', 'violet'];

export const MEETUP_CATEGORY_META: Record<MeetupCategory, { label: string; emoji: string }> = {
  regular: { label: '정기 모임', emoji: '🎲' },
  flash: { label: '번개 모임', emoji: '⚡' },
  home: { label: '아지트/홈파티', emoji: '🏠' },
  event: { label: '행사/페스타', emoji: '🎪' },
  other: { label: '기타 일정', emoji: '📌' },
};

export const MEETUP_STATUS_META: Record<MeetupStatus, { label: string; badgeClass: string }> = {
  scheduled: {
    label: '예정',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  },
  completed: {
    label: '완료 · 추억',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  },
  cancelled: {
    label: '취소됨',
    badgeClass: 'bg-slate-700/60 text-slate-400 border-slate-600/50 line-through',
  },
};

export const MEETUP_VISIBILITY_META: Record<
  MeetupVisibility,
  { label: string; shortLabel: string; description: string; badgeClass: string; icon: string }
> = {
  private: {
    label: '나만 보기 (개인 일정)',
    shortLabel: '나만 보기',
    description: '작성자 본인 캘린더에만 표시됩니다',
    badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
    icon: '🔒',
  },
  shared: {
    label: '지정 멤버 공유',
    shortLabel: '멤버 공유',
    description: '선택한 사용자들의 캘린더에 함께 표시됩니다',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
    icon: '👥',
  },
  public: {
    label: '전체 공유 일정',
    shortLabel: '전체 공유',
    description: '함께 보는 공유 캘린더에서 모든 사용자가 볼 수 있습니다',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    icon: '🌐',
  },
};

export function resolveMeetupVisibility(meetup: Meetup): MeetupVisibility {
  if (meetup.visibility) return meetup.visibility;
  return meetup.isPublic === false ? 'private' : 'public';
}

export const WEEKDAY_LABELS_KR = ['일', '월', '화', '수', '목', '금', '토'] as const;

/**
 * Timezone-safe YYYY-MM-DD formatter using local calendar components.
 */
export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayDateKey(): string {
  return formatDateKey(new Date());
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatKoreanDateFull(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const weekday = WEEKDAY_LABELS_KR[d.getDay()];
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${weekday})`;
}

export function formatKoreanDateShort(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const weekday = WEEKDAY_LABELS_KR[d.getDay()];
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${weekday})`;
}

/**
 * Generates 35 or 42 calendar cells covering the full monthly grid (Sun - Sat).
 */
export interface CalendarCellDate {
  dateKey: string;
  year: number;
  month: number; // 0-indexed
  day: number;
  dayOfWeek: number; // 0 = Sun, 6 = Sat
  isCurrentMonth: boolean;
  isToday: boolean;
}

export function buildMonthGrid(year: number, month: number): CalendarCellDate[] {
  const todayKey = getTodayDateKey();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay(); // 0 (Sun) ~ 6 (Sat)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: CalendarCellDate[] = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, month, 1 - startOffset + i);
    const key = formatDateKey(cellDate);
    cells.push({
      dateKey: key,
      year: cellDate.getFullYear(),
      month: cellDate.getMonth(),
      day: cellDate.getDate(),
      dayOfWeek: cellDate.getDay(),
      isCurrentMonth: cellDate.getMonth() === month && cellDate.getFullYear() === year,
      isToday: key === todayKey,
    });
  }
  return cells;
}

/**
 * Checks whether dateKey falls inside meetup's [date, endDate || date].
 */
export function isMeetupOnDate(meetup: Meetup, dateKey: string): boolean {
  const start = meetup.date;
  const end = meetup.endDate && meetup.endDate >= start ? meetup.endDate : start;
  return dateKey >= start && dateKey <= end;
}

/**
 * Determines whether a meetup is finished (explicitly completed or end date is in the past).
 */
export function isMeetupFinished(meetup: Meetup, todayKey: string = getTodayDateKey()): boolean {
  if (meetup.status === 'cancelled') return false;
  if (meetup.status === 'completed') return true;
  const end = meetup.endDate && meetup.endDate >= meetup.date ? meetup.endDate : meetup.date;
  return end < todayKey;
}

/**
 * Returns plays associated with a meetup:
 * 1) Plays explicitly linked via play.meetupId === meetup.id
 * 2) Plays whose date falls within meetup's date range (unless explicitly linked to another meetup)
 */
export function getPlaysForMeetup(meetup: Meetup, allPlays: Play[]): Play[] {
  const start = meetup.date;
  const end = meetup.endDate && meetup.endDate >= start ? meetup.endDate : start;
  return allPlays.filter((play) => {
    if (play.meetupId) {
      return play.meetupId === meetup.id;
    }
    return play.date >= start && play.date <= end;
  });
}

/**
 * Formats minutes into concise Korean duration (e.g. "2시간 30분" or "45분").
 */
export function formatDurationKr(totalMinutes: number): string {
  if (!totalMinutes || totalMinutes <= 0) return '0분';
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins}분`;
  if (mins === 0) return `${hours}시간`;
  return `${hours}시간 ${mins}분`;
}

const HIDDEN_MEETUPS_PREFIX = 'bg_stats_hidden_meetups_';

export function getHiddenMeetupIds(viewerKey: string = 'guest'): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${HIDDEN_MEETUPS_PREFIX}${viewerKey}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function saveHiddenMeetupIds(viewerKey: string = 'guest', ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const unique = Array.from(new Set(ids));
    localStorage.setItem(`${HIDDEN_MEETUPS_PREFIX}${viewerKey}`, JSON.stringify(unique));
  } catch (err) {
    console.warn('Failed to save hidden meetup IDs:', err);
  }
}
