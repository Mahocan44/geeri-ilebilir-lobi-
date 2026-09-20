import { UserPrivacySettings, UserProfile } from '../types';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';

export const DEFAULT_USER_PRIVACY: UserPrivacySettings = {
  onlineStatus: 'everyone',
  allowInvitesFrom: 'everyone',
  allowDirectMessages: 'everyone',
  showStatsInProfile: true
};

const LOCAL_STORAGE_KEY = 'bulu_user_privacy';

export function getLocalUserPrivacy(): UserPrivacySettings {
  if (typeof window === 'undefined' || !window.localStorage) return DEFAULT_USER_PRIVACY;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_USER_PRIVACY;
    return { ...DEFAULT_USER_PRIVACY, ...JSON.parse(raw) };
  } catch (e) {
    return DEFAULT_USER_PRIVACY;
  }
}

export function saveLocalUserPrivacy(privacy: UserPrivacySettings) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(privacy));
  } catch (e) {}
}

export async function syncUserPrivacyToCloud(userId: string, privacy: UserPrivacySettings) {
  saveLocalUserPrivacy(privacy);
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { privacy });
  } catch (e) {
    console.error('Privacy sync error:', e);
  }
}

/**
 * Checks if targetUser allows invitations from currentUserId
 */
export function canReceiveInvitation(
  targetUser: UserProfile, 
  currentUserId: string, 
  areFriends: boolean
): { allowed: boolean; reason?: string } {
  const privacy = targetUser.privacy || DEFAULT_USER_PRIVACY;

  if (privacy.allowInvitesFrom === 'nobody') {
    return {
      allowed: false,
      reason: `${targetUser.displayName} masa davetlerini kabul etmiyor (Gizli mod).`
    };
  }

  if (privacy.allowInvitesFrom === 'friends_only' && !areFriends) {
    return {
      allowed: false,
      reason: `${targetUser.displayName} yalnızca arkadaşlarından gelen masa davetlerini kabul ediyor.`
    };
  }

  return { allowed: true };
}

/**
 * Checks if targetUser allows private messages from currentUserId
 */
export function canReceiveDirectMessage(
  targetUser: UserProfile,
  currentUserId: string,
  areFriends: boolean
): { allowed: boolean; reason?: string } {
  const privacy = targetUser.privacy || DEFAULT_USER_PRIVACY;

  if (privacy.allowDirectMessages === 'nobody') {
    return {
      allowed: false,
      reason: `${targetUser.displayName} özel mesajları kapalı tutuyor.`
    };
  }

  if (privacy.allowDirectMessages === 'friends_only' && !areFriends) {
    return {
      allowed: false,
      reason: `${targetUser.displayName} yalnızca arkadaşlarından gelen özel mesajları kabul ediyor.`
    };
  }

  return { allowed: true };
}
