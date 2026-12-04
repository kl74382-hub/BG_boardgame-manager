'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  CalendarPlus,
  Globe,
  User,
  Users,
  Check,
  Share2,
  RefreshCw,
  Cloud,
  CloudOff,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import { db } from '@/lib/db';
import { isSupabaseConfigured } from '@/lib/supabase';
import {
  CloudSyncState,
  deleteMeetupWithCloudSync,
  generateMeetupId,
  pullCloudMeetups,
  saveMeetupRsvpWithCloudSync,
  saveMeetupWithCloudSync,
  subscribeToCloudMeetups,
} from '@/lib/meetup-sync';
import { Header } from '@/components/layout/Header';
import { UserViewSelector } from '@/components/layout/UserViewSelector';
import { CalendarGrid, CalendarFilterMode } from '@/components/calendar/CalendarGrid';
import { DayDetailPanel } from '@/components/calendar/DayDetailPanel';
import { MeetupModal } from '@/components/calendar/MeetupModal';
import { LogPlayModal } from '@/components/plays/LogPlayModal';
import { Meetup, MeetupRsvpStatus, MeetupVisibility, Play } from '@/types';
import {
  formatKoreanDateShort,
  getHiddenMeetupIds,
  getTodayDateKey,
  isMeetupOnDate,
  parseDateKey,
  resolveMeetupVisibility,
  saveHiddenMeetupIds,
} from '@/lib/calendar-utils';
import { useAuth } from '@/contexts/AuthContext';
import {
  ADMIN_USER_ID,
  CalendarScope,
  canEditMeetup,
  filterGamesForUser,
  filterMeetupsForCalendar,
  filterPlaysForUser,
} from '@/lib/user-data-filter';

export default function CalendarPage() {
  const { user, isAdmin, openAuthModal } = useAuth();
  const todayKey = getTodayDateKey();
  const todayDate = useMemo(() => parseDateKey(todayKey), [todayKey]);

  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [filterMode, setFilterMode] = useState<CalendarFilterMode>('all');
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false);

  // Multi-user & shared calendar states
  const [calendarScope, setCalendarScope] = useState<CalendarScope>('my');
  const [selectedUserId, setSelectedUserId] = useState<string>('my');
  const [includeSharedInMy, setIncludeSharedInMy] = useState<boolean>(true);
  const [copiedSharedUrl, setCopiedSharedUrl] = useState(false);

  // Per-user hidden meetups state (allows hiding unwanted shared schedules and restoring them anytime)
  const viewerHiddenKey = user?.id || 'guest';
  const [hiddenMeetupIds, setHiddenMeetupIds] = useState<string[]>([]);
  const [showHiddenMeetups, setShowHiddenMeetups] = useState<boolean>(false);
  const [isHiddenMenuOpen, setIsHiddenMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    setHiddenMeetupIds(getHiddenMeetupIds(viewerHiddenKey));
  }, [viewerHiddenKey]);

  const hiddenMeetupIdSet = useMemo(() => new Set(hiddenMeetupIds), [hiddenMeetupIds]);

  const handleToggleHideMeetup = useCallback(
    (meetup: Meetup) => {
      setHiddenMeetupIds((prev) => {
        const exists = prev.includes(meetup.id);
        const next = exists ? prev.filter((id) => id !== meetup.id) : [...prev, meetup.id];
        saveHiddenMeetupIds(viewerHiddenKey, next);
        return next;
      });
    },
    [viewerHiddenKey]
  );

  const handleUnhideMeetup = useCallback(
    (meetupId: string) => {
      setHiddenMeetupIds((prev) => {
        const next = prev.filter((id) => id !== meetupId);
        saveHiddenMeetupIds(viewerHiddenKey, next);
        return next;
      });
    },
    [viewerHiddenKey]
  );

  const handleRestoreAllHiddenMeetups = useCallback(() => {
    setHiddenMeetupIds([]);
    saveHiddenMeetupIds(viewerHiddenKey, []);
    setShowHiddenMeetups(false);
    setIsHiddenMenuOpen(false);
  }, [viewerHiddenKey]);

  // Live Supabase Cloud Sync & Realtime state
  const [cloudSyncState, setCloudSyncState] = useState<CloudSyncState>(
    isSupabaseConfigured ? 'syncing' : 'local'
  );
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);

  const handleManualCloudSync = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setCloudSyncState('local');
      return;
    }
    setCloudSyncState('syncing');
    setCloudSyncError(null);
    const res = await pullCloudMeetups();
    setCloudSyncState(res.state);
    if (res.error) setCloudSyncError(res.error);
  }, []);

  // Auto-pull cloud meetups & subscribe to Supabase Realtime changes
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setCloudSyncState('local');
      return;
    }
    let active = true;
    setCloudSyncState('syncing');
    pullCloudMeetups().then((res) => {
      if (!active) return;
      setCloudSyncState(res.state);
      setCloudSyncError(res.error || null);
    });

    const unsubscribe = subscribeToCloudMeetups((nextState) => {
      if (active) setCloudSyncState(nextState);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [user?.id]);

  // Sync initial URL query params (?user=..., ?scope=shared, ?date=YYYY-MM-DD)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const urlScope = params.get('scope');
    const urlUser = params.get('user');
    const urlDate = params.get('date');

    if (urlScope === 'shared') {
      setCalendarScope('shared');
      setSelectedUserId('my');
    } else if (urlUser && urlUser !== 'my') {
      setCalendarScope('user');
      setSelectedUserId(urlUser);
    } else {
      setCalendarScope('my');
      setSelectedUserId('my');
    }

    if (urlDate && /^\d{4}-\d{2}-\d{2}$/.test(urlDate)) {
      setSelectedDate(urlDate);
      const parsed = parseDateKey(urlDate);
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  }, []);

  const syncUrlParams = useCallback((nextScope: CalendarScope, nextUserId: string) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.delete('meetup');
    if (nextScope === 'shared') {
      url.searchParams.set('scope', 'shared');
      url.searchParams.delete('user');
    } else if (nextScope === 'user' && nextUserId !== 'my') {
      url.searchParams.delete('scope');
      url.searchParams.set('user', nextUserId);
    } else {
      url.searchParams.delete('scope');
      url.searchParams.delete('user');
    }
    window.history.replaceState(null, '', url.toString());
  }, []);

  const handleSelectUser = useCallback(
    (userId: string) => {
      setSelectedUserId(userId);
      const nextScope: CalendarScope = userId === 'my' ? 'my' : 'user';
      setCalendarScope(nextScope);
      syncUrlParams(nextScope, userId);
    },
    [syncUrlParams]
  );

  const handleSwitchScope = useCallback(
    (nextScope: CalendarScope) => {
      setCalendarScope(nextScope);
      if (nextScope !== 'user') {
        setSelectedUserId('my');
        syncUrlParams(nextScope, 'my');
      }
    },
    [syncUrlParams]
  );

  const handleCopySharedCalendarLink = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = `${window.location.origin}/calendar?scope=shared`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopiedSharedUrl(true);
      setTimeout(() => setCopiedSharedUrl(false), 2200);
    } catch {
      alert(`공유 캘린더 링크: ${shareUrl}`);
    }
  };

  // Live Dexie Queries
  const allGamesQuery = useLiveQuery(() => db.games.toArray());
  const allPlaysQuery = useLiveQuery(() => db.plays.orderBy('date').reverse().toArray());
  const allMeetupsQuery = useLiveQuery(() => db.meetups.orderBy('date').toArray());
  const playersQuery = useLiveQuery(() => db.players.toArray());

  const allGames = useMemo(() => allGamesQuery ?? [], [allGamesQuery]);
  const allPlays = useMemo(() => allPlaysQuery ?? [], [allPlaysQuery]);
  const allMeetups = useMemo(() => allMeetupsQuery ?? [], [allMeetupsQuery]);
  const players = useMemo(() => playersQuery ?? [], [playersQuery]);

  // Filter games, plays, and meetups according to active user & calendar scope
  const targetUserForPlays = calendarScope === 'user' ? selectedUserId : 'my';
  const games = useMemo(
    () => filterGamesForUser(allGames, user, targetUserForPlays),
    [allGames, user, targetUserForPlays]
  );
  const plays = useMemo(() => {
    if (calendarScope === 'shared') {
      // In shared calendar mode, include public plays so finished shared meetups show their play memories
      return allPlays.filter(
        (p) => p.isPublic !== false || (user && p.userId === user.id)
      );
    }
    return filterPlaysForUser(allPlays, user, targetUserForPlays);
  }, [allPlays, user, calendarScope, targetUserForPlays]);

  const scopedMeetups = useMemo(
    () =>
      filterMeetupsForCalendar(allMeetups, user, {
        scope: calendarScope,
        targetUserId: selectedUserId,
        includeSharedInMy,
      }),
    [allMeetups, user, calendarScope, selectedUserId, includeSharedInMy]
  );

  const hiddenMeetupsInScope = useMemo(
    () => scopedMeetups.filter((m) => hiddenMeetupIdSet.has(m.id)),
    [scopedMeetups, hiddenMeetupIdSet]
  );

  const allHiddenMeetups = useMemo(
    () => allMeetups.filter((m) => hiddenMeetupIdSet.has(m.id)),
    [allMeetups, hiddenMeetupIdSet]
  );

  const meetups = useMemo(() => {
    if (showHiddenMeetups) return scopedMeetups;
    return scopedMeetups.filter((m) => !hiddenMeetupIdSet.has(m.id));
  }, [scopedMeetups, showHiddenMeetups, hiddenMeetupIdSet]);

  // Determine whether the current user can create new schedules on the currently viewed calendar
  const isViewingOwnCalendar =
    calendarScope === 'my' ||
    calendarScope === 'shared' ||
    (Boolean(user) &&
      (selectedUserId === user?.id ||
        (isAdmin && (selectedUserId === ADMIN_USER_ID || selectedUserId === 'showcase'))));

  const canCreateOnCurrentView = Boolean(user && isViewingOwnCalendar);

  // Meetup Modal State
  const [isMeetupModalOpen, setIsMeetupModalOpen] = useState(false);
  const [meetupModalDate, setMeetupModalDate] = useState<string>(todayKey);
  const [editingMeetup, setEditingMeetup] = useState<Meetup | undefined>(undefined);

  // Log Play Modal State
  const [isLogPlayOpen, setIsLogPlayOpen] = useState(false);
  const [logPlayConfig, setLogPlayConfig] = useState<{
    gameId?: string;
    date?: string;
    locationName?: string;
    playerIds?: string[];
    meetupId?: string;
    meetupTitle?: string;
    editPlay?: Play;
  }>({});

  // Latest play date for quick jump
  const latestPlayDate = plays[0]?.date;

  // Data for the currently selected date
  const selectedDayMeetups = useMemo(
    () => meetups.filter((m) => isMeetupOnDate(m, selectedDate)),
    [meetups, selectedDate]
  );

  const selectedDayPlays = useMemo(
    () => plays.filter((p) => p.date === selectedDate),
    [plays, selectedDate]
  );

  // Count how many shared schedules exist across users (for badge)
  const sharedMeetupCount = useMemo(
    () =>
      filterMeetupsForCalendar(allMeetups, user, {
        scope: 'shared',
      }).length,
    [allMeetups, user]
  );

  const handleSelectDate = useCallback((dateKey: string) => {
    setSelectedDate(dateKey);
    const parsed = parseDateKey(dateKey);
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
    setIsMobileDetailOpen(true);
  }, []);

  const handleChangeYearMonth = useCallback((y: number, m: number) => {
    setViewYear(y);
    setViewMonth(m);
  }, []);

  const handleJumpToday = useCallback(() => {
    const key = getTodayDateKey();
    const d = parseDateKey(key);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDate(key);
  }, []);

  const handleJumpLatestPlay = useCallback(() => {
    if (!latestPlayDate) return;
    const d = parseDateKey(latestPlayDate);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDate(latestPlayDate);
  }, [latestPlayDate]);

  // Meetup Handlers
  const handleOpenAddMeetup = useCallback(
    (dateKey: string) => {
      if (!user) {
        openAuthModal();
        return;
      }
      setEditingMeetup(undefined);
      setMeetupModalDate(dateKey);
      setIsMeetupModalOpen(true);
    },
    [user, openAuthModal]
  );

  const handleEditMeetup = useCallback(
    (meetup: Meetup) => {
      if (!canEditMeetup(meetup, user)) return;
      setEditingMeetup(meetup);
      setMeetupModalDate(meetup.date);
      setIsMeetupModalOpen(true);
    },
    [user]
  );

  const handleDeleteMeetup = useCallback(
    async (meetup: Meetup) => {
      if (!canEditMeetup(meetup, user)) return;
      if (
        confirm(
          `"${meetup.title}" 모임 일정을 삭제하시겠습니까?\n(연결된 플레이 기록은 삭제되지 않고 날짜 기록으로 유지됩니다.)`
        )
      ) {
        await deleteMeetupWithCloudSync(meetup.id);
      }
    },
    [user]
  );

  const handleToggleMeetupStatus = useCallback(
    async (meetup: Meetup) => {
      if (!canEditMeetup(meetup, user)) return;
      const nextStatus = meetup.status === 'completed' ? 'scheduled' : 'completed';
      await saveMeetupWithCloudSync({
        ...meetup,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      });
    },
    [user]
  );

  // Quick toggle visibility: private <-> public
  const handleCycleMeetupVisibility = useCallback(
    async (meetup: Meetup) => {
      if (!canEditMeetup(meetup, user)) return;
      const currentVis = resolveMeetupVisibility(meetup);
      const nextVis: MeetupVisibility = currentVis === 'private' ? 'public' : 'private';
      await saveMeetupWithCloudSync({
        ...meetup,
        visibility: nextVis,
        isPublic: nextVis === 'public',
        updatedAt: new Date().toISOString(),
      });
    },
    [user]
  );

  // RSVP handler for any logged-in user on shared/public meetups
  const handleRsvpMeetup = useCallback(
    async (meetup: Meetup, status: MeetupRsvpStatus) => {
      if (!user) {
        openAuthModal();
        return;
      }
      await saveMeetupRsvpWithCloudSync(meetup, user, status);
    },
    [user, openAuthModal]
  );

  // Wrap a past day's standalone plays into a completed meetup memory
  const handleWrapDayAsMeetup = useCallback(
    async (dateKey: string, dayPlaysList: Play[]) => {
      if (!user) {
        openAuthModal();
        return;
      }
      const locationName =
        dayPlaysList.find((p) => p.locationName)?.locationName || '보드게임 모임';
      const participantIds = Array.from(
        new Set(dayPlaysList.flatMap((p) => p.playerScores.map((ps) => ps.playerId)))
      );
      const nowIso = new Date().toISOString();
      const defaultVis: MeetupVisibility = calendarScope === 'shared' ? 'public' : 'private';
      const newMeetup: Meetup = {
        id: generateMeetupId(),
        title: `${locationName} 보드게임`,
        date: dateKey,
        locationName,
        participantIds,
        plannedGameIds: Array.from(new Set(dayPlaysList.map((p) => p.gameId))),
        color: 'rose',
        category: 'regular',
        status: 'completed',
        userId: user.id,
        ownerNickname: user.nickname,
        visibility: defaultVis,
        sharedWithUserIds: [],
        isPublic: defaultVis === 'public',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      const { meetup: saved } = await saveMeetupWithCloudSync(newMeetup);
      setEditingMeetup(saved);
      setMeetupModalDate(dateKey);
      setIsMeetupModalOpen(true);
    },
    [user, openAuthModal, calendarScope]
  );

  // Play Handlers
  const handleLogPlayForDate = useCallback(
    (dateKey: string) => {
      if (!user) {
        openAuthModal();
        return;
      }
      setLogPlayConfig({ date: dateKey });
      setIsLogPlayOpen(true);
    },
    [user, openAuthModal]
  );

  const handleLogPlayForMeetup = useCallback(
    (meetup: Meetup, gameId?: string) => {
      if (!user) {
        openAuthModal();
        return;
      }
      setLogPlayConfig({
        date: meetup.date,
        locationName: meetup.locationName,
        playerIds: meetup.participantIds.length > 0 ? meetup.participantIds : undefined,
        gameId: gameId || meetup.plannedGameIds[0],
        meetupId: meetup.id,
        meetupTitle: meetup.title,
      });
      setIsLogPlayOpen(true);
    },
    [user, openAuthModal]
  );

  const handleEditPlay = useCallback((play: Play) => {
    setLogPlayConfig({ editPlay: play });
    setIsLogPlayOpen(true);
  }, []);

  const handleDeletePlay = useCallback(async (playId: string) => {
    if (confirm('이 플레이 기록을 삭제하시겠습니까?')) {
      await db.plays.delete(playId);
    }
  }, []);

  const handleClonePlay = useCallback(
    (play: Play) => {
      setLogPlayConfig({
        gameId: play.gameId,
        date: selectedDate,
        locationName: play.locationName,
        playerIds: play.playerScores.map((ps) => ps.playerId),
        meetupId: play.meetupId,
      });
      setIsLogPlayOpen(true);
    },
    [selectedDate]
  );

  return (
    <div className="flex-1 flex flex-col">
      <Header
        title="일정 & 플레이 캘린더"
        subtitle="사용자별 개인 일정 운영 및 함께 보는 공유 모임 캘린더"
        onOpenLogPlay={() => handleLogPlayForDate(selectedDate)}
        rightAction={
          <button
            type="button"
            onClick={() => handleOpenAddMeetup(selectedDate)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-600/30 transition-all active:scale-95"
          >
            <CalendarPlus className="w-4 h-4" />
            <span className="hidden sm:inline">모임 일정</span>
          </button>
        }
      />

      <div className="p-3 sm:p-6 md:p-8 max-w-[1600px] mx-auto w-full flex-1 space-y-4">
        {/* Multi-User Profile Selector & Share Link Bar */}
        <UserViewSelector
          selectedUserId={selectedUserId}
          onSelectUser={handleSelectUser}
          pageType="calendar"
          totalItemsCount={meetups.length}
        />

        {/* Calendar Scope Bar: My Calendar vs Shared Group Calendar */}
        <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-slate-950/90 border border-slate-800 rounded-xl p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => handleSwitchScope('my')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                  calendarScope === 'my'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>{user ? `${user.nickname} 캘린더` : '기본 캘린더'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchScope('shared')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                  calendarScope === 'shared'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>함께 보는 공유 캘린더</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                    calendarScope === 'shared'
                      ? 'bg-black/25 text-white'
                      : 'bg-emerald-500/15 text-emerald-400'
                  }`}
                >
                  {sharedMeetupCount}
                </span>
              </button>
            </div>

            {/* Overlay Shared Meetups Toggle when viewing My Calendar */}
            {calendarScope === 'my' && (
              <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 cursor-pointer select-none hover:border-slate-700 transition-colors">
                <input
                  type="checkbox"
                  checked={includeSharedInMy}
                  onChange={(e) => setIncludeSharedInMy(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-800 text-emerald-500 focus:ring-emerald-500"
                />
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold">공유받은 모임도 함께 표시</span>
              </label>
            )}
          </div>

          {/* Right Context Info: Hidden Schedule Menu + Live Cloud Sync Pill + Copy Shared Calendar Link */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Hidden Meetups Restore Popover */}
            {allHiddenMeetups.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsHiddenMenuOpen(!isHiddenMenuOpen)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1.5 transition-all ${
                    showHiddenMeetups
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                      : 'bg-slate-800/90 hover:bg-slate-800 border-slate-700 text-amber-300'
                  }`}
                >
                  {showHiddenMeetups ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                  <span>숨긴 일정 ({allHiddenMeetups.length})</span>
                </button>

                {isHiddenMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsHiddenMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl z-50 overflow-hidden">
                      <div className="px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                          <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                          <span>숨긴 일정 관리 ({allHiddenMeetups.length})</span>
                        </span>
                        <button
                          type="button"
                          onClick={handleRestoreAllHiddenMeetups}
                          className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>모두 보이기</span>
                        </button>
                      </div>

                      <div className="px-3.5 py-2 border-b border-slate-800/80 bg-slate-950/50">
                        <label className="flex items-center justify-between gap-2 text-[11px] text-slate-300 cursor-pointer select-none">
                          <span>캘린더에 숨긴 일정 흐리게 표시</span>
                          <input
                            type="checkbox"
                            checked={showHiddenMeetups}
                            onChange={(e) => setShowHiddenMeetups(e.target.checked)}
                            className="rounded border-slate-600 bg-slate-800 text-amber-500 focus:ring-amber-500"
                          />
                        </label>
                        {hiddenMeetupsInScope.length !== allHiddenMeetups.length && (
                          <p className="text-[10px] text-slate-500 mt-1">
                            현재 보기에서 {hiddenMeetupsInScope.length}건 숨김 적용 중
                          </p>
                        )}
                      </div>

                      <div className="max-h-60 overflow-y-auto divide-y divide-slate-800/60">
                        {allHiddenMeetups.map((m) => (
                          <div
                            key={m.id}
                            className="px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-800/40"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setShowHiddenMeetups(true);
                                handleSelectDate(m.date);
                                setIsHiddenMenuOpen(false);
                              }}
                              className="min-w-0 text-left flex-1"
                            >
                              <p className="text-xs font-bold text-slate-200 truncate">
                                {m.title}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate">
                                {formatKoreanDateShort(m.date)}
                                {m.ownerNickname ? ` · ${m.ownerNickname}` : ''}
                              </p>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUnhideMeetup(m.id)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/35 text-emerald-300 text-[11px] font-bold flex-shrink-0 transition-colors"
                            >
                              다시 보이기
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Realtime Cloud Sync Status Badge */}
            <button
              type="button"
              onClick={handleManualCloudSync}
              title={
                cloudSyncError
                  ? `동기화 안내: ${cloudSyncError} (클릭하여 재시도)`
                  : cloudSyncState === 'connected'
                  ? 'Supabase 실시간 공유 일정 연결됨 (클릭하여 새로고침)'
                  : cloudSyncState === 'syncing'
                  ? '클라우드 일정 동기화 중...'
                  : '로컬 저장 모드'
              }
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1.5 transition-all ${
                cloudSyncState === 'connected'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                  : cloudSyncState === 'syncing'
                  ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                  : cloudSyncState === 'error'
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                  : 'bg-slate-800/80 border-slate-700 text-slate-400'
              }`}
            >
              {cloudSyncState === 'syncing' ? (
                <RefreshCw className="w-3 h-3 animate-spin" />
              ) : cloudSyncState === 'connected' ? (
                <Cloud className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <CloudOff className="w-3.5 h-3.5" />
              )}
              <span>
                {cloudSyncState === 'connected'
                  ? '실시간 클라우드 동기화'
                  : cloudSyncState === 'syncing'
                  ? '동기화 중...'
                  : cloudSyncState === 'error'
                  ? '클라우드 재연결'
                  : '로컬 모드'}
              </span>
            </button>

            {calendarScope === 'shared' && (
              <button
                type="button"
                onClick={handleCopySharedCalendarLink}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
                  copiedSharedUrl
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/35 text-emerald-300'
                }`}
              >
                {copiedSharedUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>공유 링크 복사됨!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>공유 캘린더 링크</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left / Main: Monthly Calendar & Memory Album */}
          <div className="lg:col-span-8 xl:col-span-8">
            <CalendarGrid
              year={viewYear}
              month={viewMonth}
              selectedDate={selectedDate}
              meetups={meetups}
              plays={plays}
              players={players}
              filterMode={filterMode}
              canManage={canCreateOnCurrentView}
              hiddenMeetupIdSet={hiddenMeetupIdSet}
              onChangeYearMonth={handleChangeYearMonth}
              onSelectDate={handleSelectDate}
              onQuickAddMeetup={handleOpenAddMeetup}
              onToggleHideMeetup={handleToggleHideMeetup}
              onChangeFilterMode={setFilterMode}
              onJumpToday={handleJumpToday}
              onJumpLatestPlay={handleJumpLatestPlay}
              latestPlayDate={latestPlayDate}
            />
          </div>

          {/* Right (Desktop): Sticky Selected Day Detail & Memory Panel */}
          <div className="hidden lg:block lg:col-span-4 xl:col-span-4 sticky top-20">
            <DayDetailPanel
              selectedDate={selectedDate}
              meetups={selectedDayMeetups}
              allPlays={plays}
              dayPlays={selectedDayPlays}
              games={games}
              players={players}
              currentUser={user}
              canCreateOnCurrentView={canCreateOnCurrentView}
              hiddenMeetupIdSet={hiddenMeetupIdSet}
              onRequireLogin={openAuthModal}
              onAddMeetup={handleOpenAddMeetup}
              onEditMeetup={handleEditMeetup}
              onDeleteMeetup={handleDeleteMeetup}
              onToggleMeetupStatus={handleToggleMeetupStatus}
              onCycleMeetupVisibility={handleCycleMeetupVisibility}
              onToggleHideMeetup={handleToggleHideMeetup}
              onRsvpMeetup={handleRsvpMeetup}
              onLogPlayForDate={handleLogPlayForDate}
              onLogPlayForMeetup={handleLogPlayForMeetup}
              onEditPlay={handleEditPlay}
              onDeletePlay={handleDeletePlay}
              onClonePlay={handleClonePlay}
              onWrapDayAsMeetup={handleWrapDayAsMeetup}
            />
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sheet / Modal for Selected Date */}
      {isMobileDetailOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex items-end justify-center bg-black/70 backdrop-blur-xs">
          <div
            className="fixed inset-0"
            onClick={() => setIsMobileDetailOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xl max-h-[85vh] rounded-t-3xl overflow-hidden shadow-2xl">
            <DayDetailPanel
              selectedDate={selectedDate}
              meetups={selectedDayMeetups}
              allPlays={plays}
              dayPlays={selectedDayPlays}
              games={games}
              players={players}
              currentUser={user}
              canCreateOnCurrentView={canCreateOnCurrentView}
              hiddenMeetupIdSet={hiddenMeetupIdSet}
              onRequireLogin={openAuthModal}
              onAddMeetup={handleOpenAddMeetup}
              onEditMeetup={handleEditMeetup}
              onDeleteMeetup={handleDeleteMeetup}
              onToggleMeetupStatus={handleToggleMeetupStatus}
              onCycleMeetupVisibility={handleCycleMeetupVisibility}
              onToggleHideMeetup={handleToggleHideMeetup}
              onRsvpMeetup={handleRsvpMeetup}
              onLogPlayForDate={handleLogPlayForDate}
              onLogPlayForMeetup={handleLogPlayForMeetup}
              onEditPlay={handleEditPlay}
              onDeletePlay={handleDeletePlay}
              onClonePlay={handleClonePlay}
              onWrapDayAsMeetup={handleWrapDayAsMeetup}
              onCloseMobile={() => setIsMobileDetailOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Meetup Create / Edit Modal */}
      <MeetupModal
        isOpen={isMeetupModalOpen}
        onClose={() => {
          setIsMeetupModalOpen(false);
          setEditingMeetup(undefined);
        }}
        initialDate={meetupModalDate}
        defaultVisibility={calendarScope === 'shared' ? 'public' : 'private'}
        editMeetup={editingMeetup}
        onSaved={(saved) => {
          setSelectedDate(saved.date);
          const d = parseDateKey(saved.date);
          setViewYear(d.getFullYear());
          setViewMonth(d.getMonth());
        }}
      />

      {/* Play Log Modal (Pre-filled from Date or Meetup) */}
      <LogPlayModal
        isOpen={isLogPlayOpen}
        onClose={() => {
          setIsLogPlayOpen(false);
          setLogPlayConfig({});
        }}
        initialGameId={logPlayConfig.gameId}
        initialDate={logPlayConfig.date}
        initialLocationName={logPlayConfig.locationName}
        initialPlayerIds={logPlayConfig.playerIds}
        meetupId={logPlayConfig.meetupId}
        meetupTitle={logPlayConfig.meetupTitle}
        editPlay={logPlayConfig.editPlay}
      />
    </div>
  );
}
