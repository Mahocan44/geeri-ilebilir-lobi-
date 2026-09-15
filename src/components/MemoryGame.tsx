import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Room, 
  MemoryGameState, 
  MemoryCard, 
  MemoryPlayerState, 
  MemoryTheme, 
  MemoryGridSize, 
  MemoryGameMode,
  SequenceSoundPalette,
  SequencePadCount,
  UserProfile 
} from '../types';
import { db, doc, updateDoc, User } from '../firebase';
import { 
  generateMemoryDeck, 
  MEMORY_THEMES, 
  SEQUENCE_PADS, 
  SEQUENCE_PALETTES,
  SEQUENCE_PAD_SETS,
  SequencePad,
  sanitizeFirestoreObject 
} from '../data/memoryData';
import { soundEffects } from '../lib/soundEffects';
import { announce } from '../lib/announcer';
import { recordUserGameResult } from '../lib/userStats';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { requestBotAIComment, speakAsBot } from '../lib/botAiService';
import { MobileGameActionBar } from './MobileGameActionBar';
import {
  Brain,
  Trophy,
  Sparkles,
  RotateCcw,
  Bot as BotIcon,
  Flame,
  Zap,
  Music,
  PawPrint,
  Rocket,
  Grid,
  CheckCircle2,
  XCircle,
  Clock,
  HelpCircle,
  Award,
  Star,
  RefreshCw,
  FastForward,
  Play,
  Drum,
  Gamepad2,
  Headphones,
  Heart,
  AlertCircle,
  X,
  Info,
  Settings
} from 'lucide-react';

interface MemoryGameProps {
  room: Room;
  user: User;
  allUsers?: UserProfile[];
}

export const MemoryGame: React.FC<MemoryGameProps> = ({ room, user, allUsers = [] }) => {
  const isHost = room.createdBy === user.uid;
  const memoryState = room.memoryGameState;

  // Accessibility and Game States
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<MemoryTheme>('music');
  const [selectedGridSize, setSelectedGridSize] = useState<MemoryGridSize>('4x4');
  const [selectedMode, setSelectedMode] = useState<MemoryGameMode>('classic_pairs');
  const [selectedSequencePalette, setSelectedSequencePalette] = useState<SequenceSoundPalette>('piano');
  const [selectedSequencePadCount, setSelectedSequencePadCount] = useState<SequencePadCount>(4);
  const [focusedCardIndex, setFocusedCardIndex] = useState<number>(0);
  const [focusedPadIndex, setFocusedPadIndex] = useState<number>(0);
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [localFlippedIds, setLocalFlippedIds] = useState<string[]>([]);
  const [sequencePlayingIndex, setSequencePlayingIndex] = useState<number | null>(null);

  // References to handle timeouts, bot AI and focus stability
  const botTurnTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const evaluationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const cardButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const padButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const modalCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  const botMemoryRef = useRef<Map<string, { cardId: string; pairId: string; index: number }>>(new Map());

  const cards = memoryState?.cards || [];
  const players: Record<string, MemoryPlayerState> = (memoryState?.players || {}) as Record<string, MemoryPlayerState>;
  const activePlayerId = memoryState?.activePlayerId;
  const stage = memoryState?.stage || 'waiting';
  const isMyTurn = activePlayerId === user.uid;
  const myPlayerState = players[user.uid];

  // Helper to safely shift focus to a specific card button without unwanted page jump
  const focusCardByIndex = useCallback((idx: number) => {
    setFocusedCardIndex(idx);
    const btn = cardButtonRefs.current[idx];
    if (btn) {
      try {
        btn.focus({ preventScroll: true });
      } catch (e) {
        btn.focus();
      }
    }
  }, []);

  // Helper to safely shift focus to a specific rhythm pad without unwanted page jump
  const focusPadByIndex = useCallback((idx: number) => {
    const totalPads = memoryState?.sequencePadCount || 4;
    const clampedIdx = Math.max(0, Math.min(totalPads - 1, idx));
    setFocusedPadIndex(clampedIdx);
    const btn = padButtonRefs.current[clampedIdx];
    if (btn) {
      try {
        btn.focus({ preventScroll: true });
      } catch (e) {
        btn.focus();
      }
    }
  }, [memoryState?.sequencePadCount]);

  // Trap and restore focus smoothly when modal opens or closes
  useEffect(() => {
    if (showRulesModal) {
      previousActiveElementRef.current = document.activeElement as HTMLElement;
      const timer = setTimeout(() => {
        modalCloseBtnRef.current?.focus({ preventScroll: true });
      }, 50);
      return () => clearTimeout(timer);
    } else {
      if (previousActiveElementRef.current) {
        try {
          previousActiveElementRef.current.focus({ preventScroll: true });
        } catch (e) {
          // ignore
        }
      }
    }
  }, [showRulesModal]);

  // Keep focus locked on current rhythm pad without scrolling when turn begins
  useEffect(() => {
    if (stage === 'sequence_input' && isMyTurn && !myPlayerState?.isEliminated) {
      const timer = setTimeout(() => {
        const btn = padButtonRefs.current[focusedPadIndex] || padButtonRefs.current[0];
        if (btn) {
          try {
            btn.focus({ preventScroll: true });
          } catch (e) {
            btn.focus();
          }
        }
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [stage, isMyTurn, myPlayerState?.isEliminated, focusedPadIndex]);

  // Helper to resolve player display names
  const getPlayerName = useCallback((uid: string) => {
    if (uid === user.uid) return user.displayName || 'Sen';
    if (room.botNames && room.botNames[uid]) return `🤖 ${room.botNames[uid]}`;
    if (allUsers && allUsers.length > 0) {
      const found = allUsers.find(u => u.uid === uid);
      if (found?.displayName) return found.displayName;
    }
    if (uid === room.createdBy && room.creatorName) return room.creatorName;
    return 'Oyuncu';
  }, [user, room.botNames, room.createdBy, room.creatorName, allUsers]);

  // Keep bot memory updated whenever cards are flipped
  useEffect(() => {
    cards.forEach(card => {
      if (card.isFlipped || card.isMatched) {
        botMemoryRef.current.set(card.id, {
          cardId: card.id,
          pairId: card.pairId,
          index: card.index
        });
      }
    });
  }, [cards]);

  const prevFlippedCardsRef = useRef<Set<string>>(new Set());

  // Listen for remote card flips by opponents or bots to play realistic instrument/item sounds
  useEffect(() => {
    if (!memoryState || memoryState.mode === 'sound_sequence') return;
    const currentFlipped = new Set<string>();
    cards.forEach(card => {
      if (card.isFlipped && !card.isMatched) {
        currentFlipped.add(card.id);
        if (!prevFlippedCardsRef.current.has(card.id)) {
          // Newly revealed card in real-time from opponent or bot
          if (activePlayerId !== user.uid) {
            soundEffects.playMemoryCardFlip(card.index);
            soundEffects.playMemoryItemSound(card.soundType, card.soundPitch);
          }
        }
      }
    });
    prevFlippedCardsRef.current = currentFlipped;
  }, [cards, activePlayerId, user.uid, memoryState]);

  // 1. Host: Start New Game
  const handleStartGame = async () => {
    if (!isHost) return;

    soundEffects.playMarkNumber();
    triggerHaptic('medium');

    const generatedCards = generateMemoryDeck(selectedTheme, selectedGridSize, true);

    // Build player roster (all room participants + bots)
    const initialPlayers: Record<string, MemoryPlayerState> = {};
    const turnOrder: string[] = [];

    (room.players || []).forEach(pId => {
      turnOrder.push(pId);
      initialPlayers[pId] = {
        id: pId,
        displayName: getPlayerName(pId),
        score: 0,
        matchesCount: 0,
        comboCount: 0,
        lives: 3,
        replaysLeft: 2,
        isEliminated: false,
        isBot: false
      };
    });

    if (room.botIds) {
      room.botIds.forEach(bId => {
        turnOrder.push(bId);
        initialPlayers[bId] = {
          id: bId,
          displayName: getPlayerName(bId),
          score: 0,
          matchesCount: 0,
          comboCount: 0,
          lives: 3,
          replaysLeft: 2,
          isEliminated: false,
          isBot: true
        };
      });
    }

    // Shuffle turn order
    turnOrder.sort(() => Math.random() - 0.5);
    const firstPlayerId = turnOrder[0] || user.uid;

    const initialSequence = selectedMode === 'sound_sequence'
      ? [Math.floor(Math.random() * selectedSequencePadCount)]
      : [];

    const newGameState: MemoryGameState = {
      mode: selectedMode,
      theme: selectedTheme,
      gridSize: selectedGridSize,
      sequencePalette: selectedSequencePalette,
      sequencePadCount: selectedSequencePadCount,
      sequenceSpeedMs: 620,
      stage: selectedMode === 'sound_sequence' ? 'sequence_playback' : 'turn_first_card',
      activePlayerId: firstPlayerId,
      turnOrder,
      cards: generatedCards,
      selectedCardIds: [],
      players: initialPlayers,
      sequence: initialSequence,
      currentSequenceStep: 0,
      turnTimeRemaining: 20,
      logs: selectedMode === 'sound_sequence'
        ? [`🎵 Ses & Ritim Zinciri Başladı! Paket: ${SEQUENCE_PALETTES[selectedSequencePalette].name} (${selectedSequencePadCount} Ped). İlk sıra: ${getPlayerName(firstPlayerId)}`]
        : [`🎮 Hafıza Oyunu Başladı! Tema: ${MEMORY_THEMES[selectedTheme].name}. İlk sıra: ${getPlayerName(firstPlayerId)}`],
      winnerId: null,
      winnerName: null,
      winnerScore: null,
      lastActionSummary: `Oyun başladı! Sıra ${getPlayerName(firstPlayerId)} oyuncusunda.`
    };

    botMemoryRef.current.clear();

    try {
      const roomRef = doc(db, 'rooms', room.id);
      await updateDoc(roomRef, {
        status: 'playing',
        memoryGameState: sanitizeFirestoreObject(newGameState)
      });

      if (selectedMode === 'sound_sequence') {
        announce(`Ses ve Ritim Zinciri başladı! ${SEQUENCE_PALETTES[selectedSequencePalette].name} paketi ve ${selectedSequencePadCount} ped seçildi. İlk sıra ${getPlayerName(firstPlayerId)} oyuncusunda. Melodiyi dikkatle dinleyin.`, 'assertive');
      } else {
        announce(`Hafıza Oyunu başladı! ${MEMORY_THEMES[selectedTheme].name} teması seçildi. İlk sıra ${getPlayerName(firstPlayerId)} oyuncusunda.`, 'assertive');
      }
    } catch (err) {
      console.error('Error starting memory game:', err);
    }
  };

  // Host: Reset game state and return to lobby setup
  const handleResetToLobby = async () => {
    if (!isHost) return;
    try {
      const roomRef = doc(db, 'rooms', room.id);
      await updateDoc(roomRef, {
        'memoryGameState.stage': 'waiting',
        'memoryGameState.sequence': [],
        'memoryGameState.currentSequenceStep': 0,
        'memoryGameState.winnerId': null,
        'memoryGameState.winnerName': null,
        'memoryGameState.winnerScore': null,
        'memoryGameState.logs': ['⚙️ Masa ayarları için lobiye dönüldü.', ...(memoryState?.logs || [])].slice(0, 30),
        'memoryGameState.lastActionSummary': 'Masa ayarları için lobiye dönüldü.'
      });
      soundEffects.playTone(440, 'triangle', 0.1, 0.2);
      announce('Masa ayarları için lobiye dönüldü.', 'assertive');
    } catch (err) {
      console.error('Error resetting to lobby:', err);
    }
  };

  // 2. Card Selection / Flip Handler
  const handleCardClick = async (card: MemoryCard) => {
    if (!memoryState || stage === 'game_finished' || stage === 'evaluating') return;
    if (card.isFlipped || card.isMatched) return;
    if (activePlayerId !== user.uid) {
      announce('Şu anda senin sıran değil!', 'polite');
      soundEffects.playBuzzer();
      return;
    }

    triggerHaptic('light');
    soundEffects.playMemoryCardFlip(card.index);
    soundEffects.playMemoryItemSound(card.soundType, card.soundPitch);

    const roomRef = doc(db, 'rooms', room.id);
    const currentSelected = memoryState.selectedCardIds || [];

    if (currentSelected.length === 0) {
      // First card opened
      const updatedCards = cards.map(c => c.id === card.id ? { ...c, isFlipped: true } : c);
      announce(`1. Kart açıldı: ${card.name}. İkinci eşini bulmak için bir kart daha seç.`, 'assertive');

      await updateDoc(roomRef, {
        'memoryGameState.cards': updatedCards,
        'memoryGameState.selectedCardIds': [card.id],
        'memoryGameState.stage': 'turn_second_card',
        'memoryGameState.lastActionSummary': `${user.displayName || 'Oyuncu'} 1. kartı açtı: ${card.name}`
      });
    } else if (currentSelected.length === 1) {
      // Second card opened
      const firstCardId = currentSelected[0];
      if (firstCardId === card.id) return;

      const firstCard = cards.find(c => c.id === firstCardId);
      if (!firstCard) return;

      const updatedCards = cards.map(c => (c.id === card.id || c.id === firstCardId) ? { ...c, isFlipped: true } : c);
      const isMatch = firstCard.pairId === card.pairId;

      announce(`2. Kart açıldı: ${card.name}. ${isMatch ? 'Tebrikler! Eşleşme sağlandı!' : 'Maalesef eşleşmedi.'}`, 'assertive');

      await updateDoc(roomRef, {
        'memoryGameState.cards': updatedCards,
        'memoryGameState.selectedCardIds': [firstCardId, card.id],
        'memoryGameState.stage': 'evaluating',
        'memoryGameState.lastActionSummary': `${user.displayName || 'Oyuncu'} 2. kartı açtı: ${card.name}. ${isMatch ? '✨ Eşleşti!' : '❌ Eşleşmedi.'}`
      });

      // Let Host evaluate the pair after short animation delay
      if (isHost) {
        evaluatePair(firstCard, card, activePlayerId);
      }
    }
  };

  // 3. Evaluate flipped pair (Executed by Host for consistent authoritative state)
  const evaluatePair = useCallback(async (
    firstCard: MemoryCard, 
    secondCard: MemoryCard, 
    playerId: string
  ) => {
    if (!memoryState) return;

    const isMatch = firstCard.pairId === secondCard.pairId;
    const isSpecialDouble = firstCard.specialEffect === 'double_points' || secondCard.specialEffect === 'double_points';
    const isSpecialExtraTurn = firstCard.specialEffect === 'extra_turn' || secondCard.specialEffect === 'extra_turn';

    const playerState = memoryState.players[playerId] || {
      id: playerId,
      displayName: getPlayerName(playerId),
      score: 0,
      matchesCount: 0,
      comboCount: 0,
      isBot: Boolean(room.botIds?.includes(playerId))
    };

    const roomRef = doc(db, 'rooms', room.id);

    if (isMatch) {
      // MATCH FOUND!
      const currentCombo = (playerState.comboCount || 0) + 1;
      const basePoints = 100;
      const comboBonus = (currentCombo - 1) * 50;
      const doubleBonusMultiplier = isSpecialDouble ? 2 : 1;
      const pointsEarned = (basePoints + comboBonus) * doubleBonusMultiplier;

      soundEffects.playMemoryMatchSuccess(currentCombo);
      if (isSpecialDouble || isSpecialExtraTurn) {
        soundEffects.playSpecialCardBonus();
      }

      const updatedCards = cards.map(c => {
        if (c.id === firstCard.id || c.id === secondCard.id) {
          return { ...c, isFlipped: true, isMatched: true, matchedBy: playerId };
        }
        return c;
      });

      const updatedPlayer: MemoryPlayerState = {
        ...playerState,
        score: playerState.score + pointsEarned,
        matchesCount: playerState.matchesCount + 1,
        comboCount: currentCombo
      };

      const updatedPlayers = {
        ...memoryState.players,
        [playerId]: updatedPlayer
      };

      const logMsg = `✨ ${getPlayerName(playerId)}, ${firstCard.name} çiftini eşleştirdi! (+${pointsEarned} Puan${currentCombo > 1 ? ` - ${currentCombo}x Seri!` : ''})`;

      // Check if all cards matched -> Game Over!
      const remainingUnmatched = updatedCards.filter(c => !c.isMatched);
      const isGameOver = remainingUnmatched.length === 0;

      if (isGameOver) {
        // Find winner
        let highestScore = -1;
        let winnerId: string | null = null;
        let winnerName: string | null = null;

        (Object.values(updatedPlayers) as MemoryPlayerState[]).forEach(p => {
          if (p.score > highestScore) {
            highestScore = p.score;
            winnerId = p.id;
            winnerName = p.displayName;
          }
        });

        soundEffects.playTombala();
        announce(`Oyun bitti! Tüm kartlar eşleştirildi. Kazanan: ${winnerName} (${highestScore} Puan)!`, 'assertive');

        // Record User Stats for logged in player
        const isUserWinner = winnerId === user.uid;
        recordUserGameResult(user.uid, 'Hafiza Oyunu', isUserWinner, room.id, room.name);

        await updateDoc(roomRef, {
          status: 'finished',
          'memoryGameState.cards': updatedCards,
          'memoryGameState.players': updatedPlayers,
          'memoryGameState.selectedCardIds': [],
          'memoryGameState.stage': 'game_finished',
          'memoryGameState.winnerId': winnerId,
          'memoryGameState.winnerName': winnerName,
          'memoryGameState.winnerScore': highestScore,
          'memoryGameState.logs': [logMsg, ...memoryState.logs].slice(0, 30),
          'memoryGameState.lastActionSummary': `🏆 Oyun tamamlandı! Kazanan: ${winnerName}`
        });
      } else {
        // Continue game: Active player keeps turn because they made a match!
        setTimeout(async () => {
          await updateDoc(roomRef, {
            'memoryGameState.cards': updatedCards,
            'memoryGameState.players': updatedPlayers,
            'memoryGameState.selectedCardIds': [],
            'memoryGameState.stage': 'turn_first_card',
            'memoryGameState.logs': [logMsg, ...memoryState.logs].slice(0, 30),
            'memoryGameState.lastActionSummary': `${getPlayerName(playerId)} eşleştirdi ve tekrar oynuyor!`
          });

          // Trigger bot AI celebration chatter if bot
          if (playerState.isBot) {
            triggerBotComment(playerState.displayName, `${firstCard.name} çiftini eşleştirip +${pointsEarned} puan kazandım`);
          }
        }, 1200);
      }
    } else {
      // MISMATCH: Flip cards back after short reveal and pass turn to next player
      soundEffects.playMemoryMismatch();

      const updatedPlayer: MemoryPlayerState = {
        ...playerState,
        comboCount: 0 // Reset combo
      };

      const updatedPlayers = {
        ...memoryState.players,
        [playerId]: updatedPlayer
      };

      // Determine next player in turn order
      const turnOrder = memoryState.turnOrder || [];
      const currentIdx = turnOrder.indexOf(playerId);
      const nextIdx = (currentIdx + 1) % turnOrder.length;
      const nextPlayerId = turnOrder[nextIdx];

      const logMsg = `❌ ${getPlayerName(playerId)}, ${firstCard.name} ve ${secondCard.name} kartlarını açtı (Eşleşmedi). Sıra ${getPlayerName(nextPlayerId)}'e geçti.`;

      setTimeout(async () => {
        const resetCards = cards.map(c => {
          if (!c.isMatched) {
            return { ...c, isFlipped: false };
          }
          return c;
        });

        await updateDoc(roomRef, {
          'memoryGameState.cards': resetCards,
          'memoryGameState.players': updatedPlayers,
          'memoryGameState.selectedCardIds': [],
          'memoryGameState.activePlayerId': nextPlayerId,
          'memoryGameState.stage': 'turn_first_card',
          'memoryGameState.logs': [logMsg, ...memoryState.logs].slice(0, 30),
          'memoryGameState.lastActionSummary': `Sıra ${getPlayerName(nextPlayerId)} oyuncusuna geçti.`
        });

        announce(`Sıra ${getPlayerName(nextPlayerId)} oyuncusuna geçti.`, 'polite');

        // If previous player was bot, trigger regret comment
        if (playerState.isBot) {
          triggerBotComment(playerState.displayName, `${firstCard.name} ve ${secondCard.name} kartlarını eşleştiremedim, sıra devredildi`);
        }
      }, 1800);
    }
  }, [memoryState, cards, getPlayerName, room.id, room.botIds, isHost, user.uid, room.name]);

  // 4. Trigger Bot AI Voice Commentary
  const triggerBotComment = async (botName: string, situation: string) => {
    try {
      const cleanBotName = botName.replace('🤖', '').trim();
      const comment = await requestBotAIComment({
        botName: cleanBotName,
        gameType: 'Hafıza Oyunu',
        situation,
        humanPlayerName: user.displayName || 'Oyuncu'
      });

      if (comment) {
        speakAsBot(cleanBotName, comment);
      }
    } catch (e) {
      console.warn('Bot commentary failed:', e);
    }
  };

  // 5. Host-driven Bot Auto-Play Loop
  useEffect(() => {
    if (!isHost || !memoryState || stage === 'game_finished' || stage === 'evaluating') return;

    const currentActiveId = memoryState.activePlayerId;
    if (!currentActiveId) return;

    const isCurrentPlayerBot = Boolean(room.botIds?.includes(currentActiveId));
    if (!isCurrentPlayerBot) return;

    // Clear any pending bot timeout
    if (botTurnTimeoutRef.current) {
      clearTimeout(botTurnTimeoutRef.current);
    }

    setIsBotThinking(true);

    botTurnTimeoutRef.current = setTimeout(async () => {
      setIsBotThinking(false);

      const unrevealedCards = cards.filter(c => !c.isMatched && !c.isFlipped);
      if (unrevealedCards.length === 0) return;

      const currentSelected = memoryState.selectedCardIds || [];
      const botMemory = botMemoryRef.current;

      if (currentSelected.length === 0) {
        // Bot is picking FIRST card
        // Check if bot already remembers a complete known pair that is still hidden
        const knownPairs = new Map<string, string[]>();
        botMemory.forEach((data, cardId) => {
          const card = cards.find(c => c.id === cardId);
          if (card && !card.isMatched) {
            const list = knownPairs.get(data.pairId) || [];
            list.push(cardId);
            knownPairs.set(data.pairId, list);
          }
        });

        let targetCard: MemoryCard | undefined;

        // 80% chance for bot to exploit known pair
        for (const [_, cardIds] of knownPairs.entries()) {
          if (cardIds.length >= 2 && Math.random() < 0.85) {
            targetCard = cards.find(c => c.id === cardIds[0]);
            break;
          }
        }

        // If no known pair or missed chance, pick a random hidden card
        if (!targetCard) {
          targetCard = unrevealedCards[Math.floor(Math.random() * unrevealedCards.length)];
        }

        if (targetCard) {
          soundEffects.playMemoryCardFlip(targetCard.index);
          soundEffects.playMemoryItemSound(targetCard.soundType, targetCard.soundPitch);

          const updatedCards = cards.map(c => c.id === targetCard!.id ? { ...c, isFlipped: true } : c);
          const roomRef = doc(db, 'rooms', room.id);

          await updateDoc(roomRef, {
            'memoryGameState.cards': updatedCards,
            'memoryGameState.selectedCardIds': [targetCard.id],
            'memoryGameState.stage': 'turn_second_card',
            'memoryGameState.lastActionSummary': `🤖 ${getPlayerName(currentActiveId)} 1. kartı açtı: ${targetCard.name}`
          });
        }
      } else if (currentSelected.length === 1) {
        // Bot is picking SECOND card
        const firstCardId = currentSelected[0];
        const firstCard = cards.find(c => c.id === firstCardId);
        if (!firstCard) return;

        let targetSecondCard: MemoryCard | undefined;

        // Check if bot knows where the matching card is!
        botMemory.forEach((data, cId) => {
          if (cId !== firstCardId && data.pairId === firstCard.pairId) {
            const card = cards.find(c => c.id === cId);
            if (card && !card.isMatched && !card.isFlipped) {
              targetSecondCard = card;
            }
          }
        });

        // If bot didn't know or missed recall, pick another random unrevealed card
        if (!targetSecondCard || Math.random() > 0.85) {
          const availableSecond = unrevealedCards.filter(c => c.id !== firstCardId);
          if (availableSecond.length > 0) {
            targetSecondCard = availableSecond[Math.floor(Math.random() * availableSecond.length)];
          }
        }

        if (targetSecondCard) {
          soundEffects.playMemoryCardFlip(targetSecondCard.index);
          soundEffects.playMemoryItemSound(targetSecondCard.soundType, targetSecondCard.soundPitch);

          const updatedCards = cards.map(c => 
            (c.id === targetSecondCard!.id || c.id === firstCardId) ? { ...c, isFlipped: true } : c
          );
          const roomRef = doc(db, 'rooms', room.id);

          await updateDoc(roomRef, {
            'memoryGameState.cards': updatedCards,
            'memoryGameState.selectedCardIds': [firstCardId, targetSecondCard.id],
            'memoryGameState.stage': 'evaluating',
            'memoryGameState.lastActionSummary': `🤖 ${getPlayerName(currentActiveId)} 2. kartı açtı: ${targetSecondCard.name}`
          });

          // Evaluate the bot's pair
          evaluatePair(firstCard, targetSecondCard, currentActiveId);
        }
      }
    }, 1400);

    return () => {
      if (botTurnTimeoutRef.current) {
        clearTimeout(botTurnTimeoutRef.current);
      }
    };
  }, [isHost, stage, activePlayerId, memoryState, evaluatePair, getPlayerName, room.id, room.botIds]);

  // 6. Sound Sequence Mode (Simon Melodi Zinciri) Handlers & Replay Joker
  const handleReplayMelody = async () => {
    if (!memoryState || memoryState.mode !== 'sound_sequence' || stage !== 'sequence_input') return;
    if (activePlayerId !== user.uid) {
      announce('Şu anda senin sıran değil!', 'polite');
      return;
    }

    const myPlayer = memoryState.players[user.uid];
    const currentReplays = myPlayer?.replaysLeft ?? 2;
    if (currentReplays <= 0) {
      soundEffects.playSequenceFail();
      announce('Tekrar dinleme joker hakkınız kalmadı!', 'assertive');
      return;
    }

    soundEffects.playTone(600, 'sine', 0.15, 0.4);
    triggerHaptic('medium');

    const updatedPlayer: MemoryPlayerState = {
      ...myPlayer,
      replaysLeft: currentReplays - 1
    };

    const roomRef = doc(db, 'rooms', room.id);
    const logMsg = `🎧 ${user.displayName || 'Oyuncu'} "Melodiyi Tekrar Dinle" jokerini kullandı (${currentReplays - 1} hakkı kaldı).`;

    await updateDoc(roomRef, {
      'memoryGameState.stage': 'sequence_playback',
      'memoryGameState.currentSequenceStep': 0,
      [`memoryGameState.players.${user.uid}`]: updatedPlayer,
      'memoryGameState.logs': [logMsg, ...memoryState.logs].slice(0, 30),
      'memoryGameState.lastActionSummary': `${user.displayName || 'Oyuncu'} melodiyi tekrar dinliyor...`
    });

    announce(`Melodi tekrar çalınıyor. Kalan joker hakkınız: ${currentReplays - 1}`, 'assertive');
  };

  const handleSequencePadClick = async (padIndex: number) => {
    if (!memoryState || memoryState.mode !== 'sound_sequence' || stage !== 'sequence_input') return;
    if (activePlayerId !== user.uid) return;
    if (myPlayerState?.isEliminated || (myPlayerState?.lives ?? 3) <= 0) {
      announce('Tüm canlarınız tükendiği için elendiniz!', 'assertive');
      return;
    }

    const sequence = memoryState.sequence || [];
    const step = memoryState.currentSequenceStep || 0;
    const expectedPad = sequence[step];
    const palette = memoryState.sequencePalette || 'piano';
    const totalPads = memoryState.sequencePadCount || 4;

    triggerHaptic('medium');
    soundEffects.playSequencePad(padIndex, palette, totalPads);
    setSequencePlayingIndex(padIndex);
    setTimeout(() => setSequencePlayingIndex(null), 280);

    const roomRef = doc(db, 'rooms', room.id);

    if (padIndex === expectedPad) {
      // Correct note played in sequence!
      const nextStep = step + 1;

      if (nextStep >= sequence.length) {
        // Player completed current sequence! Now they ADD 1 NEW NOTE to the chain!
        const newRandomNote = Math.floor(Math.random() * totalPads);
        const updatedSequence = [...sequence, newRandomNote];
        soundEffects.playSequenceLevelUp();

        const playerState = memoryState.players[user.uid];
        const newCombo = (playerState?.comboCount || 0) + 1;
        const comboBonus = Math.round(sequence.length * 100 * (1 + newCombo * 0.25));

        const updatedPlayer: MemoryPlayerState = {
          ...playerState,
          score: (playerState?.score || 0) + comboBonus,
          matchesCount: (playerState?.matchesCount || 0) + 1,
          comboCount: newCombo
        };

        // Determine next active player (skipping eliminated players)
        const turnOrder = memoryState.turnOrder || [];
        const nonEliminated = turnOrder.filter(id => !memoryState.players[id]?.isEliminated);
        const currentIdx = nonEliminated.indexOf(user.uid);
        const nextPlayerId = nonEliminated.length > 0 
          ? nonEliminated[(currentIdx + 1) % nonEliminated.length] 
          : user.uid;

        const dynamicSpeedMs = Math.max(260, 620 - (updatedSequence.length * 24));
        const logMsg = `🎵 ${user.displayName || 'Oyuncu'} ${sequence.length} notalık melodiyi hatasız çaldı (+${comboBonus} Puan, ${newCombo} Seri) ve zincire yeni bir nota ekledi! Sıra ${getPlayerName(nextPlayerId)}'de.`;

        await updateDoc(roomRef, {
          'memoryGameState.sequence': updatedSequence,
          'memoryGameState.currentSequenceStep': 0,
          'memoryGameState.stage': 'sequence_playback',
          'memoryGameState.activePlayerId': nextPlayerId,
          'memoryGameState.sequenceSpeedMs': dynamicSpeedMs,
          [`memoryGameState.players.${user.uid}`]: updatedPlayer,
          'memoryGameState.logs': [logMsg, ...memoryState.logs].slice(0, 30),
          'memoryGameState.lastActionSummary': `Melodi uzatıldı (${updatedSequence.length} Nota). Sıra ${getPlayerName(nextPlayerId)}'de.`
        });

        announce(`Harika ritim! ${sequence.length} nota tamamlandı. Artı ${comboBonus} puan! Zincir ${updatedSequence.length} notaya çıktı. Sıra ${getPlayerName(nextPlayerId)} oyuncusunda.`, 'assertive');
      } else {
        // Sequence continues
        await updateDoc(roomRef, {
          'memoryGameState.currentSequenceStep': nextStep
        });
      }
    } else {
      // WRONG NOTE! Player lost a life
      soundEffects.playSequenceFail();
      triggerHaptic('heavy');

      const playerState = memoryState.players[user.uid];
      const remainingLives = Math.max(0, (playerState?.lives ?? 3) - 1);
      const isEliminated = remainingLives === 0;

      const updatedPlayer: MemoryPlayerState = {
        ...playerState,
        lives: remainingLives,
        comboCount: 0,
        isEliminated
      };

      const turnOrder = memoryState.turnOrder || [];
      const nonEliminated = turnOrder.filter(id => id === user.uid ? !isEliminated : !memoryState.players[id]?.isEliminated);

      // Check Game Over conditions:
      // 1. Single player mode: if the player runs out of 3 lives (isEliminated), game over immediately!
      // 2. Multiplayer mode: if only 1 (or 0) survivor remains alive, game over immediately!
      const shouldFinishGame = (turnOrder.length <= 1 && isEliminated) || (nonEliminated.length <= 1 && turnOrder.length > 1) || (nonEliminated.length === 0);

      if (shouldFinishGame) {
        // Game Finished!
        const allPlayerList = Object.values({
          ...memoryState.players,
          [user.uid]: updatedPlayer
        }) as MemoryPlayerState[];
        
        // In multiplayer, prioritize non-eliminated survivor, else highest score
        allPlayerList.sort((a, b) => b.score - a.score);
        const survivor = allPlayerList.find(p => !p.isEliminated);
        const winner = survivor || allPlayerList[0];

        soundEffects.playSuccess();

        const endMsg = turnOrder.length <= 1
          ? `💥 3 Canınız tükendi! Oyun Bitti. Toplam Skorunuz: ${updatedPlayer.score} Puan (${sequence.length} Notalık Zincir).`
          : `🏆 Oyun bitti! ${isEliminated ? `${user.displayName || 'Oyuncu'} elendi.` : ''} Kazanan: ${winner?.displayName || 'Şampiyon'} (${winner?.score || 0} Puan)`;

        await updateDoc(roomRef, {
          [`memoryGameState.players.${user.uid}`]: updatedPlayer,
          'memoryGameState.stage': 'game_finished',
          'memoryGameState.winnerId': winner?.id || user.uid,
          'memoryGameState.winnerName': winner?.displayName || user.displayName || 'Şampiyon',
          'memoryGameState.winnerScore': winner?.score || 0,
          'memoryGameState.logs': [endMsg, ...memoryState.logs].slice(0, 30),
          'memoryGameState.lastActionSummary': turnOrder.length <= 1 ? `Oyun Bitti! Skorunuz: ${updatedPlayer.score} Puan` : `Oyun tamamlandı! Kazanan: ${winner?.displayName}`
        });

        if (turnOrder.length <= 1) {
          announce(`Oyun bitti! 3 canınız tükendi. Toplam Skorunuz: ${updatedPlayer.score} puan.`, 'assertive', true);
        } else {
          announce(`Oyun bitti! Kazanan: ${winner?.displayName}, Toplam Puan: ${winner?.score}`, 'assertive', true);
        }
        return;
      }

      // Multiplayer continue with next surviving player
      const nextPlayerId = nonEliminated.length > 0
        ? (isEliminated ? nonEliminated[0] : nonEliminated[((nonEliminated.indexOf(user.uid) + 1) % nonEliminated.length)])
        : user.uid;

      const logMsg = `💥 ${user.displayName || 'Oyuncu'} yanlış notaya bastı! (${remainingLives} Can kaldı${isEliminated ? ' - Elendi' : ''}). Sıra ${getPlayerName(nextPlayerId)}'de.`;

      await updateDoc(roomRef, {
        [`memoryGameState.players.${user.uid}`]: updatedPlayer,
        'memoryGameState.currentSequenceStep': 0,
        'memoryGameState.activePlayerId': nextPlayerId,
        'memoryGameState.stage': 'sequence_playback',
        'memoryGameState.logs': [logMsg, ...memoryState.logs].slice(0, 30),
        'memoryGameState.lastActionSummary': `${user.displayName || 'Oyuncu'} hata yaptı (${remainingLives} Can kaldı). Sıra ${getPlayerName(nextPlayerId)}'de.`
      });

      announce(`Hatalı nota! ${remainingLives > 0 ? `${remainingLives} canınız kaldı.` : 'Tüm canlarınız bitti ve elendiniz.'} Sıra ${getPlayerName(nextPlayerId)} oyuncusunda.`, 'assertive');
    }
  };

  // Playback sound sequence when in playback stage (with dynamic tempo speed)
  useEffect(() => {
    if (stage !== 'sequence_playback' || !memoryState?.sequence) return;

    const sequence = memoryState.sequence;
    const palette = memoryState.sequencePalette || 'piano';
    const totalPads = memoryState.sequencePadCount || 4;
    // Dynamic tempo: gets faster as chain increases
    const intervalMs = Math.max(250, 620 - (sequence.length * 24));
    const activeDurationMs = Math.max(150, Math.round(intervalMs * 0.55));
    let step = 0;

    const interval = setInterval(() => {
      if (step < sequence.length) {
        const padId = sequence[step];
        soundEffects.playSequencePad(padId, palette, totalPads);
        setSequencePlayingIndex(padId);
        setTimeout(() => setSequencePlayingIndex(null), activeDurationMs);
        step++;
      } else {
        clearInterval(interval);
        if (isHost) {
          const roomRef = doc(db, 'rooms', room.id);
          updateDoc(roomRef, {
            'memoryGameState.stage': 'sequence_input',
            'memoryGameState.sequenceSpeedMs': intervalMs
          });
        }
      }
    }, intervalMs);

    return () => clearInterval(interval);
  }, [stage, memoryState?.sequence, memoryState?.sequencePalette, memoryState?.sequencePadCount, isHost, room.id]);

  // Bot AI Turn Automation in Sound Sequence Mode
  useEffect(() => {
    if (!isHost || !memoryState || memoryState.mode !== 'sound_sequence' || stage !== 'sequence_input') return;

    const activeId = memoryState.activePlayerId;
    const isBot = room.botIds?.includes(activeId || '');
    if (!isBot || !activeId) return;

    const sequence = memoryState.sequence || [];
    const palette = memoryState.sequencePalette || 'piano';
    const totalPads = memoryState.sequencePadCount || 4;
    const stepInterval = Math.max(280, 600 - (sequence.length * 20));

    setIsBotThinking(true);

    const botTimer = setTimeout(async () => {
      setIsBotThinking(false);

      // Bot plays note-by-note with 88% accuracy
      const willMakeMistake = Math.random() < 0.12 && sequence.length > 3;

      if (!willMakeMistake) {
        // Bot plays correct sequence and adds 1 new note!
        const newRandomNote = Math.floor(Math.random() * totalPads);
        const updatedSequence = [...sequence, newRandomNote];
        soundEffects.playSequenceLevelUp();

        const botState = memoryState.players[activeId];
        const updatedBot: MemoryPlayerState = {
          ...botState,
          score: (botState?.score || 0) + (sequence.length * 100),
          matchesCount: (botState?.matchesCount || 0) + 1
        };

        const turnOrder = memoryState.turnOrder || [];
        const nonEliminated = turnOrder.filter(id => !memoryState.players[id]?.isEliminated);
        const currentIdx = nonEliminated.indexOf(activeId);
        const nextPlayerId = nonEliminated.length > 0 
          ? nonEliminated[(currentIdx + 1) % nonEliminated.length] 
          : activeId;

        const logMsg = `🤖 ${getPlayerName(activeId)} melodiyi hatasız tekrarladı ve 1 nota ekledi! Sıra ${getPlayerName(nextPlayerId)}'de.`;

        const roomRef = doc(db, 'rooms', room.id);
        await updateDoc(roomRef, {
          'memoryGameState.sequence': updatedSequence,
          'memoryGameState.currentSequenceStep': 0,
          'memoryGameState.stage': 'sequence_playback',
          'memoryGameState.activePlayerId': nextPlayerId,
          [`memoryGameState.players.${activeId}`]: updatedBot,
          'memoryGameState.logs': [logMsg, ...memoryState.logs].slice(0, 30),
          'memoryGameState.lastActionSummary': `🤖 ${getPlayerName(activeId)} melodiyi uzattı (${updatedSequence.length} Nota).`
        });
      } else {
        // Bot makes a mistake
        soundEffects.playSequenceFail();
        const botState = memoryState.players[activeId];
        const remainingLives = Math.max(0, (botState?.lives ?? 3) - 1);
        const isEliminated = remainingLives === 0;

        const updatedBot: MemoryPlayerState = {
          ...botState,
          lives: remainingLives,
          isEliminated
        };

        const turnOrder = memoryState.turnOrder || [];
        const nonEliminated = turnOrder.filter(id => id === activeId ? !isEliminated : !memoryState.players[id]?.isEliminated);

        const shouldFinishGame = (turnOrder.length <= 1 && isEliminated) || (nonEliminated.length <= 1 && turnOrder.length > 1) || (nonEliminated.length === 0);
        const roomRef = doc(db, 'rooms', room.id);

        if (shouldFinishGame) {
          const allPlayerList = Object.values({
            ...memoryState.players,
            [activeId]: updatedBot
          }) as MemoryPlayerState[];
          
          allPlayerList.sort((a, b) => b.score - a.score);
          const survivor = allPlayerList.find(p => !p.isEliminated);
          const winner = survivor || allPlayerList[0];

          soundEffects.playSuccess();

          const endMsg = `🏆 Oyun bitti! 🤖 ${getPlayerName(activeId)} elendi. Kazanan: ${winner?.displayName || 'Şampiyon'} (${winner?.score || 0} Puan)`;

          await updateDoc(roomRef, {
            [`memoryGameState.players.${activeId}`]: updatedBot,
            'memoryGameState.stage': 'game_finished',
            'memoryGameState.winnerId': winner?.id || activeId,
            'memoryGameState.winnerName': winner?.displayName || 'Şampiyon',
            'memoryGameState.winnerScore': winner?.score || 0,
            'memoryGameState.logs': [endMsg, ...memoryState.logs].slice(0, 30),
            'memoryGameState.lastActionSummary': `Oyun tamamlandı! Kazanan: ${winner?.displayName}`
          });

          announce(`Oyun bitti! Kazanan: ${winner?.displayName}, Toplam Puan: ${winner?.score}`, 'assertive', true);
          return;
        }

        const nextPlayerId = nonEliminated.length > 0
          ? (isEliminated ? nonEliminated[0] : nonEliminated[((nonEliminated.indexOf(activeId) + 1) % nonEliminated.length)])
          : activeId;

        const logMsg = `💥 🤖 ${getPlayerName(activeId)} ritmi kaçırdı! (${remainingLives} Can kaldı${isEliminated ? ' - Elendi' : ''}). Sıra ${getPlayerName(nextPlayerId)}'de.`;

        await updateDoc(roomRef, {
          [`memoryGameState.players.${activeId}`]: updatedBot,
          'memoryGameState.currentSequenceStep': 0,
          'memoryGameState.activePlayerId': nextPlayerId,
          'memoryGameState.stage': 'sequence_playback',
          'memoryGameState.logs': [logMsg, ...memoryState.logs].slice(0, 30),
          'memoryGameState.lastActionSummary': `🤖 ${getPlayerName(activeId)} hata yaptı. Sıra ${getPlayerName(nextPlayerId)}'de.`
        });
      }
    }, 1200 + (sequence.length * stepInterval * 0.5));

    return () => clearTimeout(botTimer);
  }, [isHost, memoryState, stage, room.botIds, getPlayerName, room.id]);

  // 7. Full Accessible Keyboard Navigation (Arrow Keys for Grid/Pads, 1-6 Keys, M for Replay Joker, Escape for Modal)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    // If modal is open, let Escape close it
    if (showRulesModal) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowRulesModal(false);
      }
      return;
    }

    if (stage === 'game_finished') return;

    // Sequence Mode hotkeys & arrow navigation
    if (memoryState?.mode === 'sound_sequence') {
      const totalPads = memoryState.sequencePadCount || 4;
      const cols = totalPads === 6 ? 3 : 2;

      if (e.key >= '1' && e.key <= '6') {
        e.preventDefault();
        const padIndex = Number(e.key) - 1;
        if (padIndex < totalPads) {
          focusPadByIndex(padIndex);
          handleSequencePadClick(padIndex);
        }
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleReplayMelody();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = (focusedPadIndex + 1) % totalPads;
        focusPadByIndex(next);
        soundEffects.playTone(500, 'sine', 0.04, 0.1);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = (focusedPadIndex - 1 + totalPads) % totalPads;
        focusPadByIndex(next);
        soundEffects.playTone(500, 'sine', 0.04, 0.1);
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = (focusedPadIndex + cols) % totalPads;
        focusPadByIndex(next);
        soundEffects.playTone(450, 'sine', 0.04, 0.1);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        const next = (focusedPadIndex - cols + totalPads) % totalPads;
        focusPadByIndex(next);
        soundEffects.playTone(550, 'sine', 0.04, 0.1);
        return;
      }
      if (e.key === 'Home') {
        e.preventDefault();
        focusPadByIndex(0);
        soundEffects.playTone(600, 'sine', 0.04, 0.1);
        return;
      }
      if (e.key === 'End') {
        e.preventDefault();
        focusPadByIndex(totalPads - 1);
        soundEffects.playTone(400, 'sine', 0.04, 0.1);
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (stage === 'sequence_input' && isMyTurn) {
          handleSequencePadClick(focusedPadIndex);
        } else if (!isMyTurn) {
          soundEffects.playBuzzer();
          announce('Şu anda senin sıran değil!', 'polite');
        }
        return;
      }
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        const scoreTexts = (Object.values(players) as MemoryPlayerState[])
          .map(p => `${p.displayName}: ${p.score} Puan, ${p.lives ?? 3} Can`)
          .join(', ');
        announce(`Ritim Puanları: ${scoreTexts}`, 'assertive', true);
        return;
      }
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        announce(`Şu anda sıra ${getPlayerName(activePlayerId || '')} oyuncusunda.`, 'assertive', true);
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        announce(`Ritim Özeti: Toplam zincir ${memoryState.sequence?.length || 1} nota. Kalan canın: ${myPlayerState?.lives ?? 3}, Kalan tekrar jokeri: ${myPlayerState?.replaysLeft ?? 2}`, 'assertive', true);
        return;
      }
      if (e.key === 'h' || e.key === 'H' || e.key === '?') {
        e.preventDefault();
        announce('Ritim Oyunu Kısayolları: 1-6 tuşları veya Ok Tuşları ile pedleri seçin, Boşluk veya Enter ile çalın. M tuşu melodiyi baştan dinletir. S tuşu puanları, R tuşu can durumunu söyler.', 'assertive', true);
        return;
      }
    }

    // Classic Pairs Mode Keyboard Navigation
    if (cards.length === 0) return;

    const cols = memoryState?.gridSize === '6x4' ? 6 : 4;
    const total = cards.length;

    switch (e.key) {
      case 'ArrowRight': {
        e.preventDefault();
        const next = (focusedCardIndex + 1) % total;
        focusCardByIndex(next);
        soundEffects.playTone(500, 'sine', 0.04, 0.1);
        break;
      }
      case 'ArrowLeft': {
        e.preventDefault();
        const next = (focusedCardIndex - 1 + total) % total;
        focusCardByIndex(next);
        soundEffects.playTone(500, 'sine', 0.04, 0.1);
        break;
      }
      case 'ArrowDown': {
        e.preventDefault();
        const next = (focusedCardIndex + cols) % total;
        focusCardByIndex(next);
        soundEffects.playTone(450, 'sine', 0.04, 0.1);
        break;
      }
      case 'ArrowUp': {
        e.preventDefault();
        const next = (focusedCardIndex - cols + total) % total;
        focusCardByIndex(next);
        soundEffects.playTone(550, 'sine', 0.04, 0.1);
        break;
      }
      case 'Home': {
        e.preventDefault();
        focusCardByIndex(0);
        soundEffects.playTone(600, 'sine', 0.04, 0.1);
        break;
      }
      case 'End': {
        e.preventDefault();
        focusCardByIndex(total - 1);
        soundEffects.playTone(400, 'sine', 0.04, 0.1);
        break;
      }
      case 'c':
      case 'C': {
        e.preventDefault();
        const currentCard = cards[focusedCardIndex];
        if (currentCard) {
          const cardStatus = currentCard.isMatched
            ? `Kart ${focusedCardIndex + 1}: Eşleşti, ${currentCard.name}`
            : currentCard.isFlipped
            ? `Kart ${focusedCardIndex + 1}: Açık, ${currentCard.name}`
            : `Kart ${focusedCardIndex + 1}: Kapalı`;
          announce(cardStatus, 'assertive', true);
        }
        break;
      }
      case 'h':
      case 'H':
      case '?': {
        e.preventDefault();
        announce('Klavye Kısayolları: Ok tuşları ile kartları gezin, Boşluk veya Enter ile kartı açın. S tuşu skorları, T tuşu sırayı, R tuşu kalan kartları, C tuşu seçili kartı okur.', 'assertive', true);
        break;
      }
      case 'Enter':
      case ' ': {
        e.preventDefault();
        const currentCard = cards[focusedCardIndex];
        if (currentCard) {
          if (currentCard.isMatched || !isMyTurn || stage === 'evaluating') {
            if (!isMyTurn) {
              soundEffects.playBuzzer();
              announce('Şu anda senin sıran değil!', 'polite');
            }
            return;
          }
          handleCardClick(currentCard);
        }
        break;
      }
      case 's':
      case 'S':
        // Announce scores
        e.preventDefault();
        const scoreTexts = (Object.values(players) as MemoryPlayerState[])
          .map(p => `${p.displayName}: ${p.score} Puan`)
          .join(', ');
        announce(`Skor Tablosu: ${scoreTexts}`, 'assertive', true);
        break;
      case 't':
      case 'T':
        // Announce turn
        e.preventDefault();
        announce(`Şu anda sıra ${getPlayerName(activePlayerId || '')} oyuncusunda.`, 'assertive', true);
        break;
      case 'r':
      case 'R':
        // Announce board summary
        e.preventDefault();
        const matchedCount = cards.filter(c => c.isMatched).length / 2;
        const totalPairs = cards.length / 2;
        announce(`Masa Özeti: Toplam ${totalPairs} çiftten ${matchedCount} çift bulundu. ${totalPairs - matchedCount} çift kaldı.`, 'assertive', true);
        break;
    }
  };

  // Grid column CSS calculation
  const gridColClass = memoryState?.gridSize === '6x4' 
    ? 'grid-cols-4 sm:grid-cols-6' 
    : 'grid-cols-3 sm:grid-cols-4';

  return (
    <div 
      className="max-w-4xl mx-auto p-2 sm:p-3 space-y-2 sm:space-y-3 outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Hafıza Oyunu Masası. Klavye ok tuşları ile kartlar arasında gezinebilir, Boşluk veya Enter ile kart açabilirsiniz."
    >
      {/* Header Bar */}
      <div className="bg-neutral-900/90 border border-purple-500/30 rounded-2xl p-2.5 sm:p-3.5 shadow-xl backdrop-blur-md relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/40 flex items-center justify-center shadow-md shrink-0">
              <Brain size={20} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="text-base sm:text-lg font-black text-white tracking-tight">Hafıza & Ses Düellosu</h1>
                <span className="px-2 py-0.2 rounded-full text-[10px] sm:text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {memoryState?.mode === 'sound_sequence' ? 'Ritim Zinciri' : MEMORY_THEMES[memoryState?.theme || 'music']?.name}
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 line-clamp-1">
                {memoryState?.lastActionSummary || 'Eşleşen ses ve sembolleri aklında tut, rakiplerini alt et!'}
              </p>
            </div>
          </div>

          {/* Quick Voice / Controls Switcher & Help */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setShowRulesModal(true)}
              className="p-2 rounded-xl border bg-neutral-800 border-white/10 text-neutral-300 hover:text-white flex items-center gap-1.5 text-xs font-bold transition-all"
              title="Oyun Kuralları ve Tuş Kılavuzu"
              aria-label="Oyun Kuralları ve Tuş Kılavuzunu Görüntüle"
            >
              <HelpCircle size={15} className="text-amber-400" />
              <span className="hidden sm:inline text-xs">Kurallar</span>
            </button>

            {isHost && stage !== 'waiting' && (
              <button
                type="button"
                onClick={handleResetToLobby}
                className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-white/10 text-neutral-300 hover:text-white text-xs font-bold flex items-center gap-1 transition-all"
                title="Lobiye Dön ve Ayarları Değiştir"
              >
                <Settings size={14} />
                <span className="hidden sm:inline text-xs">Lobi</span>
              </button>
            )}

            {isHost && stage === 'game_finished' && (
              <button
                type="button"
                onClick={handleStartGame}
                className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black flex items-center gap-1 shadow-md shadow-purple-900/40 transition-all active:scale-95"
              >
                <RotateCcw size={14} />
                <span>Tekrar Oyna</span>
              </button>
            )}
          </div>
        </div>

        {/* Turn Status Banner */}
        {stage !== 'waiting' && stage !== 'game_finished' && (
          <div className={`mt-2 p-2 sm:p-2.5 rounded-xl border flex items-center justify-between transition-all ${
            isMyTurn 
              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 animate-pulse' 
              : 'bg-neutral-800/80 border-white/10 text-neutral-300'
          }`}>
            <div className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${isMyTurn ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`} />
              <span className="text-xs sm:text-sm font-black">
                {isMyTurn ? '🎯 Sıra Sende! Bir kart aç.' : `⏳ Sıra: ${getPlayerName(activePlayerId || '')}`}
              </span>
              {isBotThinking && (
                <span className="text-[11px] text-purple-400 flex items-center gap-1">
                  <BotIcon size={12} className="animate-spin" /> Düşünüyor...
                </span>
              )}
            </div>

            {/* Quick hotkeys badge */}
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-neutral-400">
              <span className="px-1.5 py-0.2 rounded bg-neutral-900 border border-white/10 font-mono">Ok Tuşları: Gezin</span>
              <span className="px-1.5 py-0.2 rounded bg-neutral-900 border border-white/10 font-mono">Boşluk: Aç</span>
            </div>
          </div>
        )}
      </div>

      {/* Lobby / Setup Stage (Host Options) */}
      {stage === 'waiting' && (
        <div className="bg-neutral-900/90 border border-white/10 rounded-2xl p-3 sm:p-4 space-y-3.5 sm:space-y-4 shadow-xl">
          <div className="text-center max-w-md mx-auto space-y-1">
            <h2 className="text-base sm:text-lg font-black text-white">Yeni Hafıza Masası Kurulumu</h2>
            <p className="text-xs text-neutral-400">
              Sesli enstrümanlar, doğa sesleri, 8-bit atari efektleri veya ritim zinciri moduyla oynayın.
            </p>
          </div>

          {/* Game Mode Selector */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-black text-neutral-300 uppercase tracking-wider block">1. Oyun Modunu Belirleyin</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { 
                  mode: 'classic_pairs', 
                  label: 'Klasik Kart Eşleştirme', 
                  desc: 'Aynı ses ve semboldeki kart çiftlerini bulup hafızanızı yarıştırın.',
                  icon: <Brain size={18} /> 
                },
                { 
                  mode: 'sound_sequence', 
                  label: 'Ses & Ritim Zinciri (Simon)', 
                  desc: 'Hızlanan notaları dinleyin, tekrarlayın ve zincire yeni bir nota ekleyin!',
                  icon: <Music size={18} /> 
                }
              ].map(m => (
                <button
                  key={m.mode}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    soundEffects.playTone(600, 'sine', 0.08, 0.2);
                    setSelectedMode(m.mode as MemoryGameMode);
                  }}
                  className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                    selectedMode === m.mode
                      ? 'bg-purple-950/70 border-purple-500 border-2 ring-2 ring-purple-500/40 text-white shadow-lg'
                      : 'bg-neutral-800/60 border-white/5 text-neutral-400 hover:border-white/20'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${selectedMode === m.mode ? 'bg-purple-500/30 text-purple-300' : 'bg-neutral-700 text-neutral-400'}`}>
                    {m.icon}
                  </div>
                  <div className="flex-1">
                    <span className="text-xs sm:text-sm font-black block text-white">{m.label}</span>
                    <span className="text-[11px] text-neutral-400 mt-0.5 block">{m.desc}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Mode 1 Specific: Classic Pairs Settings */}
          {selectedMode === 'classic_pairs' && (
            <div className="space-y-3 pt-1 animate-in fade-in duration-200">
              {/* Theme Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-neutral-300 uppercase tracking-wider block">Kart Teması Seçin</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(Object.keys(MEMORY_THEMES) as MemoryTheme[]).map(themeKey => {
                    const tmpl = MEMORY_THEMES[themeKey];
                    const isSelected = selectedTheme === themeKey;
                    return (
                      <button
                        key={themeKey}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          soundEffects.playTone(600, 'sine', 0.1, 0.2);
                          setSelectedTheme(themeKey);
                        }}
                        className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                          isSelected 
                            ? `${tmpl.accentBg} ${tmpl.borderColor} border-2 ring-2 ring-purple-500/40 shadow-md` 
                            : 'bg-neutral-800/60 border-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-purple-500/20 text-purple-300' : 'bg-neutral-700 text-neutral-400'}`}>
                          {themeKey === 'music' && <Music size={16} />}
                          {themeKey === 'animals' && <PawPrint size={16} />}
                          {themeKey === 'vehicles' && <Rocket size={16} />}
                          {themeKey === 'nature' && <Sparkles size={16} />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className={`text-xs sm:text-sm font-black ${isSelected ? 'text-white' : 'text-neutral-200'}`}>
                              {tmpl.name}
                            </span>
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-neutral-900/60 text-neutral-300 border border-white/10 font-bold">
                              {tmpl.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-400 mt-0.5">{tmpl.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Grid Size */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-neutral-300 uppercase tracking-wider block">Masa Boyutu</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { size: '4x3', label: '12 Kart', sub: 'Hızlı (6 Çift)' },
                    { size: '4x4', label: '16 Kart', sub: 'Standart (8 Çift)' },
                    { size: '6x4', label: '24 Kart', sub: 'Usta (12 Çift)' }
                  ].map(item => (
                    <button
                      key={item.size}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setSelectedGridSize(item.size as MemoryGridSize);
                      }}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        selectedGridSize === item.size
                          ? 'bg-purple-950/60 border-purple-500 text-white shadow-md'
                          : 'bg-neutral-800/60 border-white/5 text-neutral-400'
                      }`}
                    >
                      <span className="text-xs font-black block">{item.label}</span>
                      <span className="text-[9px] text-neutral-400">{item.sub}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Mode 2 Specific: Sound Sequence Mode Settings */}
          {selectedMode === 'sound_sequence' && (
            <div className="space-y-3 pt-1 animate-in fade-in duration-200">
              {/* Sound Palette Selection */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black text-neutral-300 uppercase tracking-wider block">2. Ses Paketi Seçin</label>
                  <span className="text-[10px] text-purple-400 font-bold flex items-center gap-1">
                    <Headphones size={12} /> 3D Stereo Konumlandırma
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(Object.keys(SEQUENCE_PALETTES) as SequenceSoundPalette[]).map(palKey => {
                    const pal = SEQUENCE_PALETTES[palKey];
                    const isSelected = selectedSequencePalette === palKey;
                    return (
                      <button
                        key={palKey}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          setSelectedSequencePalette(palKey);
                          soundEffects.playSequencePad(0, palKey, selectedSequencePadCount);
                        }}
                        className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                          isSelected 
                            ? `${pal.accentBg} ${pal.borderColor} border-2 ring-2 ring-purple-500/40 shadow-md` 
                            : 'bg-neutral-800/60 border-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-purple-500/20 text-purple-300' : 'bg-neutral-700 text-neutral-400'}`}>
                          {pal.iconName === 'music' && <Music size={16} />}
                          {pal.iconName === 'drum' && <Drum size={16} />}
                          {pal.iconName === 'gamepad' && <Gamepad2 size={16} />}
                          {pal.iconName === 'sparkles' && <Sparkles size={16} />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className={`text-xs sm:text-sm font-black ${isSelected ? 'text-white' : 'text-neutral-200'}`}>
                              {pal.name}
                            </span>
                            <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-neutral-900/60 text-neutral-300 border border-white/10 font-bold">
                              {pal.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-400 mt-0.5">{pal.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pad Count / Difficulty */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-neutral-300 uppercase tracking-wider block">3. Ped Sayısı & Zorluk</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { count: 4, label: '4 Ped (Standart)', sub: '2x2 Izgara | Kısayol: 1-4 Tuşları' },
                    { count: 6, label: '6 Ped (Usta Modu)', sub: '3x2 Izgara | Kısayol: 1-6 Tuşları' }
                  ].map(item => (
                    <button
                      key={item.count}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setSelectedSequencePadCount(item.count as SequencePadCount);
                      }}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        selectedSequencePadCount === item.count
                          ? 'bg-purple-950/70 border-purple-500 text-white shadow-md'
                          : 'bg-neutral-800/60 border-white/5 text-neutral-400'
                      }`}
                    >
                      <span className="text-xs font-black block text-white">{item.label}</span>
                      <span className="text-[10px] text-neutral-400">{item.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Special Features Banner */}
              <div className="p-2.5 rounded-xl bg-purple-950/30 border border-purple-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px] text-purple-200">
                <div className="flex items-center gap-1.5">
                  <Zap size={14} className="text-amber-400" />
                  <span><strong>Hızlanan Ritim:</strong> Her yeni notada tempo artar!</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <RotateCcw size={14} className="text-sky-400" />
                  <span><strong>2x Joker:</strong> Her oyuncuya 2 adet "Melodiyi Tekrar Dinle" hakkı verilir.</span>
                </div>
              </div>
            </div>
          )}

          {/* Start Action */}
          {isHost ? (
            <button
              type="button"
              onClick={handleStartGame}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 active:scale-98 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-purple-950/50 transition-all"
            >
              <Play size={18} />
              <span>Oyunu Başlat ({room.players.length + (room.botIds?.length || 0)} Oyuncu)</span>
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-neutral-800 text-center text-neutral-400 text-xs">
              Masa yöneticisinin oyunu başlatması bekleniyor...
            </div>
          )}
        </div>
      )}

      {/* Main Game Stage: 1. Classic Pairs Matching Mode (Compact, Screen-Fitted Grid) */}
      {stage !== 'waiting' && memoryState?.mode === 'classic_pairs' && (
        <div className="space-y-2 sm:space-y-3">
          {/* Card Matrix Grid */}
          <div 
            id="memory-card-grid"
            ref={gridContainerRef}
            role="grid"
            aria-label="Hafıza kartları tablosu"
            className={`grid ${gridColClass} gap-1.5 sm:gap-2.5 p-2 sm:p-3 bg-neutral-900/90 rounded-2xl border border-white/10 shadow-xl backdrop-blur-md`}
          >
            {cards.map((card, idx) => {
              const isFlipped = card.isFlipped || card.isMatched;
              const isFocused = focusedCardIndex === idx;
              const isCardDisabled = card.isMatched || !isMyTurn || stage === 'evaluating';

              // Pure, clean accessible aria label
              const ariaText = card.isMatched
                ? `Kart ${idx + 1}, Eşleşti: ${card.name} (${getPlayerName(card.matchedBy || '')})`
                : isFlipped
                ? `Kart ${idx + 1}, Açık: ${card.name}${card.specialEffect === 'double_points' ? ' (2 Kat Puan Bonusu)' : ''}`
                : `Kart ${idx + 1}, Kapalı`;

              return (
                <button
                  id={`memory-card-btn-${idx}`}
                  key={card.id}
                  ref={(el) => { cardButtonRefs.current[idx] = el; }}
                  type="button"
                  role="gridcell"
                  tabIndex={focusedCardIndex === idx ? 0 : -1}
                  aria-disabled={isCardDisabled}
                  aria-selected={isFocused}
                  onClick={() => {
                    focusCardByIndex(idx);
                    if (isCardDisabled) {
                      if (!isMyTurn) {
                        soundEffects.playBuzzer();
                        announce('Şu anda senin sıran değil!', 'polite');
                      }
                      return;
                    }
                    handleCardClick(card);
                  }}
                  onFocus={() => {
                    setFocusedCardIndex(idx);
                    soundEffects.playTone(400, 'sine', 0.03, 0.08);
                  }}
                  className={`relative min-h-[3.6rem] sm:min-h-[4.5rem] md:min-h-[5.2rem] max-h-24 rounded-xl p-1 sm:p-1.5 flex flex-col items-center justify-center transition-all duration-200 transform ${
                    card.isMatched
                      ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 opacity-60 scale-95 cursor-default'
                      : isFlipped
                      ? 'bg-gradient-to-br from-purple-900/90 to-neutral-900 border-2 border-purple-400 text-white shadow-md shadow-purple-950/50 scale-100'
                      : 'bg-gradient-to-br from-neutral-800 to-neutral-900 hover:from-neutral-700 hover:to-neutral-800 border border-white/10 hover:border-purple-500/40 text-neutral-300 active:scale-95 shadow cursor-pointer'
                  } ${isFocused ? 'ring-4 ring-purple-400 ring-offset-2 ring-offset-neutral-950 z-10' : ''}`}
                  aria-label={ariaText}
                >
                  {isFlipped ? (
                    <div className="flex flex-col items-center justify-center text-center space-y-0.5 animate-in fade-in zoom-in duration-150 w-full px-0.5">
                      <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 shadow-inner shrink-0">
                        {card.category === 'music' && <Music size={15} />}
                        {card.category === 'animals' && <PawPrint size={15} />}
                        {card.category === 'vehicles' && <Rocket size={15} />}
                        {card.category === 'nature' && <Sparkles size={15} />}
                      </div>
                      <span className="text-[10px] sm:text-xs font-black truncate w-full text-white">
                        {card.name}
                      </span>
                      {card.specialEffect === 'double_points' && (
                        <span className="text-[8px] px-1 py-0.1 rounded bg-amber-500/30 text-amber-300 font-bold border border-amber-500/40">
                          2x
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center space-y-0.5">
                      <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-neutral-800 border border-white/5 flex items-center justify-center text-neutral-400 font-black text-xs font-mono">
                        {idx + 1}
                      </div>
                      <span className="text-[9px] font-bold text-neutral-500 hidden sm:inline">
                        Kapalı
                      </span>
                    </div>
                  )}

                  {/* Matched check badge */}
                  {card.isMatched && (
                    <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-black flex items-center justify-center font-bold text-[9px] shadow">
                      ✓
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Game Stage: 2. Sound Sequence (Simon Melodi Zinciri) Mode */}
      {stage !== 'waiting' && memoryState?.mode === 'sound_sequence' && (
        <div className="bg-neutral-900/90 border border-purple-500/30 rounded-2xl p-3 sm:p-4 space-y-3 sm:space-y-4 shadow-xl backdrop-blur-md">
          {/* Status Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="px-2.5 py-1 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold flex items-center gap-1.5">
                <Music size={13} />
                <span>{SEQUENCE_PALETTES[memoryState.sequencePalette || 'piano']?.name || 'Piyano'}</span>
              </div>
              <div className="px-2 py-1 rounded-xl bg-neutral-800 border border-white/10 text-neutral-300 text-[11px] font-mono flex items-center gap-1">
                <Zap size={12} className="text-amber-400" />
                <span>{memoryState.sequenceSpeedMs ? `${memoryState.sequenceSpeedMs}ms` : 'Hızlı'}</span>
              </div>
            </div>

            {/* Replay Melody Joker Button */}
            <button
              type="button"
              onClick={handleReplayMelody}
              disabled={stage !== 'sequence_input' || !isMyTurn || (myPlayerState?.replaysLeft ?? 2) <= 0}
              className={`px-3 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1.5 transition-all shadow-md ${
                stage === 'sequence_input' && isMyTurn && (myPlayerState?.replaysLeft ?? 2) > 0
                  ? 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white border-sky-400/50 active:scale-95 animate-pulse'
                  : 'bg-neutral-800/80 border-white/5 text-neutral-500 cursor-not-allowed'
              }`}
              title="Melodiyi Tekrar Dinle Jokeri (Kısayol: M Tuşu)"
              aria-label={`Melodiyi Tekrar Dinle Jokeri, Kalan hak: ${myPlayerState?.replaysLeft ?? 2}, Kısayol: M`}
            >
              <RotateCcw size={14} className={isMyTurn ? 'animate-spin-slow' : ''} />
              <span>Tekrar Dinle ({myPlayerState?.replaysLeft ?? 2} Joker) [M]</span>
            </button>
          </div>

          {/* Eliminated Player Notification Banner */}
          {myPlayerState?.isEliminated && (
            <div className="p-3 rounded-xl bg-rose-950/80 border-2 border-rose-500/50 text-center space-y-1 shadow-lg animate-pulse">
              <div className="flex items-center justify-center gap-1.5 text-rose-400 font-black text-xs sm:text-sm">
                <AlertCircle size={16} />
                <span>3 Canınız Tükendi ve Elendiniz!</span>
              </div>
              <p className="text-[11px] text-rose-200/80">
                Toplam Skorunuz: <span className="font-bold text-white">{myPlayerState.score} Puan</span>. Diğer oyuncuların ritim mücadelesini izliyorsunuz.
              </p>
            </div>
          )}

          <div className="text-center space-y-0.5">
            <h2 className="text-sm sm:text-base font-black text-white">
              {stage === 'sequence_playback' ? '🎧 Melodiyi Dinle ve Aklında Tut!' : '🎹 Şimdi Sıra Sende! Melodiyi Aynen Çal:'}
            </h2>
            <p className="text-[11px] text-neutral-400">
              Mevcut Zincir: <span className="font-bold text-purple-400">{memoryState.sequence?.length || 1} Nota</span> | İlerleme: {memoryState.currentSequenceStep || 0} / {memoryState.sequence?.length || 1}
            </p>
          </div>

          {/* Interactive Musical Pads (4 or 6 Pads Grid) */}
          {(() => {
            const pal = memoryState.sequencePalette || 'piano';
            const count = (memoryState.sequencePadCount || 4) as SequencePadCount;
            const padSet = (SEQUENCE_PAD_SETS[pal] && SEQUENCE_PAD_SETS[pal][count]) 
              ? SEQUENCE_PAD_SETS[pal][count] 
              : SEQUENCE_PAD_SETS.piano[4];
            const is6Pads = count === 6;

            return (
              <div 
                role="group"
                aria-label={`Ritim Pedleri Grubu (${count} Ped). 1-${count} tuşları veya Ok Tuşları ile gezinip Boşluk veya Enter ile çalabilirsiniz.`}
                className={`grid gap-2.5 mx-auto ${is6Pads ? 'grid-cols-3 max-w-md' : 'grid-cols-2 max-w-sm'}`}
              >
                {padSet.map(pad => {
                  const isPlaying = sequencePlayingIndex === pad.id;
                  const isFocused = focusedPadIndex === pad.id;
                  const isPadDisabled = stage !== 'sequence_input' || !isMyTurn || myPlayerState?.isEliminated || (myPlayerState?.lives ?? 3) <= 0;
                  return (
                    <button
                      key={pad.id}
                      ref={(el) => { padButtonRefs.current[pad.id] = el; }}
                      type="button"
                      tabIndex={focusedPadIndex === pad.id ? 0 : -1}
                      role="button"
                      aria-roledescription="ritim pedi"
                      aria-keyshortcuts={pad.key}
                      aria-selected={isFocused}
                      aria-disabled={isPadDisabled}
                      onClick={() => {
                        focusPadByIndex(pad.id);
                        handleSequencePadClick(pad.id);
                      }}
                      onFocus={() => {
                        setFocusedPadIndex(pad.id);
                      }}
                      disabled={isPadDisabled}
                      className={`aspect-square max-h-24 sm:max-h-28 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 text-white font-black transition-all duration-150 transform active:scale-95 shadow-lg focus:outline-none ${
                        isPlaying 
                          ? pad.activeColor 
                          : isPadDisabled
                          ? `${pad.color} ${pad.border} opacity-50 cursor-not-allowed`
                          : `${pad.color} ${pad.border} opacity-90 hover:opacity-100 hover:scale-102`
                      } ${isFocused ? 'ring-4 ring-white ring-offset-2 ring-offset-neutral-950 z-10' : ''}`}
                      aria-label={`${pad.name}, Tuş: ${pad.key}, Ses: ${pad.soundLabel}`}
                    >
                      <span className="text-lg sm:text-2xl font-black">{pad.note}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-black/30 backdrop-blur-sm">
                        Tuş: {pad.key}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })()}

          {/* Players Status / Lives / Replays / Scores Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
            {(Object.values(players) as MemoryPlayerState[]).map(p => {
              const isActive = activePlayerId === p.id;
              return (
                <div 
                  key={p.id} 
                  className={`p-2 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                    isActive 
                      ? 'bg-purple-950/60 border-purple-500/50 shadow-md ring-1 ring-purple-500/30' 
                      : 'bg-neutral-800/70 border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs font-black text-white truncate">{p.displayName}</span>
                    {isActive && <span className="text-[9px] px-1 py-0.2 rounded bg-purple-500 text-black font-bold">Sırada</span>}
                  </div>
                  
                  <div className="flex items-center gap-2 shrink-0 text-xs">
                    {/* Lives */}
                    <div className="flex items-center text-rose-500" title={`${p.lives ?? 3} Can`}>
                      {Array.from({ length: 3 }).map((_, i) => (
                        <span key={i} className={`text-[11px] ${i < (p.lives ?? 3) ? 'opacity-100' : 'opacity-20'}`}>
                          ❤️
                        </span>
                      ))}
                    </div>

                    {/* Jokers */}
                    <span className="text-[10px] text-sky-400 font-mono" title={`${p.replaysLeft ?? 2} Tekrar Jokeri`}>
                      🎧{p.replaysLeft ?? 2}
                    </span>

                    {/* Score */}
                    <span className="text-xs font-black text-amber-400 font-mono">
                      {p.score}P
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Game Finished Victory Screen */}
      {stage === 'game_finished' && (
        <div className="bg-gradient-to-b from-purple-950/80 to-neutral-900 border-2 border-purple-500/40 rounded-2xl p-4 sm:p-6 text-center space-y-4 shadow-xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center shadow-lg animate-bounce">
            <Trophy size={32} />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-white">Hafıza Şampiyonu Belli Oldu!</h2>
            <p className="text-xs sm:text-sm font-bold text-amber-400">
              🏆 {memoryState?.winnerName} toplam {memoryState?.winnerScore} Puan ile oyunu kazandı!
            </p>
          </div>

          {/* Full Final Scoreboard */}
          <div className="max-w-md mx-auto bg-neutral-900/90 rounded-xl border border-white/10 p-3 space-y-1.5">
            <h3 className="text-[11px] font-black text-neutral-400 uppercase tracking-wider text-left">Nihai Puan Durumu</h3>
            {(Object.values(players) as MemoryPlayerState[])
              .sort((a, b) => b.score - a.score)
              .map((p, idx) => (
                <div 
                  key={p.id} 
                  className={`flex items-center justify-between p-2 rounded-lg text-xs font-bold ${
                    idx === 0 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-neutral-800 text-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-neutral-400">#{idx + 1}</span>
                    <span>{p.displayName}</span>
                    {p.isBot && <span className="text-[9px] px-1 rounded bg-neutral-700 text-neutral-400">Bot</span>}
                    {p.isEliminated && <span className="text-[9px] px-1 rounded bg-rose-950 text-rose-300 border border-rose-800/50">Elendi (0 Can)</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-neutral-400 text-[11px]">{p.matchesCount} {memoryState?.mode === 'sound_sequence' ? 'Zincir Turu' : 'Eşleşme'}</span>
                    <span className="text-white font-black text-xs font-mono">{p.score} P</span>
                  </div>
                </div>
              ))}
          </div>

          {/* Action Buttons for Host & Players */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {isHost && (
              <>
                <button
                  type="button"
                  onClick={handleStartGame}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs sm:text-sm font-black flex items-center gap-1.5 shadow-lg shadow-purple-900/40 transition-all active:scale-95"
                >
                  <RotateCcw size={16} />
                  <span>Yeniden Oyna</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetToLobby}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-white/10 text-neutral-200 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all"
                >
                  <Settings size={15} />
                  <span>Lobi & Masa Ayarları</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setShowRulesModal(true)}
              className="px-3 py-2 rounded-xl bg-neutral-800/80 hover:bg-neutral-700 border border-white/10 text-neutral-300 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <HelpCircle size={15} className="text-amber-400" />
              <span>Nasıl Oynanır?</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Live Scoreboard & Activity Logs (Compact) */}
      {stage !== 'waiting' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {/* Active Player Scores */}
          <div className="bg-neutral-900/90 border border-white/10 rounded-xl p-2.5 space-y-1.5 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-neutral-300 uppercase tracking-wider flex items-center gap-1">
                <Trophy size={12} className="text-amber-400" /> Sıralama & Puanlar
              </span>
              <span className="text-[10px] text-neutral-400 font-mono">
                {Object.keys(players).length} Oyuncu
              </span>
            </div>

            <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
              {(Object.values(players) as MemoryPlayerState[])
                .sort((a, b) => b.score - a.score)
                .map((p) => {
                  const isActive = activePlayerId === p.id;
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between p-1.5 rounded-lg text-xs font-bold transition-all ${
                        isActive
                          ? 'bg-purple-950/60 border border-purple-500/40 text-purple-200'
                          : 'bg-neutral-800/60 text-neutral-300 border border-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {isActive && <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />}
                        <span className="font-extrabold text-[11px] truncate max-w-[130px]">{p.displayName}</span>
                        {p.comboCount > 1 && (
                          <span className="px-1 py-0.1 rounded bg-amber-500/20 text-amber-300 text-[9px] font-black border border-amber-500/30">
                            {p.comboCount}x Seri
                          </span>
                        )}
                      </div>
                      <span className="font-black text-white font-mono text-xs">{p.score} P</span>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Match Logs Feed */}
          <div className="bg-neutral-900/90 border border-white/10 rounded-xl p-2.5 space-y-1.5 shadow-md flex flex-col justify-between">
            <span className="text-[10px] font-black text-neutral-300 uppercase tracking-wider flex items-center gap-1">
              <Sparkles size={12} className="text-purple-400" /> Hamle Geçmişi
            </span>

            <div className="space-y-0.5 max-h-16 overflow-y-auto pr-1 text-[11px] text-neutral-400 font-mono">
              {(memoryState?.logs || []).slice(0, 3).map((log, i) => (
                <div key={i} className="py-0.5 border-b border-white/5 last:border-0 truncate">
                  {log}
                </div>
              ))}
            </div>

            <div className="text-[10px] text-neutral-500 flex items-center justify-between pt-1 border-t border-white/5">
              <span>'S': Skorları Oku</span>
              <span>'R': Masa Özeti</span>
            </div>
          </div>
        </div>
      )}

      {/* Rules & Audio Help Modal Dialog */}
      {showRulesModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-in fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rules-modal-title"
        >
          <div className="bg-neutral-900 border border-purple-500/40 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-4 sm:p-5 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                  <Brain size={20} />
                </div>
                <h3 id="rules-modal-title" className="text-base sm:text-lg font-black text-white">
                  Oyun Kuralları & Ses Kılavuzu
                </h3>
              </div>
              <button
                ref={modalCloseBtnRef}
                type="button"
                onClick={() => setShowRulesModal(false)}
                className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white border border-white/10 transition-colors focus:ring-2 focus:ring-purple-400 focus:outline-none"
                aria-label="Kılavuzu Kapat (Escape)"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-neutral-300">
              {/* Can & Eleme Sistemi */}
              <div className="p-3 rounded-xl bg-neutral-800/80 border border-rose-500/30 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-rose-400">
                  <Heart size={16} className="fill-rose-500 text-rose-500" />
                  <span>3 Can & Eleme Kuralı</span>
                </div>
                <p className="text-neutral-400 text-xs leading-relaxed">
                  Her oyuncu 3 can hakkı ile başlar. Yanlış nota veya yanlış kart açıldığında 1 can eksilir. 3 hata yapan oyuncunun tüm canları biter (0 Can) ve oyuncu elenir. Tek kişilik oyunda 3 can bittiğinde oyun derhal sona erer.
                </p>
              </div>

              {/* Ritim Zinciri (Simon Mode) */}
              <div className="p-3 rounded-xl bg-neutral-800/80 border border-purple-500/30 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-purple-400">
                  <Music size={16} />
                  <span>Ses & Ritim Zinciri Modu</span>
                </div>
                <p className="text-neutral-400 text-xs leading-relaxed">
                  Çalan melodiyi dinleyin ve sırası geldiğinde aynı sırayla çalın. Melodiyi başarıyla tamamladığınızda zincire 1 yeni nota eklenir ve sıra sonraki oyuncuya geçer. Zincir uzadıkça melodi hızlanır ve kombo puanı katlanır!
                </p>
              </div>

              {/* Tekrar Dinleme Jokeri */}
              <div className="p-3 rounded-xl bg-neutral-800/80 border border-sky-500/30 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-sky-400">
                  <Headphones size={16} />
                  <span>2 Tekrar Dinle Jokeri [M Tuşu]</span>
                </div>
                <p className="text-neutral-400 text-xs leading-relaxed">
                  Melodiyi unuttuysanız kendi sıranızdayken 'M' tuşuna basarak veya Tekrar Dinle butonuna tıklayarak melodiyi baştan dinleyebilirsiniz. Her oyuncunun tur başına 2 adet jokeri vardır.
                </p>
              </div>

              {/* Bateri & Trampet Kiti */}
              <div className="p-3 rounded-xl bg-neutral-800/80 border border-amber-500/30 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-amber-400">
                  <Drum size={16} />
                  <span>Bateri & Trampet Ses Paleti</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-xs text-neutral-300 font-mono">
                  <div className="p-1.5 rounded bg-neutral-900 border border-white/5">1. Tuş: Kick (Bas Davul)</div>
                  <div className="p-1.5 rounded bg-neutral-900 border border-white/5">2. Tuş: Trampet (Snare)</div>
                  <div className="p-1.5 rounded bg-neutral-900 border border-white/5">3. Tuş: Hi-Hat (Zil)</div>
                  <div className="p-1.5 rounded bg-neutral-900 border border-white/5">4. Tuş: Tom (Davul)</div>
                  <div className="p-1.5 rounded bg-neutral-900 border border-white/5">5. Tuş: Alkış (Clap)</div>
                  <div className="p-1.5 rounded bg-neutral-900 border border-white/5">6. Tuş: Crash (Zil Patlaması)</div>
                </div>
              </div>

              {/* Erişilebilirlik & Klavye Kısayolları */}
              <div className="p-3 rounded-xl bg-neutral-800/80 border border-white/10 space-y-1">
                <span className="font-bold text-emerald-400 flex items-center gap-1">
                  <Zap size={14} /> Klavye ve Erişilebilirlik Kısayolları
                </span>
                <ul className="text-xs text-neutral-400 space-y-0.5 list-disc list-inside">
                  <li><strong className="text-white">1 - 6</strong>: Ritim pedlerini çalar</li>
                  <li><strong className="text-white">M</strong>: Melodiyi tekrar dinleme jokerini kullanır</li>
                  <li><strong className="text-white">Ok Tuşları</strong>: Kartlar arasında odağı kaydırır</li>
                  <li><strong className="text-white">Boşluk / Enter</strong>: Odaklı kartı açar</li>
                  <li><strong className="text-white">S</strong>: Güncel puan durumunu seslendirir</li>
                  <li><strong className="text-white">R</strong>: Masa özetini seslendirir</li>
                </ul>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs sm:text-sm shadow-md transition-colors"
              >
                Anladım, Oyuna Dön
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Action Bar */}
      <MobileGameActionBar
        gameType="Hafiza Oyunu"
        isHost={isHost}
        isPlaying={stage !== 'waiting' && stage !== 'game_finished'}
        onStartGame={handleStartGame}
        onResetGame={handleStartGame}
      />
    </div>
  );
};
