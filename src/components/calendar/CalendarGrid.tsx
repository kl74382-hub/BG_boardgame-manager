'use client';

import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Plus,
  Trophy,
  History,
  Sparkles,
  Calendar,
  Dices,
  Clock,
  Users,
  Eye,
  EyeOff,
  ExternalLink,
} from 'lucide-react';
import { Meetup, Play, Player } from '@/types';
import {
  MEETUP_COLOR_MAP,
  MEETUP_VISIBILITY_META,
  WEEKDAY_LABELS_KR,
  buildMonthGrid,
  formatDurationKr,
  formatKoreanDateShort,
  getPlaysForMeetup,
  getTodayDateKey,
  isMeetupFinished,
  isMeetupOnDate,
  resolveMeetupVisibility,
} from '@/lib/calendar-utils';

export type CalendarFilterMode = 'all' | 'meetups' | 'plays';

interface CalendarGridProps {
  year: number;
  month: number; // 0-indexed
  selectedDate: string;
  meetups: Meetup[];
  plays: Play[];
  players: Player[];
  filterMode: CalendarFilterMode;
  canManage: boolean;
  hiddenMeetupIdSet?: Set<string>;
  onChangeYearMonth: (year: number, month: number) => void;
  onSelectDate: (dateKey: string) => void;
  onQuickAddMeetup: (dateKey: string) => void;
  onToggleHideMeetup?: (meetup: Meetup) => void;
  onChangeFilterMode: (mode: CalendarFilterMode) => void;
  onJumpToday: () => void;
  onJumpLatestPlay?: () => void;
  latestPlayDate?: string;
}

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  year,
  month,
  selectedDate,
  meetups,
  plays,
  players,
  filterMode,
  canManage,
  hiddenMeetupIdSet,
  onChangeYearMonth,
  onSelectDate,
  onQuickAddMeetup,
  onToggleHideMeetup,
  onChangeFilterMode,
  onJumpToday,
  onJumpLatestPlay,
  latestPlayDate,
}) => {
  const todayKey = getTodayDateKey();
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(year);
  const [barMenuState, setBarMenuState] = useState<{
    meetup: Meetup;
    dateKey: string;
    x: number;
    y: number;
  } | null>(null);

  const cells = useMemo(() => buildMonthGrid(year, month), [year, month]);

  // Index plays by dateKey for O(1) cell lookup
  const playsByDate = useMemo(() => {
    const map = new Map<string, Play[]>();
    for (const play of plays) {
      const list = map.get(play.date);
      if (list) list.push(play);
      else map.set(play.date, [play]);
    }
    return map;
  }, [plays]);

  // Precompute play counts per meetup for quick badge rendering on calendar bars
  const meetupPlayCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of meetups) {
      map.set(m.id, getPlaysForMeetup(m, plays).length);
    }
    return map;
  }, [meetups, plays]);

  // Precompute which year-months have activity for the month picker dots
  const activeYearMonths = useMemo(() => {
    const set = new Set<string>();
    for (const p of plays) {
      if (p.date?.length >= 7) set.add(p.date.slice(0, 7));
    }
    for (const m of meetups) {
      if (m.date?.length >= 7) set.add(m.date.slice(0, 7));
    }
    return set;
  }, [plays, meetups]);

  // Monthly summary metrics for the displayed year-month
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const monthlyStats = useMemo(() => {
    const monthPlays = plays.filter((p) => p.date.startsWith(monthPrefix));
    const monthMeetups = meetups.filter(
      (m) => m.date.startsWith(monthPrefix) || (m.endDate && m.endDate.startsWith(monthPrefix))
    );
    const scheduledCount = monthMeetups.filter((m) => !isMeetupFinished(m, todayKey) && m.status !== 'cancelled').length;
    const completedCount = monthMeetups.filter((m) => isMeetupFinished(m, todayKey)).length;
    const totalMinutes = monthPlays.reduce((acc, p) => acc + (p.durationMinutes || 0), 0);
    const uniqueGames = new Set(monthPlays.map((p) => p.gameId)).size;
    const uniquePlayers = new Set<string>();
    for (const p of monthPlays) {
      for (const ps of p.playerScores) uniquePlayers.add(ps.playerId);
    }
    return {
      monthPlays,
      monthMeetups,
      scheduledCount,
      completedCount,
      totalMinutes,
      uniqueGames,
      uniquePlayers: uniquePlayers.size,
    };
  }, [plays, meetups, monthPrefix, todayKey]);

  // Monthly memory cards (finished meetups + play days with records in this month)
  const monthlyMemories = useMemo(() => {
    type MemoryEntry = {
      id: string;
      dateKey: string;
      title: string;
      subtitle?: string;
      note?: string;
      plays: Play[];
      colorHex: string;
      isMeetup: boolean;
    };

    const entries: MemoryEntry[] = [];
    const coveredPlayIds = new Set<string>();

    for (const m of monthlyStats.monthMeetups) {
      if (m.status === 'cancelled') continue;
      const linked = getPlaysForMeetup(m, plays);
      const finished = isMeetupFinished(m, todayKey);
      if (finished || linked.length > 0) {
        for (const p of linked) coveredPlayIds.add(p.id);
        entries.push({
          id: m.id,
          dateKey: m.date,
          title: m.title,
          subtitle: m.locationName,
          note: m.memoryNote || m.notes,
          plays: linked,
          colorHex: MEETUP_COLOR_MAP[m.color || 'rose'].hex,
          isMeetup: true,
        });
      }
    }

    // Group remaining uncovered plays by date
    const remainingByDate = new Map<string, Play[]>();
    for (const p of monthlyStats.monthPlays) {
      if (coveredPlayIds.has(p.id)) continue;
      const list = remainingByDate.get(p.date);
      if (list) list.push(p);
      else remainingByDate.set(p.date, [p]);
    }

    for (const [dateKey, dayList] of Array.from(remainingByDate.entries())) {
      const firstLoc = dayList.find((p) => p.locationName)?.locationName;
      const firstTitle = dayList[0]?.gameTitleKr || '보드게임 플레이';
      const title =
        dayList.length > 1 ? `${firstTitle} 외 ${dayList.length - 1}판` : firstTitle;
      entries.push({
        id: `day-${dateKey}`,
        dateKey,
        title,
        subtitle: firstLoc,
        note: dayList.find((p) => p.notes)?.notes,
        plays: dayList,
        colorHex: '#6366f1',
        isMeetup: false,
      });
    }

    return entries.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [monthlyStats, plays, todayKey]);

  const handlePrevMonth = () => {
    if (month === 0) onChangeYearMonth(year - 1, 11);
    else onChangeYearMonth(year, month - 1);
  };

  const handleNextMonth = () => {
    if (month === 11) onChangeYearMonth(year + 1, 0);
    else onChangeYearMonth(year, month + 1);
  };

  const mePlayer = useMemo(() => players.find((p) => p.isUser), [players]);

  return (
    <div className="space-y-5">
      {/* Main Calendar Card */}
      <div className="bg-slate-900/95 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {/* Top Naver-Style Toolbar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-900">
          {/* Left: Filter Mode Pills */}
          <div className="flex items-center bg-slate-950/80 border border-slate-800 rounded-xl p-1 text-xs font-bold">
            {(
              [
                { id: 'all', label: '전체' },
                { id: 'meetups', label: '모임' },
                { id: 'plays', label: '기록' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeFilterMode(tab.id)}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  filterMode === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Center: Prominent Year. Month. Selector */}
          <div className="flex items-center gap-1.5 sm:gap-2 relative">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              aria-label="이전 달"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setPickerYear(year);
                setIsMonthPickerOpen(!isMonthPickerOpen);
              }}
              className="px-3 py-1 rounded-xl hover:bg-slate-800 text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-1 transition-colors"
            >
              <span>
                {year}. {String(month + 1).padStart(2, '0')}.
              </span>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              aria-label="다음 달"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Quick Year/Month Picker Popover */}
            {isMonthPickerOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsMonthPickerOpen(false)}
                />
                <div className="absolute left-1/2 -translate-x-1/2 top-11 w-64 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-50 p-3 space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <button
                      type="button"
                      onClick={() => setPickerYear((y) => y - 1)}
                      className="p-1 rounded-lg hover:bg-slate-800 text-slate-300"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="font-extrabold text-sm text-white">{pickerYear}년</span>
                    <button
                      type="button"
                      onClick={() => setPickerYear((y) => y + 1)}
                      className="p-1 rounded-lg hover:bg-slate-800 text-slate-300"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {Array.from({ length: 12 }, (_, mIdx) => {
                      const key = `${pickerYear}-${String(mIdx + 1).padStart(2, '0')}`;
                      const hasActivity = activeYearMonths.has(key);
                      const isCurrent = pickerYear === year && mIdx === month;
                      return (
                        <button
                          key={mIdx}
                          type="button"
                          onClick={() => {
                            onChangeYearMonth(pickerYear, mIdx);
                            setIsMonthPickerOpen(false);
                          }}
                          className={`relative py-2 rounded-xl text-xs font-bold transition-all ${
                            isCurrent
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'bg-slate-800/70 hover:bg-slate-700 text-slate-300'
                          }`}
                        >
                          {mIdx + 1}월
                          {hasActivity && (
                            <span
                              className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${
                                isCurrent ? 'bg-amber-300' : 'bg-rose-400'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right: Today & Latest Play Jump Buttons */}
          <div className="flex items-center gap-1.5">
            {onJumpLatestPlay && latestPlayDate && (
              <button
                type="button"
                onClick={onJumpLatestPlay}
                title={`최근 플레이 기록 (${latestPlayDate})으로 이동`}
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1 transition-colors"
              >
                <History className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">최근 기록</span>
              </button>
            )}
            <button
              type="button"
              onClick={onJumpToday}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition-colors"
            >
              오늘
            </button>
          </div>
        </div>

        {/* Monthly Summary Strip */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-950/60 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-slate-300">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-rose-400" />
              <span>
                모임 <strong className="text-white">{monthlyStats.monthMeetups.length}</strong>건
                {monthlyStats.scheduledCount > 0 && (
                  <span className="text-slate-500 ml-1">
                    (예정 {monthlyStats.scheduledCount})
                  </span>
                )}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <Dices className="w-3.5 h-3.5 text-indigo-400" />
              <span>
                플레이 <strong className="text-white">{monthlyStats.monthPlays.length}</strong>판
                {monthlyStats.uniqueGames > 0 && (
                  <span className="text-slate-500 ml-1">({monthlyStats.uniqueGames}종)</span>
                )}
              </span>
            </span>
            <span className="hidden sm:flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                <strong className="text-white">{formatDurationKr(monthlyStats.totalMinutes)}</strong>
              </span>
            </span>
            {monthlyStats.uniquePlayers > 0 && (
              <span className="hidden md:flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-sky-400" />
                <span>
                  멤버 <strong className="text-white">{monthlyStats.uniquePlayers}</strong>명
                </span>
              </span>
            )}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2 rounded-sm bg-rose-600 inline-block" />
              모임 일정
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2 rounded-sm bg-indigo-500/40 border border-indigo-400/70 inline-block" />
              플레이 기록
            </span>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 border-b border-slate-800 bg-slate-900/70">
          {WEEKDAY_LABELS_KR.map((label, idx) => (
            <div
              key={label}
              className={`py-2 text-center text-[11px] font-bold tracking-wider ${
                idx === 0 ? 'text-rose-400' : idx === 6 ? 'text-sky-400' : 'text-slate-400'
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Monthly Grid Cells */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-800/75">
          {cells.map((cell) => {
            const isSelected = cell.dateKey === selectedDate;
            const cellMeetups =
              filterMode === 'plays'
                ? []
                : meetups.filter((m) => isMeetupOnDate(m, cell.dateKey));
            const cellPlays =
              filterMode === 'meetups' ? [] : playsByDate.get(cell.dateKey) || [];

            // Determine visible meetups and play bars for clean Naver-style stacking
            const visibleMeetups = cellMeetups.slice(0, 3);
            const maxPlayBars = Math.max(0, 3 - visibleMeetups.length);

            // Check if user won any game on this date
            const userWonToday = cellPlays.some((p) =>
              p.playerScores.some(
                (ps) => ps.winner && (mePlayer ? ps.playerId === mePlayer.id : ps.playerId === 'player-me')
              )
            );

            // Build concise play bars
            const playBarsToShow: Array<{ id: string; label: string; isOverflow?: boolean }> = [];
            if (cellPlays.length > 0 && maxPlayBars > 0) {
              if (cellPlays.length <= maxPlayBars) {
                for (const p of cellPlays) {
                  playBarsToShow.push({
                    id: p.id,
                    label: p.gameTitleKr || p.gameTitleEn || '보드게임',
                  });
                }
              } else if (maxPlayBars === 1) {
                playBarsToShow.push({
                  id: `summary-${cell.dateKey}`,
                  label: `${cellPlays[0].gameTitleKr || '보드게임'} 외 ${cellPlays.length - 1}`,
                  isOverflow: true,
                });
              } else {
                for (let i = 0; i < maxPlayBars - 1; i++) {
                  playBarsToShow.push({
                    id: cellPlays[i].id,
                    label: cellPlays[i].gameTitleKr || '보드게임',
                  });
                }
                const rem = cellPlays.length - (maxPlayBars - 1);
                playBarsToShow.push({
                  id: `more-${cell.dateKey}`,
                  label: `+${rem}판 더보기`,
                  isOverflow: true,
                });
              }
            }

            const hiddenMeetupCount = Math.max(0, cellMeetups.length - visibleMeetups.length);
            const hiddenPlayCount =
              maxPlayBars === 0 && cellPlays.length > 0 ? cellPlays.length : 0;

            return (
              <div
                key={cell.dateKey}
                role="button"
                tabIndex={0}
                onClick={() => onSelectDate(cell.dateKey)}
                onDoubleClick={() => {
                  if (canManage) onQuickAddMeetup(cell.dateKey);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDate(cell.dateKey);
                  }
                }}
                className={`group relative min-h-[96px] sm:min-h-[118px] p-1 sm:p-1.5 flex flex-col transition-colors cursor-pointer select-none outline-none ${
                  !cell.isCurrentMonth
                    ? 'bg-slate-950/60 opacity-45 hover:opacity-75'
                    : cell.isToday
                    ? 'bg-slate-800/45 hover:bg-slate-800/65'
                    : 'bg-slate-900/40 hover:bg-slate-800/40'
                } ${
                  isSelected
                    ? 'ring-2 ring-inset ring-indigo-500 bg-indigo-950/30 z-10'
                    : ''
                }`}
              >
                {/* Date Number Header (Centered like Naver Calendar) */}
                <div className="flex items-center justify-center relative mb-1 min-h-[22px]">
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold leading-none transition-all ${
                      cell.isToday
                        ? 'bg-white text-slate-950 shadow-md font-black'
                        : cell.dayOfWeek === 0
                        ? 'text-rose-400'
                        : cell.dayOfWeek === 6
                        ? 'text-sky-400'
                        : 'text-slate-300'
                    }`}
                  >
                    {cell.day}
                  </span>

                  {/* Hover Quick + Meetup Button */}
                  {canManage && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectDate(cell.dateKey);
                        onQuickAddMeetup(cell.dateKey);
                      }}
                      title={`${cell.dateKey} 모임 추가`}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute right-0 top-0 w-5 h-5 rounded-md bg-slate-800/90 hover:bg-rose-600 text-slate-400 hover:text-white flex items-center justify-center transition-all"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  )}

                  {/* Subtle trophy indicator when user won on a non-today cell */}
                  {userWonToday && !cell.isToday && (
                    <span
                      className="hidden sm:inline-flex absolute left-0.5 top-0.5 text-[10px] text-amber-400"
                      title="승리 기록 있음"
                    >
                      🏆
                    </span>
                  )}
                </div>

                {/* Stacked Full-Width Event Bars (Naver Calendar Aesthetic) */}
                <div className="flex-1 space-y-[3px] overflow-hidden">
                  {/* Meetup Bars */}
                  {visibleMeetups.map((meetup) => {
                    const colorStyle = MEETUP_COLOR_MAP[meetup.color || 'rose'];
                    const finished = isMeetupFinished(meetup, todayKey);
                    const linkedCount = meetupPlayCountMap.get(meetup.id) || 0;
                    const visibility = resolveMeetupVisibility(meetup);
                    const visMeta = MEETUP_VISIBILITY_META[visibility];
                    const isHidden = Boolean(hiddenMeetupIdSet?.has(meetup.id));
                    const isStart = meetup.date === cell.dateKey;
                    const isEnd = (meetup.endDate || meetup.date) === cell.dateKey;
                    const isCancelled = meetup.status === 'cancelled';

                    const roundClass =
                      isStart && isEnd
                        ? 'rounded-[4px]'
                        : isStart
                        ? 'rounded-l-[4px] rounded-r-none -mr-1.5'
                        : isEnd
                        ? 'rounded-r-[4px] rounded-l-none -ml-1.5'
                        : 'rounded-none -mx-1.5';

                    return (
                      <div
                        key={meetup.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectDate(cell.dateKey);
                          if (onToggleHideMeetup) {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setBarMenuState({
                              meetup,
                              dateKey: cell.dateKey,
                              x: Math.min(rect.left, window.innerWidth - 230),
                              y: Math.min(rect.bottom + 6, window.innerHeight - 150),
                            });
                          }
                        }}
                        className={`px-1.5 py-[2px] text-[10px] sm:text-[11px] font-bold leading-tight flex items-center justify-between gap-1 truncate transition-colors cursor-pointer ${roundClass} ${
                          isHidden
                            ? 'bg-slate-800/60 text-slate-400 border border-dashed border-slate-600 opacity-65 hover:opacity-100'
                            : isCancelled
                            ? 'bg-slate-800/80 text-slate-500 line-through'
                            : finished
                            ? colorStyle.barCompletedBg
                            : colorStyle.barBg
                        }`}
                        title={`${meetup.title}${meetup.startTime ? ` (${meetup.startTime})` : ''} · ${visMeta.shortLabel}${
                          meetup.ownerNickname ? ` · ${meetup.ownerNickname}` : ''
                        }${isHidden ? ' · 숨김됨' : ''}${linkedCount > 0 ? ` · 플레이 ${linkedCount}판` : ''}`}
                      >
                        <span className="truncate flex items-center gap-0.5">
                          {isStart && isHidden && (
                            <span className="text-[9px] flex-shrink-0" title="숨긴 일정">
                              🙈
                            </span>
                          )}
                          {isStart && !isHidden && visibility === 'private' && (
                            <span className="text-[9px] opacity-80 flex-shrink-0" title="나만 보기">
                              🔒
                            </span>
                          )}
                          {isStart && !isHidden && visibility === 'shared' && (
                            <span className="text-[9px] opacity-85 flex-shrink-0" title="지정 멤버 공유">
                              👥
                            </span>
                          )}
                          <span className="truncate">{meetup.title}</span>
                        </span>

                        {linkedCount > 0 && isEnd && (
                          <span className="flex-shrink-0 px-1 rounded bg-black/25 text-amber-300 text-[9px] font-extrabold">
                            🎲{linkedCount}
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {/* Play Record Bars */}
                  {playBarsToShow.map((bar) => (
                    <div
                      key={bar.id}
                      className={`px-1.5 py-[2px] rounded-[4px] text-[10px] sm:text-[11px] leading-tight truncate flex items-center gap-1 ${
                        bar.isOverflow
                          ? 'bg-indigo-500/15 text-indigo-300 font-bold'
                          : 'bg-indigo-500/20 border-l-2 border-indigo-400 text-indigo-100 font-medium'
                      }`}
                      title={bar.label}
                    >
                      {!bar.isOverflow && (
                        <span className="text-[9px] flex-shrink-0">🎲</span>
                      )}
                      <span className="truncate">{bar.label}</span>
                    </div>
                  ))}

                  {/* Overflow Badge */}
                  {(hiddenMeetupCount > 0 || hiddenPlayCount > 0) && (
                    <div className="text-[9px] sm:text-[10px] font-bold text-slate-400 px-1 truncate">
                      {hiddenMeetupCount > 0 && `+일정 ${hiddenMeetupCount}`}
                      {hiddenMeetupCount > 0 && hiddenPlayCount > 0 && ' · '}
                      {hiddenPlayCount > 0 && `🎲 ${hiddenPlayCount}판`}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Click Popover Menu for Clicked Meetup Bar */}
      {barMenuState && onToggleHideMeetup && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setBarMenuState(null)}
          />
          <div
            style={{ left: barMenuState.x, top: barMenuState.y }}
            className="fixed z-50 w-56 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-2 space-y-1 animate-in fade-in zoom-in-95 duration-100"
          >
            <div className="px-2.5 py-1.5 border-b border-slate-800">
              <p className="text-xs font-extrabold text-white truncate">
                {barMenuState.meetup.title}
              </p>
              <p className="text-[10px] text-slate-400 truncate mt-0.5">
                {formatKoreanDateShort(barMenuState.meetup.date)}
                {barMenuState.meetup.ownerNickname
                  ? ` · ${barMenuState.meetup.ownerNickname}`
                  : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectDate(barMenuState.dateKey);
                setBarMenuState(null);
              }}
              className="w-full px-2.5 py-2 rounded-xl hover:bg-slate-800 text-left text-xs font-semibold text-slate-200 flex items-center gap-2 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
              <span>상세 정보 · 참석 응답 보기</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onToggleHideMeetup(barMenuState.meetup);
                setBarMenuState(null);
              }}
              className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-bold flex items-center gap-2 transition-colors ${
                hiddenMeetupIdSet?.has(barMenuState.meetup.id)
                  ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300'
                  : 'hover:bg-amber-500/15 text-amber-300'
              }`}
            >
              {hiddenMeetupIdSet?.has(barMenuState.meetup.id) ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>숨김 해제 (다시 보이기)</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>이 일정 숨기기</span>
                </>
              )}
            </button>
          </div>
        </>
      )}

      {/* Monthly Memories & Past Meetup Recap Shelf */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                {year}년 {month + 1}월의 보드게임 추억 앨범
              </h3>
              <p className="text-[11px] text-slate-400">
                끝난 모임과 플레이 기록을 카드 형태로 한눈에 되살려 보세요
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-slate-400">
            총 {monthlyMemories.length}일의 기록
          </span>
        </div>

        {monthlyMemories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {monthlyMemories.map((entry) => {
              const totalMins = entry.plays.reduce((acc, p) => acc + (p.durationMinutes || 0), 0);
              const thumbs = entry.plays
                .filter((p) => p.gameImage)
                .filter((p, idx, arr) => arr.findIndex((x) => x.gameId === p.gameId) === idx)
                .slice(0, 4);

              // Find top winner for this memory card
              const wins = new Map<string, number>();
              for (const p of entry.plays) {
                for (const ps of p.playerScores) {
                  if (ps.winner && !p.isCoop) {
                    const name =
                      ps.name || players.find((pl) => pl.id === ps.playerId)?.name || '플레이어';
                    wins.set(name, (wins.get(name) || 0) + 1);
                  }
                }
              }
              let topWinner: string | null = null;
              let maxWin = 0;
              for (const [name, cnt] of Array.from(wins.entries())) {
                if (cnt > maxWin) {
                  maxWin = cnt;
                  topWinner = name;
                }
              }

              const isCurrentSelected = selectedDate === entry.dateKey;

              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onSelectDate(entry.dateKey)}
                  className={`text-left p-3.5 rounded-2xl border transition-all flex flex-col gap-2.5 group ${
                    isCurrentSelected
                      ? 'bg-indigo-950/35 border-indigo-500/60 shadow-md'
                      : 'bg-slate-950/60 hover:bg-slate-800/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: entry.colorHex }}
                        />
                        <span className="text-[11px] font-bold text-slate-400">
                          {formatKoreanDateShort(entry.dateKey)}
                        </span>
                        {entry.isMeetup && (
                          <span className="px-1.5 py-0.2 rounded bg-rose-500/15 text-rose-300 text-[10px] font-bold border border-rose-500/30">
                            모임
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors truncate mt-0.5">
                        {entry.title}
                      </h4>
                      {entry.subtitle && (
                        <p className="text-[11px] text-slate-500 truncate">{entry.subtitle}</p>
                      )}
                    </div>

                    {thumbs.length > 0 && (
                      <div className="flex -space-x-2 flex-shrink-0">
                        {thumbs.map((p) => (
                          <img
                            key={p.id}
                            src={p.gameImage || ''}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-lg object-cover border-2 border-slate-900 shadow"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {entry.note && (
                    <p className="text-xs text-amber-100/80 italic line-clamp-2 bg-slate-900/70 rounded-xl px-2.5 py-1.5 border border-slate-800/80">
                      &ldquo;{entry.note}&rdquo;
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 pt-0.5">
                    <span className="font-semibold text-slate-200">
                      🎲 {entry.plays.length}판
                    </span>
                    {totalMins > 0 && <span>• ⏱ {formatDurationKr(totalMins)}</span>}
                    {topWinner && (
                      <span className="ml-auto inline-flex items-center gap-1 text-amber-300 font-bold">
                        <Trophy className="w-3 h-3 text-amber-400" />
                        {topWinner} ({maxWin}승)
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="py-8 text-center rounded-xl bg-slate-950/40 border border-dashed border-slate-800 space-y-2">
            <p className="text-xs font-semibold text-slate-400">
              {year}년 {month + 1}월에는 아직 완료된 모임이나 플레이 기록이 없습니다.
            </p>
            {onJumpLatestPlay && latestPlayDate && (
              <button
                type="button"
                onClick={onJumpLatestPlay}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold transition-colors"
              >
                <History className="w-3.5 h-3.5" />
                <span>최근 플레이 추억 ({latestPlayDate.slice(0, 7)}) 보러가기</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
