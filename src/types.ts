import { KaranlikMasaGameState } from './types/karanlikMasaTypes';

export type GameType = 'Genel' | 'Tombala' | 'Katil Kim' | 'Amiral Batti' | 'Sesli Pist' | 'Bilgi Yarisi' | '21 (Blackjack)' | 'Krallik Savaslari' | 'Bereketli Ciftlik' | 'Hafiza Oyunu' | 'Karanlik Masa';

export interface GameTypeStats {
  played: number;
  won: number;
  lastPlayedAt?: number;
}

export interface RecentGameRecord {
  id: string;
  gameType: GameType;
  roomName: string;
  isWon: boolean;
  timestamp: number;
}

export interface UserStats {
  totalPlayed: number;
  totalWon: number;
  byGameType: {
    'Tombala': GameTypeStats;
    'Katil Kim': GameTypeStats;
    'Amiral Batti': GameTypeStats;
    'Sesli Pist': GameTypeStats;
    'Bilgi Yarisi': GameTypeStats;
    '21 (Blackjack)': GameTypeStats;
    'Krallik Savaslari'?: GameTypeStats;
    'Bereketli Ciftlik'?: GameTypeStats;
    'Hafiza Oyunu'?: GameTypeStats;
    'Karanlik Masa'?: GameTypeStats;
    [key: string]: GameTypeStats | undefined;
  };
  recentHistory?: RecentGameRecord[];
  lastUpdated?: any;
}

export interface UserPrivacySettings {
  onlineStatus: 'everyone' | 'friends_only' | 'offline'; // Çevrimiçi durum görünürlüğü
  allowInvitesFrom: 'everyone' | 'friends_only' | 'nobody'; // Masaya davet gönderebilenler
  allowDirectMessages: 'everyone' | 'friends_only' | 'nobody'; // Özel mesaj gönderebilenler
  showStatsInProfile: boolean; // Profilde oyun istatistikleri görünsün mü
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL: string | null;
  email: string;
  lastSeen?: any;
  stats?: UserStats;
  privacy?: UserPrivacySettings;
}

export interface TombalaPlayer {
  id: string;
  displayName: string;
  cards: number[][][];
  markedNumbers?: number[];
  isBot?: boolean;
}

export interface TombalaState {
  drawnNumbers: number[];
  lastDrawn: number | null;
  isPlaying: boolean;
  cinko1Winner: string | null;
  cinko2Winner: string | null;
  tombalaWinner: string | null;
}

export interface KatilKimPlayer {
  id: string;
  displayName: string;
  role: 'katil' | 'polis' | 'doktor' | 'sivil' | 'mafya_babasi' | 'gozcu' | 'avci';
  isDead: boolean;
  isBot?: boolean;
}

export interface KatilKimState {
  phase: 'waiting' | 'night' | 'day_discussion' | 'day_voting' | 'finished' | 'avci_revenge';
  dayCount: number;
  winner: 'katil' | 'siviller' | null;
  nightActions: {
    killTarget?: string | null;
    saveTarget?: string | null;
    investigateTarget?: string | null;
    watchTarget?: string | null;
  };
  votes: Record<string, string>; // voterId -> votedId
  deadPlayers: string[]; // List of dead player IDs
  lastKilled: string | null; // ID of the player killed last night
  investigationResult: { target: string, isKiller: boolean } | null; // Result for the police
  watchResult: { target: string, visited: string | null } | null; // Result for the watcher
  avciRevengeTarget?: string | null;
  avciId?: string | null; // ID of the hunter who is currently taking revenge
  logs: string[]; // Game events log
  allVisits: Record<string, string>; // tracker for watcher: visitorId -> targetId
}

export interface BattleshipShip {
  id: string;
  name: string;
  size: number;
  positions: string[]; // "row-col" e.g., "0-0"
  hits: string[];
  isSunk: boolean;
}

export interface BattleshipPlayerData {
  id: string;
  displayName: string;
  ships: BattleshipShip[];
  shots: Record<string, 'hit' | 'miss'>; // "row-col" -> result
  isReady: boolean;
  isBot?: boolean;
}

export interface BattleshipState {
  phase: 'placement' | 'battle' | 'finished';
  turn: string; // userId
  winner: string | null; // userId
  logs: string[];
}

export interface SesliPistCard {
  id: string;
  type: 'speed' | 'maneuver' | 'attack' | 'defense';
  name: string;
  description: string;
  value: number; // e.g., distance for speed, or specific effect ID
}

export interface SesliPistPlayer {
  id: string;
  displayName: string;
  distance: number;
  hand: SesliPistCard[];
  isCrashed: boolean;
  hasOil: boolean;
  hasShield: boolean;
  isBot?: boolean;
}

export interface SesliPistHazard {
  distance: number;
  type: 'viraj' | 'rampa' | 'dar_yol' | 'çamur';
}

export interface SesliPistState {
  status: 'waiting' | 'playing' | 'finished';
  turn: string; // userId
  trackLength: number;
  hazards: SesliPistHazard[];
  logs: string[];
  winner: string | null;
}

export interface TriviaPlayerAnswer {
  choiceIndex: number;
  answeredAtMs: number;
  isCorrect: boolean;
  scoreGained: number;
}

export interface TriviaQuestionState {
  questionId: string;
  category: string;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation?: string;
  startedAtMs: number;
  timeLimitSeconds: number;
  playerAnswers: Record<string, TriviaPlayerAnswer>;
}

export interface TriviaState {
  currentQuestionIndex: number;
  totalQuestions: number;
  stage: 'waiting' | 'question_active' | 'question_review' | 'game_finished';
  questions: TriviaQuestionState[];
  scores: Record<string, number>;
  winnerIds?: string[];
}

export type CardSuit = 'kupa' | 'karo' | 'maca' | 'sinek';
export type CardValue = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface TwentyOneCard {
  id: string;
  suit: CardSuit; // kupa (♥), karo (♦), maca (♠), sinek (♣)
  value: CardValue;
  score: number; // 1-11
  name: string; // e.g. "Kupa Ası", "Maça Kızı"
  isFaceDown?: boolean;
}

export interface TwentyOnePlayerState {
  id: string;
  displayName: string;
  hand: TwentyOneCard[];
  score: number;
  chips: number;
  currentBet: number;
  status: 'betting' | 'playing' | 'standing' | 'busted' | 'blackjack' | 'surrendered';
  result?: 'win' | 'loss' | 'push' | 'blackjack_win';
  payout?: number;
  isBot?: boolean;
}

export interface TwentyOneState {
  phase: 'betting' | 'player_turns' | 'dealer_turn' | 'round_end' | 'game_finished';
  roundNumber: number;
  maxRounds: number;
  activePlayerId: string | null;
  turnOrder: string[];
  dealerHand: TwentyOneCard[];
  dealerScore: number;
  dealerStatus: 'hidden' | 'playing' | 'standing' | 'busted' | 'blackjack';
  players: Record<string, TwentyOnePlayerState>;
  deck: TwentyOneCard[];
  logs: string[];
  roundWinners?: string[];
  gameWinners?: string[];
}

export type CardFaction = 'kraliyet' | 'buyuculer' | 'haydutlar' | 'canavarlar' | 'tarafsiz';
export type CardKind = 'birlik' | 'yapi' | 'buyu';

export interface KingdomCard {
  id: string;
  name: string;
  faction: CardFaction;
  kind: CardKind;
  cost: number;
  gold: number;
  attack: number;
  heal: number;
  defense?: number; // Yapıların can puanı / kalkanı
  isOutpost?: boolean; // Muhafız Kulesi mi? (Varsa direkt oyuncuya saldırılamaz)
  drawCards?: number; // Ekstra çekilecek kart sayısı
  destroyTargetBuilding?: boolean; // Rakip bina yıkma gücü
  description: string;
  flavorText?: string;
  soundCue?: string;
}

export interface KingdomPlayerState {
  id: string;
  displayName: string;
  hp: number;
  maxHp: number;
  gold: number;
  attack: number;
  deck: KingdomCard[];
  hand: KingdomCard[];
  inPlay: KingdomCard[]; // O tur oynanan birlikler
  buildings: KingdomCard[]; // Masada kalan yapılar/kuleler
  discardPile: KingdomCard[];
  isBot?: boolean;
  isEliminated?: boolean;
}

export interface KingdomBattleState {
  phase: 'waiting' | 'turn_action' | 'game_finished';
  turnCount: number;
  activePlayerId: string | null;
  turnOrder: string[];
  market: KingdomCard[];
  marketDeck: KingdomCard[];
  players: Record<string, KingdomPlayerState>;
  logs: string[];
  lastActionSummary?: string | null;
  winnerId?: string | null;
  winnerName?: string | null;
}

export type FarmSeason = 'ilkbahar' | 'yaz' | 'sonbahar' | 'kis';
export type FarmWeather = 'gunesli' | 'yagmurlu' | 'kuraklik' | 'firtina' | 'bereket';

export type CropType = 'bugday' | 'misir' | 'cilek' | 'balkabagi';

export interface FarmCropInfo {
  type: CropType;
  name: string;
  seedCost: number;
  baseSellPrice: number;
  growthTurns: number; // kaç turda olgunlaşır
  bestSeason: FarmSeason;
  soundName?: string;
}

export interface FarmPlot {
  id: string;
  crop: CropType | null;
  stage: number; // 0: boş, 1..N: büyüme evresi
  isWatered: boolean;
  isFertilized: boolean;
  isHarvestReady: boolean;
  plantedTurn?: number; // Hangi turda ekildiği (aynı turda hasat edilmesini engeller)
}

export interface FarmAnimals {
  tavuk: number; // Yumurta üretir
  koyun: number; // Yün üretir
  inek: number;  // Süt üretir
}

export interface FarmInventory {
  bugday: number;
  misir: number;
  cilek: number;
  balkabagi: number;
  yumurta: number;
  yun: number;
  sut: number;
}

export interface FarmPlayerState {
  id: string;
  displayName: string;
  gold: number;
  plots: FarmPlot[]; // Varsayılan 4 tarla parseli
  animals: FarmAnimals;
  inventory: FarmInventory;
  hasDog: boolean; // Çoban köpeği (tilki/kurt saldırısını engeller)
  hasScarecrow: boolean; // Korkuluk (kargaların ekinleri yemesini engeller)
  fertilizerBags: number; // Gübre stoğu
  isBot?: boolean;
  scoreBreakdown?: {
    cashGold: number;
    plotsValue: number;
    animalsValue: number;
    inventoryValue: number;
    achievementsValue: number;
    totalNetWorth: number;
  };
}

export interface MarketPrices {
  bugday: number;
  misir: number;
  cilek: number;
  balkabagi: number;
  yumurta: number;
  yun: number;
  sut: number;
}

export interface FarmState {
  phase: 'waiting' | 'turn_action' | 'season_event' | 'game_finished';
  currentTurn: number; // 1 to 12
  maxTurns: number; // 12 turns (4 mevsim x 3 tur)
  season: FarmSeason;
  weather: FarmWeather;
  activePlayerId: string | null;
  turnOrder: string[];
  players: Record<string, FarmPlayerState>;
  marketPrices: MarketPrices;
  logs: string[];
  lastEventSummary?: string | null;
  winnerId?: string | null;
  winnerName?: string | null;
  winnerScore?: number | null;
}

export type MemoryTheme = 'music' | 'animals' | 'vehicles' | 'nature';
export type MemoryGridSize = '4x3' | '4x4' | '6x4';
export type MemoryGameMode = 'classic_pairs' | 'sound_sequence';
export type SequenceSoundPalette = 'piano' | 'drums' | 'retro_arcade' | 'nature_chimes';
export type SequencePadCount = 4 | 6;

export interface MemoryCard {
  id: string;
  pairId: string;
  name: string;
  category: MemoryTheme;
  iconName: string;
  soundType: string;
  soundPitch?: number;
  isFlipped: boolean;
  isMatched: boolean;
  matchedBy?: string | null;
  row: number;
  col: number;
  index: number;
  specialEffect?: 'double_points' | 'extra_turn' | 'steal_point' | null;
}

export interface MemoryPlayerState {
  id: string;
  displayName: string;
  score: number;
  matchesCount: number;
  comboCount: number;
  lives?: number; // for sound sequence mode
  replaysLeft?: number; // for replay joker in sound sequence mode
  isEliminated?: boolean;
  isBot?: boolean;
}

export interface MemoryGameState {
  mode: MemoryGameMode;
  theme: MemoryTheme;
  gridSize: MemoryGridSize;
  sequencePalette?: SequenceSoundPalette;
  sequencePadCount?: SequencePadCount;
  sequenceSpeedMs?: number;
  stage: 'waiting' | 'turn_first_card' | 'turn_second_card' | 'evaluating' | 'sequence_playback' | 'sequence_input' | 'game_finished';
  activePlayerId: string | null;
  turnOrder: string[];
  cards: MemoryCard[];
  selectedCardIds: string[];
  players: Record<string, MemoryPlayerState>;
  sequence?: number[]; // for sequence mode
  currentSequenceStep?: number;
  turnTimeRemaining?: number;
  logs: string[];
  winnerId?: string | null;
  winnerName?: string | null;
  winnerScore?: number | null;
  lastActionSummary?: string | null;
}

export interface Room {
  id: string;
  name: string;
  gameType: GameType;
  createdBy: string;
  creatorName: string;
  createdAt: any;
  createdAtEpoch?: number;
  lastActiveAt?: number;
  status: 'waiting' | 'playing' | 'finished';
  players: string[];
  botIds?: string[];
  botNames?: Record<string, string>;
  isPrivate?: boolean;
  isPasswordProtected?: boolean;
  password?: string;
  accessType?: 'public' | 'password' | 'invite_only';
  roomPin?: string;
  isListed?: boolean;
  allowedUids?: string[];
  maxPlayers?: number;
  tombalaState?: TombalaState;
  katilKimState?: KatilKimState;
  battleshipState?: BattleshipState;
  sesliPistState?: SesliPistState;
  triviaState?: TriviaState;
  twentyOneState?: TwentyOneState;
  kingdomBattleState?: KingdomBattleState;
  farmState?: FarmState;
  memoryGameState?: MemoryGameState;
  karanlikMasaState?: KaranlikMasaGameState;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: any;
}

export interface Invitation {
  id: string;
  fromId: string;
  fromName: string;
  toId: string;
  roomId: string;
  roomName: string;
  gameType?: GameType;
  roomPin?: string;
  isPrivate?: boolean;
  status: 'pending' | 'accepted' | 'declined';
  timestamp: any;
}

export interface Friendship {
  id: string;
  user1Id: string;
  user2Id: string;
  status: 'pending' | 'accepted';
  timestamp: any;
}

export interface PrivateMessage {
  id: string;
  fromId: string;
  toId: string;
  text: string;
  timestamp: any;
  read?: boolean;
}

export interface VoicePeer {
  userId: string;
  displayName: string;
  photoURL?: string | null;
  isMuted: boolean;
  isDeafened: boolean;
  isSpeaking: boolean;
  joinedAt?: any;
}

export interface VoiceSignal {
  id: string;
  senderId: string;
  targetId: string;
  type: 'offer' | 'answer' | 'ice-candidate';
  data: string; // JSON stringified RTCSessionDescriptionInit or RTCIceCandidateInit
  timestamp: any;
}

