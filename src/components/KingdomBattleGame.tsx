import React, { useState, useEffect, useRef, useCallback } from 'react';
import { db } from '../firebase';
import { doc, updateDoc, arrayUnion, arrayRemove, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  Room, 
  UserProfile, 
  KingdomBattleState, 
  KingdomPlayerState, 
  KingdomCard, 
  CardFaction 
} from '../types';
import { 
  Play, 
  HelpCircle, 
  Coins, 
  Swords, 
  Heart, 
  Building, 
  Sparkles, 
  Bot as BotIcon, 
  User as UserIcon, 
  ArrowRight,
  Layers,
  Crown,
  UserPlus,
  UserMinus,
  Check,
  Trophy,
  RotateCcw,
  MessageCircle,
  Shield,
  Zap,
  CheckCircle
} from 'lucide-react';
import { announce } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';
import { recordUserGameResult } from '../lib/userStats';
import { createStartingDeck, createMarketDeck } from '../lib/kingdomCards';
import { requestBotAIComment, speakAsBot } from '../lib/botAiService';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { MobileGameActionBar } from './MobileGameActionBar';
import { Friendship } from '../types';
import { recordRecentPlayers } from '../lib/recentPlayers';

interface KingdomBattleGameProps {
  room: Room;
  user: any;
  allUsers?: UserProfile[];
  friendships?: Friendship[];
  onSendFriendRequest?: (targetUserId: string) => Promise<void>;
  onOpenPrivateChat?: (targetUser: UserProfile) => void;
}

const FACTION_THEMES: Record<CardFaction, { label: string; color: string; border: string; bg: string; badge: string; text: string }> = {
  kraliyet: {
    label: 'Kraliyet',
    color: 'amber',
    border: 'border-amber-500/40',
    bg: 'bg-amber-950/30',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    text: 'text-amber-400'
  },
  buyuculer: {
    label: 'Büyücüler',
    color: 'cyan',
    border: 'border-cyan-500/40',
    bg: 'bg-cyan-950/30',
    badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    text: 'text-cyan-400'
  },
  haydutlar: {
    label: 'Haydutlar',
    color: 'emerald',
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-950/30',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    text: 'text-emerald-400'
  },
  canavarlar: {
    label: 'Canavarlar',
    color: 'rose',
    border: 'border-rose-500/40',
    bg: 'bg-rose-950/30',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    text: 'text-rose-400'
  },
  tarafsiz: {
    label: 'Tarafsız',
    color: 'neutral',
    border: 'border-neutral-700',
    bg: 'bg-neutral-900',
    badge: 'bg-neutral-800 text-neutral-300 border-neutral-700',
    text: 'text-neutral-300'
  }
};

export const KingdomBattleGame: React.FC<KingdomBattleGameProps> = ({ 
  room, 
  user, 
  allUsers = [],
  friendships = [],
  onSendFriendRequest,
  onOpenPrivateChat
}) => {
  const isHost = room.createdBy === user.uid;
  const state = room.kingdomBattleState;

  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<'hand' | 'market' | 'battle' | 'logs'>('hand');
  // 4-Stage Sequential Turn Flow: 1. Kart Oyna -> 2. Saldır -> 3. Pazar Alışverişi -> 4. Turu Bitir
  const [turnStep, setTurnStep] = useState<'play' | 'attack' | 'market' | 'end'>('play');
  const [focusedHandIdx, setFocusedHandIdx] = useState<number>(0);
  const [focusedMarketIdx, setFocusedMarketIdx] = useState<number>(0);
  const [selectedTargetPlayerId, setSelectedTargetPlayerId] = useState<string | null>(null);
  const [sentFriendRequests, setSentFriendRequests] = useState<Record<string, boolean>>({});

  const prevActivePlayerRef = useRef<string | null>(null);
  const prevPhaseRef = useRef<string | null>(null);
  const prevLastActionRef = useRef<string | null>(null);
  const audioContextUnlocked = useRef<boolean>(false);
  const userInitiatedFocusRef = useRef<boolean>(false);
  const pendingFocusHandIdxRef = useRef<number | null>(null);
  const pendingFocusMarketIdxRef = useRef<number | null>(null);
  const pendingFocusTargetRef = useRef<string | null>(null);

  // Safe focus execution with requestAnimationFrame - Apple VoiceOver & Safari friendly
  const focusElementWithRetry = useCallback((elementId: string, fallbackId?: string, attempt: number = 0) => {
    requestAnimationFrame(() => {
      const el = document.getElementById(elementId);
      if (el) {
        try {
          el.focus({ preventScroll: true });
        } catch (e) {}
      } else if (fallbackId) {
        const fallbackEl = document.getElementById(fallbackId);
        if (fallbackEl) {
          try {
            fallbackEl.focus({ preventScroll: true });
          } catch (e) {}
        } else if (attempt < 3) {
          setTimeout(() => focusElementWithRetry(elementId, fallbackId, attempt + 1), 35 * (attempt + 1));
        }
      }
    });
  }, []);

  const unlockAudio = () => {
    if (!audioContextUnlocked.current) {
      soundEffects.unlock();
      audioContextUnlocked.current = true;
    }
  };

  const getPlayerList = useCallback((): { id: string; displayName: string; isBot: boolean }[] => {
    const list: { id: string; displayName: string; isBot: boolean }[] = [];
    const seen = new Set<string>();

    (room.players || []).forEach(pId => {
      if (seen.has(pId)) return;
      seen.add(pId);
      const isBot = (room.botIds || []).includes(pId);
      if (isBot) {
        list.push({
          id: pId,
          displayName: room.botNames?.[pId] || `Muhafız Bot (${pId.slice(-3)})`,
          isBot: true
        });
      } else {
        const u = allUsers.find(x => x.uid === pId);
        list.push({
          id: pId,
          displayName: u?.displayName || (pId === room.createdBy ? room.creatorName : 'Oyuncu'),
          isBot: false
        });
      }
    });

    (room.botIds || []).forEach(bId => {
      if (seen.has(bId)) return;
      seen.add(bId);
      list.push({
        id: bId,
        displayName: room.botNames?.[bId] || `Muhafız Bot (${bId.slice(-3)})`,
        isBot: true
      });
    });

    return list;
  }, [room.players, room.botIds, room.botNames, room.createdBy, room.creatorName, allUsers]);

  const handleAddBot = async () => {
    if (!isHost) return;
    const humanCount = (room.players || []).filter(pId => !(room.botIds || []).includes(pId)).length;
    const botCount = (room.botIds || []).length;
    if (humanCount + botCount >= 8) {
      announce('Masa dolu, daha fazla bot eklenemez.', 'assertive');
      return;
    }
    
    const BOT_NAMES = [
      'Ahmet Abi (Usta)',
      'Can (Fırlama)',
      'Zeynep (Stratejist)',
      'Murat (Neşeli)',
      'Derya (Bilge)',
      'Büyücü Merlyn',
      'Şövalye Arthur',
      'Ejderha Süvarisi',
      'Baron Valerius',
      'Gölge Suikastçısı'
    ];
    // Pick a name not already used in current room
    const currentBotNames = Object.values(room.botNames || {});
    const availableNames = BOT_NAMES.filter(n => !currentBotNames.includes(n));
    const pool = availableNames.length > 0 ? availableNames : BOT_NAMES;
    const randomName = pool[Math.floor(Math.random() * pool.length)];
    const botId = `bot_${Math.random().toString(36).substr(2, 5)}`;
    
    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        players: arrayUnion(botId),
        botIds: arrayUnion(botId),
        [`botNames.${botId}`]: randomName
      });
      soundEffects.playCardFlip();
      announce(`${randomName} oyuna bot olarak katıldı.`);
    } catch (error) {
      console.error('Bot eklenirken hata:', error);
    }
  };

  const handleRemoveBot = async (botId: string) => {
    if (!isHost) return;
    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        players: arrayRemove(botId),
        botIds: arrayRemove(botId)
      });
      announce('Bot odadan çıkarıldı.');
    } catch (error) {
      console.error('Bot çıkarılırken hata:', error);
    }
  };

  const allPlayersList: KingdomPlayerState[] = state?.players ? Object.values(state.players) : [];
  const myPlayer: KingdomPlayerState | undefined = state?.players?.[user.uid];
  const isMyTurn = state?.phase === 'turn_action' && state?.activePlayerId === user.uid;
  const activePlayerObj = state?.activePlayerId ? state.players[state.activePlayerId] : null;

  // Active enemies (living players other than current user)
  const livingEnemies: KingdomPlayerState[] = allPlayersList.filter(
    (p: KingdomPlayerState) => p.id !== user.uid && !p.isEliminated && p.hp > 0
  );

  const affordableMarketCount = state?.market?.filter(c => myPlayer && myPlayer.gold >= c.cost).length || 0;

  // Sync default target player if unset or eliminated
  useEffect(() => {
    if (livingEnemies.length > 0) {
      if (!selectedTargetPlayerId || !livingEnemies.some((e: KingdomPlayerState) => e.id === selectedTargetPlayerId)) {
        setSelectedTargetPlayerId(livingEnemies[0].id);
      }
    } else {
      setSelectedTargetPlayerId(null);
    }
  }, [livingEnemies, selectedTargetPlayerId]);

  // Friend status check helper
  const getFriendStatus = useCallback((targetUid: string) => {
    if (sentFriendRequests[targetUid]) return 'pending';
    if (!friendships || !user) return 'none';
    const f = friendships.find(item => 
      (item.user1Id === user.uid && item.user2Id === targetUid) ||
      (item.user1Id === targetUid && item.user2Id === user.uid)
    );
    if (!f) return 'none';
    return f.status; // 'pending' | 'accepted'
  }, [friendships, user, sentFriendRequests]);

  const handleSendFriendRequest = async (targetUid: string, targetName: string) => {
    if (!onSendFriendRequest) return;
    setSentFriendRequests(prev => ({ ...prev, [targetUid]: true }));
    triggerHaptic('medium');
    soundEffects.playUiClick();
    try {
      await onSendFriendRequest(targetUid);
      announce(`${targetName} kullanıcısına arkadaşlık isteği iletildi.`);
    } catch (e) {
      console.error(e);
    }
  };

  // Record human opponents to Recent Players history
  useEffect(() => {
    if (!room || !user) return;
    const humanPlayers = getPlayerList()
      .filter(p => !p.isBot && p.id !== user.uid)
      .map(p => ({ uid: p.id, displayName: p.displayName }));
    if (humanPlayers.length > 0 && (state?.phase === 'turn_action' || state?.phase === 'game_finished')) {
      recordRecentPlayers(user.uid, humanPlayers, 'Krallık Savaşları', room.name);
    }
  }, [room?.id, state?.phase, user?.uid, getPlayerList, room?.name]);

  // Auto switch mobile tab and turnStep on player turn
  useEffect(() => {
    if (isMyTurn && myPlayer) {
      if (myPlayer.hand.length > 0) {
        setTurnStep('play');
        setMobileTab('hand');
      } else if (myPlayer.attack > 0) {
        setTurnStep('attack');
        setMobileTab('battle');
      } else {
        setTurnStep('market');
        setMobileTab('market');
      }
    }
  }, [isMyTurn]);

  // Turn changes announcement and sound cue
  useEffect(() => {
    if (!state) return;

    if (state.phase === 'turn_action' && state.activePlayerId && state.activePlayerId !== prevActivePlayerRef.current) {
      prevActivePlayerRef.current = state.activePlayerId;
      const player = state.players[state.activePlayerId];

      if (state.activePlayerId === user.uid) {
        soundEffects.playMagicCast();
        const fullAnnouncement = `Sıra sizde! ${player?.hp || 50} Can, ${player?.gold || 0} Altın, ${player?.attack || 0} Saldırı, ${player?.hand?.length || 0} kartınız var.`;
        announce(fullAnnouncement, 'assertive');
      } else {
        soundEffects.playCardFlip();
        const isBot = player?.isBot;
        if (isBot) {
          announce(`Sıra ${player?.displayName || 'Bot'}'da.`, 'polite');
        } else {
          announce(`Sıra ${player?.displayName || 'rakipte'}.`, 'polite');
        }
      }
    }

    if (state.phase === 'game_finished' && prevPhaseRef.current !== 'game_finished') {
      prevPhaseRef.current = 'game_finished';
      if (state.winnerId === user.uid) {
        soundEffects.playKingdomVictory();
        announce(`TEBRİKLER! Krallık Savaşını Kazandınız! Tüm rakipler elendi.`, 'assertive');
        recordUserGameResult(user.uid, 'Krallik Savaslari', true, `kingdom_${room.id}_${state.turnCount}`, room.name);
      } else {
        announce(`Oyun bitti! Kazanan: ${state.winnerName || 'Bilinmiyor'}.`, 'assertive');
        recordUserGameResult(user.uid, 'Krallik Savaslari', false, `kingdom_${room.id}_${state.turnCount}`, room.name);
      }
    }
    prevPhaseRef.current = state.phase;
  }, [state, user.uid, room.id, room.name]);

  // Opponent Action Voice & Screen Reader Announcer - ONLY the single latest move
  useEffect(() => {
    if (!state) return;

    // We only announce when a new action summary arrives or top log changes
    const currentAction = state.lastActionSummary || (state.logs && state.logs.length > 0 ? state.logs[0] : null);
    if (!currentAction) return;

    if (prevLastActionRef.current === null) {
      // First mount: snapshot baseline without re-announcing old action
      prevLastActionRef.current = currentAction;
      return;
    }

    if (prevLastActionRef.current === currentAction) return;
    prevLastActionRef.current = currentAction;

    // Skip if action was executed by current player during their own turn
    const isMyAction = myPlayer?.displayName && currentAction.includes(myPlayer.displayName) && state.activePlayerId === user.uid;
    if (isMyAction) return;

    // Clean emoji symbols for clear, natural speech output on VoiceOver / Screen Readers
    const cleanText = currentAction
      .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
      .trim();

    if (!cleanText) return;

    // Trigger respective audio cues
    if (cleanText.includes('oynadı') || cleanText.includes('kart') || cleanText.includes('sürdü')) {
      soundEffects.playCardFlip();
    } else if (cleanText.includes('kulesini yıktı') || cleanText.includes('yıkıldı')) {
      soundEffects.playBuildingCollapse();
    } else if (cleanText.includes('hasar vurdu') || cleanText.includes('saldırdı') || cleanText.includes('hasar')) {
      soundEffects.playSwordAttack();
    } else if (cleanText.includes('satın aldı')) {
      soundEffects.playCoinBuy();
    } else if (cleanText.includes('elendi')) {
      soundEffects.playBust();
    }

    // Announce strictly the latest single move
    announce(cleanText, 'polite');
  }, [state?.lastActionSummary, state?.logs?.[0], myPlayer?.displayName, state?.activePlayerId, user.uid]);

  // Screen reader focus preservation: gracefully maintain focus ONLY when user themselves takes an action
  useEffect(() => {
    if (!myPlayer || !userInitiatedFocusRef.current) return;
    userInitiatedFocusRef.current = false;

    if (pendingFocusHandIdxRef.current !== null) {
      const targetIdx = pendingFocusHandIdxRef.current;
      pendingFocusHandIdxRef.current = null;

      if (myPlayer.hand.length > 0) {
        const validIdx = Math.max(0, Math.min(targetIdx, myPlayer.hand.length - 1));
        setFocusedHandIdx(validIdx);
        focusElementWithRetry(`hand-card-${validIdx}`, 'btn-play-all');
      } else {
        // Hand is now empty: automatically move focus to the next logical action
        if (myPlayer.attack > 0 && livingEnemies.length > 0) {
          focusElementWithRetry('btn-attack-target', 'btn-end-turn');
        } else {
          focusElementWithRetry('btn-end-turn');
        }
      }
    } else if (pendingFocusMarketIdxRef.current !== null) {
      const targetIdx = pendingFocusMarketIdxRef.current;
      pendingFocusMarketIdxRef.current = null;

      const marketLen = state?.market?.length || 0;
      if (marketLen > 0) {
        const validIdx = Math.max(0, Math.min(targetIdx, marketLen - 1));
        setFocusedMarketIdx(validIdx);
        focusElementWithRetry(`market-card-${validIdx}`, 'btn-end-turn');
      }
    } else if (pendingFocusTargetRef.current) {
      const targetId = pendingFocusTargetRef.current;
      pendingFocusTargetRef.current = null;
      focusElementWithRetry(targetId, 'btn-end-turn');
    }
  }, [
    myPlayer?.hand?.length, 
    myPlayer?.attack, 
    myPlayer?.gold, 
    myPlayer?.buildings?.length, 
    state?.market, 
    livingEnemies.length, 
    focusElementWithRetry
  ]);

  // Helper: Draw cards for a player from deck (shuffles discard into deck if empty)
  const drawCardsForPlayer = (player: KingdomPlayerState, count: number): KingdomPlayerState => {
    let currentDeck = [...player.deck];
    let currentDiscard = [...player.discardPile];
    const currentHand = [...player.hand];

    for (let i = 0; i < count; i++) {
      if (currentDeck.length === 0) {
        if (currentDiscard.length === 0) break;
        // Shuffle discard to become new deck
        for (let j = currentDiscard.length - 1; j > 0; j--) {
          const k = Math.floor(Math.random() * (j + 1));
          [currentDiscard[j], currentDiscard[k]] = [currentDiscard[k], currentDiscard[j]];
        }
        currentDeck = [...currentDiscard];
        currentDiscard = [];
      }
      if (currentDeck.length > 0) {
        const drawn = currentDeck.shift();
        if (drawn) currentHand.push(drawn);
      }
    }

    return {
      ...player,
      deck: currentDeck,
      discardPile: currentDiscard,
      hand: currentHand
    };
  };

  // Start / Init Game
  const handleStartGame = async () => {
    unlockAudio();
    if (!isHost) return;

    const playerList = getPlayerList();
    if (playerList.length < 1) {
      announce('Oyunu başlatmak için en az 1 oyuncu gereklidir.');
      return;
    }

    const marketDeck = createMarketDeck(Math.max(3, playerList.length));
    const market = marketDeck.splice(0, 5);

    const initialPlayers: Record<string, KingdomPlayerState> = {};
    const turnOrder: string[] = [];

    playerList.forEach(p => {
      turnOrder.push(p.id);
      const startingDeck = createStartingDeck();
      let pState: KingdomPlayerState = {
        id: p.id,
        displayName: p.displayName,
        hp: 50,
        maxHp: 50,
        gold: 0,
        attack: 0,
        deck: startingDeck,
        hand: [],
        inPlay: [],
        buildings: [],
        discardPile: [],
        isBot: p.isBot,
        isEliminated: false
      };

      // Draw initial 5 cards
      pState = drawCardsForPlayer(pState, 5);
      initialPlayers[p.id] = pState;
    });

    const firstPlayerId = turnOrder[0];

    const newState: KingdomBattleState = {
      phase: 'turn_action',
      turnCount: 1,
      activePlayerId: firstPlayerId,
      turnOrder,
      market,
      marketDeck,
      players: initialPlayers,
      logs: [`⚔️ Krallık Savaşları başladı! İlk sıra: ${initialPlayers[firstPlayerId].displayName}`]
    };

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        kingdomBattleState: newState,
        status: 'playing'
      });
      soundEffects.playKingdomVictory();
      announce('Krallık Savaşları başladı! 5 kartınız elinize çekildi.');
    } catch (err) {
      console.error('Error starting Kingdom Battle:', err);
    }
  };

  // Play a single card from hand
  const handlePlayCard = async (cardIndex: number) => {
    unlockAudio();
    if (!state || !isMyTurn || !myPlayer) return;
    if (cardIndex < 0 || cardIndex >= myPlayer.hand.length) return;

    const card = myPlayer.hand[cardIndex];
    const newHand = [...myPlayer.hand];
    newHand.splice(cardIndex, 1);

    const updatedGold = myPlayer.gold + card.gold;
    const updatedAttack = myPlayer.attack + card.attack;
    const updatedHp = Math.min(myPlayer.maxHp, myPlayer.hp + card.heal);

    const newInPlay = [...myPlayer.inPlay];
    const newBuildings = [...myPlayer.buildings];

    if (card.kind === 'yapi') {
      newBuildings.push(card);
      soundEffects.playShieldBlock();
    } else {
      newInPlay.push(card);
      if (card.attack > 0) soundEffects.playSwordAttack();
      else if (card.heal > 0) soundEffects.playMagicCast();
      else soundEffects.playCoinBuy();
    }

    let updatedPlayer: KingdomPlayerState = {
      ...myPlayer,
      gold: updatedGold,
      attack: updatedAttack,
      hp: updatedHp,
      hand: newHand,
      inPlay: newInPlay,
      buildings: newBuildings
    };

    // Card drawing bonus
    if (card.drawCards && card.drawCards > 0) {
      updatedPlayer = drawCardsForPlayer(updatedPlayer, card.drawCards);
      soundEffects.playCardDeal();
    }

    // Accurately predict next focus index in hand or next logical button based on final hand size
    const nextIdx = Math.max(0, Math.min(cardIndex, updatedPlayer.hand.length - 1));
    userInitiatedFocusRef.current = true;
    pendingFocusHandIdxRef.current = nextIdx;
    setFocusedHandIdx(nextIdx);

    const newLogs = [
      `🃏 ${myPlayer.displayName}, "${card.name}" oynadı (${card.gold > 0 ? `+${card.gold} Altın ` : ''}${card.attack > 0 ? `+${card.attack} Saldırı ` : ''}${card.heal > 0 ? `+${card.heal} Can` : ''})`,
      ...state.logs.slice(0, 15)
    ];

    const newPlayers: Record<string, KingdomPlayerState> = {
      ...state.players,
      [user.uid]: updatedPlayer
    };

    const drawText = card.drawCards && card.drawCards > 0 ? ` ${card.drawCards} yeni kart çekildi.` : '';
    announce(`${card.name} oynandı.${drawText} Toplam: ${updatedGold} Altın, ${updatedAttack} Saldırı, ${updatedHp} Can.`);

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'kingdomBattleState.players': newPlayers,
        'kingdomBattleState.logs': newLogs,
        'kingdomBattleState.lastActionSummary': `${myPlayer.displayName}, "${card.name}" oynadı.`
      });
    } catch (e) {
      console.error('Error playing card:', e);
    }
  };

  // Play all cards in hand at once (Speed helper)
  const handlePlayAllCards = async () => {
    unlockAudio();
    if (!state || !isMyTurn || !myPlayer || myPlayer.hand.length === 0) return;

    let updatedGold = myPlayer.gold;
    let updatedAttack = myPlayer.attack;
    let updatedHp = myPlayer.hp;
    const newInPlay = [...myPlayer.inPlay];
    const newBuildings = [...myPlayer.buildings];
    let extraDraws = 0;

    myPlayer.hand.forEach(c => {
      updatedGold += c.gold;
      updatedAttack += c.attack;
      updatedHp = Math.min(myPlayer.maxHp, updatedHp + c.heal);
      if (c.kind === 'yapi') {
        newBuildings.push(c);
      } else {
        newInPlay.push(c);
      }
      if (c.drawCards) {
        extraDraws += c.drawCards;
      }
    });

    let updatedPlayer: KingdomPlayerState = {
      ...myPlayer,
      gold: updatedGold,
      attack: updatedAttack,
      hp: updatedHp,
      hand: [],
      inPlay: newInPlay,
      buildings: newBuildings
    };

    if (extraDraws > 0) {
      updatedPlayer = drawCardsForPlayer(updatedPlayer, extraDraws);
    }

    if (updatedPlayer.hand.length > 0) {
      userInitiatedFocusRef.current = true;
      pendingFocusHandIdxRef.current = 0;
      setFocusedHandIdx(0);
    } else if (updatedAttack > 0) {
      userInitiatedFocusRef.current = true;
      pendingFocusTargetRef.current = 'btn-attack-target';
    } else {
      userInitiatedFocusRef.current = true;
      pendingFocusTargetRef.current = 'btn-end-turn';
    }

    soundEffects.playMagicCast();

    const playedCardsList = myPlayer.hand.map(c => `"${c.name}"`).join(', ');
    const newLogs = [
      `🃏 ${myPlayer.displayName}, ${playedCardsList} kartlarını oynadı (${updatedGold - myPlayer.gold > 0 ? `+${updatedGold - myPlayer.gold} Altın ` : ''}${updatedAttack - myPlayer.attack > 0 ? `+${updatedAttack - myPlayer.attack} Saldırı ` : ''}${updatedHp - myPlayer.hp > 0 ? `+${updatedHp - myPlayer.hp} Can` : ''})`,
      ...state.logs.slice(0, 15)
    ];

    const newPlayers: Record<string, KingdomPlayerState> = {
      ...state.players,
      [user.uid]: updatedPlayer
    };

    announce(`Eldeki tüm kartlar oynandı. Toplam ${updatedGold} Altın ve ${updatedAttack} Saldırı gücünüz var.`);

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'kingdomBattleState.players': newPlayers,
        'kingdomBattleState.logs': newLogs,
        'kingdomBattleState.lastActionSummary': `${myPlayer.displayName}, ${playedCardsList} kartlarını oynadı.`
      });
    } catch (e) {
      console.error('Error playing all cards:', e);
    }
  };

  // Buy card from market
  const handleBuyCard = async (marketIndex: number) => {
    unlockAudio();
    if (!state || !isMyTurn || !myPlayer) return;
    if (marketIndex < 0 || marketIndex >= state.market.length) return;

    const targetCard = state.market[marketIndex];
    if (myPlayer.gold < targetCard.cost) {
      announce(`Yetersiz Altın! ${targetCard.name} almak için ${targetCard.cost} Altın gerekiyor, sizde ${myPlayer.gold} Altın var.`, 'assertive');
      return;
    }

    // Preserve market focus index so screen readers don't drop focus
    userInitiatedFocusRef.current = true;
    pendingFocusMarketIdxRef.current = marketIndex;
    setFocusedMarketIdx(marketIndex);

    soundEffects.playCoinBuy();

    const newMarket = [...state.market];
    const newMarketDeck = [...state.marketDeck];

    // Remove bought card and replace from deck (restock deck if empty so market never runs dry)
    newMarket.splice(marketIndex, 1);
    if (newMarketDeck.length === 0) {
      newMarketDeck.push(...createMarketDeck(2));
    }
    const nextMarketCard = newMarketDeck.shift();
    if (nextMarketCard) {
      newMarket.push(nextMarketCard);
    }

    const updatedGold = myPlayer.gold - targetCard.cost;
    const updatedDiscard = [targetCard, ...myPlayer.discardPile];

    const updatedPlayer: KingdomPlayerState = {
      ...myPlayer,
      gold: updatedGold,
      discardPile: updatedDiscard
    };

    const newPlayers: Record<string, KingdomPlayerState> = {
      ...state.players,
      [user.uid]: updatedPlayer
    };

    const newLogs = [
      `🪙 ${myPlayer.displayName}, pazardan "${targetCard.name}" satın aldı (${targetCard.cost} Altın)`,
      ...state.logs.slice(0, 15)
    ];

    announce(`${targetCard.name} satın alındı ve atık destenize eklendi. Kalan altın: ${updatedGold}.`);

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'kingdomBattleState.players': newPlayers,
        'kingdomBattleState.market': newMarket,
        'kingdomBattleState.marketDeck': newMarketDeck,
        'kingdomBattleState.logs': newLogs,
        'kingdomBattleState.lastActionSummary': `${myPlayer.displayName}, pazardan "${targetCard.name}" satın aldı.`
      });
    } catch (e) {
      console.error('Error buying card:', e);
    }
  };

  // Attack enemy player or enemy building
  const handleAttackTarget = async (targetPlayerId: string, buildingCardId?: string) => {
    unlockAudio();
    if (!state || !isMyTurn || !myPlayer || myPlayer.attack <= 0) {
      announce('Saldırı yapabilmek için saldırı gücünüz olmalıdır.');
      return;
    }

    const targetPlayer = state.players[targetPlayerId];
    if (!targetPlayer || targetPlayer.isEliminated || targetPlayer.hp <= 0) {
      announce('Geçersiz veya elenmiş hedef.');
      return;
    }

    const updatedTarget: KingdomPlayerState = { ...targetPlayer };
    let newLogs: string[] = [...state.logs];
    let remainingAttack = myPlayer.attack;
    let actionSummary = '';

    // Target a specific building or auto-intercept by standing castle / towers
    const standingBuildings = targetPlayer.buildings || [];

    if (buildingCardId || standingBuildings.length > 0) {
      // Find building to attack: either explicitly targeted or leading tower
      const targetBIndex = buildingCardId 
        ? standingBuildings.findIndex(b => b.id === buildingCardId)
        : 0;

      if (targetBIndex >= 0 && targetBIndex < standingBuildings.length) {
        const targetB = standingBuildings[targetBIndex];
        const bDef = targetB.defense || 3;

        if (myPlayer.attack < bDef) {
          announce(
            `🛡️ ${targetPlayer.displayName}'in "${targetB.name}" kalesi (${bDef} Can) var! Kaleyi yıkmadan doğrudan krallığa saldıramazsınız. (Gereken Saldırı: ${bDef}, Sizdeki: ${myPlayer.attack})`,
            'assertive'
          );
          return;
        }

        // Destroy the tower/castle
        soundEffects.playBuildingCollapse();
        remainingAttack = Math.max(0, myPlayer.attack - bDef);
        const newBuildings = [...standingBuildings];
        newBuildings.splice(targetBIndex, 1);
        updatedTarget.buildings = newBuildings;
        updatedTarget.discardPile = [targetB, ...targetPlayer.discardPile];

        newLogs = [
          `💥 ${myPlayer.displayName}, ${targetPlayer.displayName}'in "${targetB.name}" (${bDef} Savunma) kalesini yıktı! (${bDef} Saldırı harcandı, ${remainingAttack} Saldırı kaldı)`,
          ...newLogs.slice(0, 15)
        ];
        actionSummary = `${myPlayer.displayName}, ${targetPlayer.displayName}'in "${targetB.name}" kalesini yıktı. (${bDef} Saldırı harcandı)`;
        announce(`${targetPlayer.displayName}'in ${targetB.name} kalesi yıkıldı! ${bDef} Saldırı harcandı, kalan saldırı gücünüz: ${remainingAttack}.`, 'assertive');

        userInitiatedFocusRef.current = true;
        if (remainingAttack > 0 && newBuildings.length > 0) {
          const nextB = newBuildings[Math.min(targetBIndex, newBuildings.length - 1)];
          pendingFocusTargetRef.current = `enemy-building-${targetPlayerId}-${nextB.id}`;
        } else if (remainingAttack > 0) {
          pendingFocusTargetRef.current = 'btn-attack-target';
        } else {
          pendingFocusTargetRef.current = 'btn-end-turn';
        }
      }
    } else {
      // No standing buildings - Direct HP Attack
      soundEffects.playSwordAttack();
      const damageDealt = myPlayer.attack;
      remainingAttack = 0;
      const newHp = Math.max(0, targetPlayer.hp - damageDealt);
      const isEliminated = newHp <= 0;
      updatedTarget.hp = newHp;
      updatedTarget.isEliminated = isEliminated;
      if (isEliminated) {
        updatedTarget.buildings = [];
      }

      newLogs = [
        `⚔️ ${myPlayer.displayName}, ${targetPlayer.displayName}'e ${damageDealt} hasar vurdu! (Kalan Can: ${newHp})`,
        ...newLogs.slice(0, 15)
      ];
      actionSummary = `${myPlayer.displayName}, ${targetPlayer.displayName}'e ${damageDealt} hasar vurdu.`;

      if (isEliminated) {
        soundEffects.playBuildingCollapse();
        newLogs = [
          `💀 ${targetPlayer.displayName} elendi! Krallığı düştü.`,
          ...newLogs.slice(0, 15)
        ];
        announce(`${targetPlayer.displayName} elendi! Krallığı düştü.`, 'assertive');
      } else {
        announce(`${targetPlayer.displayName}'e ${damageDealt} hasar verildi! Kalan canı: ${newHp}.`, 'assertive');
      }

      userInitiatedFocusRef.current = true;
      if (remainingAttack > 0) {
        pendingFocusTargetRef.current = 'btn-attack-target';
      } else {
        pendingFocusTargetRef.current = 'btn-end-turn';
      }
    }

    const updatedMyPlayer: KingdomPlayerState = {
      ...myPlayer,
      attack: remainingAttack
    };

    const newPlayers: Record<string, KingdomPlayerState> = {
      ...state.players,
      [user.uid]: updatedMyPlayer,
      [targetPlayerId]: updatedTarget
    };

    // Check Win Condition: Only 1 non-eliminated living player remains
    const living: KingdomPlayerState[] = (Object.values(newPlayers) as KingdomPlayerState[]).filter(
      p => !p.isEliminated && p.hp > 0
    );
    let newPhase = state.phase;
    let winnerId = state.winnerId || null;
    let winnerName = state.winnerName || null;

    if (living.length === 1) {
      newPhase = 'game_finished';
      winnerId = living[0].id;
      winnerName = living[0].displayName;
      newLogs = [
        `👑 ZAFER! ${winnerName} tüm krallıkları fethederek şampiyon oldu!`,
        ...newLogs.slice(0, 15)
      ];
    }

    const updatePayload: Record<string, any> = {
      'kingdomBattleState.players': newPlayers,
      'kingdomBattleState.logs': newLogs,
      'kingdomBattleState.phase': newPhase,
      'kingdomBattleState.lastActionSummary': actionSummary
    };

    if (winnerId) {
      updatePayload['kingdomBattleState.winnerId'] = winnerId;
      updatePayload['kingdomBattleState.winnerName'] = winnerName;
    }

    try {
      await updateDoc(doc(db, 'rooms', room.id), updatePayload);
    } catch (e) {
      console.error('Error attacking target:', e);
    }
  };

  // End Current Turn
  const handleEndTurn = async () => {
    unlockAudio();
    if (!state || !isMyTurn || !myPlayer) return;

    // Move inPlay cards and remaining hand to discard pile, keep standing buildings
    const updatedDiscard = [...myPlayer.inPlay, ...myPlayer.hand, ...myPlayer.discardPile];

    let updatedMe: KingdomPlayerState = {
      ...myPlayer,
      gold: 0,
      attack: 0,
      inPlay: [],
      hand: [],
      discardPile: updatedDiscard
    };

    // Draw fresh 5 cards for next turn
    updatedMe = drawCardsForPlayer(updatedMe, 5);

    // Give building passive bonuses for standing buildings on turn start
    updatedMe.buildings.forEach(b => {
      if (b.gold) updatedMe.gold += b.gold;
      if (b.attack) updatedMe.attack += b.attack;
      if (b.heal) updatedMe.hp = Math.min(updatedMe.maxHp, updatedMe.hp + b.heal);
      if (b.drawCards && b.drawCards > 0) {
        updatedMe = drawCardsForPlayer(updatedMe, b.drawCards);
      }
    });

    const activeIndex = state.turnOrder.indexOf(user.uid);
    let nextIndex = (activeIndex + 1) % state.turnOrder.length;

    // Find next non-eliminated player
    for (let i = 0; i < state.turnOrder.length; i++) {
      const candidateId = state.turnOrder[nextIndex];
      const candidate = state.players[candidateId];
      if (candidate && !candidate.isEliminated && candidate.hp > 0) {
        break;
      }
      nextIndex = (nextIndex + 1) % state.turnOrder.length;
    }

    const nextPlayerId = state.turnOrder[nextIndex];
    // Tur sayacı (Raund) sadece tüm oyuncular sırasını tamamlayıp döngü başa döndüğünde 1 artar
    const isRoundCompleted = nextIndex <= activeIndex;
    const newTurnCount = isRoundCompleted ? state.turnCount + 1 : state.turnCount;

    const newPlayers: Record<string, KingdomPlayerState> = {
      ...state.players,
      [user.uid]: updatedMe
    };

    const newLogs = [
      `🔄 ${myPlayer.displayName} turunu tamamladı. Sıra: ${state.players[nextPlayerId]?.displayName || 'Oyuncu'}`,
      ...state.logs.slice(0, 15)
    ];

    announce(`Turunuz bitti. 5 yeni kart çekildi. Sıra: ${state.players[nextPlayerId]?.displayName || 'Oyuncu'}.`);

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'kingdomBattleState.players': newPlayers,
        'kingdomBattleState.activePlayerId': nextPlayerId,
        'kingdomBattleState.turnCount': newTurnCount,
        'kingdomBattleState.logs': newLogs,
        'kingdomBattleState.lastActionSummary': `${myPlayer.displayName} turunu tamamladı.`
      });
    } catch (e) {
      console.error('Error ending turn:', e);
    }
  };

  // Host Watchdog: Auto-advance turn if active player is eliminated or invalid in 3+ player games
  useEffect(() => {
    if (!isHost || !state || state.phase !== 'turn_action' || !state.activePlayerId) return;

    const activeP = state.players[state.activePlayerId];
    if (!activeP || activeP.isEliminated || activeP.hp <= 0) {
      const activeIdx = state.turnOrder.indexOf(state.activePlayerId);
      let nextIdx = (activeIdx + 1) % state.turnOrder.length;
      for (let i = 0; i < state.turnOrder.length; i++) {
        const candidateId = state.turnOrder[nextIdx];
        const candidate = state.players[candidateId];
        if (candidate && !candidate.isEliminated && candidate.hp > 0) {
          break;
        }
        nextIdx = (nextIdx + 1) % state.turnOrder.length;
      }
      const nextPlayerId = state.turnOrder[nextIdx];

      // Check living count
      const living = (Object.values(state.players) as KingdomPlayerState[]).filter(
        p => !p.isEliminated && p.hp > 0
      );

      if (living.length <= 1) {
        updateDoc(doc(db, 'rooms', room.id), {
          'kingdomBattleState.phase': 'game_finished',
          'kingdomBattleState.winnerId': living[0]?.id || null,
          'kingdomBattleState.winnerName': living[0]?.displayName || null
        }).catch(console.error);
      } else if (nextPlayerId && nextPlayerId !== state.activePlayerId) {
        updateDoc(doc(db, 'rooms', room.id), {
          'kingdomBattleState.activePlayerId': nextPlayerId,
          'kingdomBattleState.lastActionSummary': `${activeP?.displayName || 'Oyuncu'} oyundan elendiği için sıra devredildi.`
        }).catch(console.error);
      }
    }
  }, [isHost, state, room.id]);
  useEffect(() => {
    if (!isHost || !state || state.phase !== 'turn_action' || !state.activePlayerId) return;

    const activeP = state.players[state.activePlayerId];
    if (!activeP || !activeP.isBot || activeP.isEliminated) return;

    const timer = setTimeout(async () => {
      // 1. Play all cards from hand in a loop (continuously resolving drawCards chaining!)
      let currentBot = { ...activeP };
      let botHand = [...currentBot.hand];
      let botInPlay = [...currentBot.inPlay];
      let botBuildings = [...currentBot.buildings];
      let botGold = currentBot.gold || 0;
      let botAttack = currentBot.attack || 0;
      let botHp = currentBot.hp || 50;
      const playedCardNames: string[] = [];

      while (botHand.length > 0) {
        const card = botHand.shift()!;
        botGold += card.gold || 0;
        botAttack += card.attack || 0;
        botHp = Math.min(currentBot.maxHp || 50, botHp + (card.heal || 0));
        playedCardNames.push(card.name);

        if (card.kind === 'yapi') {
          botBuildings.push(card);
        } else {
          botInPlay.push(card);
        }

        // If card draws more cards, draw from deck and add to hand for the next iteration!
        if (card.drawCards && card.drawCards > 0) {
          const tempBotState: KingdomPlayerState = {
            ...currentBot,
            hand: botHand
          };
          const drawnBotState = drawCardsForPlayer(tempBotState, card.drawCards);
          currentBot.deck = drawnBotState.deck;
          currentBot.discardPile = drawnBotState.discardPile;
          botHand = drawnBotState.hand;
        }
      }

      let updatedBot: KingdomPlayerState = {
        ...currentBot,
        gold: botGold,
        attack: botAttack,
        hp: botHp,
        hand: [],
        inPlay: botInPlay,
        buildings: botBuildings
      };

      // 2. Intelligent Market Purchasing (Budgeting & Persona Strategy)
      const newMarket = [...state.market];
      const newMarketDeck = [...state.marketDeck];
      const boughtCardNames: string[] = [];

      const isMage = activeP.displayName.includes('Büyücü') || activeP.displayName.includes('Merlyn');
      const isGuard = activeP.displayName.includes('Muhafız') || activeP.displayName.includes('Arthur') || activeP.displayName.includes('Şövalye');
      const isAssassin = activeP.displayName.includes('Suikastçı') || activeP.displayName.includes('Gölge') || activeP.displayName.includes('Okçu');
      const isDragon = activeP.displayName.includes('Ejderha');
      const isMerchant = activeP.displayName.includes('Baron') || activeP.displayName.includes('Tüccar');

      let buyingLoop = true;
      while (buyingLoop && updatedBot.gold > 0 && newMarket.length > 0) {
        const affordable = newMarket
          .map((card, idx) => {
            let score = card.cost * 2;
            score += (card.attack || 0) * 2.8;
            score += (card.drawCards || 0) * 5.0;
            score += (card.gold || 0) * 2.2;
            score += (card.heal || 0) * 1.8;
            if (card.isOutpost) score += 5.5;
            if (card.defense) score += (card.defense * 0.8);

            // Low Health Emergency weighting
            if (updatedBot.hp < 25) {
              if (card.heal) score += 6;
              if (card.isOutpost) score += 9;
            }

            // Persona Synergies
            if (isMage && (card.drawCards || card.kind === 'buyu')) score += 5;
            if (isGuard && (card.isOutpost || card.faction === 'kraliyet')) score += 5;
            if (isAssassin && (card.attack >= 4)) score += 5;
            if (isDragon && (card.cost >= 4 || card.faction === 'canavarlar')) score += 5;
            if (isMerchant && (card.gold >= 2 || card.faction === 'haydutlar')) score += 5;

            return { card, idx, score };
          })
          .filter(x => x.card.cost <= updatedBot.gold)
          .sort((a, b) => b.score - a.score);

        if (affordable.length > 0) {
          const pick = affordable[0];
          newMarket.splice(pick.idx, 1);
          if (newMarketDeck.length === 0) {
            newMarketDeck.push(...createMarketDeck(2));
          }
          const nextCard = newMarketDeck.shift();
          if (nextCard) newMarket.push(nextCard);
          updatedBot.gold -= pick.card.cost;
          updatedBot.discardPile = [pick.card, ...updatedBot.discardPile];
          boughtCardNames.push(pick.card.name);
        } else {
          buyingLoop = false;
        }
      }

      // 3. Strategic Target Selection & Rigorous Rule-Compliant Combat Execution
      const allBotsAndHumans: KingdomPlayerState[] = Object.values(state.players);
      const enemies: KingdomPlayerState[] = allBotsAndHumans.filter(
        (p: KingdomPlayerState) => p.id !== activeP.id && !p.isEliminated && p.hp > 0
      );
      const updatedEnemies: Record<string, KingdomPlayerState> = {};
      const newLogs = [...state.logs];
      const botActionPhrases: string[] = [];

      // Log played cards by bot
      if (playedCardNames.length > 0) {
        newLogs.unshift(`🃏 ${activeP.displayName}, ${playedCardNames.map(n => `"${n}"`).join(', ')} kartlarını oynadı.`);
      }

      // Log purchased cards by bot
      if (boughtCardNames.length > 0) {
        newLogs.unshift(`🛒 ${activeP.displayName}, pazardan ${boughtCardNames.map(n => `"${n}"`).join(' ve ')} satın aldı.`);
      }

      const totalAttackPower = updatedBot.attack;

      if (enemies.length > 0 && totalAttackPower > 0) {
        // Priority 1: Lethal check (Can we eliminate an enemy completely this turn?)
        let chosenTarget: KingdomPlayerState = enemies[0];
        const lethalTarget = enemies.find(e => {
          const enemyBuildings = (e.buildings || []);
          const totalCastleDef = enemyBuildings.reduce((sum, b) => sum + (b.defense || 3), 0);
          return totalAttackPower >= (totalCastleDef + e.hp);
        });

        if (lethalTarget) {
          chosenTarget = lethalTarget;
        } else {
          // Priority 2: Destroy standing enemy towers if we have enough attack to break at least one
          const breakableTowerEnemy = enemies.find(e => {
            const enemyBuildings = (e.buildings || []);
            return enemyBuildings.length > 0 && totalAttackPower >= (enemyBuildings[0].defense || 3);
          });

          if (breakableTowerEnemy && Math.random() > 0.35) {
            chosenTarget = breakableTowerEnemy;
          } else {
            // Priority 3: Target human player or lowest HP enemy
            const humanEnemy = enemies.find(e => e.id === user.uid);
            if (humanEnemy && Math.random() > 0.3) {
              chosenTarget = humanEnemy;
            } else {
              chosenTarget = [...enemies].sort((a, b) => a.hp - b.hp)[0];
            }
          }
        }

        const targetState: KingdomPlayerState = { ...chosenTarget };
        let remainingAttack = totalAttackPower;

        const standingBuildings = [...(targetState.buildings || [])];
        const destroyedBuildings: KingdomCard[] = [];
        const survivingBuildings: KingdomCard[] = [];
        let isBlocked = false;

        for (const building of standingBuildings) {
          const bDef = building.defense || 3;
          if (!isBlocked && remainingAttack >= bDef) {
            remainingAttack -= bDef;
            destroyedBuildings.push(building);
            targetState.discardPile = [building, ...targetState.discardPile];
            newLogs.unshift(`💥 ${activeP.displayName}, ${targetState.displayName}'in "${building.name}" (${bDef} Savunma) kulesini yıktı! (${bDef} Saldırı harcandı, ${remainingAttack} Saldırı kaldı)`);
            botActionPhrases.push(`${targetState.id === user.uid ? 'Senin' : targetState.displayName + '\'in'} "${building.name}" kulesini yıktı (${bDef} Saldırı)`);
          } else {
            isBlocked = true;
            survivingBuildings.push(building);
          }
        }

        targetState.buildings = survivingBuildings;

        // Direct HP damage ONLY applies if ALL standing buildings are destroyed AND remainingAttack > 0
        if (survivingBuildings.length === 0 && remainingAttack > 0) {
          const directDmg = remainingAttack;
          const newHp = Math.max(0, targetState.hp - directDmg);
          targetState.hp = newHp;
          targetState.isEliminated = newHp <= 0;
          if (targetState.isEliminated) {
            targetState.buildings = [];
          }
          newLogs.unshift(`⚔️ ${activeP.displayName}, ${targetState.displayName}'e ${directDmg} doğrudan hasar vurdu! (Kalan Can: ${newHp})`);
          botActionPhrases.push(`${targetState.id === user.uid ? 'Sana' : targetState.displayName + '\'e'} ${directDmg} doğrudan hasar vurdu (Kalan Can: ${newHp})`);
          remainingAttack = 0;
        } else if (survivingBuildings.length > 0 && remainingAttack > 0) {
          const nextTower = survivingBuildings[0];
          newLogs.unshift(`🛡️ ${targetState.displayName}'in "${nextTower.name}" kulesi (${nextTower.defense || 3} Savunma), ${activeP.displayName}'in kalan ${remainingAttack} saldırısını püskürttü!`);
          botActionPhrases.push(`Kalan ${remainingAttack} saldırı ${targetState.id === user.uid ? 'senin' : targetState.displayName + '\'in'} "${nextTower.name}" kulesini geçemedi`);
          remainingAttack = 0;
        }

        updatedEnemies[chosenTarget.id] = targetState;
        updatedBot.attack = 0;
      }

      // 4. Build action summary string
      let summaryText = `${activeP.displayName}: `;
      const summaryParts: string[] = [];
      if (playedCardNames.length > 0) {
        summaryParts.push(`"${playedCardNames.join(', ')}" kartlarını oynadı (${totalAttackPower > 0 ? `${totalAttackPower} Saldırı` : ''}${updatedBot.gold > 0 ? `, ${updatedBot.gold} Altın` : ''})`);
      }
      if (boughtCardNames.length > 0) {
        summaryParts.push(`Pazardan ${boughtCardNames.join(' ve ')} satın aldı`);
      }
      if (botActionPhrases.length > 0) {
        summaryParts.push(botActionPhrases.join(', '));
      }
      if (summaryParts.length === 0) {
        summaryParts.push('savunmasını güçlendirdi');
      }
      summaryText += summaryParts.join('. ') + '.';

      // 5. End Bot Turn & Draw 5 cards
      const botDiscard = [...updatedBot.inPlay, ...updatedBot.discardPile];
      updatedBot.inPlay = [];
      updatedBot.discardPile = botDiscard;
      updatedBot = drawCardsForPlayer(updatedBot, 5);

      // Building passive bonuses
      updatedBot.buildings.forEach(b => {
        if (b.gold) updatedBot.gold += b.gold;
        if (b.attack) updatedBot.attack += b.attack;
        if (b.heal) updatedBot.hp = Math.min(updatedBot.maxHp || 50, updatedBot.hp + b.heal);
        if (b.drawCards && b.drawCards > 0) {
          updatedBot = drawCardsForPlayer(updatedBot, b.drawCards);
        }
      });

      const mergedPlayers: Record<string, KingdomPlayerState> = {
        ...state.players,
        [activeP.id]: updatedBot,
        ...updatedEnemies
      };

      const botIdx = state.turnOrder.indexOf(activeP.id);
      let nextIdx = (botIdx + 1) % state.turnOrder.length;
      for (let i = 0; i < state.turnOrder.length; i++) {
        const candidateId = state.turnOrder[nextIdx];
        const candidate = mergedPlayers[candidateId];
        if (candidate && !candidate.isEliminated && candidate.hp > 0) {
          break;
        }
        nextIdx = (nextIdx + 1) % state.turnOrder.length;
      }
      const nextPlayerId = state.turnOrder[nextIdx];
      // Tur sayacı (Raund) sadece tüm oyuncular sırasını tamamlayıp döngü başa döndüğünde 1 artar
      const isRoundCompleted = nextIdx <= botIdx;
      const newTurnCount = isRoundCompleted ? state.turnCount + 1 : state.turnCount;

      // Check win condition
      const living: KingdomPlayerState[] = (Object.values(mergedPlayers) as KingdomPlayerState[]).filter(
        p => !p.isEliminated && p.hp > 0
      );
      let phase = state.phase;
      let winnerId = state.winnerId || null;
      let winnerName = state.winnerName || null;

      if (living.length === 1) {
        phase = 'game_finished';
        winnerId = living[0].id;
        winnerName = living[0].displayName;
        newLogs.unshift(`👑 ZAFER! ${winnerName} tüm krallıkları fethederek şampiyon oldu!`);
      }

      const updateData: Record<string, any> = {
        'kingdomBattleState.players': mergedPlayers,
        'kingdomBattleState.market': newMarket,
        'kingdomBattleState.marketDeck': newMarketDeck,
        'kingdomBattleState.activePlayerId': nextPlayerId,
        'kingdomBattleState.turnCount': newTurnCount,
        'kingdomBattleState.logs': newLogs.slice(0, 15),
        'kingdomBattleState.lastActionSummary': summaryText,
        'kingdomBattleState.phase': phase
      };

      if (winnerId) {
        updateData['kingdomBattleState.winnerId'] = winnerId;
        updateData['kingdomBattleState.winnerName'] = winnerName;
      }

      try {
        await updateDoc(doc(db, 'rooms', room.id), updateData);

        // Bot AI remark & character voice speech
        const attackSummaryForBot = totalAttackPower > 0
          ? (botActionPhrases.length > 0 ? botActionPhrases.join('. ') : `Toplam ${totalAttackPower} saldırı gücü kullandım.`)
          : `Bu tur saldırı yapmadım, savunmamı kurdum.`;

        requestBotAIComment({
          botName: activeP.displayName,
          gameType: 'Krallık Savaşı',
          situation: `Kendi sıramda hamlemi tamamladım: ${summaryText}. ${attackSummaryForBot}. Kalan canım: ${updatedBot.hp}, Kule sayım: ${updatedBot.buildings.length}.`,
          actorName: activeP.displayName,
          actorType: 'bot_itself',
          humanPlayerName: user.displayName || 'Oyuncu'
        }).then(async (comment) => {
          if (comment) {
            speakAsBot(activeP.displayName, comment);
            try {
              await addDoc(collection(db, 'rooms', room.id, 'messages'), {
                senderId: activeP.id,
                senderName: `🤖 ${activeP.displayName}`,
                text: comment,
                timestamp: serverTimestamp()
              });
            } catch (chatErr) {
              console.error('Error posting bot chat message:', chatErr);
            }
          }
        }).catch(() => {});
      } catch (e) {
        console.error('Error executing bot turn:', e);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [isHost, state, room.id, user.uid]);

  // Accessibility Announcements for Key Events
  const announceCurrentStatus = () => {
    if (!myPlayer) return;
    announce(`Durumunuz: ${myPlayer.hp}/50 Can. Mevcut Kaynaklar: ${myPlayer.gold} Altın, ${myPlayer.attack} Saldırı Gücü. Elinizde ${myPlayer.hand.length} kart, masanızda ${myPlayer.buildings.length} kule var.`, 'assertive');
  };

  const announceMarketSummary = () => {
    if (!state?.market) return;
    const cards = state.market.map((c, i) => `${i + 1}: ${c.name} (${c.cost} Altın, ${c.description})`).join('. ');
    announce(`Pazardaki Kartlar: ${cards}`, 'assertive');
  };

  const announceEnemyStatus = () => {
    if (!state?.players) return;
    const info = (Object.values(state.players) as KingdomPlayerState[])
      .filter((p: KingdomPlayerState) => p.id !== user.uid)
      .map((p: KingdomPlayerState) => `${p.displayName}: ${p.hp} Can, ${p.buildings.length} Kule ${p.isEliminated ? '(Elendi)' : ''}`)
      .join(', ');
    announce(`Rakiplerin Durumu: ${info}`, 'assertive');
  };

  // Keyboard navigation for Hand Cards
  const handleHandKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (!myPlayer || myPlayer.hand.length === 0) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = Math.min(myPlayer.hand.length - 1, index + 1);
      setFocusedHandIdx(next);
      document.getElementById(`hand-card-${next}`)?.focus({ preventScroll: true });
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = Math.max(0, index - 1);
      setFocusedHandIdx(prev);
      document.getElementById(`hand-card-${prev}`)?.focus({ preventScroll: true });
    } else if (e.key === 'Home') {
      e.preventDefault();
      setFocusedHandIdx(0);
      document.getElementById('hand-card-0')?.focus({ preventScroll: true });
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = myPlayer.hand.length - 1;
      setFocusedHandIdx(last);
      document.getElementById(`hand-card-${last}`)?.focus({ preventScroll: true });
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handlePlayCard(index);
    } else if (e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      handlePlayAllCards();
    } else if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      announceMarketSummary();
    } else if (e.key === 's' || e.key === 'S') {
      e.preventDefault();
      announceCurrentStatus();
    } else if (e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      announceEnemyStatus();
    }
  };

  // Keyboard navigation for Market Cards
  const handleMarketKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (!state?.market || state.market.length === 0) return;
    const marketLen = state.market.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.min(marketLen - 1, index + 1);
      setFocusedMarketIdx(next);
      document.getElementById(`market-card-${next}`)?.focus({ preventScroll: true });
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = Math.max(0, index - 1);
      setFocusedMarketIdx(prev);
      document.getElementById(`market-card-${prev}`)?.focus({ preventScroll: true });
    } else if (e.key === 'Home') {
      e.preventDefault();
      setFocusedMarketIdx(0);
      document.getElementById('market-card-0')?.focus({ preventScroll: true });
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = marketLen - 1;
      setFocusedMarketIdx(last);
      document.getElementById(`market-card-${last}`)?.focus({ preventScroll: true });
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleBuyCard(index);
    } else if (e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      announceMarketSummary();
    } else if (e.key === 's' || e.key === 'S') {
      e.preventDefault();
      announceCurrentStatus();
    }
  };

  return (
    <div className="flex flex-col h-full bg-neutral-950 text-white rounded-3xl border border-white/10 overflow-hidden font-sans">
      {/* Top Accessible Bar */}
      <div className="bg-neutral-900 px-4 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-purple-400 flex items-center gap-1.5">
            <Crown size={15} /> Krallık Savaşları
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowHelpModal(true)}
            className="p-1.5 text-neutral-400 hover:text-white rounded hover:bg-neutral-800 transition-colors"
            aria-label="Nasıl Oynanır ve Kısayollar"
          >
            <HelpCircle size={16} />
          </button>
        </div>
      </div>

      {/* Header & Status Bar */}
      <header className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 bg-neutral-900/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-500/20 text-purple-400 rounded-2xl border border-purple-500/30">
            <Crown size={24} />
          </div>
          <div>
            <h2 className="font-black text-xl tracking-tight uppercase flex items-center gap-2">
              {room.name}
              {state?.phase === 'turn_action' && (
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold animate-pulse ${
                  isMyTurn ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                }`}>
                  {isMyTurn ? 'SIRA SİZDE' : `Sıra: ${activePlayerObj?.displayName || 'Rakipte'}`}
                </span>
              )}
            </h2>
            <p className="text-xs text-neutral-400 font-medium">
              Tur {state?.turnCount || 1} • 50 Can • Deste İnşa & Krallık Savaşı
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {(!state || state.phase === 'waiting' || state.phase === 'game_finished') && isHost && (
            <>
              <button
                onClick={handleAddBot}
                className="px-4 py-2.5 bg-indigo-600/30 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/40 rounded-xl font-bold text-sm flex items-center gap-2 transition-all focus:ring-2 focus:ring-indigo-400"
                aria-label="Bot Ekle"
              >
                <UserPlus size={16} /> Bot Ekle
              </button>
              <button
                onClick={handleStartGame}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-purple-900/30 transition-all focus:ring-2 focus:ring-purple-400"
                aria-label="Krallık Savaşını Başlat"
              >
                <Play size={16} /> {state?.phase === 'game_finished' ? 'Yeniden Başlat' : 'Savaşı Başlat'}
              </button>
            </>
          )}

          {isMyTurn && (
            <>
              <button
                id="btn-play-all"
                onClick={handlePlayAllCards}
                disabled={!myPlayer || myPlayer.hand.length === 0}
                className="px-3.5 py-2 bg-emerald-600/90 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-md focus:ring-2 focus:ring-emerald-400 focus:outline-none"
                aria-label="Tüm Kartları Masaya Sür (A tuşu)"
              >
                <Sparkles size={14} /> Tümünü Oyna (A)
              </button>
              <button
                id="btn-end-turn"
                onClick={handleEndTurn}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-md focus:ring-2 focus:ring-amber-400 focus:outline-none"
                aria-label="Turu Bitir ve 5 Yeni Kart Çek"
              >
                <ArrowRight size={14} /> Turu Bitir
              </button>
            </>
          )}
        </div>
      </header>

      {/* Desktop & Mobile Interactive Turn Step Indicator (Sıralı Aşama Çubuğu) */}
      {state?.phase === 'turn_action' && (
        <div className="bg-neutral-950/95 border-b border-white/10 px-3 sm:px-6 py-2.5 backdrop-blur-md sticky top-0 z-30 shadow-lg">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            {/* Steps Track */}
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-0.5">
              {[
                { step: 'play' as const, num: '1', title: 'Kartlarını Oyna', icon: Layers, count: myPlayer?.hand?.length || 0, badge: `${myPlayer?.hand?.length || 0} Kart` },
                { step: 'attack' as const, num: '2', title: 'Hedef Seç & Saldır', icon: Swords, count: myPlayer?.attack || 0, badge: `${myPlayer?.attack || 0} Güç` },
                { step: 'market' as const, num: '3', title: 'Pazar Alışverişi', icon: Coins, count: myPlayer?.gold || 0, badge: `${myPlayer?.gold || 0} Altın` },
                { step: 'end' as const, num: '4', title: 'Turu Tamamla', icon: CheckCircle, badge: '5 Yeni Kart' }
              ].map((s) => {
                const isActive = isMyTurn && turnStep === s.step;
                const StepIcon = s.icon;

                return (
                  <button
                    key={s.step}
                    onClick={() => {
                      setTurnStep(s.step);
                      if (s.step === 'play') setMobileTab('hand');
                      else if (s.step === 'attack') setMobileTab('battle');
                      else if (s.step === 'market') setMobileTab('market');
                      else setMobileTab('hand');
                      triggerHaptic('light');
                      soundEffects.playUiClick();
                    }}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all shrink-0 ${
                      isActive
                        ? s.step === 'play'
                          ? 'bg-purple-600 border-purple-400 text-white shadow-md shadow-purple-900/50 ring-2 ring-purple-400/40'
                          : s.step === 'attack'
                          ? 'bg-rose-600 border-rose-400 text-white shadow-md shadow-rose-900/50 ring-2 ring-rose-400/40'
                          : s.step === 'market'
                          ? 'bg-amber-600 border-amber-400 text-white shadow-md shadow-amber-900/50 ring-2 ring-amber-400/40'
                          : 'bg-emerald-600 border-emerald-400 text-white shadow-md shadow-emerald-900/50 ring-2 ring-emerald-400/40'
                        : 'bg-neutral-900/80 border-white/10 text-neutral-400 hover:text-white hover:border-white/20'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                      isActive ? 'bg-white text-neutral-950' : 'bg-neutral-800 text-neutral-400'
                    }`}>
                      {s.num}
                    </span>
                    <StepIcon size={14} />
                    <span className="whitespace-nowrap">{s.title}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-md font-mono ${
                      isActive ? 'bg-black/25 text-white' : 'bg-neutral-800 text-neutral-400'
                    }`}>
                      {s.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Turn Guidance / Quick Phase Action Buttons */}
            {isMyTurn ? (
              <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
                {turnStep === 'play' && (
                  <>
                    <button
                      onClick={handlePlayAllCards}
                      disabled={!myPlayer || myPlayer.hand.length === 0}
                      className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
                    >
                      <Sparkles size={13} /> Tüm Kartları Masaya Sür
                    </button>
                    <button
                      onClick={() => {
                        setTurnStep('attack');
                        setMobileTab('battle');
                        triggerHaptic('light');
                        soundEffects.playUiClick();
                      }}
                      className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-white/10 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
                    >
                      Saldırıya Geç <ArrowRight size={13} />
                    </button>
                  </>
                )}

                {turnStep === 'attack' && (
                  <>
                    <button
                      onClick={() => {
                        setTurnStep('market');
                        setMobileTab('market');
                        triggerHaptic('light');
                        soundEffects.playUiClick();
                      }}
                      className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-amber-900/40 active:scale-95 transition-all"
                    >
                      <Coins size={14} /> Pazara Geç (Alışveriş Yap) <ArrowRight size={13} />
                    </button>
                  </>
                )}

                {turnStep === 'market' && (
                  <>
                    <button
                      onClick={() => {
                        setTurnStep('end');
                        triggerHaptic('light');
                        soundEffects.playUiClick();
                      }}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-900/40 active:scale-95 transition-all"
                    >
                      <CheckCircle size={14} /> Alışveriş Bitti, Turu Tamamla <ArrowRight size={13} />
                    </button>
                  </>
                )}

                {/* Prominent End Turn Button (Always Available) */}
                <button
                  id="btn-end-turn-prominent"
                  onClick={handleEndTurn}
                  className={`px-4 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-lg active:scale-95 transition-all ${
                    turnStep === 'end'
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-black animate-pulse ring-2 ring-emerald-300'
                      : 'bg-amber-500 hover:bg-amber-400 text-black'
                  }`}
                  aria-label="Turu Bitir ve 5 Yeni Kart Çek"
                >
                  <ArrowRight size={14} /> Turu Bitir
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
                <span>{state.players[state.activePlayerId || '']?.displayName || 'Rakip'} hamlesini yapıyor...</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Tabs (visible on mobile / tablet, hidden on desktop lg:hidden) */}
      {state?.phase === 'turn_action' && (
        <div className="lg:hidden px-3 py-2 bg-neutral-900/90 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar" role="tablist" aria-label="Krallık Savaşı Görünümleri">
          <button
            role="tab"
            aria-selected={mobileTab === 'hand'}
            onClick={() => {
              setMobileTab('hand');
              triggerHaptic('light');
              soundEffects.playUiClick();
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all min-h-[44px] ${
              mobileTab === 'hand'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-900/40'
                : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            <Layers size={14} />
            <span>Kartlarım ({myPlayer?.hand?.length || 0})</span>
          </button>

          <button
            role="tab"
            aria-selected={mobileTab === 'market'}
            onClick={() => {
              setMobileTab('market');
              triggerHaptic('light');
              soundEffects.playUiClick();
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all min-h-[44px] relative ${
              mobileTab === 'market'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-900/40'
                : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            <Coins size={14} />
            <span>Pazar ({state?.market?.length || 0})</span>
            {affordableMarketCount > 0 && isMyTurn && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse ml-0.5" />
            )}
          </button>

          <button
            role="tab"
            aria-selected={mobileTab === 'battle'}
            onClick={() => {
              setMobileTab('battle');
              triggerHaptic('light');
              soundEffects.playUiClick();
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all min-h-[44px] relative ${
              mobileTab === 'battle'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-900/40'
                : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            <Swords size={14} />
            <span>Saldırı & Rakipler</span>
            {myPlayer && myPlayer.attack > 0 && isMyTurn && (
              <span className="px-1.5 py-0.5 bg-rose-500 text-white text-[10px] font-black rounded-full ml-0.5 animate-bounce">
                {myPlayer.attack}⚔️
              </span>
            )}
          </button>

          <button
            role="tab"
            aria-selected={mobileTab === 'logs'}
            onClick={() => {
              setMobileTab('logs');
              triggerHaptic('light');
              soundEffects.playUiClick();
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all min-h-[44px] ${
              mobileTab === 'logs'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/40'
                : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            <Sparkles size={14} />
            <span>Günlük</span>
          </button>
        </div>
      )}

      {/* Screen Reader Fast Triggers */}
      <div className="sr-only">
        <button onClick={announceCurrentStatus}>Kendi can ve kaynak durumumu oku</button>
        <button onClick={announceMarketSummary}>Pazarı ve satın alınabilir kartları oku</button>
        <button onClick={announceEnemyStatus}>Rakiplerin durumunu oku</button>
      </div>

      {/* Main Board Arena */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6 pb-48 lg:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 custom-scrollbar">

        {/* Game Finished Victory Podium */}
        {state?.phase === 'game_finished' && (
          <div className="lg:col-span-12 bg-gradient-to-br from-purple-950/80 via-neutral-900 to-neutral-950 border-2 border-purple-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-6 animate-fadeIn" role="dialog" aria-label="Krallık Savaşı Sonucu">
            <div className="inline-flex p-4 rounded-3xl bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-lg">
              <Crown size={48} className="animate-bounce" />
            </div>
            
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-purple-400 block mb-1">
                Savaş Tamamlandı
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                {state.winnerId === user.uid ? '🏆 TEBRİKLER, ZAFER SİZİN!' : `👑 Kazanan: ${state.winnerName || 'Bilinmeyen Hükümdar'}`}
              </h2>
              <p className="text-sm text-neutral-300 mt-2 max-w-md mx-auto">
                {state.winnerId === user.uid 
                  ? 'Tüm rakiplerinizi alt ederek krallığın tek hakimi siz oldunuz!' 
                  : `${state.winnerName} tüm krallıkları dize getirdi.`}
              </p>
            </div>

            {/* Match Participants & Friend Action */}
            <div className="max-w-xl mx-auto bg-neutral-950/70 border border-white/10 rounded-2xl p-4 text-left space-y-3">
              <p className="text-xs font-black uppercase tracking-wider text-neutral-400">Oyuncular & Sıralama</p>
              <div className="space-y-2">
                {allPlayersList
                  .slice()
                  .sort((a, b) => b.hp - a.hp)
                  .map((p, idx) => {
                    const isWinner = p.id === state.winnerId;
                    const friendStatus = getFriendStatus(p.id);
                    return (
                      <div key={p.id} className={`flex items-center justify-between p-3 rounded-xl border ${
                        isWinner ? 'bg-amber-500/10 border-amber-500/30' : 'bg-neutral-900 border-white/5'
                      }`}>
                        <div className="flex items-center gap-3">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                            isWinner ? 'bg-amber-500 text-black' : 'bg-neutral-800 text-neutral-400'
                          }`}>
                            {idx + 1}
                          </span>
                          <div>
                            <p className="font-bold text-sm text-white flex items-center gap-1.5">
                              {p.displayName}
                              {p.id === user.uid && <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded font-bold">Siz</span>}
                              {isWinner && <Crown size={14} className="text-amber-400 inline" />}
                            </p>
                            <p className="text-[11px] text-neutral-400">
                              {p.isBot ? 'Yapay Zeka Bot' : 'Oyuncu'} • {p.isEliminated ? 'Elendi' : `${p.hp} Can`}
                            </p>
                          </div>
                        </div>

                        {!p.isBot && p.id !== user.uid && (
                          <div>
                            {friendStatus === 'accepted' ? (
                              <span className="text-xs text-emerald-400 font-bold bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-xl flex items-center gap-1">
                                <Check size={13} /> Arkadaş
                              </span>
                            ) : friendStatus === 'pending' ? (
                              <span className="text-xs text-amber-400 font-bold bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 rounded-xl">
                                ⏳ İstek Bekliyor
                              </span>
                            ) : (
                              <button
                                onClick={() => handleSendFriendRequest(p.id, p.displayName)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition-all active:scale-95"
                              >
                                <UserPlus size={14} /> Arkadaş Ekle
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>

            {isHost && (
              <div className="pt-2">
                <button
                  onClick={handleStartGame}
                  className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-2xl font-black text-sm uppercase tracking-wider flex items-center gap-2 mx-auto shadow-lg shadow-purple-900/40 transition-all focus:ring-2 focus:ring-purple-400 active:scale-95"
                >
                  <RotateCcw size={16} /> Yeni Savaş Başlat
                </button>
              </div>
            )}
          </div>
        )}
        
        {/* Left 8 Cols: Player's Hand, Battle Arena & Attack Controls, Market, Buildings */}
        <section className={`lg:col-span-8 space-y-4 lg:space-y-6 ${mobileTab !== 'hand' && mobileTab !== 'market' && mobileTab !== 'battle' ? 'hidden lg:block' : ''}`} aria-label="Savaş Alanı ve Kartlar">
          
          {/* Last Action Announcement Banner */}
          {state?.lastActionSummary && (
            <div className={`bg-purple-950/50 border border-purple-500/40 rounded-2xl px-4 py-3 text-sm text-purple-200 flex items-center justify-between gap-3 shadow-lg shadow-purple-950/50 animate-fadeIn ${mobileTab !== 'hand' ? 'hidden lg:flex' : 'flex'}`} role="status">
              <div className="flex items-center gap-2.5">
                <Sparkles size={18} className="text-purple-400 shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-bold text-[11px] uppercase tracking-wider text-purple-400 block">Son Hamle:</span>
                  <span className="text-white font-medium text-xs sm:text-sm">{state.lastActionSummary}</span>
                </div>
              </div>
            </div>
          )}

          {/* Player Active Stats Bar */}
          {myPlayer && (
            <div className={`bg-neutral-900 border-2 border-purple-500/30 rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl ${mobileTab !== 'hand' && mobileTab !== 'battle' ? 'hidden lg:flex' : 'flex'}`}>
              <div className="flex items-center gap-4">
                {/* HP */}
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center border border-rose-500/30 font-black">
                    <Heart size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-black tracking-wider text-neutral-400">Can Puanı</p>
                    <p className="text-xl font-black text-rose-400">{myPlayer.hp} / 50</p>
                  </div>
                </div>

                {/* Gold */}
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30 font-black">
                    <Coins size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-black tracking-wider text-neutral-400">Mevcut Altın</p>
                    <p className="text-xl font-black text-amber-400">{myPlayer.gold}</p>
                  </div>
                </div>

                {/* Attack */}
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-300 flex items-center justify-center border border-rose-500/30 font-black">
                    <Swords size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-black tracking-wider text-neutral-400">Saldırı Gücü</p>
                    <p className="text-xl font-black text-rose-300">{myPlayer.attack}</p>
                  </div>
                </div>
              </div>

              {/* Mobile Quick Attack Action Shortcut */}
              {isMyTurn && myPlayer.attack > 0 && (
                <button
                  onClick={() => {
                    setTurnStep('attack');
                    setMobileTab('battle');
                    triggerHaptic('light');
                    soundEffects.playUiClick();
                  }}
                  className="lg:hidden w-full py-2.5 px-4 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white rounded-2xl font-black text-xs uppercase flex items-center justify-between shadow-lg shadow-rose-950/50 active:scale-95 transition-all"
                >
                  <span className="flex items-center gap-1.5"><Swords size={16} /> {myPlayer.attack} Saldırı Gücünüz Hazır!</span>
                  <span className="flex items-center gap-1 font-bold">Rakiplere Vur <ArrowRight size={14} /></span>
                </button>
              )}
            </div>
          )}

          {/* 1. STEP: Hand Cards (Eldeki Kartlar) */}
          <div className={`bg-neutral-900 border ${turnStep === 'play' && isMyTurn ? 'border-purple-500/60 ring-2 ring-purple-500/20' : 'border-white/10'} rounded-3xl p-4 sm:p-5 space-y-3 shadow-xl ${mobileTab !== 'hand' ? 'hidden lg:block' : 'block'}`} role="region" aria-label="Elinizdeki Kartlar Bölümü">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/40 text-xs font-black flex items-center justify-center">1</span>
                <h3 className="text-xs font-black uppercase tracking-widest text-purple-400 flex items-center gap-2">
                  <Layers size={16} /> Elinizdeki Kartlar ({myPlayer?.hand?.length || 0} Kart)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {isMyTurn && myPlayer && myPlayer.hand.length > 0 && (
                  <button
                    onClick={handlePlayAllCards}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
                  >
                    <Sparkles size={12} /> Tümünü Oyna (A)
                  </button>
                )}
                {isMyTurn && (
                  <button
                    onClick={() => {
                      setTurnStep('attack');
                      setMobileTab('battle');
                      triggerHaptic('light');
                      soundEffects.playUiClick();
                    }}
                    className="px-3 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-white/10 text-xs font-bold rounded-xl flex items-center gap-1 transition-all"
                  >
                    Saldırıya Geç <ArrowRight size={12} />
                  </button>
                )}
              </div>
            </div>

            {myPlayer?.hand && myPlayer.hand.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3" role="group" aria-label="Kart Listesi">
                {myPlayer.hand.map((card, idx) => {
                  const theme = FACTION_THEMES[card.faction] || FACTION_THEMES.tarafsiz;

                  const cardDescription = [
                    `${card.name}`,
                    card.kind === 'yapi' ? 'Kule Savunma Yapısı' : 'Birlik veya Büyü Kartı',
                    card.description,
                    card.gold > 0 ? `+${card.gold} Altın` : '',
                    card.attack > 0 ? `+${card.attack} Saldırı` : '',
                    card.heal > 0 ? `+${card.heal} Can` : '',
                    `(Kart ${idx + 1} / ${myPlayer.hand.length})`
                  ].filter(Boolean).join('. ');

                  return (
                    <button
                      key={card.id || `card-${idx}-${card.name}`}
                      id={`hand-card-${idx}`}
                      onClick={() => handlePlayCard(idx)}
                      onKeyDown={(e) => handleHandKeyDown(e, idx)}
                      onFocus={() => setFocusedHandIdx(idx)}
                      tabIndex={0}
                      disabled={!isMyTurn}
                      aria-label={cardDescription}
                      aria-posinset={idx + 1}
                      aria-setsize={myPlayer.hand.length}
                      className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all relative ${
                        theme.bg
                      } ${
                        isMyTurn 
                          ? 'border-purple-400/50 hover:border-purple-400 hover:scale-105 cursor-pointer shadow-lg shadow-purple-500/10 focus:ring-4 focus:ring-purple-400 focus:outline-none ring-offset-2 ring-offset-neutral-900' 
                          : 'border-white/10 opacity-75 cursor-default'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${theme.badge}`}>
                            {theme.label}
                          </span>
                          <span className="text-[10px] font-black text-neutral-400 uppercase">
                            {card.kind}
                          </span>
                        </div>
                        <p className="font-black text-sm text-white leading-tight mb-1">{card.name}</p>
                        <p className="text-[11px] text-neutral-300 line-clamp-3 leading-snug">{card.description}</p>
                      </div>

                      <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-black">
                        {card.gold > 0 && <span className="text-amber-400">+{card.gold} Altın</span>}
                        {card.attack > 0 && <span className="text-rose-400">+{card.attack} Hasar</span>}
                        {card.heal > 0 && <span className="text-emerald-400">+{card.heal} Can</span>}
                        {card.kind === 'yapi' && <span className="text-cyan-400 font-bold">🛡️ Kule</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 bg-neutral-950/60 rounded-2xl border border-white/5 text-center text-xs text-neutral-400 space-y-2" tabIndex={0} role="status">
                <p>Elinizdeki kartlar oynandı! Artık rakiplere saldırabilir veya pazara geçebilirsiniz.</p>
                {isMyTurn && (
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      onClick={() => {
                        setTurnStep('attack');
                        setMobileTab('battle');
                        triggerHaptic('light');
                        soundEffects.playUiClick();
                      }}
                      className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center gap-1"
                    >
                      <Swords size={13} /> 2. Aşamaya Geç (Saldır)
                    </button>
                    <button
                      onClick={() => {
                        setTurnStep('market');
                        setMobileTab('market');
                        triggerHaptic('light');
                        soundEffects.playUiClick();
                      }}
                      className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold flex items-center gap-1"
                    >
                      <Coins size={13} /> 3. Aşamaya Geç (Pazar)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. STEP: Attack & Targets Panel (Aşama 2: Hedef Seç ve Saldır) */}
          {isMyTurn && livingEnemies.length > 0 && (
            <div className={`bg-neutral-900 border ${turnStep === 'attack' ? 'border-rose-500/70 ring-2 ring-rose-500/20 shadow-rose-950/40' : 'border-white/10'} rounded-3xl p-4 sm:p-5 space-y-3 shadow-xl ${mobileTab !== 'battle' && mobileTab !== 'hand' ? 'hidden lg:block' : 'block'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 text-xs font-black flex items-center justify-center">2</span>
                  <h3 className="text-xs font-black uppercase tracking-widest text-rose-400 flex items-center gap-2">
                    <Swords size={16} /> Saldırı Aşaması: Hedef Seç & Vur ({myPlayer?.attack || 0} Güç)
                  </h3>
                </div>

                {/* Transition to Market Button */}
                <button
                  onClick={() => {
                    setTurnStep('market');
                    setMobileTab('market');
                    triggerHaptic('light');
                    soundEffects.playUiClick();
                  }}
                  className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-amber-900/40 active:scale-95 transition-all"
                >
                  <Coins size={13} /> Pazar Bölümüne Geç <ArrowRight size={13} />
                </button>
              </div>

              {(() => {
                const selectedEnemy = livingEnemies.find(e => e.id === selectedTargetPlayerId) || livingEnemies[0];
                const enemyBuildings = selectedEnemy?.buildings || [];
                const hasCastleDefense = enemyBuildings.length > 0;
                const canAttackAnyTower = enemyBuildings.some(b => (myPlayer?.attack || 0) >= (b.defense || 3));

                return (
                  <div className="bg-neutral-950/80 p-3.5 rounded-2xl border border-white/5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <label htmlFor="select-attack-target-panel" className="text-xs font-bold text-rose-300">Hedef Rakip:</label>
                        <select
                          id="select-attack-target-panel"
                          value={selectedTargetPlayerId || selectedEnemy?.id || ''}
                          onChange={(e) => setSelectedTargetPlayerId(e.target.value)}
                          className="bg-neutral-900 text-xs font-bold text-white px-2.5 py-1.5 rounded-xl border border-white/10 outline-none focus:ring-2 focus:ring-rose-400"
                          aria-label="Saldırılacak Rakip Seçin"
                        >
                          {livingEnemies.map(e => (
                            <option key={e.id} value={e.id}>
                              {e.displayName} ({e.hp} Can{e.buildings.length > 0 ? `, 🛡️ ${e.buildings.length} Kule` : ', ⚔️ Savunmasız'})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        {hasCastleDefense ? (
                          <span className="text-[11px] bg-cyan-500/20 text-cyan-300 font-bold px-2.5 py-1 rounded-lg border border-cyan-500/30">
                            🛡️ {enemyBuildings.length} Kule Koruyor
                          </span>
                        ) : (
                          <span className="text-[11px] bg-rose-500/20 text-rose-300 font-bold px-2.5 py-1 rounded-lg border border-rose-500/30">
                            ⚔️ Savunmasız (Doğrudan Can Vurulabilir)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Attack Guidance Logic as requested: Kulesi varsa kulesini yıkar, yıkamıyorsa/saldıramıyorsa pazar bölümüne geç */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/5">
                      <button
                        id="btn-attack-target"
                        onClick={() => selectedEnemy && handleAttackTarget(selectedEnemy.id)}
                        disabled={!myPlayer || myPlayer.attack <= 0}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl font-black text-xs uppercase flex items-center gap-1.5 shadow-md shadow-rose-900/40 focus:ring-2 focus:ring-rose-400 focus:outline-none active:scale-95 transition-all"
                        aria-label={
                          myPlayer && myPlayer.attack > 0
                            ? hasCastleDefense
                              ? `${selectedEnemy?.displayName}'in Kulesine ${myPlayer.attack} Saldırı Yap`
                              : `${selectedEnemy?.displayName}'e ${myPlayer.attack} Hasar Vur`
                            : 'Saldırı gücünüz bulunmuyor'
                        }
                      >
                        {hasCastleDefense ? <Building size={14} /> : <Swords size={14} />}
                        {hasCastleDefense ? `Kuleye Vur (${myPlayer?.attack || 0} Güç)` : `${myPlayer?.attack || 0} Can Hasar Vur!`}
                      </button>

                      {/* Tower-specific attack options */}
                      {hasCastleDefense && enemyBuildings.map((b, bIdx) => {
                        const canDestroy = (myPlayer?.attack || 0) >= (b.defense || 3);
                        return (
                          <button
                            key={b.id || bIdx}
                            id={`quick-attack-tower-${selectedEnemy.id}-${b.id || bIdx}`}
                            onClick={() => handleAttackTarget(selectedEnemy.id, b.id)}
                            disabled={!myPlayer || myPlayer.attack <= 0}
                            className={`text-xs font-bold px-2.5 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 ${
                              canDestroy
                                ? 'bg-rose-500/20 text-rose-300 border-rose-400/50 hover:bg-rose-500 hover:text-white cursor-pointer'
                                : 'bg-neutral-900 text-neutral-400 border-white/5 opacity-60 cursor-not-allowed'
                            }`}
                            title={`${b.name} (${b.defense || 3} Can)`}
                            aria-label={`${selectedEnemy.displayName}'in ${b.name} kulesine saldır (${b.defense || 3} Can). ${canDestroy ? 'Yıkılabilir' : 'Yetersiz saldırı gücü'}`}
                          >
                            <span>🏰 {b.name} ({b.defense || 3} Can)</span>
                            {canDestroy ? (
                              <span className="bg-rose-600 text-white text-[9px] px-1.5 py-0.2 rounded font-black uppercase">Yık!</span>
                            ) : (
                              <span className="text-neutral-500 text-[9px]">({b.defense || 3} Gerekir)</span>
                            )}
                          </button>
                        );
                      })}

                      {/* Cannot attack notification / helper */}
                      {(!myPlayer || myPlayer.attack <= 0 || (hasCastleDefense && !canAttackAnyTower)) && (
                        <div className="flex items-center gap-2 text-xs text-amber-400/90 font-medium py-1">
                          <span>⚠️ {myPlayer && myPlayer.attack > 0 ? 'Mevcut saldırı gücünüz kuleleri yıkmaya yetmiyor.' : 'Saldırı gücünüz kalmadı.'}</span>
                          <button
                            onClick={() => {
                              setTurnStep('market');
                              setMobileTab('market');
                              triggerHaptic('light');
                              soundEffects.playUiClick();
                            }}
                            className="underline font-bold hover:text-amber-300"
                          >
                            Pazar bölümüne geç →
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* 3. STEP: Market Section (Aşama 3: Pazar Bölümü & Alışveriş) */}
          <div className={`bg-neutral-900 border ${turnStep === 'market' ? 'border-amber-500/70 ring-2 ring-amber-500/20 shadow-amber-950/40' : 'border-white/10'} rounded-3xl p-4 sm:p-5 space-y-3 shadow-xl ${mobileTab !== 'market' ? 'hidden lg:block' : 'block'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs font-black flex items-center justify-center">3</span>
                <h3 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-2">
                  <Coins size={16} aria-hidden="true" /> Krallık Pazarı ({myPlayer?.gold || 0} Altınınız Var)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={announceMarketSummary}
                  className="text-[11px] font-bold text-amber-400 hover:underline mr-2"
                >
                  Pazarı Seslendir
                </button>
                {/* Turu Bitir Button right next to market shopping */}
                {isMyTurn && (
                  <button
                    onClick={handleEndTurn}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-950/50 active:scale-95 transition-all"
                    aria-label="Alışverişi tamamla ve Turu Bitir"
                  >
                    <CheckCircle size={14} /> Alışverişi Tamamla & Turu Bitir
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3" role="region" aria-label="Pazardaki Kartlar">
              {state?.market?.map((card, idx) => {
                const canAfford = isMyTurn && myPlayer && myPlayer.gold >= card.cost;
                const theme = FACTION_THEMES[card.faction] || FACTION_THEMES.tarafsiz;

                const cardAria = [
                  `${card.name}`,
                  `Ücreti ${card.cost} Altın`,
                  card.kind === 'yapi' ? 'Kule Savunma Yapısı' : 'Birlik Kartı',
                  card.description,
                  canAfford ? 'Satın al' : `Yetersiz altın (${myPlayer?.gold || 0} altın var)`,
                  `(Pazar kartı ${idx + 1} / ${state.market.length})`
                ].filter(Boolean).join('. ');

                return (
                  <button
                    key={card.id || `market-card-${idx}`}
                    id={`market-card-${idx}`}
                    onClick={() => handleBuyCard(idx)}
                    onKeyDown={(e) => handleMarketKeyDown(e, idx)}
                    onFocus={() => setFocusedMarketIdx(idx)}
                    tabIndex={0}
                    aria-label={cardAria}
                    aria-posinset={idx + 1}
                    aria-setsize={state.market.length}
                    aria-disabled={!canAfford}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all relative ${
                      theme.bg
                    } ${
                      canAfford 
                        ? 'border-amber-400 shadow-lg shadow-amber-500/10 hover:scale-105 cursor-pointer ring-1 ring-amber-400/50 focus:ring-4 focus:ring-amber-400 focus:outline-none ring-offset-2 ring-offset-neutral-900' 
                        : 'border-white/10 opacity-70 cursor-pointer hover:border-amber-500/30 focus:ring-4 focus:ring-amber-400/60 focus:outline-none'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${theme.badge}`}>
                          {theme.label}
                        </span>
                        <span className="font-black text-amber-400 flex items-center gap-0.5">
                          <Coins size={12} /> {card.cost}
                        </span>
                      </div>
                      <p className="font-bold text-sm text-white leading-tight mb-1">{card.name}</p>
                      <p className="text-[11px] text-neutral-300 line-clamp-3 leading-snug">{card.description}</p>
                    </div>

                    {canAfford ? (
                      <span className="mt-2 text-[10px] font-black uppercase tracking-wider text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded text-center">
                        Satın Al (Enter)
                      </span>
                    ) : (
                      <span className="mt-2 text-[10px] font-bold text-neutral-400 bg-white/5 px-2 py-0.5 rounded text-center">
                        {card.cost} Altın Gerekli
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Player Buildings / Outposts in Play */}
          {myPlayer && myPlayer.buildings.length > 0 && (
            <div className={`bg-neutral-900 border border-cyan-500/30 rounded-3xl p-4 sm:p-5 space-y-3 shadow-xl ${mobileTab !== 'hand' ? 'hidden lg:block' : 'block'}`}>
              <h3 className="text-xs font-black uppercase tracking-widest text-cyan-400 flex items-center gap-2">
                <Building size={16} /> Aktif Kuleleriniz & Savunma Yapılarınız ({myPlayer.buildings.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {myPlayer.buildings.map((b, idx) => (
                  <div
                    key={b.id || idx}
                    className="p-3 bg-cyan-950/20 border border-cyan-500/40 rounded-2xl space-y-1"
                    aria-label={`${b.name}, Savunma Gücü: ${b.defense || 4}. ${b.isOutpost ? 'Muhafız Kulesi' : 'Destek Yapısı'}`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-cyan-300">{b.name}</span>
                      <span className="px-1.5 py-0.5 bg-cyan-500/20 text-cyan-300 rounded font-black text-[10px]">
                        🛡️ {b.defense || 4} Can
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400 leading-tight">{b.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </section>

        {/* Right 4 Cols: Enemy Kingdoms & Live Battle Log */}
        <section className={`lg:col-span-4 space-y-4 lg:space-y-6 ${mobileTab !== 'battle' && mobileTab !== 'logs' ? 'hidden lg:block' : ''}`} aria-label="Düşman Krallıklar ve Savaş Günlüğü">
          
          {/* Enemy Kingdoms / Lobby Players List */}
          <div className={`bg-neutral-900 border border-white/10 rounded-3xl p-4 sm:p-5 space-y-3 shadow-xl ${mobileTab !== 'battle' ? 'hidden lg:block' : 'block'}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-widest text-neutral-400 flex items-center gap-2">
                <Swords size={16} /> {(!state || state.phase === 'waiting') ? `Masadaki Oyuncular ve Botlar (${getPlayerList().length})` : `Rakipler (${livingEnemies.length} Canlı)`}
              </h3>
              {(!state || state.phase === 'waiting') && isHost && (
                <button
                  onClick={handleAddBot}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 bg-indigo-500/10 px-2 py-1 rounded-lg border border-indigo-500/20"
                  aria-label="Bot Ekle"
                >
                  <UserPlus size={13} /> + Bot Ekle
                </button>
              )}
            </div>

            {(!state || state.phase === 'waiting') ? (
              <div className="space-y-2">
                {getPlayerList().map((p) => {
                  const friendStatus = getFriendStatus(p.id);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-3 bg-neutral-950/60 rounded-2xl border border-white/5"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold border ${
                          p.isBot ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500/30' : 'bg-neutral-800 text-neutral-300 border-white/10'
                        }`}>
                          {p.isBot ? <BotIcon size={16} /> : <UserIcon size={16} />}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-white flex items-center gap-1.5">
                            {p.displayName}
                            {p.id === user.uid && <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-neutral-300">Siz</span>}
                          </p>
                          <p className="text-[11px] text-neutral-500">{p.isBot ? 'Yapay Zeka Bot' : 'Oyuncu'}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {!p.isBot && p.id !== user.uid && (
                          <div>
                            {friendStatus === 'accepted' ? (
                              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-lg flex items-center gap-1">
                                <Check size={11} /> Arkadaş
                              </span>
                            ) : friendStatus === 'pending' ? (
                              <span className="text-[10px] font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-lg">
                                ⏳ İstek İletildi
                              </span>
                            ) : (
                              <button
                                onClick={() => handleSendFriendRequest(p.id, p.displayName)}
                                className="px-2 py-1 bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-all active:scale-95"
                                title="Arkadaş Ekle"
                                aria-label={`${p.displayName} kullanıcısını arkadaş ekle`}
                              >
                                <UserPlus size={12} /> + Arkadaş
                              </button>
                            )}
                          </div>
                        )}

                        {isHost && p.isBot && (
                          <button
                            onClick={() => handleRemoveBot(p.id)}
                            className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                            title="Botu Çıkar"
                            aria-label={`${p.displayName} botunu çıkar`}
                          >
                            <UserMinus size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                {allPlayersList
                  .filter((p: KingdomPlayerState) => p.id !== user.uid)
                  .map((p: KingdomPlayerState) => {
                    const isCurrentActive = state?.activePlayerId === p.id;
                    const isEliminated = p.isEliminated || p.hp <= 0;
                    const friendStatus = getFriendStatus(p.id);

                    return (
                      <div
                        key={p.id}
                        className={`p-3.5 rounded-2xl border transition-all ${
                          isEliminated
                            ? 'bg-neutral-950/80 border-white/5 opacity-50'
                            : isCurrentActive
                            ? 'bg-purple-950/30 border-purple-500 ring-2 ring-purple-400/30'
                            : 'bg-neutral-950/60 border-white/10'
                        }`}
                        aria-label={`${p.displayName}, ${p.hp}/50 Can, ${p.buildings.length} Kule. ${isEliminated ? 'Elendi' : ''}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-neutral-800 flex items-center justify-center text-neutral-300 font-bold border border-white/5">
                              {p.isBot ? <BotIcon size={16} /> : <UserIcon size={16} />}
                            </div>
                            <div>
                              <p className="font-bold text-sm text-white flex items-center gap-1.5">
                                {p.displayName}
                                {isCurrentActive && (
                                  <span className="text-[9px] bg-purple-500/20 text-purple-300 px-1.5 py-0.2 rounded font-black">
                                    Oynuyor
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-neutral-400">
                                {p.buildings.length} Kule • {p.deck.length + p.discardPile.length + p.hand.length} Kart
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {!p.isBot && p.id !== user.uid && (
                              <div>
                                {friendStatus === 'accepted' ? (
                                  <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                                    <Check size={10} /> Arkadaş
                                  </span>
                                ) : friendStatus === 'pending' ? (
                                  <span className="text-[9px] font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 rounded-md">
                                    ⏳ İstek
                                  </span>
                                ) : (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSendFriendRequest(p.id, p.displayName);
                                    }}
                                    className="px-2 py-0.5 bg-emerald-600/30 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all active:scale-95"
                                    title="Arkadaş Ekle"
                                    aria-label={`${p.displayName} kullanıcısını arkadaş ekle`}
                                  >
                                    <UserPlus size={10} /> + Arkadaş
                                  </button>
                                )}
                              </div>
                            )}

                            <div className="text-right">
                              <p className={`font-black text-sm ${isEliminated ? 'text-neutral-500 line-through' : 'text-rose-400'}`}>
                                ❤️ {p.hp} HP
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Enemy Buildings & Target Buttons */}
                        {p.buildings.length > 0 && !isEliminated && (
                          <div className="mt-2 pt-2 border-t border-white/10 space-y-1.5">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Kuleleri:</p>
                            <div className="flex flex-wrap gap-1.5">
                              {p.buildings.map((b, bIdx) => {
                                const canAttackBuilding = isMyTurn && myPlayer && myPlayer.attack >= (b.defense || 3);
                                return (
                                  <button
                                    key={b.id || `enemy-b-${p.id}-${bIdx}`}
                                    id={`enemy-building-${p.id}-${b.id || bIdx}`}
                                    onClick={() => handleAttackTarget(p.id, b.id)}
                                    aria-disabled={!canAttackBuilding}
                                    className={`text-[10px] font-bold px-2 py-1 rounded-lg border flex items-center gap-1 transition-colors ${
                                      canAttackBuilding
                                        ? 'bg-rose-600/30 border-rose-500 text-rose-300 hover:bg-rose-600 hover:text-white cursor-pointer focus:ring-2 focus:ring-rose-400 focus:outline-none'
                                        : 'bg-neutral-800 border-white/5 text-neutral-400 opacity-70 cursor-pointer hover:border-rose-400/40 focus:ring-2 focus:ring-rose-400/40 focus:outline-none'
                                    }`}
                                    aria-label={`${p.displayName}'in ${b.name} kulesine saldır (${b.defense || 3} Can). ${canAttackBuilding ? 'Yıkmak için tıklayın' : 'Yetersiz saldırı gücü'}`}
                                  >
                                    <span>🏰 {b.name} ({b.defense || 3} Can)</span>
                                    {canAttackBuilding && (
                                      <span className="text-[8px] bg-rose-600 text-white px-1 rounded uppercase">Yık!</span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Direct Attack Rival Action Button */}
                        {!isEliminated && isMyTurn && (
                          <div className="mt-2.5 pt-2 border-t border-white/10">
                            <button
                              id={`btn-attack-enemy-card-${p.id}`}
                              onClick={() => handleAttackTarget(p.id)}
                              disabled={!myPlayer || myPlayer.attack <= 0}
                              className={`w-full py-2 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-md ${
                                myPlayer && myPlayer.attack > 0
                                  ? 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-rose-950/50 cursor-pointer focus:ring-2 focus:ring-rose-400 focus:outline-none'
                                  : 'bg-neutral-800/80 text-neutral-400 opacity-60 cursor-not-allowed border border-white/5'
                              }`}
                              aria-label={`${p.displayName} hedefine saldır. ${myPlayer && myPlayer.attack > 0 ? `${myPlayer.attack} Saldırı Gücü Kullan` : 'Saldırı gücünüz bulunmuyor'}`}
                            >
                              <Swords size={14} className={myPlayer && myPlayer.attack > 0 ? 'animate-pulse' : ''} />
                              <span>
                                {myPlayer && myPlayer.attack > 0
                                  ? p.buildings.length > 0
                                    ? `Rakibe Saldır (${myPlayer.attack} Güç)`
                                    : `${p.displayName}'e Saldır (${myPlayer.attack} Hasar Vur!)`
                                  : 'Saldırı Gücü Yok (0 ⚔️)'}
                              </span>
                            </button>
                          </div>
                        )}

                        {!isEliminated && !isMyTurn && (
                          <div className="mt-2 pt-1.5 border-t border-white/5 text-[10px] text-neutral-500 flex items-center justify-between">
                            <span>Sıra rakipte</span>
                            <span>{p.buildings.length > 0 ? `🛡️ ${p.buildings.length} Kule Koruyor` : '⚔️ Savunmasız'}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Battle Logs */}
          <div className={`bg-neutral-900 border border-white/10 rounded-3xl p-4 sm:p-5 space-y-3 shadow-xl ${mobileTab !== 'logs' ? 'hidden lg:block' : 'block'}`}>
            <h3 className="text-xs font-black uppercase tracking-widest text-neutral-400 flex items-center gap-2">
              <Sparkles size={16} aria-hidden="true" /> Canlı Savaş Günlüğü
            </h3>
            <div 
              className="bg-neutral-950/80 p-3 rounded-2xl border border-white/5 max-h-48 overflow-y-auto space-y-1.5 text-xs text-neutral-300 custom-scrollbar focus:ring-2 focus:ring-purple-400 focus:outline-none"
              role="region"
              aria-label="Canlı Savaş Günlüğü Geçmişi. Geçmiş tüm hamleleri buradan inceleyebilirsiniz."
              tabIndex={0}
            >
              {state?.logs?.map((log, i) => (
                <p key={i} className="leading-relaxed border-b border-white/5 pb-1 last:border-0">{log}</p>
              ))}
            </div>
          </div>

        </section>
      </div>

      {/* Help Modal */}
      {showHelpModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" 
          role="dialog" 
          aria-modal="true" 
          aria-labelledby="help-dialog-title"
          onClick={() => setShowHelpModal(false)}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-neutral-900 border border-white/10 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 id="help-dialog-title" className="text-lg font-bold flex items-center gap-2 text-purple-400">
                <Crown size={20} /> Krallık Savaşları Nasıl Oynanır?
              </h3>
              <button onClick={() => setShowHelpModal(false)} className="p-1.5 text-neutral-400 hover:text-white rounded-lg">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-neutral-300 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
              <p>
                <strong className="text-white">Oyunun Amacı:</strong> 50 can ile başlarsınız. Ortak pazardan yeni kartlar ve kuleler satın alarak kendi destenizi inşa edin, rakiplerin canını sıfırlayarak tek kalan hükümdar olun!
              </p>
              
              <div className="p-3 bg-neutral-950 rounded-2xl border border-white/5 space-y-2">
                <p className="font-bold text-amber-400">3 Temel Kaynak:</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li><strong>🪙 Altın:</strong> Pazardan güçlü şövalyeler, büyüler ve kaleler satın alır.</li>
                  <li><strong>⚔️ Saldırı:</strong> Düşmanın canını azaltır veya kulelerini yıkar.</li>
                  <li><strong>❤️ Şifa / Can:</strong> Kalenizin sağlığını yeniler.</li>
                </ul>
              </div>

              <div className="p-3 bg-neutral-950 rounded-2xl border border-white/5 space-y-2">
                <p className="font-bold text-cyan-400">Kuleler & Muhafızlar:</p>
                <p>Yapı kartları masada sürekli kalır. Eğer bir oyuncunun <em>Muhafız Kulesi</em> varsa, rakipleri doğrudan kaleye saldıramaz; önce kuleyi yıkmak zorundadır!</p>
              </div>

              <div className="p-3 bg-neutral-950 rounded-2xl border border-white/5 space-y-2">
                <p className="font-bold text-emerald-400">Klavye Kısayolları:</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li><strong>Ok Tuşları:</strong> Eldeki kartlar arasında gezin.</li>
                  <li><strong>Boşluk / Enter:</strong> Seçili kartı oyna.</li>
                  <li><strong>A Tuşu:</strong> Eldeki tüm kartları tek tuşla masaya sür.</li>
                  <li><strong>P Tuşu:</strong> Pazarı seslendir.</li>
                  <li><strong>S Tuşu:</strong> Kendi can ve kaynaklarını oku.</li>
                  <li><strong>E Tuşu:</strong> Rakiplerin can durumunu oku.</li>
                </ul>
              </div>
            </div>

            <button
              onClick={() => setShowHelpModal(false)}
              className="w-full py-3 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold text-white text-sm"
            >
              Anladım
            </button>
          </div>
        </div>
      )}

      {/* Mobile / APK Dedicated Bottom Action Dock */}
      <MobileGameActionBar
        gameTitle="Krallık Savaşları"
        isMyTurn={isMyTurn}
        turnNotice={isMyTurn ? '👑 Senin Hamlen: Kart Oyna veya Pazardan Al' : '⏳ Diğer Krallıklar Oynuyor...'}
        customStatus={myPlayer ? <span>❤️ {myPlayer.hp} Can | 🪙 {myPlayer.gold} Altın | ⚔️ {myPlayer.attack} Saldırı</span> : undefined}
        onReadState={announceCurrentStatus}
        primaryAction={
          !state?.phase || state.phase === 'waiting'
            ? isHost
              ? {
                  label: 'Savaşı Başlat',
                  onClick: () => {
                    const el = document.getElementById('start-kingdom-btn');
                    if (el) el.click();
                  },
                  variant: 'success'
                }
              : undefined
            : isMyTurn
            ? {
                label: 'Tüm Kartları Oyna (A)',
                onClick: handlePlayAllCards,
                variant: 'primary'
              }
            : undefined
        }
        secondaryActions={
          isMyTurn
            ? [
                {
                  id: 'end-turn',
                  label: 'Turu Bitir',
                  onClick: handleEndTurn
                },
                {
                  id: 'read-market',
                  label: 'Pazarı Oku',
                  onClick: announceMarketSummary
                }
              ]
            : [
                {
                  id: 'read-enemies',
                  label: 'Düşmanlar',
                  onClick: announceEnemyStatus
                },
                {
                  id: 'read-me',
                  label: 'Durumum',
                  onClick: announceCurrentStatus
                }
              ]
        }
      />
    </div>
  );
};
