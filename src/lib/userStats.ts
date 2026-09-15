import { db, doc, updateDoc, setDoc, getDoc, handleFirestoreError, OperationType } from '../firebase';
import { GameType, UserStats, GameTypeStats, RecentGameRecord } from '../types';

export const TRACKED_GAME_TYPES: GameType[] = [
  'Tombala',
  'Katil Kim',
  'Amiral Batti',
  'Sesli Pist',
  'Bilgi Yarisi',
  '21 (Blackjack)',
  'Krallik Savaslari',
  'Bereketli Ciftlik',
  'Hafiza Oyunu'
];

export const GAME_TYPE_CONFIG: Record<string, { label: string; color: string; badgeBg: string; textCol: string; borderCol: string; barCol: string }> = {
  'Tombala': {
    label: 'Tombala',
    color: 'amber',
    badgeBg: 'bg-amber-500/20',
    textCol: 'text-amber-400',
    borderCol: 'border-amber-500/30',
    barCol: 'bg-amber-500'
  },
  'Katil Kim': {
    label: 'Katil Kim (Kurt Adam)',
    color: 'rose',
    badgeBg: 'bg-rose-500/20',
    textCol: 'text-rose-400',
    borderCol: 'border-rose-500/30',
    barCol: 'bg-rose-500'
  },
  'Amiral Batti': {
    label: 'Amiral Battı',
    color: 'cyan',
    badgeBg: 'bg-cyan-500/20',
    textCol: 'text-cyan-400',
    borderCol: 'border-cyan-500/30',
    barCol: 'bg-cyan-500'
  },
  'Sesli Pist': {
    label: 'Sesli Pist (Yarış)',
    color: 'indigo',
    badgeBg: 'bg-indigo-500/20',
    textCol: 'text-indigo-400',
    borderCol: 'border-indigo-500/30',
    barCol: 'bg-indigo-500'
  },
  'Bilgi Yarisi': {
    label: 'Bilgi Yarışması',
    color: 'emerald',
    badgeBg: 'bg-emerald-500/20',
    textCol: 'text-emerald-400',
    borderCol: 'border-emerald-500/30',
    barCol: 'bg-emerald-500'
  },
  '21 (Blackjack)': {
    label: '21 (Blackjack)',
    color: 'yellow',
    badgeBg: 'bg-yellow-500/20',
    textCol: 'text-yellow-400',
    borderCol: 'border-yellow-500/30',
    barCol: 'bg-yellow-500'
  },
  'Krallik Savaslari': {
    label: 'Krallık Savaşları',
    color: 'purple',
    badgeBg: 'bg-purple-500/20',
    textCol: 'text-purple-400',
    borderCol: 'border-purple-500/30',
    barCol: 'bg-purple-500'
  },
  'Bereketli Ciftlik': {
    label: 'Bereketli Çiftlik',
    color: 'emerald',
    badgeBg: 'bg-emerald-500/20',
    textCol: 'text-emerald-300',
    borderCol: 'border-emerald-500/30',
    barCol: 'bg-emerald-500'
  },
  'Hafiza Oyunu': {
    label: 'Hafıza & Ses Düellosu',
    color: 'purple',
    badgeBg: 'bg-purple-500/20',
    textCol: 'text-purple-300',
    borderCol: 'border-purple-500/30',
    barCol: 'bg-purple-500'
  },
  'Genel': {
    label: 'Genel Sohbet',
    color: 'neutral',
    badgeBg: 'bg-neutral-500/20',
    textCol: 'text-neutral-400',
    borderCol: 'border-neutral-500/30',
    barCol: 'bg-neutral-500'
  }
};

export const DEFAULT_USER_STATS: UserStats = {
  totalPlayed: 0,
  totalWon: 0,
  byGameType: {
    'Tombala': { played: 0, won: 0 },
    'Katil Kim': { played: 0, won: 0 },
    'Amiral Batti': { played: 0, won: 0 },
    'Sesli Pist': { played: 0, won: 0 },
    'Bilgi Yarisi': { played: 0, won: 0 },
    '21 (Blackjack)': { played: 0, won: 0 },
    'Krallik Savaslari': { played: 0, won: 0 },
    'Bereketli Ciftlik': { played: 0, won: 0 },
    'Hafiza Oyunu': { played: 0, won: 0 }
  },
  recentHistory: []
};

// Memory set to avoid double recording the same game instance in current runtime
const recordedGameSessions = new Set<string>();

export function normalizeUserStats(rawStats?: any): UserStats {
  if (!rawStats || typeof rawStats !== 'object') {
    return { ...DEFAULT_USER_STATS };
  }

  const byGameType: UserStats['byGameType'] = {
    'Tombala': { played: 0, won: 0 },
    'Katil Kim': { played: 0, won: 0 },
    'Amiral Batti': { played: 0, won: 0 },
    'Sesli Pist': { played: 0, won: 0 },
    'Bilgi Yarisi': { played: 0, won: 0 },
    '21 (Blackjack)': { played: 0, won: 0 },
    'Krallik Savaslari': { played: 0, won: 0 },
    'Bereketli Ciftlik': { played: 0, won: 0 },
    'Hafiza Oyunu': { played: 0, won: 0 }
  };

  if (rawStats.byGameType && typeof rawStats.byGameType === 'object') {
    Object.keys(rawStats.byGameType).forEach(key => {
      const g = rawStats.byGameType[key];
      if (g && typeof g === 'object') {
        const item: GameTypeStats = {
          played: Number(g.played) || 0,
          won: Number(g.won) || 0
        };
        if (g.lastPlayedAt) {
          item.lastPlayedAt = Number(g.lastPlayedAt);
        }
        byGameType[key] = item;
      }
    });
  }

  // Calculate actual total sums from game types if inconsistent
  const sumPlayed = Object.values(byGameType).reduce((acc, curr) => acc + (curr.played || 0), 0);
  const sumWon = Object.values(byGameType).reduce((acc, curr) => acc + (curr.won || 0), 0);

  const totalPlayed = Math.max(Number(rawStats.totalPlayed) || 0, sumPlayed);
  const totalWon = Math.max(Number(rawStats.totalWon) || 0, sumWon);

  const recentHistory: RecentGameRecord[] = Array.isArray(rawStats.recentHistory)
    ? rawStats.recentHistory.slice(0, 15).map((r: any) => ({
        id: String(r.id || Math.random().toString(36).substring(7)),
        gameType: (r.gameType || 'Genel') as GameType,
        roomName: String(r.roomName || 'Oyun'),
        isWon: Boolean(r.isWon),
        timestamp: Number(r.timestamp) || Date.now()
      }))
    : [];

  const result: UserStats = {
    totalPlayed,
    totalWon,
    byGameType,
    recentHistory
  };

  if (rawStats.lastUpdated) {
    result.lastUpdated = rawStats.lastUpdated;
  }

  return result;
}

// Clean any undefined keys deeply before sending to Firestore
function sanitizeForFirestore(obj: any): any {
  if (obj === undefined) return null;
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeForFirestore);

  const clean: Record<string, any> = {};
  Object.keys(obj).forEach(key => {
    const val = obj[key];
    if (val !== undefined) {
      clean[key] = sanitizeForFirestore(val);
    }
  });
  return clean;
}

export interface FormattedGameStat {
  gameType: GameType;
  label: string;
  played: number;
  won: number;
  lost: number;
  winRate: number; // 0 - 100
  percentageOfTotal: number; // 0 - 100
  config: typeof GAME_TYPE_CONFIG[string];
}

export interface UserStatsSummary {
  totalPlayed: number;
  totalWon: number;
  totalLost: number;
  winRate: number;
  mostPlayedGame: FormattedGameStat | null;
  highestWinRateGame: FormattedGameStat | null;
  gameStatsList: FormattedGameStat[];
  recentGames: RecentGameRecord[];
  achievements: {
    id: string;
    title: string;
    description: string;
    icon: string;
    unlocked: boolean;
    progressText: string;
  }[];
}

export function calculateStatsSummary(stats?: UserStats): UserStatsSummary {
  const norm = normalizeUserStats(stats);
  const totalPlayed = norm.totalPlayed;
  const totalWon = norm.totalWon;
  const totalLost = Math.max(0, totalPlayed - totalWon);
  const winRate = totalPlayed > 0 ? Math.round((totalWon / totalPlayed) * 100) : 0;

  const gameStatsList: FormattedGameStat[] = TRACKED_GAME_TYPES.map((gType) => {
    const data = norm.byGameType[gType] || { played: 0, won: 0 };
    const played = Number(data.played) || 0;
    const won = Number(data.won) || 0;
    const lost = Math.max(0, played - won);
    const gWinRate = played > 0 ? Math.round((won / played) * 100) : 0;
    const percentageOfTotal = totalPlayed > 0 ? Math.round((played / totalPlayed) * 100) : 0;
    const config = GAME_TYPE_CONFIG[gType] || GAME_TYPE_CONFIG['Genel'];

    return {
      gameType: gType,
      label: config.label,
      played,
      won,
      lost,
      winRate: gWinRate,
      percentageOfTotal,
      config
    };
  }).sort((a, b) => b.played - a.played);

  const playedGames = gameStatsList.filter(g => g.played > 0);
  const mostPlayedGame = playedGames.length > 0 ? playedGames[0] : null;
  
  const gamesWithWins = gameStatsList.filter(g => g.won > 0);
  const highestWinRateGame = gamesWithWins.length > 0 
    ? [...gamesWithWins].sort((a, b) => b.winRate - a.winRate || b.won - a.won)[0]
    : null;

  // Calculate unlockable achievements
  const distinctGamesPlayed = gameStatsList.filter(g => g.played > 0).length;
  const achievements = [
    {
      id: 'first_game',
      title: 'İlk Adım',
      description: 'Lobi platformunda ilk oyununu tamamla.',
      icon: '🎮',
      unlocked: totalPlayed >= 1,
      progressText: `${Math.min(totalPlayed, 1)} / 1 Oyun`
    },
    {
      id: 'first_win',
      title: 'İlk Zafer',
      description: 'Herhangi bir oyunda ilk galibiyetini kazan.',
      icon: '🏆',
      unlocked: totalWon >= 1,
      progressText: `${Math.min(totalWon, 1)} / 1 Galibiyet`
    },
    {
      id: 'game_master',
      title: 'Oyun Tutkunu',
      description: 'Toplamda 10 veya daha fazla oyun oyna.',
      icon: '⭐',
      unlocked: totalPlayed >= 10,
      progressText: `${Math.min(totalPlayed, 10)} / 10 Oyun`
    },
    {
      id: 'champion',
      title: 'Lobi Şampiyonu',
      description: 'Toplamda 5 galibiyete ulaş.',
      icon: '👑',
      unlocked: totalWon >= 5,
      progressText: `${Math.min(totalWon, 5)} / 5 Zafer`
    },
    {
      id: 'versatile',
      title: 'Çok Yönlü Oyuncu',
      description: 'En az 3 farklı oyun türünde mücadele et.',
      icon: '🎯',
      unlocked: distinctGamesPlayed >= 3,
      progressText: `${Math.min(distinctGamesPlayed, 3)} / 3 Oyun Türü`
    },
    {
      id: 'trivia_scholar',
      title: 'Bilgi Ustası',
      description: 'Bilgi yarışmasında galibiyet elde et.',
      icon: '💡',
      unlocked: (norm.byGameType['Bilgi Yarisi']?.won || 0) >= 1,
      progressText: `${Math.min(norm.byGameType['Bilgi Yarisi']?.won || 0, 1)} / 1 Galibiyet`
    },
    {
      id: 'kingdom_commander',
      title: 'Krallık Fatihi',
      description: 'Krallık Savaşları deste inşa oyununda zafer kazan.',
      icon: '🏰',
      unlocked: (norm.byGameType['Krallik Savaslari']?.won || 0) >= 1,
      progressText: `${Math.min(norm.byGameType['Krallik Savaslari']?.won || 0, 1)} / 1 Zafer`
    },
    {
      id: 'memory_master',
      title: 'Hafıza Şampiyonu',
      description: 'Hafıza ve ses düellosunda galibiyet elde et.',
      icon: '🧠',
      unlocked: (norm.byGameType['Hafiza Oyunu']?.won || 0) >= 1,
      progressText: `${Math.min(norm.byGameType['Hafiza Oyunu']?.won || 0, 1)} / 1 Zafer`
    }
  ];

  return {
    totalPlayed,
    totalWon,
    totalLost,
    winRate,
    mostPlayedGame,
    highestWinRateGame,
    gameStatsList,
    recentGames: norm.recentHistory || [],
    achievements
  };
}

/**
 * Record a game completion and result to Firestore and localStorage
 */
export async function recordUserGameResult(
  userId: string,
  gameType: GameType,
  isWon: boolean,
  sessionId?: string,
  roomName?: string
): Promise<void> {
  if (!userId || gameType === 'Genel') return;

  // Deduplicate using session ID if provided
  const sessionKey = `${userId}_${gameType}_${sessionId || Date.now()}`;
  if (sessionId && recordedGameSessions.has(sessionKey)) {
    return;
  }
  if (sessionId) {
    recordedGameSessions.add(sessionKey);
  }

  try {
    const userDocRef = doc(db, 'users', userId);
    const snap = await getDoc(userDocRef);
    const existingData = snap.exists() ? snap.data() : {};
    const currentStats = normalizeUserStats(existingData?.stats);

    const prevGameStat = currentStats.byGameType[gameType] || { played: 0, won: 0 };
    const newPlayed = (prevGameStat.played || 0) + 1;
    const newWon = (prevGameStat.won || 0) + (isWon ? 1 : 0);

    const updatedByGameType = {
      ...currentStats.byGameType,
      [gameType]: {
        played: newPlayed,
        won: newWon,
        lastPlayedAt: Date.now()
      }
    };

    const newTotalPlayed = (currentStats.totalPlayed || 0) + 1;
    const newTotalWon = (currentStats.totalWon || 0) + (isWon ? 1 : 0);

    const newHistoryRecord: RecentGameRecord = {
      id: Math.random().toString(36).substring(7),
      gameType,
      roomName: roomName || `${gameType} Odası`,
      isWon,
      timestamp: Date.now()
    };

    const updatedHistory = [
      newHistoryRecord,
      ...(currentStats.recentHistory || [])
    ].slice(0, 15);

    const updatedStats: UserStats = {
      totalPlayed: newTotalPlayed,
      totalWon: newTotalWon,
      byGameType: updatedByGameType,
      recentHistory: updatedHistory,
      lastUpdated: Date.now()
    };

    const sanitized = sanitizeForFirestore(updatedStats);

    if (snap.exists()) {
      await updateDoc(userDocRef, {
        stats: sanitized
      });
    } else {
      await setDoc(userDocRef, {
        stats: sanitized
      }, { merge: true });
    }

    // Save to local cache as well
    localStorage.setItem(`user_stats_${userId}`, JSON.stringify(sanitized));
  } catch (error) {
    console.error('Error saving user stats to Firestore:', error);
  }
}
