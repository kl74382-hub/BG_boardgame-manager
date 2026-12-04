import Dexie, { type EntityTable } from 'dexie';
import { Game, Play, Player, Location, Challenge, Meetup, AppSettings } from '@/types';
import { SEED_GAMES, SEED_PLAYERS, SEED_LOCATIONS, SEED_PLAYS, SEED_CHALLENGES } from './seed-data';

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
const CLEANUP_SEED_MEETUPS_KEY = 'bg_cleanup_seed_meetups_v1';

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

  // One-time cleanup: remove any previously inserted dummy sample meetups (meetup-seed-*)
  const cleanupDone = localStorage.getItem(CLEANUP_SEED_MEETUPS_KEY);
  if (!cleanupDone) {
    const existingMeetups = await db.meetups.toArray();
    const dummyIds = existingMeetups
      .filter((m) => m.id.startsWith('meetup-seed-'))
      .map((m) => m.id);
    if (dummyIds.length > 0) {
      await db.meetups.bulkDelete(dummyIds);
    }
    localStorage.setItem(CLEANUP_SEED_MEETUPS_KEY, 'done');
  }
}

// Clear and reset to initial seed data (meetups start clean without dummy samples)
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
  });
}
