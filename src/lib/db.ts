import Dexie, { type EntityTable } from 'dexie';
import { Game, Play, Player, Location, Challenge, Meetup, AppSettings } from '@/types';
import { SEED_GAMES, SEED_PLAYERS, SEED_LOCATIONS, SEED_PLAYS, SEED_CHALLENGES } from './seed-data';
import { formatDateKey } from './calendar-utils';

export class BGDatabase extends Dexie {
  games!: EntityTable<Game, 'id'>;
  plays!: EntityTable<Play, 'id'>;
  players!: EntityTable<Player, 'id'>;
  locations!: EntityTable<Location, 'id'>;
  challenges!: EntityTable<Challenge, 'id'>;
  meetups!: EntityTable<Meetup, 'id'>;

  constructor() {
    super('BGStatsProDB');
    this.version(1).stores({
      games: 'id, bggId, titleKr, titleEn, status, weight, bggRating, bggRank, favorite, createdAt',
      plays: 'id, gameId, date, durationMinutes, locationId, isCoop, isSolo, createdAt',
      players: 'id, name, isUser, createdAt',
      locations: 'id, name, createdAt',
      challenges: 'id, type, year, createdAt',
    });
    this.version(2).stores({
      games: 'id, bggId, boardlifeId, titleKr, titleEn, status, edition, deliveryStatus, weight, bggRating, bggRank, favorite, createdAt',
    });
    this.version(3).stores({
      plays: 'id, gameId, date, durationMinutes, locationId, isCoop, isSolo, meetupId, createdAt',
      meetups: 'id, date, endDate, status, category, locationId, createdAt',
    });
    this.version(4).stores({
      meetups: 'id, date, endDate, status, category, locationId, userId, visibility, createdAt',
    });
  }
}

export const db = new BGDatabase();

const DEFAULT_SETTINGS: AppSettings = {
  userName: 'Nana',
  bggUsername: 'Bitnara',
  bggApiToken: '',
  autoSyncBgg: false,
  theme: 'dark',
  currency: 'KRW',
  hIndexYearly: false,
};

export function getStoredSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const saved = localStorage.getItem('bg_stats_settings');
    if (!saved) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: AppSettings) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('bg_stats_settings', JSON.stringify(settings));
}

const SEED_VERSION_KEY = 'bg_seed_version_2026_full';
const SEED_MEETUPS_VERSION_KEY = 'bg_seed_meetups_v2';

function buildInitialSampleMeetups(): Meetup[] {
  const now = new Date();
  const todayKey = formatDateKey(now);
  const plus1 = formatDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const plus4 = formatDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 4));
  const plus7 = formatDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7));
  const nowIso = now.toISOString();

  return [
    {
      id: 'meetup-seed-past-20260815',
      title: '광복절 아지트 보드게임 데이',
      date: '2026-08-15',
      startTime: '13:00',
      endTime: '22:00',
      locationName: '아지트',
      participantIds: [],
      guestNames: [],
      plannedGameIds: [],
      color: 'rose',
      category: 'home',
      status: 'completed',
      notes: '연휴 맞이 종일 전략 보드게임 모임',
      memoryNote: '하루 동안 5게임이나 돌린 레전드 데이! 다음에도 이 조합으로 또 모이자 🎲',
      userId: 'admin-nana',
      ownerNickname: 'Nana (소유자/관리자)',
      visibility: 'public',
      isPublic: true,
      createdAt: '2026-08-10T10:00:00.000Z',
      updatedAt: '2026-08-16T09:00:00.000Z',
    },
    {
      id: 'meetup-seed-today',
      title: '평일 저녁 보드게임 번개',
      date: todayKey,
      startTime: '19:00',
      endTime: '22:30',
      locationName: '용산 보드게임 모임',
      participantIds: [],
      guestNames: [],
      plannedGameIds: [],
      color: 'rose',
      category: 'flash',
      status: 'scheduled',
      notes: '가벼운 파티 게임부터 중급 전략까지 자유롭게!',
      userId: 'admin-nana',
      ownerNickname: 'Nana (소유자/관리자)',
      visibility: 'public',
      isPublic: true,
      rsvps: [
        {
          userId: 'admin-nana',
          nickname: 'Nana (소유자/관리자)',
          avatar: '👑',
          status: 'going',
          updatedAt: nowIso,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'meetup-seed-upcoming-1',
      title: '주말 아지트 보드게임 정기모임',
      date: plus1,
      startTime: '14:00',
      endTime: '21:00',
      locationName: '나라 아지트',
      participantIds: [],
      guestNames: [],
      plannedGameIds: [],
      color: 'indigo',
      category: 'home',
      status: 'scheduled',
      notes: '신작 개봉 및 헤비 유로 전략 게임 위주로 진행 예정',
      userId: 'admin-nana',
      ownerNickname: 'Nana (소유자/관리자)',
      visibility: 'shared',
      sharedWithUserIds: ['user-demo-1'],
      isPublic: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'meetup-seed-friend-shared',
      title: '보드게임친구 주최 신촌 전략 번개',
      date: plus4,
      startTime: '18:30',
      endTime: '22:30',
      locationName: '신촌 보드게임 카페',
      participantIds: [],
      guestNames: [],
      plannedGameIds: [],
      color: 'sky',
      category: 'flash',
      status: 'scheduled',
      notes: '함께 볼 수 있는 공유 일정 예시입니다. 참석 여부를 눌러보세요!',
      userId: 'user-demo-1',
      ownerNickname: '보드게임친구',
      visibility: 'public',
      isPublic: true,
      rsvps: [
        {
          userId: 'user-demo-1',
          nickname: '보드게임친구',
          avatar: '🎲',
          status: 'going',
          updatedAt: nowIso,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'meetup-seed-upcoming-2',
      title: '연말 보드게임 송년회',
      date: plus7,
      startTime: '15:00',
      endTime: '22:00',
      locationName: '아지트',
      participantIds: [],
      guestNames: [],
      plannedGameIds: [],
      color: 'emerald',
      category: 'event',
      status: 'scheduled',
      notes: '올해 베스트 보드게임 리플레이 & 선물 교환 이벤트',
      userId: 'admin-nana',
      ownerNickname: 'Nana (소유자/관리자)',
      visibility: 'public',
      isPublic: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}

// Seed the database if empty or upgrade from old 10-game dummy seed
export async function ensureSeedData() {
  if (typeof window === 'undefined') return;

  const gameCount = await db.games.count();
  const currentSeedVersion = localStorage.getItem(SEED_VERSION_KEY);

  // If empty or user had the old 10-game placeholder data
  if (gameCount === 0 || (!currentSeedVersion && gameCount <= 10)) {
    await resetDatabaseToSeed();
    localStorage.setItem(SEED_VERSION_KEY, 'v2_full');
    console.log(`Database seeded with user dataset (${SEED_GAMES.length} games, ${SEED_PLAYS.length} plays, ${SEED_PLAYERS.length} players).`);
  }

  // One-time sample meetup seeding / multi-user metadata backfill
  const meetupSeedVersion = localStorage.getItem(SEED_MEETUPS_VERSION_KEY);
  if (!meetupSeedVersion) {
    const existingMeetups = await db.meetups.toArray();
    if (existingMeetups.length === 0) {
      await db.meetups.bulkAdd(buildInitialSampleMeetups());
    } else {
      // Backfill visibility/owner metadata on existing v1 seed meetups and add sample friend shared meetup if absent
      const updates: Meetup[] = [];
      for (const m of existingMeetups) {
        if (!m.visibility || !m.userId) {
          updates.push({
            ...m,
            userId: m.userId || 'admin-nana',
            ownerNickname: m.ownerNickname || 'Nana (소유자/관리자)',
            visibility: m.visibility || (m.isPublic === false ? 'private' : 'public'),
            isPublic: m.isPublic ?? true,
          });
        }
      }
      if (updates.length > 0) {
        await db.meetups.bulkPut(updates);
      }
      const hasFriendSample = existingMeetups.some((m) => m.id === 'meetup-seed-friend-shared');
      if (!hasFriendSample) {
        const friendSample = buildInitialSampleMeetups().find(
          (m) => m.id === 'meetup-seed-friend-shared'
        );
        if (friendSample) {
          await db.meetups.put(friendSample);
        }
      }
    }
    localStorage.setItem(SEED_MEETUPS_VERSION_KEY, 'v2');
  }
}

// Clear and reset to initial seed data
export async function resetDatabaseToSeed() {
  await db.transaction(
    'rw',
    [db.games, db.players, db.locations, db.plays, db.challenges, db.meetups],
    async () => {
    await db.games.clear();
    await db.players.clear();
    await db.locations.clear();
    await db.plays.clear();
    await db.challenges.clear();
    await db.meetups.clear();

    await db.games.bulkAdd(SEED_GAMES);
    await db.players.bulkAdd(SEED_PLAYERS);
    await db.locations.bulkAdd(SEED_LOCATIONS);
    await db.plays.bulkAdd(SEED_PLAYS);
    await db.challenges.bulkAdd(SEED_CHALLENGES);
    await db.meetups.bulkAdd(buildInitialSampleMeetups());
  });
}
