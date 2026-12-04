import { db } from './db';
import { supabase, isSupabaseConfigured } from './supabase';
import {
  Meetup,
  MeetupCategory,
  MeetupColor,
  MeetupRsvp,
  MeetupRsvpStatus,
  MeetupStatus,
  MeetupVisibility,
  UserProfile,
} from '@/types';
import { PublicUserProfile, getPublicUserList } from './user-data-filter';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value?: string | null): boolean {
  return Boolean(value && UUID_REGEX.test(value));
}

export function generateMeetupId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // RFC4122 v4 fallback
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export interface SupabaseMeetupRow {
  id: string;
  user_id: string;
  owner_nickname: string | null;
  title: string;
  date: string;
  end_date: string | null;
  start_time: string | null;
  end_time: string | null;
  location_id: string | null;
  location_name: string | null;
  participant_ids: string[] | null;
  guest_names: string[] | null;
  planned_game_ids: string[] | null;
  color: string | null;
  category: string | null;
  status: string | null;
  visibility: string | null;
  shared_with_user_ids: string[] | null;
  rsvps: MeetupRsvp[] | null;
  share_code: string | null;
  notes: string | null;
  memory_note: string | null;
  is_public: boolean | null;
  created_at: string | null;
  updated_at: string | null;
}

const VALID_COLORS = new Set<MeetupColor>(['rose', 'indigo', 'emerald', 'amber', 'violet', 'sky']);
const VALID_CATEGORIES = new Set<MeetupCategory>(['regular', 'flash', 'event', 'home', 'other']);
const VALID_STATUSES = new Set<MeetupStatus>(['scheduled', 'completed', 'cancelled']);
const VALID_VISIBILITIES = new Set<MeetupVisibility>(['private', 'shared', 'public']);

export function mapRowToMeetup(row: SupabaseMeetupRow): Meetup {
  const color: MeetupColor =
    row.color && VALID_COLORS.has(row.color as MeetupColor) ? (row.color as MeetupColor) : 'rose';
  const category: MeetupCategory =
    row.category && VALID_CATEGORIES.has(row.category as MeetupCategory)
      ? (row.category as MeetupCategory)
      : 'regular';
  const status: MeetupStatus =
    row.status && VALID_STATUSES.has(row.status as MeetupStatus)
      ? (row.status as MeetupStatus)
      : 'scheduled';
  const visibility: MeetupVisibility =
    row.visibility && VALID_VISIBILITIES.has(row.visibility as MeetupVisibility)
      ? (row.visibility as MeetupVisibility)
      : row.is_public
      ? 'public'
      : 'private';

  return {
    id: row.id,
    title: row.title,
    date: row.date,
    endDate: row.end_date || undefined,
    startTime: row.start_time || undefined,
    endTime: row.end_time || undefined,
    locationId: row.location_id || undefined,
    locationName: row.location_name || undefined,
    participantIds: Array.isArray(row.participant_ids) ? row.participant_ids : [],
    guestNames:
      Array.isArray(row.guest_names) && row.guest_names.length > 0 ? row.guest_names : undefined,
    plannedGameIds: Array.isArray(row.planned_game_ids) ? row.planned_game_ids : [],
    color,
    category,
    status,
    notes: row.notes || undefined,
    memoryNote: row.memory_note || undefined,
    userId: row.user_id,
    ownerNickname: row.owner_nickname || undefined,
    visibility,
    sharedWithUserIds: Array.isArray(row.shared_with_user_ids) ? row.shared_with_user_ids : [],
    rsvps: Array.isArray(row.rsvps) ? row.rsvps : [],
    shareCode: row.share_code || undefined,
    isPublic: visibility === 'public',
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

function mapMeetupToRow(meetup: Meetup, authUserId: string) {
  const visibility: MeetupVisibility =
    meetup.visibility || (meetup.isPublic === false ? 'private' : 'public');
  const validSharedIds = (meetup.sharedWithUserIds || []).filter((id) => isUuid(id));

  return {
    id: meetup.id,
    user_id: authUserId,
    owner_nickname: meetup.ownerNickname || null,
    title: meetup.title,
    date: meetup.date,
    end_date: meetup.endDate || null,
    start_time: meetup.startTime || null,
    end_time: meetup.endTime || null,
    location_id: meetup.locationId || null,
    location_name: meetup.locationName || null,
    participant_ids: meetup.participantIds || [],
    guest_names: meetup.guestNames || [],
    planned_game_ids: meetup.plannedGameIds || [],
    color: meetup.color || 'rose',
    category: meetup.category || 'regular',
    status: meetup.status || 'scheduled',
    visibility,
    shared_with_user_ids: visibility === 'shared' ? validSharedIds : [],
    rsvps: meetup.rsvps || [],
    share_code: meetup.shareCode || null,
    notes: meetup.notes || null,
    memory_note: meetup.memoryNote || null,
    is_public: visibility === 'public',
    updated_at: new Date().toISOString(),
  };
}

export type CloudSyncState = 'local' | 'syncing' | 'connected' | 'error';

export interface CloudPullResult {
  state: CloudSyncState;
  count: number;
  error?: string;
}

async function getActiveSupabaseUserId(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.user?.id || null;
  } catch {
    return null;
  }
}

/**
 * Pulls all visible meetups (public + shared with current user + user's own) from Supabase
 * and merges them into local Dexie db.meetups.
 */
export async function pullCloudMeetups(): Promise<CloudPullResult> {
  if (!isSupabaseConfigured) {
    return { state: 'local', count: 0 };
  }

  try {
    const { data, error } = await supabase
      .from('user_meetups')
      .select('*')
      .order('date', { ascending: true });

    if (error) {
      const isMissingTable =
        error.code === 'PGRST205' ||
        error.message?.includes('user_meetups') ||
        error.message?.includes('schema cache');
      return {
        state: 'error',
        count: 0,
        error: isMissingTable
          ? 'Supabase에 user_meetups 테이블이 아직 생성되지 않았습니다. supabase/migrations/20261204_add_user_meetups.sql을 SQL Editor에서 실행해 주세요.'
          : error.message,
      };
    }

    const cloudMeetups = (data || []).map((row) => mapRowToMeetup(row as SupabaseMeetupRow));
    const cloudIds = new Set(cloudMeetups.map((m) => m.id));

    await db.transaction('rw', [db.meetups], async () => {
      if (cloudMeetups.length > 0) {
        await db.meetups.bulkPut(cloudMeetups);
      }

      // Remove stale cloud UUID rows that were deleted or unshared remotely,
      // while keeping local demo seed items (non-UUID ids) untouched.
      const existing = await db.meetups.toArray();
      const staleIds = existing
        .filter((m) => isUuid(m.id) && !cloudIds.has(m.id))
        .map((m) => m.id);
      if (staleIds.length > 0) {
        await db.meetups.bulkDelete(staleIds);
      }
    });

    return {
      state: 'connected',
      count: cloudMeetups.length,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '클라우드 일정 동기화 실패';
    return {
      state: 'error',
      count: 0,
      error: message,
    };
  }
}

/**
 * Saves a meetup locally in Dexie and immediately syncs to Supabase when signed in.
 */
export async function saveMeetupWithCloudSync(
  meetup: Meetup
): Promise<{ meetup: Meetup; syncedToCloud: boolean; error?: string }> {
  const authUserId = await getActiveSupabaseUserId();
  const normalizedId = isUuid(meetup.id) ? meetup.id : authUserId ? generateMeetupId() : meetup.id;
  const normalizedMeetup: Meetup = {
    ...meetup,
    id: normalizedId,
    userId: authUserId || meetup.userId,
    updatedAt: new Date().toISOString(),
  };

  // Always write to Dexie immediately for instant UI responsiveness
  await db.meetups.put(normalizedMeetup);

  if (!authUserId) {
    return { meetup: normalizedMeetup, syncedToCloud: false };
  }

  try {
    const row = mapMeetupToRow(normalizedMeetup, authUserId);
    const { data, error } = await supabase
      .from('user_meetups')
      .upsert(row, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) {
      return { meetup: normalizedMeetup, syncedToCloud: false, error: error.message };
    }

    if (data) {
      const synced = mapRowToMeetup(data as SupabaseMeetupRow);
      await db.meetups.put(synced);
      return { meetup: synced, syncedToCloud: true };
    }
    return { meetup: normalizedMeetup, syncedToCloud: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '클라우드 저장 실패';
    return { meetup: normalizedMeetup, syncedToCloud: false, error: message };
  }
}

/**
 * Deletes a meetup locally and remotely in Supabase.
 */
export async function deleteMeetupWithCloudSync(
  meetupId: string
): Promise<{ syncedToCloud: boolean; error?: string }> {
  await db.meetups.delete(meetupId);

  const authUserId = await getActiveSupabaseUserId();
  if (!authUserId || !isUuid(meetupId)) {
    return { syncedToCloud: false };
  }

  try {
    const { error } = await supabase.from('user_meetups').delete().eq('id', meetupId);
    if (error) {
      return { syncedToCloud: false, error: error.message };
    }
    return { syncedToCloud: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '클라우드 삭제 실패';
    return { syncedToCloud: false, error: message };
  }
}

/**
 * Updates the current user's RSVP on a shared meetup both locally and via secure Supabase RPC.
 */
export async function saveMeetupRsvpWithCloudSync(
  meetup: Meetup,
  currentUser: UserProfile,
  status: MeetupRsvpStatus
): Promise<{ rsvps: MeetupRsvp[]; syncedToCloud: boolean; error?: string }> {
  const existing = meetup.rsvps || [];
  const currentEntry = existing.find((r) => r.userId === currentUser.id);
  const nextStatusOrNull: MeetupRsvpStatus | null =
    currentEntry && currentEntry.status === status ? null : status;

  const optimisticRsvps: MeetupRsvp[] =
    nextStatusOrNull === null
      ? existing.filter((r) => r.userId !== currentUser.id)
      : [
          ...existing.filter((r) => r.userId !== currentUser.id),
          {
            userId: currentUser.id,
            nickname: currentUser.nickname,
            avatar: currentUser.avatarUrl || (currentUser.role === 'admin' ? '👑' : '🎲'),
            status: nextStatusOrNull,
            updatedAt: new Date().toISOString(),
          },
        ];

  await db.meetups.update(meetup.id, {
    rsvps: optimisticRsvps,
    updatedAt: new Date().toISOString(),
  });

  const authUserId = await getActiveSupabaseUserId();
  if (!authUserId || !isUuid(meetup.id)) {
    return { rsvps: optimisticRsvps, syncedToCloud: false };
  }

  try {
    const { data, error } = await supabase.rpc('set_meetup_rsvp', {
      p_meetup_id: meetup.id,
      p_status: nextStatusOrNull,
    });

    if (error) {
      return { rsvps: optimisticRsvps, syncedToCloud: false, error: error.message };
    }

    if (Array.isArray(data)) {
      const serverRsvps = data as MeetupRsvp[];
      await db.meetups.update(meetup.id, {
        rsvps: serverRsvps,
        updatedAt: new Date().toISOString(),
      });
      return { rsvps: serverRsvps, syncedToCloud: true };
    }

    return { rsvps: optimisticRsvps, syncedToCloud: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'RSVP 동기화 실패';
    return { rsvps: optimisticRsvps, syncedToCloud: false, error: message };
  }
}

/**
 * Fetches registered public profiles (nicknames/avatars only, no emails) from Supabase
 * for the shared member picker and user calendar switcher.
 */
export async function fetchShareableUsers(): Promise<PublicUserProfile[]> {
  if (!isSupabaseConfigured) {
    return getPublicUserList();
  }

  try {
    const { data, error } = await supabase.rpc('list_shareable_profiles');
    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((row: { id: string; nickname: string; avatar_url?: string | null; role?: string }) => ({
        id: row.id,
        nickname: row.nickname || '보드게이머',
        role: row.role === 'admin' ? 'admin' : 'user',
        avatarUrl: row.avatar_url || (row.role === 'admin' ? '👑' : '🎲'),
      }));
    }
  } catch {
    // Fall through to public_profiles view fallback
  }

  try {
    const { data, error } = await supabase
      .from('public_profiles')
      .select('id, nickname, avatar_url, role')
      .limit(100);
    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map((row: { id: string; nickname: string; avatar_url?: string | null; role?: string }) => ({
        id: row.id,
        nickname: row.nickname || '보드게이머',
        role: row.role === 'admin' ? 'admin' : 'user',
        avatarUrl: row.avatar_url || (row.role === 'admin' ? '👑' : '🎲'),
      }));
    }
  } catch {
    // Fallback to local accounts list
  }

  return getPublicUserList();
}

/**
 * Subscribes to Supabase Realtime changes on public.user_meetups and mirrors them into Dexie.
 * Returns an unsubscribe cleanup function.
 */
export function subscribeToCloudMeetups(
  onStatusChange?: (state: CloudSyncState) => void
): () => void {
  if (!isSupabaseConfigured) {
    return () => {};
  }

  const channel = supabase
    .channel('bgstats-user-meetups-realtime')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_meetups',
      },
      async (payload) => {
        try {
          if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as { id?: string } | null;
            if (oldRow?.id) {
              await db.meetups.delete(oldRow.id);
            }
          } else if (payload.new) {
            const mapped = mapRowToMeetup(payload.new as SupabaseMeetupRow);
            await db.meetups.put(mapped);
          }
          onStatusChange?.('connected');
        } catch (err) {
          console.warn('Realtime meetup sync apply warning:', err);
        }
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        onStatusChange?.('connected');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onStatusChange?.('error');
      }
    });

  return () => {
    supabase.removeChannel(channel);
  };
}
