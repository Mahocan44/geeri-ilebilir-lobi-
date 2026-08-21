import React, { useState, useEffect, useRef, useCallback } from 'react';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Room, UserProfile, TwentyOneState, TwentyOnePlayerState, TwentyOneCard, CardSuit, CardValue } from '../types';
import { 
  Play, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  HelpCircle, 
  Zap, 
  Bot as BotIcon, 
  Coins, 
  HandMetal,
  PlusCircle,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { announce, speak } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';
import { recordUserGameResult } from '../lib/userStats';
import { requestBotAIComment, speakAsBot } from '../lib/botAiService';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { MobileGameActionBar } from './MobileGameActionBar';

interface TwentyOneGameProps {
  room: Room;
  user: any;
  allUsers?: UserProfile[];
}

const SUITS: { suit: CardSuit; symbol: string; color: string; name: string }[] = [
  { suit: 'kupa', symbol: '♥', color: 'text-rose-500', name: 'Kupa' },
  { suit: 'karo', symbol: '♦', color: 'text-rose-500', name: 'Karo' },
  { suit: 'maca', symbol: '♠', color: 'text-slate-100', name: 'Maça' },
  { suit: 'sinek', symbol: '♣', color: 'text-slate-100', name: 'Sinek' },
];

const VALUES: { value: CardValue; score: number; name: string }[] = [
  { value: 'A', score: 11, name: 'As' },
  { value: '2', score: 2, name: 'İkili' },
  { value: '3', score: 3, name: 'Üçlü' },
  { value: '4', score: 4, name: 'Dörtlü' },
  { value: '5', score: 5, name: 'Beşli' },
  { value: '6', score: 6, name: 'Altılı' },
  { value: '7', score: 7, name: 'Yedili' },
  { value: '8', score: 8, name: 'Sekizli' },
  { value: '9', score: 9, name: 'Dokuzlu' },
  { value: '10', score: 10, name: 'Onlu' },
  { value: 'J', score: 10, name: 'Vale' },
  { value: 'Q', score: 10, name: 'Kız' },
  { value: 'K', score: 10, name: 'Papaz' },
];

function createDeck(): TwentyOneCard[] {
  const deck: TwentyOneCard[] = [];
  SUITS.forEach(s => {
    VALUES.forEach(v => {
      deck.push({
        id: `${s.suit}-${v.value}-${Math.random().toString(36).substring(7)}`,
        suit: s.suit,
        value: v.value,
        score: v.score,
        name: `${s.name} ${v.name}`
      });
    });
  });

  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Calculate blackjack score taking Soft/Hard Aces into account
function calculateScore(cards: TwentyOneCard[]): number {
  const visibleCards = cards.filter(c => !c.isFaceDown);
  let total = 0;
  let aceCount = 0;

  visibleCards.forEach(c => {
    total += c.score;
    if (c.value === 'A') {
      aceCount++;
    }
  });

  while (total > 21 && aceCount > 0) {
    total -= 10;
    aceCount--;
  }

  return total;
}

const DEFAULT_STARTING_CHIPS = 1000;
const BET_OPTIONS = [10, 25, 50, 100, 200];
const MAX_ROUNDS_PER_GAME = 10;

export const TwentyOneGame: React.FC<TwentyOneGameProps> = ({ room, user, allUsers = [] }) => {
  const isHost = room.createdBy === user.uid;
  const gameState = room.twentyOneState;

  const [autoTtsEnabled, setAutoTtsEnabled] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [selectedBet, setSelectedBet] = useState<number>(50);
  const botActionInProgress = useRef(false);
  const dealerActionInProgress = useRef(false);
  const prevPhaseRef = useRef<string | null>(null);
  const prevTurnRef = useRef<string | null>(null);
  const statsRecordedRef = useRef(false);

  // Helper for typed player list
  const getPlayerList = useCallback((): TwentyOnePlayerState[] => {
    if (!gameState?.players) return [];
    return Object.values(gameState.players) as TwentyOnePlayerState[];
  }, [gameState?.players]);

  // My player state
  const myPlayer: TwentyOnePlayerState | undefined = gameState?.players?.[user.uid];
  const isMyTurn = gameState?.phase === 'player_turns' && gameState?.activePlayerId === user.uid;

  // Player Display Name resolver
  const getPlayerName = useCallback((pId: string) => {
    if (pId === user.uid) return user.displayName || 'Sen';
    if (room.botNames && room.botNames[pId]) return `🤖 ${room.botNames[pId]}`;
    const foundUser = allUsers.find(u => u.uid === pId);
    if (foundUser?.displayName) return foundUser.displayName;
    return 'Oyuncu';
  }, [user, room.botNames, allUsers]);

  // Read aloud helper for TTS & Screen Reader
  const speakOrAnnounce = useCallback((text: string, assertive = false) => {
    if (!text || !text.trim()) return;
    announce(text, assertive ? 'assertive' : 'polite');
  }, []);

  // 1. Initialize Game (Host only)
  const initializeGame = async () => {
    if (!isHost) return;

    soundEffects.playChipBet();
    const newDeck = createDeck();

    const playersMap: Record<string, TwentyOnePlayerState> = {};
    const allParticipantIds = Array.from(new Set([...(room.players || []), ...(room.botIds || [])]));

    allParticipantIds.forEach(pId => {
      const isBot = room.botIds?.includes(pId) || false;
      const pName = isBot 
        ? (room.botNames?.[pId] || 'Bot')
        : (pId === user.uid ? (user.displayName || 'Sen') : (allUsers.find(u => u.uid === pId)?.displayName || 'Oyuncu'));

      playersMap[pId] = {
        id: pId,
        displayName: pName,
        hand: [],
        score: 0,
        chips: DEFAULT_STARTING_CHIPS,
        currentBet: 50,
        status: 'betting',
        isBot
      };
    });

    const newState: TwentyOneState = {
      phase: 'betting',
      roundNumber: 1,
      maxRounds: MAX_ROUNDS_PER_GAME,
      activePlayerId: null,
      turnOrder: allParticipantIds,
      dealerHand: [],
      dealerScore: 0,
      dealerStatus: 'hidden',
      players: playersMap,
      deck: newDeck,
      logs: ['🃏 21 (Blackjack) masası kuruldu! Bahislerinizi belirleyin.']
    };

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        status: 'playing',
        twentyOneState: newState
      });
      speakOrAnnounce('21 Masası açıldı. Lütfen bahis miktarınızı seçip onaylayın.');
    } catch (e) {
      console.error('21 oyunu başlatılamadı:', e);
    }
  };

  // 2. Place / Confirm Bet
  const handleSetBet = (amount: number) => {
    soundEffects.playChipBet();
    setSelectedBet(amount);
    speakOrAnnounce(`Bahis ${amount} çip olarak seçildi.`);
  };

  const confirmBet = async () => {
    if (!gameState || !myPlayer) return;
    soundEffects.playChipBet();

    const updatedPlayers = { ...gameState.players };
    const betAmount = Math.min(selectedBet, myPlayer.chips > 0 ? myPlayer.chips : 10);
    updatedPlayers[user.uid] = {
      ...myPlayer,
      currentBet: betAmount,
      status: 'playing'
    };

    const newLogs = [...gameState.logs, `🪙 ${myPlayer.displayName} ${betAmount} çip bahis koydu.`];

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'twentyOneState.players': updatedPlayers,
        'twentyOneState.logs': newLogs.slice(-10)
      });
      speakOrAnnounce(`${betAmount} çip bahsiniz onaylandı.`);
    } catch (e) {
      console.error('Bahis kaydedilemedi:', e);
    }
  };

  // 3. Start Dealing Round (Host only or Auto when all ready)
  const startDealingRound = async () => {
    if (!gameState || !isHost) return;

    soundEffects.playCardDeal();

    let currentDeck = [...gameState.deck];
    if (currentDeck.length < 15) {
      currentDeck = createDeck();
    }

    const updatedPlayers: Record<string, TwentyOnePlayerState> = {};
    const turnOrder: string[] = [];
    const playerList = getPlayerList();

    // Ensure all players and bots have bets
    playerList.forEach(p => {
      const isBot = p.isBot;
      const bet = isBot 
        ? Math.min(p.chips, [25, 50, 75, 100][Math.floor(Math.random() * 4)]) 
        : (p.currentBet || 50);

      // Deal 2 cards to each player
      const card1 = currentDeck.pop()!;
      const card2 = currentDeck.pop()!;
      const hand = [card1, card2];
      const score = calculateScore(hand);
      const isBlackjack = score === 21;

      const updatedP: TwentyOnePlayerState = {
        ...p,
        currentBet: bet,
        hand,
        score,
        status: isBlackjack ? 'blackjack' : 'playing'
      };
      delete updatedP.result;
      delete updatedP.payout;

      updatedPlayers[p.id] = updatedP;

      if (!isBlackjack) {
        turnOrder.push(p.id);
      }
    });

    // Dealer gets 1 face up, 1 face down card
    const dealerCard1 = currentDeck.pop()!;
    const dealerCard2 = { ...currentDeck.pop()!, isFaceDown: true };
    const dealerHand = [dealerCard1, dealerCard2];
    const dealerScore = calculateScore([dealerCard1]); // only visible card initially

    const firstActivePlayerId = turnOrder.length > 0 ? turnOrder[0] : null;
    const nextPhase = firstActivePlayerId ? 'player_turns' : 'dealer_turn';

    const logs = [
      ...gameState.logs,
      `🎴 ${gameState.roundNumber}. El başladı! Kartlar dağıtıldı.`,
      `🤵 Kasanın açık kartı: ${dealerCard1.name} (Değer: ${dealerCard1.score})`
    ];

    const newState: TwentyOneState = {
      ...gameState,
      phase: nextPhase,
      deck: currentDeck,
      dealerHand,
      dealerScore,
      dealerStatus: 'hidden',
      players: updatedPlayers,
      activePlayerId: firstActivePlayerId,
      turnOrder,
      logs: logs.slice(-10)
    };

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        twentyOneState: newState
      });
      speakOrAnnounce(`Kartlar dağıtıldı. Kasanın açık kartı: ${dealerCard1.name}.`);
    } catch (e) {
      console.error('Dağıtım hatası:', e);
    }
  };

  // 4. Player Actions: Hit (Kart Çek)
  const handleHit = async () => {
    if (!gameState || !isMyTurn || !myPlayer) return;

    soundEffects.playCardDeal();

    let currentDeck = [...gameState.deck];
    if (currentDeck.length === 0) currentDeck = createDeck();
    const drawnCard = currentDeck.pop()!;

    const newHand = [...myPlayer.hand, drawnCard];
    const newScore = calculateScore(newHand);
    const isBusted = newScore > 21;
    const isTwentyOne = newScore === 21;

    const newStatus = isBusted ? 'busted' : isTwentyOne ? 'standing' : 'playing';

    if (isBusted) {
      soundEffects.playBust();
    }

    const updatedPlayers = {
      ...gameState.players,
      [user.uid]: {
        ...myPlayer,
        hand: newHand,
        score: newScore,
        status: newStatus
      }
    };

    let nextPlayerId = gameState.activePlayerId;
    let nextPhase = gameState.phase;

    if (isBusted || isTwentyOne) {
      const currentIndex = gameState.turnOrder.indexOf(user.uid);
      if (currentIndex !== -1 && currentIndex + 1 < gameState.turnOrder.length) {
        nextPlayerId = gameState.turnOrder[currentIndex + 1];
      } else {
        nextPlayerId = null;
        nextPhase = 'dealer_turn';
      }
    }

    const resultMessage = isBusted 
      ? `💥 ${myPlayer.displayName} kart çekti: ${drawnCard.name}. Toplam: ${newScore} (Yandı / Busted!)` 
      : isTwentyOne 
      ? `⭐ ${myPlayer.displayName} kart çekti: ${drawnCard.name}. 21 Tamamlandı!`
      : `🃏 ${myPlayer.displayName} kart çekti: ${drawnCard.name}. Toplam: ${newScore}.`;

    const logs = [...gameState.logs, resultMessage];

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'twentyOneState.deck': currentDeck,
        'twentyOneState.players': updatedPlayers,
        'twentyOneState.activePlayerId': nextPlayerId,
        'twentyOneState.phase': nextPhase,
        'twentyOneState.logs': logs.slice(-10)
      });
      speakOrAnnounce(resultMessage);
    } catch (e) {
      console.error('Hit hatası:', e);
    }
  };

  // 5. Player Actions: Stand (Kal / Dur)
  const handleStand = async () => {
    if (!gameState || !isMyTurn || !myPlayer) return;

    soundEffects.playTone(440, 'sine', 0.1, 0.3);

    const updatedPlayers = {
      ...gameState.players,
      [user.uid]: {
        ...myPlayer,
        status: 'standing' as const
      }
    };

    const currentIndex = gameState.turnOrder.indexOf(user.uid);
    let nextPlayerId: string | null = null;
    let nextPhase = gameState.phase;

    if (currentIndex !== -1 && currentIndex + 1 < gameState.turnOrder.length) {
      nextPlayerId = gameState.turnOrder[currentIndex + 1];
    } else {
      nextPlayerId = null;
      nextPhase = 'dealer_turn';
    }

    const logs = [...gameState.logs, `✋ ${myPlayer.displayName} ${myPlayer.score} puan ile kaldı (Stand).`];

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'twentyOneState.players': updatedPlayers,
        'twentyOneState.activePlayerId': nextPlayerId,
        'twentyOneState.phase': nextPhase,
        'twentyOneState.logs': logs.slice(-10)
      });
      speakOrAnnounce(`${myPlayer.score} puan ile kaldınız.`);
    } catch (e) {
      console.error('Stand hatası:', e);
    }
  };

  // 6. Player Actions: Double Down (İkiye Katla)
  const handleDoubleDown = async () => {
    if (!gameState || !isMyTurn || !myPlayer || myPlayer.hand.length !== 2) return;
    if (myPlayer.chips < myPlayer.currentBet) {
      speakOrAnnounce('İkiye katlamak için yeterli çipiniz yok.');
      return;
    }

    soundEffects.playChipBet();
    soundEffects.playCardDeal();

    let currentDeck = [...gameState.deck];
    if (currentDeck.length === 0) currentDeck = createDeck();
    const drawnCard = currentDeck.pop()!;

    const newHand = [...myPlayer.hand, drawnCard];
    const newScore = calculateScore(newHand);
    const doubledBet = myPlayer.currentBet * 2;
    const isBusted = newScore > 21;

    const updatedPlayers = {
      ...gameState.players,
      [user.uid]: {
        ...myPlayer,
        hand: newHand,
        score: newScore,
        currentBet: doubledBet,
        status: (isBusted ? 'busted' : 'standing') as any
      }
    };

    const currentIndex = gameState.turnOrder.indexOf(user.uid);
    let nextPlayerId: string | null = null;
    let nextPhase = gameState.phase;

    if (currentIndex !== -1 && currentIndex + 1 < gameState.turnOrder.length) {
      nextPlayerId = gameState.turnOrder[currentIndex + 1];
    } else {
      nextPlayerId = null;
      nextPhase = 'dealer_turn';
    }

    const logs = [
      ...gameState.logs,
      `⚡ ${myPlayer.displayName} bahsini ikiye katladı (${doubledBet} çip) ve kart çekti: ${drawnCard.name}. Toplam: ${newScore}`
    ];

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'twentyOneState.deck': currentDeck,
        'twentyOneState.players': updatedPlayers,
        'twentyOneState.activePlayerId': nextPlayerId,
        'twentyOneState.phase': nextPhase,
        'twentyOneState.logs': logs.slice(-10)
      });
      speakOrAnnounce(`Bahis ikiye katlandı (${doubledBet} çip). Çekilen kart: ${drawnCard.name}, El toplamı: ${newScore}.`);
    } catch (e) {
      console.error('Double down hatası:', e);
    }
  };

  // 7. Bot Playing Loop (Host Executes for Bots)
  useEffect(() => {
    if (!isHost || !gameState || gameState.phase !== 'player_turns' || !gameState.activePlayerId) return;

    const activePlayer = gameState.players[gameState.activePlayerId];
    if (!activePlayer || !activePlayer.isBot || botActionInProgress.current) return;

    botActionInProgress.current = true;
    const timer = setTimeout(async () => {
      try {
        const botScore = activePlayer.score;
        let currentDeck = [...gameState.deck];

        // Blackjack Basic Strategy for Bot: Hit if <= 16, Stand if >= 17
        if (botScore <= 16) {
          if (currentDeck.length === 0) currentDeck = createDeck();
          const drawnCard = currentDeck.pop()!;
          const newHand = [...activePlayer.hand, drawnCard];
          const newScore = calculateScore(newHand);
          const isBusted = newScore > 21;
          const isTwentyOne = newScore === 21;

          const newStatus = isBusted ? 'busted' : isTwentyOne ? 'standing' : 'playing';

          const updatedPlayers = {
            ...gameState.players,
            [activePlayer.id]: {
              ...activePlayer,
              hand: newHand,
              score: newScore,
              status: newStatus as any
            }
          };

          let nextPlayerId: string | null = gameState.activePlayerId;
          let nextPhase = gameState.phase;

          if (isBusted || isTwentyOne) {
            const cIdx = gameState.turnOrder.indexOf(activePlayer.id);
            if (cIdx !== -1 && cIdx + 1 < gameState.turnOrder.length) {
              nextPlayerId = gameState.turnOrder[cIdx + 1];
            } else {
              nextPlayerId = null;
              nextPhase = 'dealer_turn';
            }
          }

          const msg = isBusted
            ? `💥 🤖 ${activePlayer.displayName} kart çekti: ${drawnCard.name}. Toplam: ${newScore} (Yandı!)`
            : `🃏 🤖 ${activePlayer.displayName} kart çekti: ${drawnCard.name}. Toplam: ${newScore}.`;

          await updateDoc(doc(db, 'rooms', room.id), {
            'twentyOneState.deck': currentDeck,
            'twentyOneState.players': updatedPlayers,
            'twentyOneState.activePlayerId': nextPlayerId,
            'twentyOneState.phase': nextPhase,
            'twentyOneState.logs': [...gameState.logs, msg].slice(-10)
          });

          // Trigger Bot AI comment & speech if busted or hit
          requestBotAIComment({
            botName: activePlayer.displayName,
            gameType: '21 (Blackjack)',
            situation: isBusted ? `21 oyununda ${newScore} puan ile patladım/yandım` : `Kart çektim, toplam puanım ${newScore}`
          }).then(comment => {
            if (comment) {
              speakAsBot(activePlayer.displayName, comment);
            }
          }).catch(() => {});
        } else {
          // Bot stands
          const updatedPlayers = {
            ...gameState.players,
            [activePlayer.id]: {
              ...activePlayer,
              status: 'standing' as const
            }
          };

          const cIdx = gameState.turnOrder.indexOf(activePlayer.id);
          let nextPlayerId: string | null = null;
          let nextPhase = gameState.phase;

          if (cIdx !== -1 && cIdx + 1 < gameState.turnOrder.length) {
            nextPlayerId = gameState.turnOrder[cIdx + 1];
          } else {
            nextPlayerId = null;
            nextPhase = 'dealer_turn';
          }

          const msg = `✋ 🤖 ${activePlayer.displayName} ${activePlayer.score} puan ile kaldı (Stand).`;

          await updateDoc(doc(db, 'rooms', room.id), {
            'twentyOneState.players': updatedPlayers,
            'twentyOneState.activePlayerId': nextPlayerId,
            'twentyOneState.phase': nextPhase,
            'twentyOneState.logs': [...gameState.logs, msg].slice(-10)
          });

          // Trigger Bot AI comment & speech for standing
          requestBotAIComment({
            botName: activePlayer.displayName,
            gameType: '21 (Blackjack)',
            situation: `21 oyununda ${activePlayer.score} puanda kaldım (stand yaptım)`
          }).then(comment => {
            if (comment) {
              speakAsBot(activePlayer.displayName, comment);
            }
          }).catch(() => {});
        }
      } catch (e) {
        console.error('Bot turn error:', e);
      } finally {
        botActionInProgress.current = false;
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [isHost, gameState, room.id]);

  // 8. Dealer Turn Loop (Host Executes)
  useEffect(() => {
    if (!isHost || !gameState || gameState.phase !== 'dealer_turn' || dealerActionInProgress.current) return;

    dealerActionInProgress.current = true;
    const timer = setTimeout(async () => {
      try {
        soundEffects.playCardFlip();

        // 1. Reveal dealer's face down card
        let dealerHand = gameState.dealerHand.map(c => ({ ...c, isFaceDown: false }));
        let dealerScore = calculateScore(dealerHand);
        let currentDeck = [...gameState.deck];

        const playerList = Object.values(gameState.players) as TwentyOnePlayerState[];
        const allBusted = playerList.every(p => p.status === 'busted');

        const dealerLogs = [
          ...gameState.logs,
          `🤵 Kasa kapalı kartını açtı: ${dealerHand[1]?.name || ''}. Kasa Toplamı: ${dealerScore}.`
        ];

        // Dealer draws until 17 or higher (Standard Casino Soft 17 rule)
        if (!allBusted) {
          while (dealerScore < 17) {
            if (currentDeck.length === 0) currentDeck = createDeck();
            const drawn = currentDeck.pop()!;
            dealerHand.push(drawn);
            dealerScore = calculateScore(dealerHand);
            dealerLogs.push(`🤵 Kasa kart çekti: ${drawn.name}. Kasa Toplamı: ${dealerScore}.`);
          }
        }

        const isDealerBusted = dealerScore > 21;
        const dealerStatus = isDealerBusted ? 'busted' : dealerScore === 21 && dealerHand.length === 2 ? 'blackjack' : 'standing';

        if (isDealerBusted) {
          dealerLogs.push(`💥 Kasa ${dealerScore} puan ile yandı (Busted)! Kalan oyuncular kazandı!`);
        }

        // Calculate outcomes for all players
        const updatedPlayers: Record<string, TwentyOnePlayerState> = {};
        const roundWinners: string[] = [];

        playerList.forEach(p => {
          let result: 'win' | 'loss' | 'push' | 'blackjack_win' = 'loss';
          let payout = 0;
          let newChips = p.chips;

          if (p.status === 'busted') {
            result = 'loss';
            newChips = Math.max(0, p.chips - p.currentBet);
          } else if (p.status === 'blackjack') {
            if (dealerStatus === 'blackjack') {
              result = 'push';
              payout = p.currentBet;
            } else {
              result = 'blackjack_win';
              payout = Math.floor(p.currentBet * 2.5); // 3:2 return + bet
              newChips = p.chips + Math.floor(p.currentBet * 1.5);
              roundWinners.push(p.id);
            }
          } else if (isDealerBusted) {
            result = 'win';
            payout = p.currentBet * 2;
            newChips = p.chips + p.currentBet;
            roundWinners.push(p.id);
          } else if (p.score > dealerScore) {
            result = 'win';
            payout = p.currentBet * 2;
            newChips = p.chips + p.currentBet;
            roundWinners.push(p.id);
          } else if (p.score === dealerScore) {
            result = 'push';
            payout = p.currentBet;
          } else {
            result = 'loss';
            newChips = Math.max(0, p.chips - p.currentBet);
          }

          // If chips went to 0, reload bonus chips so they can keep playing
          if (newChips <= 0) {
            newChips = 500;
          }

          updatedPlayers[p.id] = {
            ...p,
            chips: newChips,
            result,
            payout
          };
        });

        const isLastRound = gameState.roundNumber >= gameState.maxRounds;
        const nextPhase = isLastRound ? 'game_finished' : 'round_end';

        let gameWinners: string[] = [];
        if (isLastRound) {
          let maxChips = -1;
          Object.values(updatedPlayers).forEach(p => {
            if (p.chips > maxChips) {
              maxChips = p.chips;
              gameWinners = [p.id];
            } else if (p.chips === maxChips) {
              gameWinners.push(p.id);
            }
          });
        }

        const newState: TwentyOneState = {
          ...gameState,
          phase: nextPhase,
          deck: currentDeck,
          dealerHand,
          dealerScore,
          dealerStatus,
          players: updatedPlayers,
          roundWinners,
          gameWinners,
          logs: dealerLogs.slice(-10)
        };

        await updateDoc(doc(db, 'rooms', room.id), {
          twentyOneState: newState
        });

      } catch (e) {
        console.error('Dealer loop error:', e);
      } finally {
        dealerActionInProgress.current = false;
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [isHost, gameState, room.id]);

  // 9. Audio & Speech Announcements on Phase/Turn Changes
  useEffect(() => {
    if (!gameState) return;

    // Turn change announcement
    if (gameState.phase === 'player_turns' && gameState.activePlayerId && gameState.activePlayerId !== prevTurnRef.current) {
      prevTurnRef.current = gameState.activePlayerId;
      if (gameState.activePlayerId === user.uid) {
        soundEffects.playTone(660, 'triangle', 0.2, 0.4);
        speakOrAnnounce(`Sıra sizde! Eliniz: ${myPlayer?.hand.map(c => c.name).join(', ')}. Toplam: ${myPlayer?.score}. Kart Çek (H) veya Kal (S) seçebilirsiniz.`, true);
      } else {
        const activeName = getPlayerName(gameState.activePlayerId);
        speakOrAnnounce(`Sıra ${activeName} oyuncusunda.`);
      }
    }

    // Phase change announcement
    if (gameState.phase !== prevPhaseRef.current) {
      prevPhaseRef.current = gameState.phase;

      if (gameState.phase === 'round_end') {
        const myResult = gameState.players[user.uid]?.result;
        if (myResult === 'blackjack_win') {
          soundEffects.playBlackjack();
          speakOrAnnounce('🎉 BLACKJACK! 21 yaptınız ve büyük kazanç elde ettiniz!', true);
        } else if (myResult === 'win') {
          soundEffects.playWinRound();
          speakOrAnnounce(`🎉 Tebrikler! Kasayı geçerek ${gameState.players[user.uid]?.currentBet} çip kazandınız.`, true);
        } else if (myResult === 'push') {
          soundEffects.playPushRound();
          speakOrAnnounce('🤝 Berabere (Push)! Bahsiniz iade edildi.');
        } else if (myResult === 'loss') {
          soundEffects.playBust();
          speakOrAnnounce(`Bu eli kaybettiniz. Kasa: ${gameState.dealerScore}, Siz: ${myPlayer?.score}.`);
        }

        // Record stats once per completed round
        if (!statsRecordedRef.current && user?.uid && !myPlayer?.isBot) {
          statsRecordedRef.current = true;
          const won = myResult === 'win' || myResult === 'blackjack_win';
          recordUserGameResult(
            user.uid, 
            '21 (Blackjack)', 
            won, 
            `${room.id}_round_${gameState.roundNumber}`, 
            room.name
          ).catch(console.error);
        }
      } else if (gameState.phase === 'betting') {
        statsRecordedRef.current = false;
      }
    }
  }, [gameState, user.uid, myPlayer, getPlayerName, room.id, room.name, speakOrAnnounce]);

  // 10. Advance to Next Round (Host only)
  const handleNextRound = async () => {
    if (!gameState || !isHost) return;

    soundEffects.playChipBet();
    const updatedPlayers: Record<string, TwentyOnePlayerState> = {};
    const playerList = getPlayerList();

    playerList.forEach(p => {
      const updatedP: TwentyOnePlayerState = {
        ...p,
        hand: [],
        score: 0,
        status: 'betting'
      };
      delete updatedP.result;
      delete updatedP.payout;

      updatedPlayers[p.id] = updatedP;
    });

    const newState: TwentyOneState = {
      ...gameState,
      phase: 'betting',
      roundNumber: gameState.roundNumber + 1,
      activePlayerId: null,
      dealerHand: [],
      dealerScore: 0,
      dealerStatus: 'hidden',
      players: updatedPlayers,
      roundWinners: [],
      logs: [...gameState.logs, `🔄 ${gameState.roundNumber + 1}. El için bahisler açıldı.`].slice(-10)
    };

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        twentyOneState: newState
      });
      speakOrAnnounce(`${gameState.roundNumber + 1}. El başladı. Bahislerinizi koyun.`);
    } catch (e) {
      console.error('Yeni el hatası:', e);
    }
  };

  // Keyboard Shortcuts (H = Hit, S = Stand, D = Double, Space = Next/Ready, E = Announce Hand)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['input', 'textarea'].includes((e.target as HTMLElement).tagName.toLowerCase())) return;

      const key = e.key.toLowerCase();
      if (isMyTurn) {
        if (key === 'h') {
          e.preventDefault();
          handleHit();
        } else if (key === 's') {
          e.preventDefault();
          handleStand();
        } else if (key === 'd' && myPlayer?.hand.length === 2) {
          e.preventDefault();
          handleDoubleDown();
        }
      }

      if (key === 'e') {
        e.preventDefault();
        if (myPlayer) {
          const handStr = myPlayer.hand.map(c => `${c.name} (${c.score})`).join(', ');
          speakOrAnnounce(`Eliniz: ${handStr || 'boş'}. Toplam puanınız: ${myPlayer.score}. Çipleriniz: ${myPlayer.chips}.`, true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMyTurn, myPlayer, speakOrAnnounce]);

  const playerList = getPlayerList();

  return (
    <div className="flex flex-col h-full bg-neutral-950 text-white select-none overflow-y-auto custom-scrollbar">
      {/* Live Accessibility Region */}
      <div className="sr-only" aria-live="assertive" role="status">
        {gameState?.logs?.[gameState.logs.length - 1] || ''}
      </div>

      {/* Header Bar */}
      <header className="p-4 bg-neutral-900/90 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center text-black font-black text-xl shadow-lg shadow-amber-500/20">
            21
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-lg text-white">21 (Blackjack)</h1>
              {gameState && (
                <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  El {gameState.roundNumber} / {gameState.maxRounds}
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-400">
              Klavye: <kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-amber-400 font-mono">H</kbd> Çek • <kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-amber-400 font-mono">S</kbd> Kal • <kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-amber-400 font-mono">D</kbd> Katla • <kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-amber-400 font-mono">E</kbd> Elimi Oku
            </p>
          </div>
        </div>

        {/* Action Controls & TTS Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const next = !autoTtsEnabled;
              setAutoTtsEnabled(next);
              announce(next ? "Dahili sesli okuyucu açıldı" : "Dahili sesli okuyucu kapatıldı (Ekran okuyucunuz için ideal)", 'assertive');
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
              autoTtsEnabled 
                ? 'bg-amber-600 text-white border-amber-400' 
                : 'bg-neutral-800 text-neutral-300 border-white/10 hover:bg-neutral-700'
            }`}
            aria-label={autoTtsEnabled ? "Dahili Sesli Okuyucuyu Kapat (Ekran okuyucu kullanıyorsanız önerilir)" : "Dahili Sesli Okuyucuyu Aç"}
          >
            {autoTtsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>{autoTtsEnabled ? 'Ses: Açık' : 'Ses: Kapalı (NVDA/JAWS)'}</span>
          </button>

          <button
            onClick={() => setShowRulesModal(true)}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-white/10 transition-colors"
            aria-label="21 Blackjack Oyun Kuralları ve Tuşları"
            title="Kurallar ve Rehber"
          >
            <HelpCircle size={18} />
          </button>

          {!gameState && isHost && (
            <button
              onClick={initializeGame}
              className="px-5 py-2 rounded-xl text-sm font-black bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black flex items-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              aria-label="21 Blackjack Masasını Aç"
            >
              <Zap size={16} />
              Masayı Aç
            </button>
          )}

          {gameState?.phase === 'round_end' && isHost && (
            <button
              onClick={handleNextRound}
              className="px-5 py-2 rounded-xl text-sm font-black bg-emerald-500 hover:bg-emerald-400 text-black flex items-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
              aria-label="Sonraki Eli Başlat"
            >
              <RotateCcw size={16} />
              Yeni El Başlat
            </button>
          )}
        </div>
      </header>

      {/* Main Table Arena */}
      <div className="flex-1 p-4 md:p-6 max-w-6xl mx-auto w-full flex flex-col gap-6">
        {!gameState ? (
          <div className="my-auto text-center p-8 bg-neutral-900/60 rounded-3xl border border-white/10 space-y-4 max-w-lg mx-auto shadow-2xl">
            <div className="w-20 h-20 rounded-full bg-amber-500/10 border-2 border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto text-4xl shadow-inner">
              ♠️
            </div>
            <h2 className="text-2xl font-black text-white">21 (Blackjack) Masası</h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              {isHost 
                ? 'Odadaki oyuncular ve botlarla beraber 21 oynamaya hazır mısınız? Başlatmak için "Masayı Aç" butonuna tıklayın.' 
                : 'Masa kurucusunun 21 masasını açması bekleniyor...'}
            </p>
            {isHost && (
              <button
                onClick={initializeGame}
                className="px-6 py-3 rounded-2xl text-base font-black bg-amber-500 hover:bg-amber-400 text-black inline-flex items-center gap-2 shadow-xl shadow-amber-500/30 transition-all active:scale-95"
              >
                <Play size={18} />
                Masayı Aç ve Başlat
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Dealer (Kasa) Area */}
            <section 
              className="p-5 bg-gradient-to-b from-emerald-950/60 to-neutral-900/80 rounded-3xl border-2 border-emerald-500/30 shadow-2xl space-y-4"
              aria-labelledby="dealer-heading"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/40">
                    🤵
                  </div>
                  <div>
                    <h2 id="dealer-heading" className="font-extrabold text-base text-white">
                      Kasa (Dealer)
                    </h2>
                    <p className="text-xs text-neutral-400">
                      Kural: 17&apos;ye kadar çeker, 17 ve üstünde durur.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 bg-black/40 rounded-xl border border-white/10 text-right">
                    <span className="text-[10px] text-neutral-400 block uppercase font-bold tracking-wider">Kasa Skoru</span>
                    <span className="text-lg font-black text-emerald-400">
                      {gameState.dealerScore > 0 ? gameState.dealerScore : '?'}
                      {gameState.dealerStatus === 'busted' && <span className="text-xs text-rose-400 ml-1.5">(Yandı)</span>}
                      {gameState.dealerStatus === 'blackjack' && <span className="text-xs text-amber-400 ml-1.5">(Blackjack!)</span>}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dealer Cards */}
              <div className="flex items-center justify-center gap-3 min-h-[110px] p-2 bg-black/30 rounded-2xl border border-white/5 overflow-x-auto">
                {(gameState.dealerHand || []).length === 0 ? (
                  <span className="text-xs text-neutral-500 italic">Kartlar bekleniyor...</span>
                ) : (
                  (gameState.dealerHand || []).map((card, idx) => (
                    <motion.div
                      key={card.id || idx}
                      initial={{ scale: 0.8, y: -20, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      className={`relative w-20 h-28 rounded-2xl flex flex-col justify-between p-2 shadow-xl border-2 transition-all ${
                        card.isFaceDown 
                          ? 'bg-gradient-to-br from-indigo-950 to-neutral-900 border-indigo-500/50 items-center justify-center' 
                          : 'bg-white text-black border-neutral-200'
                      }`}
                      role="img"
                      aria-label={card.isFaceDown ? "Kasanın Kapalı Kartı" : `${card.name}, Puan: ${card.score}`}
                    >
                      {card.isFaceDown ? (
                        <div className="text-center">
                          <span className="text-2xl text-indigo-400 block">🂠</span>
                          <span className="text-[9px] font-bold text-indigo-300 uppercase tracking-wider">Kapalı</span>
                        </div>
                      ) : (
                        <>
                          <div className="flex justify-between items-start">
                            <span className="font-extrabold text-base leading-none">{card.value}</span>
                            <span className={`text-base leading-none ${SUITS.find(s => s.suit === card.suit)?.color}`}>
                              {SUITS.find(s => s.suit === card.suit)?.symbol}
                            </span>
                          </div>
                          <div className="text-center my-auto">
                            <span className={`text-2xl ${SUITS.find(s => s.suit === card.suit)?.color}`}>
                              {SUITS.find(s => s.suit === card.suit)?.symbol}
                            </span>
                          </div>
                          <div className="flex justify-between items-end rotate-180">
                            <span className="font-extrabold text-base leading-none">{card.value}</span>
                            <span className={`text-base leading-none ${SUITS.find(s => s.suit === card.suit)?.color}`}>
                              {SUITS.find(s => s.suit === card.suit)?.symbol}
                            </span>
                          </div>
                        </>
                      )}
                    </motion.div>
                  ))
                )}
              </div>
            </section>

            {/* Betting Panel (During Betting Phase) */}
            {gameState.phase === 'betting' && (
              <section 
                className="p-5 bg-neutral-900/90 rounded-3xl border-2 border-amber-500/30 shadow-2xl space-y-4"
                aria-labelledby="betting-heading"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2.5">
                    <Coins className="text-amber-400" size={24} />
                    <div>
                      <h3 id="betting-heading" className="font-extrabold text-base text-white">
                        Bahis Aşaması
                      </h3>
                      <p className="text-xs text-neutral-400">
                        Bu el için ortaya koyacağınız çip miktarını seçin.
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-neutral-400">Mevcut Çipiniz:</span>
                    <span className="text-base font-black text-amber-400 block">
                      🪙 {myPlayer?.chips ?? DEFAULT_STARTING_CHIPS}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  {BET_OPTIONS.map(amt => (
                    <button
                      key={amt}
                      onClick={() => handleSetBet(amt)}
                      className={`px-4 py-3 rounded-2xl font-black text-sm flex items-center gap-2 border-2 transition-all active:scale-95 ${
                        selectedBet === amt
                          ? 'bg-amber-500 text-black border-amber-300 shadow-lg shadow-amber-500/30 scale-105'
                          : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border-white/10'
                      }`}
                      aria-label={`${amt} Çip Bahis`}
                    >
                      <span>🪙 {amt} Çip</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    onClick={confirmBet}
                    className="px-8 py-3.5 rounded-2xl text-base font-black bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black flex items-center gap-2 shadow-xl shadow-amber-500/20 active:scale-95 transition-all"
                    aria-label={`${selectedBet} Çip Bahsi Onayla`}
                  >
                    <HandMetal size={20} />
                    {selectedBet} Çip Bahisle Hazırım
                  </button>

                  {isHost && (
                    <button
                      onClick={startDealingRound}
                      className="px-6 py-3.5 rounded-2xl text-base font-black bg-emerald-500 hover:bg-emerald-400 text-black flex items-center gap-2 shadow-xl shadow-emerald-500/20 active:scale-95 transition-all"
                      aria-label="Kartları Dağıt ve Eli Başlat"
                    >
                      <Play size={20} />
                      Kartları Dağıt
                    </button>
                  )}
                </div>
              </section>
            )}

            {/* My Controls Panel (When it is my turn) */}
            {isMyTurn && myPlayer && (
              <motion.section 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="p-5 bg-gradient-to-r from-amber-950/80 via-neutral-900 to-amber-950/80 rounded-3xl border-2 border-amber-400 shadow-2xl shadow-amber-500/20 space-y-4"
                aria-labelledby="my-turn-heading"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-amber-400 animate-ping" />
                    <h3 id="my-turn-heading" className="font-extrabold text-lg text-amber-400">
                      Sıra Sizde! Ne Yapmak İstiyorsunuz?
                    </h3>
                  </div>
                  <span className="text-xs px-3 py-1 bg-amber-500/20 rounded-full font-bold text-amber-300 border border-amber-500/30">
                    Eliniz: {myPlayer.score} Puan
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <button
                    onClick={handleHit}
                    className="p-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-base flex flex-col items-center justify-center gap-1 shadow-lg shadow-emerald-600/30 active:scale-95 transition-all focus:ring-4 focus:ring-emerald-400"
                    aria-label="Kart Çek (Kısayol tuşu: H)"
                  >
                    <PlusCircle size={24} />
                    <span>Kart Çek (Hit)</span>
                    <span className="text-[10px] font-mono text-emerald-200">Klavye: H</span>
                  </button>

                  <button
                    onClick={handleStand}
                    className="p-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-base flex flex-col items-center justify-center gap-1 shadow-lg shadow-rose-600/30 active:scale-95 transition-all focus:ring-4 focus:ring-rose-400"
                    aria-label="Kal / Dur (Kısayol tuşu: S)"
                  >
                    <HandMetal size={24} />
                    <span>Kal (Stand)</span>
                    <span className="text-[10px] font-mono text-rose-200">Klavye: S</span>
                  </button>

                  {myPlayer.hand.length === 2 && myPlayer.chips >= myPlayer.currentBet && (
                    <button
                      onClick={handleDoubleDown}
                      className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-base flex flex-col items-center justify-center gap-1 shadow-lg shadow-amber-500/30 active:scale-95 transition-all focus:ring-4 focus:ring-amber-300"
                      aria-label="İkiye Katla (Kısayol tuşu: D)"
                    >
                      <Zap size={24} />
                      <span>İkiye Katla (2x)</span>
                      <span className="text-[10px] font-mono text-neutral-900">Klavye: D</span>
                    </button>
                  )}
                </div>
              </motion.section>
            )}

            {/* Players Table Cards Grid */}
            <section className="space-y-4" aria-labelledby="players-heading">
              <h3 id="players-heading" className="text-sm font-bold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
                <span>Oyuncuların Elleri</span>
                <span className="text-xs text-neutral-500">{playerList.length} Oyuncu Masada</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {playerList.map(player => {
                  const isCurrentActive = gameState.phase === 'player_turns' && gameState.activePlayerId === player.id;
                  const isMe = player.id === user.uid;

                  return (
                    <div
                      key={player.id}
                      className={`p-4 rounded-3xl border-2 transition-all space-y-3 shadow-xl relative ${
                        isCurrentActive
                          ? 'bg-amber-950/40 border-amber-400 shadow-amber-500/10 scale-[1.01]'
                          : isMe
                          ? 'bg-neutral-900/90 border-emerald-500/40'
                          : 'bg-neutral-900/60 border-white/10'
                      }`}
                      role="region"
                      aria-label={`${player.displayName}: ${player.score} Puan, ${player.chips} Çip`}
                    >
                      {/* Player Title & Stats */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          {player.isBot ? (
                            <div className="p-1.5 bg-indigo-500/20 text-indigo-400 rounded-xl">
                              <BotIcon size={18} />
                            </div>
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-xs border border-emerald-500/30">
                              {player.displayName.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="font-extrabold text-sm text-white">{player.displayName}</h4>
                              {isMe && <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.2 rounded-full font-bold">Sen</span>}
                            </div>
                            <span className="text-xs text-amber-400 font-bold">
                              🪙 {player.chips} Çip • Bahis: {player.currentBet}
                            </span>
                          </div>
                        </div>

                        {/* Status Badge & Score */}
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-neutral-400">Puan:</span>
                            <span className={`text-base font-black px-2.5 py-0.5 rounded-xl ${
                              player.score === 21 
                                ? 'bg-amber-500 text-black' 
                                : player.score > 21 
                                ? 'bg-rose-500 text-white' 
                                : 'bg-white/10 text-white'
                            }`}>
                              {player.score}
                            </span>
                          </div>

                          {/* Round Result Tag */}
                          {gameState.phase === 'round_end' && player.result && (
                            <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                              player.result === 'blackjack_win' ? 'bg-amber-500 text-black animate-bounce' :
                              player.result === 'win' ? 'bg-emerald-500 text-black' :
                              player.result === 'push' ? 'bg-blue-500 text-white' :
                              'bg-rose-500/80 text-white'
                            }`}>
                              {player.result === 'blackjack_win' ? 'Blackjack (+%150)' :
                               player.result === 'win' ? 'Kazandı (+%100)' :
                               player.result === 'push' ? 'Berabere (İade)' :
                               'Kaybetti'}
                            </span>
                          )}

                          {gameState.phase !== 'round_end' && (
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              player.status === 'blackjack' ? 'bg-amber-500/20 text-amber-300' :
                              player.status === 'busted' ? 'bg-rose-500/20 text-rose-300' :
                              player.status === 'standing' ? 'bg-blue-500/20 text-blue-300' :
                              isCurrentActive ? 'bg-amber-400/20 text-amber-300 animate-pulse' :
                              'bg-neutral-800 text-neutral-400'
                            }`}>
                              {player.status === 'blackjack' ? '⭐ Blackjack!' :
                               player.status === 'busted' ? '💥 Yandı (Bust)' :
                               player.status === 'standing' ? '✋ Kaldı (Stand)' :
                               isCurrentActive ? '🎯 Oynuyor...' : 'Bekliyor'}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Cards Display */}
                      <div className="flex items-center gap-2 overflow-x-auto p-2 bg-black/30 rounded-2xl border border-white/5 min-h-[95px]">
                        {(player.hand || []).length === 0 ? (
                          <span className="text-xs text-neutral-500 italic p-2">Henüz kart yok</span>
                        ) : (
                          (player.hand || []).map((card, cIdx) => (
                            <motion.div
                              key={card.id || cIdx}
                              initial={{ scale: 0.8, y: 15, opacity: 0 }}
                              animate={{ scale: 1, y: 0, opacity: 1 }}
                              className="w-16 h-24 bg-white text-black rounded-xl p-1.5 flex flex-col justify-between shadow-lg border border-neutral-300 flex-shrink-0"
                              role="img"
                              aria-label={`${card.name} (Puan: ${card.score})`}
                            >
                              <div className="flex justify-between items-start leading-none">
                                <span className="font-black text-xs">{card.value}</span>
                                <span className={`text-xs ${SUITS.find(s => s.suit === card.suit)?.color}`}>
                                  {SUITS.find(s => s.suit === card.suit)?.symbol}
                                </span>
                              </div>
                              <div className="text-center my-auto">
                                <span className={`text-xl ${SUITS.find(s => s.suit === card.suit)?.color}`}>
                                  {SUITS.find(s => s.suit === card.suit)?.symbol}
                                </span>
                              </div>
                              <div className="flex justify-between items-end rotate-180 leading-none">
                                <span className="font-black text-xs">{card.value}</span>
                                <span className={`text-xs ${SUITS.find(s => s.suit === card.suit)?.color}`}>
                                  {SUITS.find(s => s.suit === card.suit)?.symbol}
                                </span>
                              </div>
                            </motion.div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Game Logs / Live Announcer History */}
            <section className="p-4 bg-neutral-900/60 rounded-3xl border border-white/5 space-y-2">
              <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                <Info size={14} />
                <span>Masa Akışı ve Son Hareketler</span>
              </h4>
              <div className="space-y-1 text-xs text-neutral-300 max-h-24 overflow-y-auto custom-scrollbar">
                {gameState.logs.slice(-5).map((log, lIdx) => (
                  <div key={lIdx} className="p-1.5 bg-black/20 rounded-lg">
                    {log}
                  </div>
                ))}
              </div>
            </section>

            {/* Game Finished Podium Modal */}
            {gameState.phase === 'game_finished' && (
              <div 
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
                role="dialog"
                aria-modal="true"
                aria-labelledby="champion-heading"
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-neutral-900 border-2 border-amber-500/50 p-6 md:p-8 rounded-3xl max-w-lg w-full text-center space-y-6 shadow-2xl"
                >
                  <div className="w-20 h-20 bg-amber-500/20 text-amber-400 rounded-full flex items-center justify-center mx-auto text-4xl border-2 border-amber-400 animate-bounce">
                    🏆
                  </div>
                  <div>
                    <h2 id="champion-heading" className="text-2xl font-black text-white">
                      10 El Tamamlandı - Turnuva Şampiyonu!
                    </h2>
                    <p className="text-sm text-neutral-400 mt-1">
                      En çok çip toplayan 21 ustası masanın galibi oldu.
                    </p>
                  </div>

                  {/* Leaderboard */}
                  <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                    {playerList
                      .sort((a, b) => b.chips - a.chips)
                      .map((pl, rank) => (
                        <div
                          key={pl.id}
                          className={`p-3 rounded-2xl flex items-center justify-between ${
                            rank === 0 
                              ? 'bg-amber-500/20 border border-amber-400 text-amber-300 font-black' 
                              : 'bg-neutral-800/60 border border-white/5 text-neutral-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-extrabold text-sm">{rank === 0 ? '🥇 1.' : `${rank + 1}.`}</span>
                            <span className="font-bold">{pl.displayName}</span>
                          </div>
                          <span className="font-black text-amber-400">🪙 {pl.chips} Çip</span>
                        </div>
                      ))}
                  </div>

                  {isHost && (
                    <button
                      onClick={initializeGame}
                      className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-base shadow-xl shadow-amber-500/30 transition-all active:scale-95"
                    >
                      Yeni Turnuva Başlat
                    </button>
                  )}
                </motion.div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Rules & Accessibility Guide Modal */}
      <AnimatePresence>
        {showRulesModal && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rules-heading"
            onClick={() => setShowRulesModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-neutral-900 border border-white/10 p-6 md:p-8 rounded-3xl max-w-lg w-full space-y-4 max-h-[85vh] overflow-y-auto custom-scrollbar shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 id="rules-heading" className="text-xl font-black text-white flex items-center gap-2">
                  <HelpCircle className="text-amber-400" />
                  21 (Blackjack) Kuralları ve Tuşlar
                </h3>
                <button
                  onClick={() => setShowRulesModal(false)}
                  className="p-2 hover:bg-white/10 rounded-full text-neutral-400 hover:text-white"
                  aria-label="Kapat"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-sm text-neutral-300 leading-relaxed">
                <div>
                  <h4 className="font-bold text-amber-400 mb-1">🎯 Oyunun Amacı:</h4>
                  <p>
                    21 sayısını aşmadan kasanın puanından daha yüksek bir el puanına ulaşmaktır. Eğer 21&apos;i geçerseniz yanarsınız (Bust).
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-amber-400 mb-1">🃏 Kart Değerleri:</h4>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>As (A):</strong> El durumuna göre otomatik en avantajlı şekilde 1 veya 11 puan.</li>
                    <li><strong>Vale (J), Kız (Q), Papaz (K):</strong> 10 puan.</li>
                    <li><strong>2 - 10:</strong> Kartın üzerindeki sayı kadar.</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-amber-400 mb-1">⭐ Doğal 21 (Blackjack):</h4>
                  <p>
                    İlk 2 kartınız As ve 10&apos;luk/Resimli kart ise anında Blackjack yapmış olursunuz ve 1.5 katı (3:2) kazanç sağlarsınız!
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-amber-400 mb-1">⌨️ Klavye Kısayolları:</h4>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-amber-400 font-mono">H</kbd>: Kart Çek (Hit)</li>
                    <li><kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-amber-400 font-mono">S</kbd>: Kal / Dur (Stand)</li>
                    <li><kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-amber-400 font-mono">D</kbd>: Bahsi İkiye Katla (Double Down)</li>
                    <li><kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-amber-400 font-mono">E</kbd>: Elimi ve Puanımı Seslendir</li>
                  </ul>
                </div>
              </div>

              <button
                onClick={() => setShowRulesModal(false)}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold rounded-2xl transition-all"
              >
                Anladım, Oyuna Dön
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile / APK Dedicated Bottom Action Dock */}
      <MobileGameActionBar
        gameTitle="21 Blackjack"
        isMyTurn={isMyTurn || (gameState?.phase === 'betting' && myPlayer?.status === 'betting')}
        turnNotice={
          gameState?.phase === 'betting'
            ? '🪙 Bahis Koyma Evresi'
            : isMyTurn
            ? '⭐ Senin Sıran: Kart Çek veya Dur'
            : gameState?.phase === 'dealer_turn'
            ? '🤵 Kasa Oynuyor...'
            : 'Sıra Bekleniyor'
        }
        customStatus={
          myPlayer?.hand && myPlayer.hand.length > 0 ? (
            <span>
              Puanınız: {myPlayer.score} (Bahis: {myPlayer.currentBet || 0} 🪙)
            </span>
          ) : undefined
        }
        onReadState={() => {
          if (myPlayer) {
            const handStr = myPlayer.hand.map(c => `${c.name} (${c.score})`).join(', ');
            speakOrAnnounce(`Eliniz: ${handStr || 'boş'}. Toplam puanınız: ${myPlayer.score}. Çipleriniz: ${myPlayer.chips}.`, true);
          }
        }}
        primaryAction={
          gameState?.phase === 'betting' && myPlayer?.status === 'betting'
            ? {
                label: `Bahsi Onayla (${selectedBet} 🪙)`,
                onClick: confirmBet,
                variant: 'success'
              }
            : isMyTurn
            ? {
                label: 'Kart Çek (Hit)',
                onClick: handleHit,
                variant: 'primary'
              }
            : gameState?.phase === 'round_end' && isHost
            ? {
                label: 'Yeni El Başlat',
                onClick: handleNextRound,
                variant: 'success'
              }
            : undefined
        }
        secondaryActions={
          isMyTurn
            ? [
                {
                  id: 'stand-btn',
                  label: 'Kal (Stand)',
                  onClick: handleStand
                },
                {
                  id: 'double-btn',
                  label: 'İkiye Katla',
                  onClick: handleDoubleDown
                }
              ]
            : [
                {
                  id: 'read-dealer',
                  label: 'Kasa',
                  onClick: () => {
                    if (gameState?.dealerHand) {
                      const visible = gameState.dealerStatus === 'hidden'
                        ? `${gameState.dealerHand[0]?.name || 'Gizli'} ve 1 Kapalı Kart`
                        : gameState.dealerHand.map(c => c.name).join(', ');
                      speakOrAnnounce(`Kasanın eli: ${visible}. Toplam: ${gameState.dealerScore || 'Gizli'}.`, true);
                    }
                  }
                },
                {
                  id: 'read-my-hand',
                  label: 'Elimi Oku',
                  onClick: () => {
                    if (myPlayer) {
                      const handStr = myPlayer.hand.map(c => `${c.name} (${c.score})`).join(', ');
                      speakOrAnnounce(`Eliniz: ${handStr || 'boş'}. Toplam: ${myPlayer.score} puan.`, true);
                    }
                  }
                }
              ]
        }
      />
    </div>
  );
};
