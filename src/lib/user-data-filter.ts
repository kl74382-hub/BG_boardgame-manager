import { Game, Play, Meetup, UserProfile } from '@/types';
import { getRegisteredAccounts } from '@/contexts/AuthContext';

export const ADMIN_USER_ID = 'admin-nana';

export interface PublicUserProfile {
  id: string;
  nickname: string;
  role: 'admin' | 'user';
  avatarUrl?: string;
}

/**
 * Returns true if the item belongs to the master owner (Nana / seed data).
 * Items without a userId or with userId === 'admin-nana' belong to the owner.
 */
export function isOwnerItem(item: { userId?: string }): boolean {
  return !item.userId || item.userId === ADMIN_USER_ID;
}

/**
 * Returns a list of public user profiles for browsing/sharing.
 */
export function getPublicUserList(): PublicUserProfile[] {
  const accounts = getRegisteredAccounts();
  return accounts.map((acc) => ({
    id: acc.id,
    nickname: acc.nickname,
    role: acc.role,
    avatarUrl: acc.avatarUrl || (acc.role === 'admin' ? '👑' : '🎲'),
  }));
}

/**
 * Looks up a public user by ID.
 */
export function getPublicUserById(userId: string): PublicUserProfile | undefined {
  if (userId === ADMIN_USER_ID || userId === 'showcase') {
    return {
      id: ADMIN_USER_ID,
      nickname: 'Nana (소유자/관리자)',
      role: 'admin',
      avatarUrl: '👑',
    };
  }
  const accounts = getPublicUserList();
  return accounts.find((u) => u.id === userId);
}

/**
 * Filters games based on the currently viewed target user or logged-in user.
 * - targetUserId explicitly provided:
 *   - 'my': current user's games
 *   - 'admin-nana' | 'showcase': owner's master games
 *   - other userId: games owned by that specific user
 * - No targetUserId provided:
 *   - Admin sees owner + admin games
 *   - Guest sees owner games
 *   - Normal user sees only their own games
 */
export function filterGamesForUser(
  games: Game[],
  currentUser: UserProfile | null,
  targetUserId?: string | null
): Game[] {
  // 1. Explicit targetUserId specified
  if (targetUserId) {
    if (targetUserId === 'my') {
      if (!currentUser) return games.filter((g) => isOwnerItem(g) && g.isPublic !== false);
      if (currentUser.role === 'admin') return games.filter((g) => isOwnerItem(g) || g.userId === currentUser.id);
      return games.filter((g) => g.userId === currentUser.id);
    }
    if (targetUserId === ADMIN_USER_ID || targetUserId === 'showcase') {
      return games.filter((g) => isOwnerItem(g) && g.isPublic !== false);
    }
    // Specific third-party user
    return games.filter((g) => g.userId === targetUserId && g.isPublic !== false);
  }

  // 2. Default view without explicit target
  if (!currentUser) {
    // Guest: sees owner's games
    return games.filter((g) => isOwnerItem(g) && g.isPublic !== false);
  }

  if (currentUser.role === 'admin') {
    return games.filter((g) => isOwnerItem(g) || g.userId === currentUser.id);
  }

  // Normal user default: only their own games!
  return games.filter((g) => g.userId === currentUser.id);
}

/**
 * Filters plays based on the currently viewed target user or logged-in user.
 */
export function filterPlaysForUser(
  plays: Play[],
  currentUser: UserProfile | null,
  targetUserId?: string | null
): Play[] {
  // 1. Explicit targetUserId specified
  if (targetUserId) {
    if (targetUserId === 'my') {
      if (!currentUser) return plays.filter((p) => isOwnerItem(p));
      if (currentUser.role === 'admin') return plays.filter((p) => isOwnerItem(p) || p.userId === currentUser.id);
      return plays.filter((p) => p.userId === currentUser.id);
    }
    if (targetUserId === ADMIN_USER_ID || targetUserId === 'showcase') {
      return plays.filter((p) => isOwnerItem(p));
    }
    return plays.filter((p) => p.userId === targetUserId);
  }

  // 2. Default view without explicit target
  if (!currentUser) {
    return plays.filter((p) => isOwnerItem(p));
  }

  if (currentUser.role === 'admin') {
    return plays.filter((p) => isOwnerItem(p) || p.userId === currentUser.id);
  }

  return plays.filter((p) => p.userId === currentUser.id);
}

/**
 * Resolves effective visibility of a meetup (backward-compatible with legacy isPublic).
 */
export function getMeetupVisibility(meetup: Meetup): 'private' | 'shared' | 'public' {
  if (meetup.visibility) return meetup.visibility;
  return meetup.isPublic === false ? 'private' : 'public';
}

export function getMeetupOwnerId(meetup: Meetup): string {
  return meetup.userId || ADMIN_USER_ID;
}

export function isMeetupOwner(meetup: Meetup, currentUser: UserProfile | null): boolean {
  if (!currentUser) return false;
  if (meetup.userId && meetup.userId === currentUser.id) return true;
  if (currentUser.role === 'admin' && isOwnerItem(meetup)) return true;
  return false;
}

export function canEditMeetup(meetup: Meetup, currentUser: UserProfile | null): boolean {
  if (!currentUser) return false;
  if (currentUser.role === 'admin') return true;
  return isMeetupOwner(meetup, currentUser);
}

export function isMeetupSharedWithUser(meetup: Meetup, currentUser: UserProfile | null): boolean {
  const vis = getMeetupVisibility(meetup);
  if (vis === 'public') return true;
  if (vis === 'shared' && currentUser) {
    return Boolean(meetup.sharedWithUserIds?.includes(currentUser.id));
  }
  return false;
}

export function canViewMeetup(meetup: Meetup, currentUser: UserProfile | null): boolean {
  return isMeetupOwner(meetup, currentUser) || isMeetupSharedWithUser(meetup, currentUser);
}

export type CalendarScope = 'my' | 'shared' | 'user';

/**
 * Filters meetups for the multi-user Calendar page:
 * - scope === 'shared': all public meetups + meetups explicitly shared with currentUser (excludes private personal schedules)
 * - scope === 'my': current user's own meetups (all visibilities) + optionally shared/public meetups from others
 * - scope === 'user': specific targetUserId's visible meetups (owner sees private too; others only see public or explicitly shared)
 */
export function filterMeetupsForCalendar(
  meetups: Meetup[],
  currentUser: UserProfile | null,
  options: {
    scope: CalendarScope;
    targetUserId?: string | null;
    includeSharedInMy?: boolean;
  }
): Meetup[] {
  const { scope, targetUserId, includeSharedInMy = true } = options;

  if (scope === 'shared') {
    return meetups.filter((m) => {
      const vis = getMeetupVisibility(m);
      if (vis === 'public') return true;
      if (vis === 'shared') {
        return isMeetupOwner(m, currentUser) || isMeetupSharedWithUser(m, currentUser);
      }
      return false;
    });
  }

  if (scope === 'user' && targetUserId) {
    const isTargetingOwner = targetUserId === ADMIN_USER_ID || targetUserId === 'showcase';
    const isViewingSelf = Boolean(
      currentUser &&
        (currentUser.id === targetUserId || (currentUser.role === 'admin' && isTargetingOwner))
    );

    return meetups.filter((m) => {
      const belongsToTarget = isTargetingOwner ? isOwnerItem(m) : m.userId === targetUserId;
      if (!belongsToTarget) return false;
      if (isViewingSelf) return true;
      return isMeetupSharedWithUser(m, currentUser);
    });
  }

  // scope === 'my'
  if (!currentUser) {
    // Guest sees owner's public meetups + any other public meetups if includeSharedInMy
    return meetups.filter((m) => {
      const vis = getMeetupVisibility(m);
      if (vis !== 'public') return false;
      return includeSharedInMy ? true : isOwnerItem(m);
    });
  }

  return meetups.filter((m) => {
    if (isMeetupOwner(m, currentUser)) return true;
    if (!includeSharedInMy) return false;
    return isMeetupSharedWithUser(m, currentUser);
  });
}

/**
 * Legacy helper (used by Dashboard): returns meetups relevant to the logged-in user (own + shared with them).
 */
export function filterMeetupsForUser(
  meetups: Meetup[],
  currentUser: UserProfile | null,
  targetUserId?: string | null
): Meetup[] {
  if (targetUserId && targetUserId !== 'my') {
    return filterMeetupsForCalendar(meetups, currentUser, {
      scope: 'user',
      targetUserId,
    });
  }
  return filterMeetupsForCalendar(meetups, currentUser, {
    scope: 'my',
    includeSharedInMy: true,
  });
}
