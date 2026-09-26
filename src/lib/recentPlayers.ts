/**
 * Recent Players Tracking for Accessible Game Lobby
 * Stores recently met opponents from multiplayer games (Kingdom Battles, Trivia, Battleship, etc.)
 */

export interface RecentPlayerRecord {
  uid: string;
  displayName: string;
  gameType: string;
  roomName: string;
  encounteredAt: number;
}

const STORAGE_KEY = 'accessible_lobby_recent_players';
const MAX_RECENT_PLAYERS = 30;

export function getRecentPlayers(currentUserId: string): RecentPlayerRecord[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${currentUserId}`);
    if (!raw) return [];
    const parsed: RecentPlayerRecord[] = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to load recent players', e);
    return [];
  }
}

export function recordRecentPlayers(
  currentUserId: string,
  players: { uid: string; displayName: string }[],
  gameType: string,
  roomName: string
): void {
  try {
    if (!currentUserId || !players || players.length === 0) return;

    const existing = getRecentPlayers(currentUserId);
    const now = Date.now();

    const newRecords: RecentPlayerRecord[] = players
      .filter(p => p.uid && p.uid !== currentUserId)
      .map(p => ({
        uid: p.uid,
        displayName: p.displayName || 'Oyuncu',
        gameType: gameType || 'Oyun',
        roomName: roomName || 'Masa',
        encounteredAt: now
      }));

    // Merge without duplicates, keeping most recent
    const map = new Map<string, RecentPlayerRecord>();
    
    // Put existing first
    existing.forEach(rec => map.set(rec.uid, rec));
    // Overwrite with newest
    newRecords.forEach(rec => map.set(rec.uid, rec));

    const updated = Array.from(map.values())
      .sort((a, b) => b.encounteredAt - a.encounteredAt)
      .slice(0, MAX_RECENT_PLAYERS);

    localStorage.setItem(`${STORAGE_KEY}_${currentUserId}`, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to record recent players', e);
  }
}

export function clearRecentPlayers(currentUserId: string): void {
  try {
    localStorage.removeItem(`${STORAGE_KEY}_${currentUserId}`);
  } catch (e) {}
}
