'use client';

import React, { useState, useMemo } from 'react';
import {
  CalendarPlus,
  Dices,
  Clock,
  MapPin,
  Users,
  Trophy,
  Sparkles,
  CheckCircle2,
  Edit3,
  Trash2,
  Plus,
  Heart,
  Check,
  X,
  Play as PlayIcon,
  Calendar,
  Share2,
  Lock,
  Globe,
  UserCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Game, Meetup, MeetupRsvpStatus, Play, Player, UserProfile } from '@/types';
import { PlayCard } from '@/components/plays/PlayCard';
import {
  MEETUP_CATEGORY_META,
  MEETUP_COLOR_MAP,
  MEETUP_STATUS_META,
  MEETUP_VISIBILITY_META,
  formatDurationKr,
  formatKoreanDateFull,
  formatKoreanDateShort,
  getPlaysForMeetup,
  getTodayDateKey,
  isMeetupFinished,
  parseDateKey,
  resolveMeetupVisibility,
} from '@/lib/calendar-utils';
import { canEditMeetup, getPublicUserById } from '@/lib/user-data-filter';
import { saveMeetupWithCloudSync } from '@/lib/meetup-sync';

interface DayDetailPanelProps {
  selectedDate: string;
  meetups: Meetup[];
  allPlays: Play[];
  dayPlays: Play[];
  games: Game[];
  players: Player[];
  currentUser: UserProfile | null;
  canCreateOnCurrentView: boolean;
  hiddenMeetupIdSet?: Set<string>;
  onRequireLogin: () => void;
  onAddMeetup: (dateKey: string) => void;
  onEditMeetup: (meetup: Meetup) => void;
  onDeleteMeetup: (meetup: Meetup) => void;
  onToggleMeetupStatus: (meetup: Meetup) => void;
  onCycleMeetupVisibility: (meetup: Meetup) => void;
  onToggleHideMeetup?: (meetup: Meetup) => void;
  onRsvpMeetup: (meetup: Meetup, status: MeetupRsvpStatus) => void;
  onLogPlayForDate: (dateKey: string) => void;
  onLogPlayForMeetup: (meetup: Meetup, gameId?: string) => void;
  onEditPlay: (play: Play) => void;
  onDeletePlay: (playId: string) => void;
  onClonePlay: (play: Play) => void;
  onWrapDayAsMeetup: (dateKey: string, plays: Play[]) => void;
  onCloseMobile?: () => void;
}

function getRelativeDayLabel(dateKey: string, todayKey: string): { label: string; className: string } {
  if (dateKey === todayKey) {
    return { label: '오늘', className: 'bg-indigo-500/25 text-indigo-300 border-indigo-500/40' };
  }
  const diffMs = parseDateKey(dateKey).getTime() - parseDateKey(todayKey).getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays > 0) {
    return { label: `D-${diffDays}`, className: 'bg-sky-500/20 text-sky-300 border-sky-500/30' };
  }
  return { label: `${Math.abs(diffDays)}일 전 추억`, className: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
}

function summarizePlays(plays: Play[], players: Player[]) {
  const totalMinutes = plays.reduce((sum, p) => sum + (p.durationMinutes || 0), 0);
  const uniqueGameIds = new Set(plays.map((p) => p.gameId));
  const participantIds = new Set<string>();
  const winCounts = new Map<string, number>();

  for (const play of plays) {
    for (const ps of play.playerScores) {
      participantIds.add(ps.playerId);
      if (ps.winner && !play.isCoop) {
        const name = ps.name || players.find((p) => p.id === ps.playerId)?.name || '플레이어';
        winCounts.set(name, (winCounts.get(name) || 0) + 1);
      }
    }
  }

  let mvpName: string | null = null;
  let mvpWins = 0;
  for (const [name, wins] of Array.from(winCounts.entries())) {
    if (wins > mvpWins) {
      mvpWins = wins;
      mvpName = name;
    }
  }

  // Unique box-art thumbnails for collage
  const thumbnails: Array<{ id: string; title: string; image?: string | null }> = [];
  const seen = new Set<string>();
  for (const play of plays) {
    if (!seen.has(play.gameId)) {
      seen.add(play.gameId);
      thumbnails.push({
        id: play.gameId,
        title: play.gameTitleKr || '보드게임',
        image: play.gameImage,
      });
    }
  }

  return {
    totalMinutes,
    uniqueGameCount: uniqueGameIds.size,
    participantCount: participantIds.size,
    mvpName,
    mvpWins,
    thumbnails,
  };
}

export const DayDetailPanel: React.FC<DayDetailPanelProps> = ({
  selectedDate,
  meetups,
  allPlays,
  dayPlays,
  games,
  players,
  currentUser,
  canCreateOnCurrentView,
  hiddenMeetupIdSet,
  onRequireLogin,
  onAddMeetup,
  onEditMeetup,
  onDeleteMeetup,
  onToggleMeetupStatus,
  onCycleMeetupVisibility,
  onToggleHideMeetup,
  onRsvpMeetup,
  onLogPlayForDate,
  onLogPlayForMeetup,
  onEditPlay,
  onDeletePlay,
  onClonePlay,
  onWrapDayAsMeetup,
  onCloseMobile,
}) => {
  const todayKey = getTodayDateKey();
  const relBadge = getRelativeDayLabel(selectedDate, todayKey);

  // Inline memory note editing state & copied link toast
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null);
  const [memoryDraft, setMemoryDraft] = useState('');
  const [copiedMeetupId, setCopiedMeetupId] = useState<string | null>(null);

  const handleCopyMeetupShareLink = async (meetup: Meetup) => {
    if (typeof window === 'undefined') return;
    const url = new URL(`${window.location.origin}/calendar`);
    url.searchParams.set('date', meetup.date);
    url.searchParams.set('meetup', meetup.id);
    if (resolveMeetupVisibility(meetup) !== 'private') {
      url.searchParams.set('scope', 'shared');
    } else if (meetup.userId) {
      url.searchParams.set('user', meetup.userId);
    }
    const shareText = url.toString();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
      setCopiedMeetupId(meetup.id);
      setTimeout(() => setCopiedMeetupId(null), 2200);
    } catch {
      alert(`공유 링크: ${shareText}`);
    }
  };

  // Plays already shown inside a meetup card on this date
  const { meetupPlaysMap, standalonePlays } = useMemo(() => {
    const map = new Map<string, Play[]>();
    const claimedIds = new Set<string>();

    for (const meetup of meetups) {
      const linked = getPlaysForMeetup(meetup, allPlays);
      map.set(meetup.id, linked);
      for (const p of linked) {
        claimedIds.add(p.id);
      }
    }

    const standalone = dayPlays.filter((p) => !claimedIds.has(p.id));
    return { meetupPlaysMap: map, standalonePlays: standalone };
  }, [meetups, allPlays, dayPlays]);

  const gameMap = useMemo(() => {
    const m = new Map<string, Game>();
    for (const g of games) m.set(g.id, g);
    return m;
  }, [games]);

  const playerMap = useMemo(() => {
    const m = new Map<string, Player>();
    for (const p of players) m.set(p.id, p);
    return m;
  }, [players]);

  const handleSaveMemoryNote = async (meetup: Meetup) => {
    await saveMeetupWithCloudSync({
      ...meetup,
      memoryNote: memoryDraft.trim() || undefined,
      updatedAt: new Date().toISOString(),
    });
    setEditingMemoryId(null);
    setMemoryDraft('');
  };

  const standaloneSummary = useMemo(
    () => summarizePlays(standalonePlays, players),
    [standalonePlays, players]
  );

  return (
    <div className="bg-slate-900/95 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl h-full">
      {/* Selected Date Header */}
      <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-900/90 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                {formatKoreanDateFull(selectedDate)}
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${relBadge.className}`}
              >
                {relBadge.label}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              모임 {meetups.length}건 · 플레이 기록 {dayPlays.length}회
            </p>
          </div>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="패널 닫기"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Quick Action Buttons */}
        {canCreateOnCurrentView ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onAddMeetup(selectedDate)}
              className="py-2 px-3 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-rose-900/30 transition-all active:scale-95"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>모임 일정 추가</span>
            </button>
            <button
              type="button"
              onClick={() => onLogPlayForDate(selectedDate)}
              className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-indigo-900/30 transition-all active:scale-95"
            >
              <Dices className="w-3.5 h-3.5" />
              <span>플레이 기록 추가</span>
            </button>
          </div>
        ) : !currentUser ? (
          <button
            type="button"
            onClick={onRequireLogin}
            className="w-full py-2 px-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>로그인하고 내 일정 · 공유 모임 등록하기</span>
          </button>
        ) : (
          <p className="text-[11px] text-slate-500 bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2">
            👀 다른 사용자의 공개 캘린더를 열람 중입니다. 내 일정을 추가하려면 &lsquo;내 캘린더&rsquo;로 전환하세요.
          </p>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 max-h-[72vh] lg:max-h-[calc(100vh-230px)]">
        {/* 1. Meetups on Selected Date */}
        {meetups.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-rose-400" />
                <span>모임 일정 ({meetups.length})</span>
              </span>
            </div>

            {meetups.map((meetup) => {
              const colorStyle = MEETUP_COLOR_MAP[meetup.color || 'rose'];
              const catMeta = MEETUP_CATEGORY_META[meetup.category || 'regular'];
              const statusMeta = MEETUP_STATUS_META[meetup.status || 'scheduled'];
              const visibility = resolveMeetupVisibility(meetup);
              const visMeta = MEETUP_VISIBILITY_META[visibility];
              const isHidden = Boolean(hiddenMeetupIdSet?.has(meetup.id));
              const canEditThis = canEditMeetup(meetup, currentUser);
              const ownerProfile = meetup.userId ? getPublicUserById(meetup.userId) : undefined;
              const ownerDisplay =
                meetup.ownerNickname || ownerProfile?.nickname || 'Nana (소유자/관리자)';
              const finished = isMeetupFinished(meetup, todayKey);
              const linkedPlays = meetupPlaysMap.get(meetup.id) || [];
              const playedGameIds = new Set(linkedPlays.map((p) => p.gameId));
              const recap = summarizePlays(linkedPlays, players);
              const isEditingThisMemory = editingMemoryId === meetup.id;
              const rsvps = meetup.rsvps || [];
              const myRsvp = currentUser
                ? rsvps.find((r) => r.userId === currentUser.id)?.status
                : undefined;
              const goingCount = rsvps.filter((r) => r.status === 'going').length;

              const isMultiDay = Boolean(meetup.endDate && meetup.endDate > meetup.date);
              const plannedGames = (meetup.plannedGameIds || [])
                .map((id) => gameMap.get(id))
                .filter((g): g is Game => Boolean(g));
              const participantList = (meetup.participantIds || [])
                .map((id) => playerMap.get(id))
                .filter((p): p is Player => Boolean(p));

              return (
                <div
                  key={meetup.id}
                  className={`rounded-2xl border overflow-hidden transition-all ${
                    isHidden
                      ? 'bg-slate-950/45 border-dashed border-slate-700 opacity-80'
                      : finished
                      ? 'bg-slate-950/70 border-amber-500/30 shadow-lg shadow-amber-950/20'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  {/* Color Accent Strip */}
                  <div className="h-1.5 w-full" style={{ backgroundColor: colorStyle.hex }} />

                  <div className="p-4 space-y-3.5">
                    {/* Meetup Title & Actions */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-start gap-1.5">
                          <span className="text-sm leading-snug">{catMeta.emoji}</span>
                          <h4 className="font-extrabold text-sm sm:text-base text-white leading-snug break-keep">
                            {meetup.title}
                          </h4>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${statusMeta.badgeClass}`}
                          >
                            {finished && meetup.status === 'scheduled' ? '종료됨 · 추억' : statusMeta.label}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                            {catMeta.label}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold border inline-flex items-center gap-1 ${visMeta.badgeClass}`}
                            title={visMeta.description}
                          >
                            {visibility === 'private' ? (
                              <Lock className="w-2.5 h-2.5" />
                            ) : visibility === 'shared' ? (
                              <Users className="w-2.5 h-2.5" />
                            ) : (
                              <Globe className="w-2.5 h-2.5" />
                            )}
                            <span>
                              {visibility === 'shared' && (meetup.sharedWithUserIds?.length || 0) > 0
                                ? `${meetup.sharedWithUserIds?.length}명 공유`
                                : visMeta.shortLabel}
                            </span>
                          </span>
                          {isHidden && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold border bg-slate-800 text-amber-300 border-amber-500/35">
                              🙈 숨김됨
                            </span>
                          )}
                          {isMultiDay && meetup.endDate && (
                            <span className="text-[11px] text-slate-400">
                              {formatKoreanDateShort(meetup.date)} ~ {formatKoreanDateShort(meetup.endDate)}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          호스트: <span className="text-slate-300 font-semibold">{ownerDisplay}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        {/* Quick Hide / Unhide Button */}
                        {onToggleHideMeetup && (
                          <button
                            type="button"
                            onClick={() => onToggleHideMeetup(meetup)}
                            title={isHidden ? '숨김 해제 (다시 보이기)' : '내 캘린더에서 이 일정 숨기기'}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              isHidden
                                ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-amber-300 border-slate-700'
                            }`}
                          >
                            {isHidden ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}

                        {/* Share Link Copy Button (for shared/public or owner) */}
                        {(visibility !== 'private' || canEditThis) && (
                          <button
                            type="button"
                            onClick={() => handleCopyMeetupShareLink(meetup)}
                            title={
                              copiedMeetupId === meetup.id
                                ? '공유 링크 복사됨!'
                                : '이 모임 공유 링크 복사'
                            }
                            className={`p-1.5 rounded-lg border transition-colors ${
                              copiedMeetupId === meetup.id
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                            }`}
                          >
                            {copiedMeetupId === meetup.id ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Share2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}

                        {canEditThis && (
                          <>
                            <button
                              type="button"
                              onClick={() => onCycleMeetupVisibility(meetup)}
                              title={`공개 범위 빠른 전환 (현재: ${visMeta.shortLabel})`}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                            >
                              {visibility === 'private' ? (
                                <Lock className="w-3.5 h-3.5 text-slate-400" />
                              ) : visibility === 'shared' ? (
                                <Users className="w-3.5 h-3.5 text-sky-400" />
                              ) : (
                                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleMeetupStatus(meetup)}
                              title={meetup.status === 'completed' ? '예정으로 되돌리기' : '모임 완료 처리'}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                meetup.status === 'completed'
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30'
                                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-emerald-300 hover:border-emerald-500/40'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditMeetup(meetup)}
                              title="모임 수정"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteMeetup(meetup)}
                              title="모임 삭제"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Metadata: Time & Location */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                      {(meetup.startTime || meetup.endTime) && (
                        <span className="flex items-center gap-1 text-slate-300">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {meetup.startTime || '--:--'}
                          {meetup.endTime ? ` ~ ${meetup.endTime}` : ''}
                        </span>
                      )}
                      {meetup.locationName && (
                        <span className="flex items-center gap-1 text-slate-300">
                          <MapPin className="w-3.5 h-3.5 text-rose-400" />
                          {meetup.locationName}
                        </span>
                      )}
                    </div>

                    {/* Participants */}
                    {(participantList.length > 0 || (meetup.guestNames && meetup.guestNames.length > 0)) && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          참여 멤버 ({participantList.length + (meetup.guestNames?.length || 0)}명)
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {participantList.map((p) => (
                            <span
                              key={p.id}
                              className="px-2 py-0.5 rounded-md bg-slate-800/90 border border-slate-700/70 text-[11px] text-slate-200 font-medium"
                            >
                              {p.avatar || '🎲'} {p.name}
                            </span>
                          ))}
                          {meetup.guestNames?.map((g) => (
                            <span
                              key={g}
                              className="px-2 py-0.5 rounded-md bg-slate-800/60 border border-slate-700/50 text-[11px] text-slate-300"
                            >
                              👤 {g}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Planned Games (with Played Checkmark!) */}
                    {plannedGames.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                          <Dices className="w-3 h-3" />
                          예정 게임 ({plannedGames.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {plannedGames.map((g) => {
                            const wasPlayed = playedGameIds.has(g.id);
                            return (
                              <div
                                key={g.id}
                                className={`inline-flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-lg border text-[11px] font-semibold ${
                                  wasPlayed
                                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                                    : 'bg-slate-800/80 border-slate-700 text-slate-200'
                                }`}
                              >
                                {g.thumbnail ? (
                                  <img
                                    src={g.thumbnail}
                                    alt=""
                                    referrerPolicy="no-referrer"
                                    className="w-4 h-4 rounded object-cover"
                                  />
                                ) : (
                                  <span>🎲</span>
                                )}
                                <span className="max-w-[120px] truncate">{g.titleKr}</span>
                                {wasPlayed ? (
                                  <span className="text-[10px] text-emerald-400 font-bold" title="플레이 완료!">
                                    ✓
                                  </span>
                                ) : (
                                  canEditThis && (
                                    <button
                                      type="button"
                                      onClick={() => onLogPlayForMeetup(meetup, g.id)}
                                      title={`${g.titleKr} 플레이 바로 기록`}
                                      className="p-0.5 rounded bg-indigo-500/25 hover:bg-indigo-500 text-indigo-300 hover:text-white transition-colors"
                                    >
                                      <PlayIcon className="w-2.5 h-2.5" />
                                    </button>
                                  )
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Pre-meetup Notes */}
                    {meetup.notes && (
                      <p className="text-xs text-slate-400 bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2 leading-relaxed">
                        {meetup.notes}
                      </p>
                    )}

                    {/* Shared Meetup RSVP Section (for shared / public upcoming or active meetups) */}
                    {visibility !== 'private' && meetup.status !== 'cancelled' && (
                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span>공유 일정 참석 응답</span>
                            {goingCount > 0 && (
                              <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold">
                                참석 {goingCount}명
                              </span>
                            )}
                          </span>
                          {copiedMeetupId === meetup.id && (
                            <span className="text-[10px] font-bold text-emerald-400">
                              ✓ 공유 링크 복사됨
                            </span>
                          )}
                        </div>

                        {currentUser ? (
                          <div className="grid grid-cols-3 gap-1.5">
                            {(
                              [
                                { id: 'going', label: '🙋 참석', activeCls: 'bg-emerald-600 text-white border-emerald-500' },
                                { id: 'maybe', label: '🤔 미정', activeCls: 'bg-amber-600 text-white border-amber-500' },
                                { id: 'declined', label: '🙅 불참', activeCls: 'bg-slate-700 text-white border-slate-600' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => onRsvpMeetup(meetup, opt.id)}
                                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all ${
                                  myRsvp === opt.id
                                    ? opt.activeCls
                                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={onRequireLogin}
                            className="w-full py-1.5 px-2.5 rounded-lg bg-slate-950/70 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-indigo-300 transition-colors"
                          >
                            로그인하고 참석 여부(참석/미정/불참) 남기기
                          </button>
                        )}

                        {rsvps.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {rsvps.map((r) => (
                              <span
                                key={r.userId}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                                  r.status === 'going'
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                    : r.status === 'maybe'
                                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                    : 'bg-slate-800/80 text-slate-500 border-slate-700/60 line-through'
                                }`}
                              >
                                {r.avatar || '🎲'} {r.nickname}
                                {r.status === 'going' ? ' · 참석' : r.status === 'maybe' ? ' · 미정' : ' · 불참'}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Memory Archive Section (Always visible for finished meetups OR meetups with plays) */}
                    {(finished || linkedPlays.length > 0) && (
                      <div className="pt-3 border-t border-slate-800/90 space-y-3">
                        {/* Memory Recap Banner */}
                        <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500/15 via-rose-500/10 to-indigo-500/15 border border-amber-500/30 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                              <span>모임 추억 아카이브</span>
                            </span>
                            {canEditThis && !isEditingThisMemory && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMemoryId(meetup.id);
                                  setMemoryDraft(meetup.memoryNote || '');
                                }}
                                className="text-[11px] font-bold text-amber-300/90 hover:text-amber-200 flex items-center gap-1"
                              >
                                <Heart className="w-3 h-3" />
                                <span>{meetup.memoryNote ? '추억 수정' : '추억 한줄 남기기'}</span>
                              </button>
                            )}
                          </div>

                          {/* Recap KPIs + Thumbnail Collage */}
                          {linkedPlays.length > 0 ? (
                            <>
                              <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                                {recap.thumbnails.slice(0, 6).map((t) =>
                                  t.image ? (
                                    <img
                                      key={t.id}
                                      src={t.image}
                                      alt={t.title}
                                      title={t.title}
                                      referrerPolicy="no-referrer"
                                      className="w-10 h-10 rounded-lg object-cover border border-amber-400/30 shadow-md flex-shrink-0"
                                    />
                                  ) : (
                                    <div
                                      key={t.id}
                                      title={t.title}
                                      className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-sm flex-shrink-0"
                                    >
                                      🎲
                                    </div>
                                  )
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                <span className="px-2 py-0.5 rounded-md bg-slate-900/70 text-white font-bold">
                                  🎲 {linkedPlays.length}판 ({recap.uniqueGameCount}종)
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-slate-900/70 text-slate-200 font-semibold">
                                  ⏱ {formatDurationKr(recap.totalMinutes)}
                                </span>
                                {recap.mvpName && (
                                  <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 text-amber-200 font-bold flex items-center gap-1">
                                    <Trophy className="w-3 h-3 text-amber-400" />
                                    {recap.mvpName} ({recap.mvpWins}승)
                                  </span>
                                )}
                              </div>
                            </>
                          ) : (
                            <p className="text-[11px] text-amber-100/70">
                              아직 이 모임에 기록된 플레이가 없습니다. 아래 버튼으로 플레이 기록을 남겨 추억을 완성해 보세요!
                            </p>
                          )}

                          {/* Inline Memory Note Editor or Quote Display */}
                          {isEditingThisMemory ? (
                            <div className="space-y-2 pt-1">
                              <textarea
                                rows={2}
                                autoFocus
                                value={memoryDraft}
                                onChange={(e) => setMemoryDraft(e.target.value)}
                                placeholder="이날 모임의 명장면, 웃겼던 에피소드를 남겨보세요..."
                                className="w-full bg-slate-950/90 border border-amber-400/40 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 resize-none"
                              />
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingMemoryId(null)}
                                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-bold"
                                >
                                  취소
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveMemoryNote(meetup)}
                                  className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-extrabold flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3" />
                                  저장
                                </button>
                              </div>
                            </div>
                          ) : (
                            meetup.memoryNote && (
                              <div className="px-3 py-2 rounded-xl bg-slate-950/60 border border-amber-500/20 text-xs text-amber-100/90 italic leading-relaxed">
                                &ldquo;{meetup.memoryNote}&rdquo;
                              </div>
                            )
                          )}
                        </div>

                        {/* Linked Play Cards */}
                        {linkedPlays.length > 0 && (
                          <div className="space-y-2.5">
                            {linkedPlays.map((play) => (
                              <PlayCard
                                key={play.id}
                                play={play}
                                players={players}
                                game={gameMap.get(play.gameId)}
                                onEdit={canEditThis ? onEditPlay : undefined}
                                onDelete={canEditThis ? onDeletePlay : undefined}
                                onClone={canEditThis ? onClonePlay : undefined}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Button: Log Play for this Meetup */}
                    {canEditThis && meetup.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => onLogPlayForMeetup(meetup)}
                        className="w-full py-2 px-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/35 border border-indigo-500/35 text-indigo-300 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>이 모임에 플레이 기록 남기기</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 2. Standalone Plays on Selected Date */}
        {standalonePlays.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Dices className="w-3.5 h-3.5 text-indigo-400" />
                <span>이날의 플레이 추억 ({standalonePlays.length}판)</span>
              </span>

              {canCreateOnCurrentView && meetups.length === 0 && (
                <button
                  type="button"
                  onClick={() => onWrapDayAsMeetup(selectedDate, standalonePlays)}
                  className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>모임 추억으로 묶기</span>
                </button>
              )}
            </div>

            {/* Standalone Day Recap Strip */}
            <div className="p-3 rounded-xl bg-indigo-950/35 border border-indigo-500/25 space-y-2">
              <div className="flex items-center gap-2 overflow-x-auto">
                {standaloneSummary.thumbnails.slice(0, 6).map((t) =>
                  t.image ? (
                    <img
                      key={t.id}
                      src={t.image}
                      alt={t.title}
                      title={t.title}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-lg object-cover border border-indigo-400/30 flex-shrink-0"
                    />
                  ) : (
                    <div
                      key={t.id}
                      className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs flex-shrink-0"
                    >
                      🎲
                    </div>
                  )
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-md bg-slate-900/70 text-white font-bold">
                  🎲 {standalonePlays.length}판 ({standaloneSummary.uniqueGameCount}종)
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-900/70 text-slate-200 font-semibold">
                  ⏱ {formatDurationKr(standaloneSummary.totalMinutes)}
                </span>
                {standaloneSummary.mvpName && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 text-amber-200 font-bold flex items-center gap-1">
                    <Trophy className="w-3 h-3 text-amber-400" />
                    {standaloneSummary.mvpName} ({standaloneSummary.mvpWins}승)
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              {standalonePlays.map((play) => (
                <PlayCard
                  key={play.id}
                  play={play}
                  players={players}
                  game={gameMap.get(play.gameId)}
                  onEdit={canCreateOnCurrentView ? onEditPlay : undefined}
                  onDelete={canCreateOnCurrentView ? onDeletePlay : undefined}
                  onClone={canCreateOnCurrentView ? onClonePlay : undefined}
                />
              ))}
            </div>
          </div>
        )}

        {/* 3. Empty Date State */}
        {meetups.length === 0 && standalonePlays.length === 0 && (
          <div className="py-10 px-4 text-center rounded-2xl bg-slate-950/40 border border-dashed border-slate-800 space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-2xl">
              📅
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-200">
                등록된 일정이나 플레이 기록이 없습니다
              </p>
              <p className="text-xs text-slate-500">
                이 날짜에 보드게임 모임을 잡거나 지난 플레이 추억을 기록해 보세요.
              </p>
            </div>
            {canCreateOnCurrentView && (
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onAddMeetup(selectedDate)}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>모임 일정 만들기</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLogPlayForDate(selectedDate)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Dices className="w-3.5 h-3.5" />
                  <span>플레이 기록</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
