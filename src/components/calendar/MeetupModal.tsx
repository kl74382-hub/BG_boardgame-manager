'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Users,
  Dices,
  Search,
  Plus,
  Check,
  Sparkles,
  Trash2,
  FileText,
  Heart,
  Lock,
  Globe,
  Share2,
} from 'lucide-react';
import { db } from '@/lib/db';
import { Meetup, MeetupCategory, MeetupColor, MeetupStatus, MeetupVisibility, Player } from '@/types';
import {
  MEETUP_COLORS,
  MEETUP_COLOR_MAP,
  MEETUP_CATEGORY_META,
  MEETUP_STATUS_META,
  MEETUP_VISIBILITY_META,
  getTodayDateKey,
  resolveMeetupVisibility,
} from '@/lib/calendar-utils';
import { matchGameSearch, matchTextSearch } from '@/lib/hangul-search';
import { useAuth } from '@/contexts/AuthContext';
import { PublicUserProfile, getPublicUserList } from '@/lib/user-data-filter';
import {
  deleteMeetupWithCloudSync,
  fetchShareableUsers,
  generateMeetupId,
  saveMeetupWithCloudSync,
} from '@/lib/meetup-sync';

interface MeetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDate?: string;
  defaultVisibility?: MeetupVisibility;
  editMeetup?: Meetup;
  onSaved?: (meetup: Meetup) => void;
  onDeleted?: (meetupId: string) => void;
}

const TITLE_PRESETS = [
  '아지트 보드게임',
  '주말 전략게임 모임',
  '평일 저녁 번개',
  '보드게임 카페 모임',
  '1박2일 보드게임 MT',
];

export const MeetupModal: React.FC<MeetupModalProps> = ({
  isOpen,
  onClose,
  initialDate,
  defaultVisibility = 'private',
  editMeetup,
  onSaved,
  onDeleted,
}) => {
  const { user, isAdmin } = useAuth();
  const gamesQuery = useLiveQuery(() => db.games.toArray());
  const playersQuery = useLiveQuery(() => db.players.toArray());
  const locationsQuery = useLiveQuery(() => db.locations.toArray());

  const games = useMemo(() => gamesQuery ?? [], [gamesQuery]);
  const players = useMemo(() => playersQuery ?? [], [playersQuery]);
  const locations = useMemo(() => locationsQuery ?? [], [locationsQuery]);
  const [registeredUsers, setRegisteredUsers] = useState<PublicUserProfile[]>(() =>
    getPublicUserList()
  );

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetchShareableUsers().then((list) => {
      if (active && list.length > 0) {
        setRegisteredUsers(list);
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen]);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayDateKey());
  const [isMultiDay, setIsMultiDay] = useState(false);
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('14:00');
  const [endTime, setEndTime] = useState('21:00');
  const [locationName, setLocationName] = useState('');
  const [color, setColor] = useState<MeetupColor>('rose');
  const [category, setCategory] = useState<MeetupCategory>('regular');
  const [status, setStatus] = useState<MeetupStatus>('scheduled');
  const [visibility, setVisibility] = useState<MeetupVisibility>(defaultVisibility);
  const [sharedWithUserIds, setSharedWithUserIds] = useState<string[]>([]);
  const [participantIds, setParticipantIds] = useState<string[]>([]);
  const [guestInput, setGuestInput] = useState('');
  const [guestNames, setGuestNames] = useState<string[]>([]);
  const [plannedGameIds, setPlannedGameIds] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [memoryNote, setMemoryNote] = useState('');

  // Search states
  const [playerSearch, setPlayerSearch] = useState('');
  const [gameSearch, setGameSearch] = useState('');
  const [showQuickAddPlayer, setShowQuickAddPlayer] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (editMeetup) {
      setTitle(editMeetup.title);
      setDate(editMeetup.date);
      const hasMulti = Boolean(editMeetup.endDate && editMeetup.endDate > editMeetup.date);
      setIsMultiDay(hasMulti);
      setEndDate(editMeetup.endDate || editMeetup.date);
      setStartTime(editMeetup.startTime || '');
      setEndTime(editMeetup.endTime || '');
      setLocationName(editMeetup.locationName || '');
      setColor(editMeetup.color || 'rose');
      setCategory(editMeetup.category || 'regular');
      setStatus(editMeetup.status || 'scheduled');
      setVisibility(resolveMeetupVisibility(editMeetup));
      setSharedWithUserIds(editMeetup.sharedWithUserIds || []);
      setParticipantIds(editMeetup.participantIds || []);
      setGuestNames(editMeetup.guestNames || []);
      setPlannedGameIds(editMeetup.plannedGameIds || []);
      setNotes(editMeetup.notes || '');
      setMemoryNote(editMeetup.memoryNote || '');
    } else {
      const targetDate = initialDate || getTodayDateKey();
      const todayKey = getTodayDateKey();
      setTitle('');
      setDate(targetDate);
      setIsMultiDay(false);
      setEndDate(targetDate);
      setStartTime('14:00');
      setEndTime('21:00');
      setLocationName(locations[0]?.name || '');
      setColor('rose');
      setCategory('regular');
      // If creating an event on a past date, default to 'completed' so it behaves as a memory right away
      setStatus(targetDate < todayKey ? 'completed' : 'scheduled');
      setVisibility(defaultVisibility);
      setSharedWithUserIds([]);
      const me = players.find((p) => p.isUser);
      setParticipantIds(me ? [me.id] : []);
      setGuestNames([]);
      setPlannedGameIds([]);
      setNotes('');
      setMemoryNote('');
    }
    setPlayerSearch('');
    setGameSearch('');
    setGuestInput('');
    setShowQuickAddPlayer(false);
    setNewPlayerName('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialDate, editMeetup]);

  const filteredPlayers = useMemo(() => {
    const q = playerSearch.trim();
    const list = q ? players.filter((p) => matchTextSearch(p.name, q)) : players;
    // Put selected players and 'me' first
    return [...list].sort((a, b) => {
      const aSel = participantIds.includes(a.id) ? 1 : 0;
      const bSel = participantIds.includes(b.id) ? 1 : 0;
      if (aSel !== bSel) return bSel - aSel;
      if (a.isUser !== b.isUser) return a.isUser ? -1 : 1;
      return a.name.localeCompare(b.name, 'ko');
    });
  }, [players, playerSearch, participantIds]);

  const filteredGames = useMemo(() => {
    const q = gameSearch.trim();
    const base = q
      ? games.filter((g) => matchGameSearch(g, q))
      : games.filter((g) => g.status === 'owned' || g.favorite || plannedGameIds.includes(g.id));
    const list = base.length > 0 ? base : games;
    return [...list]
      .sort((a, b) => {
        const aSel = plannedGameIds.includes(a.id) ? 1 : 0;
        const bSel = plannedGameIds.includes(b.id) ? 1 : 0;
        if (aSel !== bSel) return bSel - aSel;
        if (Boolean(a.favorite) !== Boolean(b.favorite)) return a.favorite ? -1 : 1;
        return a.titleKr.localeCompare(b.titleKr, 'ko');
      })
      .slice(0, 36);
  }, [games, gameSearch, plannedGameIds]);

  if (!isOpen) return null;

  const toggleParticipant = (playerId: string) => {
    setParticipantIds((prev) =>
      prev.includes(playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId]
    );
  };

  const toggleSharedUser = (targetId: string) => {
    setSharedWithUserIds((prev) =>
      prev.includes(targetId) ? prev.filter((id) => id !== targetId) : [...prev, targetId]
    );
  };

  const togglePlannedGame = (gameId: string) => {
    setPlannedGameIds((prev) =>
      prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [...prev, gameId]
    );
  };

  const handleQuickAddPlayer = async () => {
    const name = newPlayerName.trim();
    if (!name) return;
    const newId = `player-${Date.now()}`;
    const newP: Player = {
      id: newId,
      name,
      isUser: false,
      avatar: '🎲',
      color: '#6366f1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await db.players.add(newP);
    setParticipantIds((prev) => [...prev, newId]);
    setNewPlayerName('');
    setShowQuickAddPlayer(false);
  };

  const handleAddGuest = () => {
    const name = guestInput.trim();
    if (!name || guestNames.includes(name)) return;
    setGuestNames((prev) => [...prev, name]);
    setGuestInput('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const cleanLocation = locationName.trim();
    let loc = locations.find((l) => l.name === cleanLocation);
    let locId = loc?.id;
    if (!loc && cleanLocation) {
      locId = `loc-${Date.now()}`;
      await db.locations.add({
        id: locId,
        name: cleanLocation,
        createdAt: new Date().toISOString(),
      });
    }

    const effectiveEndDate = isMultiDay && endDate && endDate > date ? endDate : undefined;
    const nowIso = new Date().toISOString();

    const ownerId = editMeetup?.userId || user?.id || (isAdmin ? 'admin-nana' : 'admin-nana');
    const ownerNick =
      editMeetup?.ownerNickname ||
      user?.nickname ||
      (ownerId === 'admin-nana' ? 'Nana (소유자/관리자)' : '보드게이머');

    const meetupData: Meetup = {
      id: editMeetup?.id || generateMeetupId(),
      title: cleanTitle,
      date,
      endDate: effectiveEndDate,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      locationId: locId,
      locationName: cleanLocation || undefined,
      participantIds,
      guestNames: guestNames.length > 0 ? guestNames : undefined,
      plannedGameIds,
      color,
      category,
      status,
      notes: notes.trim() || undefined,
      memoryNote: memoryNote.trim() || undefined,
      userId: ownerId,
      ownerNickname: ownerNick,
      visibility,
      sharedWithUserIds: visibility === 'shared' ? sharedWithUserIds : [],
      rsvps: editMeetup?.rsvps,
      shareCode: editMeetup?.shareCode,
      isPublic: visibility === 'public',
      createdAt: editMeetup?.createdAt || nowIso,
      updatedAt: nowIso,
    };

    const { meetup: savedMeetup } = await saveMeetupWithCloudSync(meetupData);

    onSaved?.(savedMeetup);
    onClose();
  };

  const handleDelete = async () => {
    if (!editMeetup) return;
    if (confirm(`"${editMeetup.title}" 모임 일정을 삭제하시겠습니까?\n(연결된 플레이 기록은 삭제되지 않고 날짜 기록으로 유지됩니다.)`)) {
      await deleteMeetupWithCloudSync(editMeetup.id);
      onDeleted?.(editMeetup.id);
      onClose();
    }
  };

  const showMemoryField = status === 'completed' || date < getTodayDateKey();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <form
        onSubmit={handleSave}
        className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/95">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-md"
              style={{ backgroundColor: MEETUP_COLOR_MAP[color].hex }}
            >
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {editMeetup ? '모임 일정 수정' : '새 보드게임 모임 일정'}
              </h3>
              <p className="text-xs text-slate-400">
                캘린더에 표시할 모임 정보, 멤버, 예정 게임을 등록하세요
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* 1. Title & Color */}
          <div className="space-y-2.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              모임 제목 *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 나라 아지트 보드게임, 용산 코보게 번개..."
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500"
            />
            {!editMeetup && (
              <div className="flex flex-wrap gap-1.5">
                {TITLE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTitle(preset)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-700/80 border border-slate-700/60 text-[11px] text-slate-300 hover:text-white transition-colors"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Color Tag & Category & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                캘린더 막대 색상
              </label>
              <div className="flex items-center gap-2">
                {MEETUP_COLORS.map((c) => {
                  const style = MEETUP_COLOR_MAP[c];
                  const active = color === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      title={style.label}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                        active ? 'ring-2 ring-offset-2 ring-offset-slate-900 ring-white scale-110' : 'opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: style.hex }}
                    >
                      {active && <Check className="w-4 h-4 text-white stroke-[3]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                모임 상태
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['scheduled', 'completed', 'cancelled'] as MeetupStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                      status === st
                        ? MEETUP_STATUS_META[st].badgeClass
                        : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {MEETUP_STATUS_META[st].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Category Pills */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              모임 유형
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(MEETUP_CATEGORY_META) as MeetupCategory[]).map((cat) => {
                const meta = MEETUP_CATEGORY_META[cat];
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                      active
                        ? 'bg-indigo-600/25 border-indigo-500 text-white shadow-sm'
                        : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <span>{meta.emoji}</span>
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2.5 Visibility & Multi-User Sharing Settings */}
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                일정 공개 · 공유 설정
              </span>
              <span className="text-[11px] text-slate-500">
                작성자: <strong className="text-slate-300">{editMeetup?.ownerNickname || user?.nickname || 'Nana'}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(['private', 'shared', 'public'] as MeetupVisibility[]).map((vis) => {
                const meta = MEETUP_VISIBILITY_META[vis];
                const active = visibility === vis;
                const IconComp = vis === 'private' ? Lock : vis === 'shared' ? Users : Globe;
                return (
                  <button
                    key={vis}
                    type="button"
                    onClick={() => setVisibility(vis)}
                    className={`p-2.5 rounded-xl border text-left transition-all space-y-1 ${
                      active
                        ? vis === 'public'
                          ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-sm'
                          : vis === 'shared'
                          ? 'bg-sky-500/15 border-sky-500 text-white shadow-sm'
                          : 'bg-indigo-500/15 border-indigo-500 text-white shadow-sm'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <IconComp className="w-3.5 h-3.5" />
                      <span>{meta.shortLabel}</span>
                    </div>
                    <p className="text-[10px] opacity-80 leading-snug">{meta.description}</p>
                  </button>
                );
              })}
            </div>

            {/* Target Users Picker for 'shared' visibility */}
            {visibility === 'shared' && (
              <div className="pt-2 border-t border-slate-800/80 space-y-2">
                <span className="block text-[11px] font-bold text-sky-300">
                  함께 볼 사용자 선택 ({sharedWithUserIds.length}명 선택됨)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {registeredUsers
                    .filter((u) => u.id !== (editMeetup?.userId || user?.id))
                    .map((u) => {
                      const selected = sharedWithUserIds.includes(u.id);
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => toggleSharedUser(u.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                            selected
                              ? 'bg-sky-500/25 border-sky-400 text-white'
                              : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <span>{u.avatarUrl || '🎲'}</span>
                          <span>{u.nickname}</span>
                          {selected && <Check className="w-3 h-3 text-sky-300" />}
                        </button>
                      );
                    })}
                </div>
                {sharedWithUserIds.length === 0 && (
                  <p className="text-[11px] text-amber-300/80">
                    공유할 사용자를 1명 이상 선택하거나, 모두와 함께 보려면 &lsquo;전체 공유&rsquo;를 선택하세요.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 3. Date, Multi-day & Time */}
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                날짜 및 시간
              </span>
              <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isMultiDay}
                  onChange={(e) => {
                    setIsMultiDay(e.target.checked);
                    if (e.target.checked && (!endDate || endDate < date)) {
                      setEndDate(date);
                    }
                  }}
                  className="rounded border-slate-600 bg-slate-800 text-indigo-500 focus:ring-indigo-500"
                />
                <span>기간 일정 (1박2일 등)</span>
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className={isMultiDay ? '' : 'col-span-2'}>
                <label className="block text-[11px] text-slate-400 mb-1">
                  {isMultiDay ? '시작일' : '모임 날짜'}
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (!isMultiDay || endDate < e.target.value) {
                      setEndDate(e.target.value);
                    }
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {isMultiDay && (
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">종료일</label>
                  <input
                    type="date"
                    min={date}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">시작 시간</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">종료 시간</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* 4. Location */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-400" />
              장소
            </label>
            <input
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              list="meetup-location-suggestions"
              placeholder="예: 나라 아지트, 신촌 레드버튼, 우리집..."
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <datalist id="meetup-location-suggestions">
              {locations.map((loc) => (
                <option key={loc.id} value={loc.name} />
              ))}
            </datalist>
            {locations.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {locations.slice(0, 6).map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => setLocationName(loc.name)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                      locationName === loc.name
                        ? 'bg-indigo-600/25 border-indigo-500 text-indigo-200'
                        : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {loc.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 5. Participants */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                참여 멤버 ({participantIds.length + guestNames.length}명)
              </label>
              <button
                type="button"
                onClick={() => setShowQuickAddPlayer(!showQuickAddPlayer)}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                새 플레이어 등록
              </button>
            </div>

            {showQuickAddPlayer && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30">
                <input
                  type="text"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleQuickAddPlayer();
                    }
                  }}
                  placeholder="새 플레이어 이름 입력..."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleQuickAddPlayer}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  추가
                </button>
              </div>
            )}

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={playerSearch}
                onChange={(e) => setPlayerSearch(e.target.value)}
                placeholder="멤버 검색 (이름, 초성)..."
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 rounded-xl bg-slate-950/50 border border-slate-800">
              {filteredPlayers.map((p) => {
                const selected = participantIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleParticipant(p.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1 ${
                      selected
                        ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-sm'
                        : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <span>{p.avatar || '🎲'}</span>
                    <span>
                      {p.name}
                      {p.isUser ? ' (나)' : ''}
                    </span>
                    {selected && <Check className="w-3 h-3 text-indigo-300" />}
                  </button>
                );
              })}
            </div>

            {/* Ad-hoc guest tags */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={guestInput}
                onChange={(e) => setGuestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddGuest();
                  }
                }}
                placeholder="임시 게스트 이름 추가 (Enter)..."
                className="flex-1 bg-slate-800/60 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddGuest}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700"
              >
                게스트 추가
              </button>
            </div>
            {guestNames.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {guestNames.map((g) => (
                  <span
                    key={g}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-300"
                  >
                    <span>👤 {g}</span>
                    <button
                      type="button"
                      onClick={() => setGuestNames((prev) => prev.filter((item) => item !== g))}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 6. Planned Games */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Dices className="w-3.5 h-3.5 text-indigo-400" />
              돌릴 예정 게임 ({plannedGameIds.length}개 선택)
            </label>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={gameSearch}
                onChange={(e) => setGameSearch(e.target.value)}
                placeholder="보유 게임 검색 (초성: ㅌㅍㅁ, ㅅㄷ, 영문)..."
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto p-1.5 rounded-xl bg-slate-950/50 border border-slate-800">
              {filteredGames.map((game) => {
                const selected = plannedGameIds.includes(game.id);
                return (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => togglePlannedGame(game.id)}
                    className={`flex items-center gap-2 p-1.5 rounded-lg text-left transition-all text-xs ${
                      selected
                        ? 'bg-indigo-600/30 border border-indigo-500 text-white font-bold'
                        : 'bg-slate-800/60 border border-transparent text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {game.thumbnail ? (
                      <img
                        src={game.thumbnail}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-6 h-6 rounded object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded bg-slate-700 flex items-center justify-center text-[10px] flex-shrink-0">
                        🎲
                      </div>
                    )}
                    <span className="truncate flex-1">{game.titleKr}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-indigo-300 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7. Pre-meetup Notes */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              모임 메모 / 준비물
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="회비, 간식, 챙겨갈 확장판, 오시는 길 등..."
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          {/* 8. Post-meetup Memory Recap Note */}
          {showMemoryField && (
            <div className="space-y-2 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30">
              <label className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-amber-400" />
                추억 한줄평 / 모임 후기
              </label>
              <textarea
                rows={2}
                value={memoryNote}
                onChange={(e) => setMemoryNote(e.target.value)}
                placeholder="이날 가장 기억에 남았던 명장면이나 모임 후기를 남겨두세요..."
                className="w-full bg-slate-900/80 border border-amber-500/30 rounded-xl px-3.5 py-2 text-xs text-amber-50 placeholder-amber-200/40 focus:outline-none focus:border-amber-400 resize-none"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-900/95 flex items-center justify-between gap-3">
          {editMeetup ? (
            <button
              type="button"
              onClick={handleDelete}
              className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>일정 삭제</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition-all active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{editMeetup ? '일정 저장' : '모임 일정 등록'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
