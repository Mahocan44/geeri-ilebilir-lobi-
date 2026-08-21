import React, { useState, useEffect, useRef } from 'react';
import { db } from '../firebase';
import { doc, updateDoc, onSnapshot, collection, getDoc } from 'firebase/firestore';
import { Room, UserProfile, SesliPistState, SesliPistPlayer, SesliPistCard, SesliPistHazard } from '../types';
import { Play, AlertTriangle, Shield, Zap, Car, CheckCircle2, RotateCcw, Volume2, VolumeX, HelpCircle, Trophy, X, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { announce, getTtsEnabled, setTtsEnabled } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';
import { recordUserGameResult } from '../lib/userStats';
import { requestBotAIComment, speakAsBot } from '../lib/botAiService';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { MobileGameActionBar } from './MobileGameActionBar';

interface SesliPistGameProps {
  room: Room;
  user: any;
  allUsers: UserProfile[];
}

export const HAZARD_INFO: Record<'viraj' | 'rampa' | 'dar_yol' | 'çamur', { title: string; requiredCard: string; description: string }> = {
  viraj: {
    title: 'Keskin Viraj',
    requiredCard: 'Keskin Dönüş',
    description: 'Keskin bir viraj! Güvenle dönmek için "Keskin Dönüş" kartı gerekir.'
  },
  rampa: {
    title: 'Rampa Engeli',
    requiredCard: 'Rampa Atlayışı',
    description: 'Uçurumlu bir rampa! Güvenle atlamak için "Rampa Atlayışı" kartı gerekir.'
  },
  çamur: {
    title: 'Çamurlu Yol',
    requiredCard: 'Arazi Lastiği',
    description: 'Bataklık çamur birikintisi! Saplanmadan geçmek için "Arazi Lastiği" kartı gerekir.'
  },
  dar_yol: {
    title: 'Dar Yol Geçidi',
    requiredCard: 'Dar Geçiş',
    description: 'Dar bir kanyon yolu! Çarpmadan geçmek için "Dar Geçiş" kartı gerekir.'
  }
};

const DECK: SesliPistCard[] = [
  // Hız Kartları
  { id: 's1', type: 'speed', name: 'Hızlanma', description: 'Aracınızı 100 metre ileri taşır. (Önünüzdeki engellere dikkat edin)', value: 100 },
  { id: 's2', type: 'speed', name: 'Hızlanma', description: 'Aracınızı 100 metre ileri taşır. (Önünüzdeki engellere dikkat edin)', value: 100 },
  { id: 's3', type: 'speed', name: 'Nitro', description: 'Aracınızı 200 metre ileri taşır.', value: 200 },
  { id: 's4', type: 'speed', name: 'Süper Nitro', description: 'Aracınızı 300 metre ileri taşır. (%50 kaza riski)', value: 300 },
  { id: 's5', type: 'speed', name: 'Kestirme Yol', description: 'Gizli patikadan giderek pistteki engellere takılmadan 250 metre ilerlersiniz.', value: 250 },

  // Manevra Kartları (Engellerle Birebir Eşleşir)
  { id: 'm1', type: 'maneuver', name: 'Keskin Dönüş', description: 'Keskin Viraj engellerini güvenle geçmenizi sağlar.', value: 0 },
  { id: 'm2', type: 'maneuver', name: 'Rampa Atlayışı', description: 'Rampa engellerinden güvenle atlamanızı sağlar.', value: 0 },
  { id: 'm3', type: 'maneuver', name: 'Arazi Lastiği', description: 'Çamurlu Yol engellerini saplanmadan geçmenizi sağlar.', value: 0 },
  { id: 'm4', type: 'maneuver', name: 'Dar Geçiş', description: 'Dar Yol Geçidi engellerinden çarpmadan geçmenizi sağlar.', value: 0 },
  { id: 'm5', type: 'maneuver', name: 'Keskin Dönüş', description: 'Keskin Viraj engellerini güvenle geçmenizi sağlar.', value: 0 },
  { id: 'm6', type: 'maneuver', name: 'Rampa Atlayışı', description: 'Rampa engellerinden güvenle atlamanızı sağlar.', value: 0 },
  { id: 'm7', type: 'maneuver', name: 'Arazi Lastiği', description: 'Çamurlu Yol engellerini saplanmadan geçmenizi sağlar.', value: 0 },
  { id: 'm8', type: 'maneuver', name: 'Dar Geçiş', description: 'Dar Yol Geçidi engellerinden çarpmadan geçmenizi sağlar.', value: 0 },

  // Saldırı Kartları
  { id: 'a1', type: 'attack', name: 'Yağ Birikintisi', description: 'Sonraki oyuncunun yoluna yağ döker (hızlandığında kayıp kaza yapar).', value: 0 },
  { id: 'a2', type: 'attack', name: 'Çivi Tuzağı', description: 'Sonraki oyuncunun lastiğini patlatır (anında kaza yaptırır).', value: 0 },
  { id: 'a3', type: 'attack', name: 'Çekici', description: 'Sonraki oyuncuyu 100 metre geriye çeker.', value: 0 },

  // Savunma Kartları
  { id: 'd1', type: 'defense', name: 'Tamir Kiti', description: 'Kaza yapmış aracınızı onarır ve yola devam ettirir.', value: 0 },
  { id: 'd2', type: 'defense', name: 'Kalkan', description: 'Bir sonraki saldırıyı veya yağı engeller.', value: 0 },
  { id: 'd3', type: 'defense', name: 'Hızlı Tamir', description: 'Kaza yapmış aracı anında tamir eder ve 50 metre ileri fırlatır.', value: 0 },
];

const getRandomCard = () => {
  const randomIndex = Math.floor(Math.random() * DECK.length);
  return { ...DECK[randomIndex], id: Math.random().toString(36).substring(7) };
};

export const SesliPistGame: React.FC<SesliPistGameProps> = ({ room, user, allUsers }) => {
  const [players, setPlayers] = useState<Record<string, SesliPistPlayer>>({});
  const [selectedCardIndex, setSelectedCardIndex] = useState<number>(0);
  const [ttsActive, setTtsActive] = useState<boolean>(getTtsEnabled());
  const [showHelpModal, setShowHelpModal] = useState(false);
  const cardsListRef = useRef<HTMLDivElement>(null);

  const gameState = room.sesliPistState;
  const isMyTurn = gameState?.turn === user.uid;
  const myPlayer = players[user.uid];

  const isHost = room.createdBy === user.uid;
  const botPlayInProgress = useRef(false);
  const prevTurnRef = useRef<string | null>(null);
  const prevLogLengthRef = useRef<number>(0);
  const isInitialRender = useRef(true);

  const toggleTts = () => {
    const next = !ttsActive;
    setTtsEnabled(next);
    setTtsActive(next);
    if (next) {
      announce('Sesli anlatım açıldı.');
    }
  };

  useEffect(() => {
    if (!room.id) return;
    const playersRef = collection(db, 'rooms', room.id, 'sesliPistPlayers');
    const unsubscribe = onSnapshot(playersRef, (snapshot) => {
      const playersData: Record<string, SesliPistPlayer> = {};
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        let displayName = data.displayName;
        if (!displayName || displayName === 'Oyuncu' || displayName === 'İsimsiz Oyuncu') {
          if (docSnap.id === user.uid) {
            displayName = user.displayName || room.creatorName || 'Oyuncu';
          } else {
            const u = allUsers.find(x => x.uid === docSnap.id);
            if (u?.displayName) displayName = u.displayName;
            else if (docSnap.id === room.createdBy && room.creatorName) displayName = room.creatorName;
            else if (room.botNames?.[docSnap.id]) displayName = room.botNames[docSnap.id];
          }
        }
        playersData[docSnap.id] = { ...data, displayName } as SesliPistPlayer;
      });
      setPlayers(playersData);
    });
    return () => unsubscribe();
  }, [room.id, room.createdBy, room.creatorName, room.botNames, user.uid, user.displayName, allUsers]);

  useEffect(() => {
    if (gameState?.status === 'finished' && gameState.winner) {
      const isWon = gameState.winner === user.uid;
      recordUserGameResult(user.uid, 'Sesli Pist', isWon, `seslipist_${room.id}_${gameState.winner}`, room.name);
    }
  }, [gameState?.status, gameState?.winner, user.uid, room.id, room.name]);

  useEffect(() => {
    if (myPlayer && myPlayer.hand.length === 0 && gameState?.status === 'playing') {
      const initialHand = [getRandomCard(), getRandomCard(), getRandomCard()];
      updateDoc(doc(db, 'rooms', room.id, 'sesliPistPlayers', user.uid), {
        hand: initialHand
      });
    }
  }, [myPlayer, gameState?.status, room.id, user.uid]);

  // Host Turn Recovery Safety (if current turn is invalid or spectator)
  useEffect(() => {
    if (!isHost || !gameState || gameState.status !== 'playing') return;
    const activePlayerIds = Object.keys(players).filter(id => !!players[id]);
    if (activePlayerIds.length > 0 && !activePlayerIds.includes(gameState.turn)) {
      updateDoc(doc(db, 'rooms', room.id), {
        'sesliPistState.turn': activePlayerIds[0]
      });
    }
  }, [isHost, gameState?.turn, gameState?.status, players, room.id]);

  // Bot Logic
  useEffect(() => {
    if (!isHost || !gameState || gameState.status !== 'playing') {
      botPlayInProgress.current = false;
      return;
    }

    const currentTurnId = gameState.turn;
    const isBotTurn = (room.botIds || []).includes(currentTurnId);

    if (isBotTurn && !botPlayInProgress.current) {
      const botPlayer = players[currentTurnId];
      if (!botPlayer) return;

      if (botPlayer.hand.length === 0) {
        updateDoc(doc(db, 'rooms', room.id, 'sesliPistPlayers', currentTurnId), {
          hand: [getRandomCard(), getRandomCard(), getRandomCard()]
        });
        return;
      }

      botPlayInProgress.current = true;

      const playBotTurn = async () => {
        try {
          await new Promise(resolve => setTimeout(resolve, 2000));

          const roomSnap = await getDoc(doc(db, 'rooms', room.id));
          const currentRoom = roomSnap.data() as Room;
          if (currentRoom?.sesliPistState?.turn !== currentTurnId || currentRoom?.sesliPistState?.status !== 'playing') {
            return;
          }

          let cardIndexToPlay = 0;

          if (botPlayer.isCrashed) {
            const defenseIndex = botPlayer.hand.findIndex(c => c.name === 'Tamir Kiti' || c.name === 'Hızlı Tamir');
            if (defenseIndex !== -1) {
              cardIndexToPlay = defenseIndex;
            } else {
              cardIndexToPlay = Math.floor(Math.random() * botPlayer.hand.length);
            }
          } else {
            const upcomingHazard = gameState.hazards.find(h => h.distance > botPlayer.distance && h.distance <= botPlayer.distance + 100);

            if (upcomingHazard) {
              const hazardInfo = HAZARD_INFO[upcomingHazard.type];
              const maneuverIndex = botPlayer.hand.findIndex(c => c.name === hazardInfo.requiredCard);
              if (maneuverIndex !== -1) {
                cardIndexToPlay = maneuverIndex;
              } else {
                // If no matching maneuver, prioritize shortcut or attack or discard
                const shortcutIndex = botPlayer.hand.findIndex(c => c.name === 'Kestirme Yol');
                const attackIndex = botPlayer.hand.findIndex(c => c.type === 'attack');
                if (shortcutIndex !== -1) {
                  cardIndexToPlay = shortcutIndex;
                } else if (attackIndex !== -1) {
                  cardIndexToPlay = attackIndex;
                } else {
                  cardIndexToPlay = Math.floor(Math.random() * botPlayer.hand.length);
                }
              }
            } else {
              const speedIndex = botPlayer.hand.findIndex(c => c.type === 'speed');
              if (speedIndex !== -1) {
                cardIndexToPlay = speedIndex;
              } else {
                const attackIndex = botPlayer.hand.findIndex(c => c.type === 'attack');
                if (attackIndex !== -1) {
                  cardIndexToPlay = attackIndex;
                } else {
                  cardIndexToPlay = Math.floor(Math.random() * botPlayer.hand.length);
                }
              }
            }
          }

          if (cardIndexToPlay >= 0 && cardIndexToPlay < botPlayer.hand.length) {
            const playedCard = botPlayer.hand[cardIndexToPlay];
            await handlePlayCard(currentTurnId, cardIndexToPlay);

            // Trigger Bot AI comment and speech
            requestBotAIComment({
              botName: botPlayer.displayName,
              gameType: 'Sesli Pist',
              situation: `Sesli Pist yarışında ${playedCard?.name || 'kart'} oynadım. Mesafem: ${botPlayer.distance} metre.`
            }).then(comment => {
              if (comment) {
                speakAsBot(botPlayer.displayName, comment);
              }
            }).catch(() => {});
          } else {
            await handlePlayCard(currentTurnId, 0);
          }
        } catch (error) {
          console.error('Bot turn error:', error);
        } finally {
          botPlayInProgress.current = false;
        }
      };

      playBotTurn();
    } else if (!isBotTurn) {
      botPlayInProgress.current = false;
    }
  }, [isHost, gameState?.turn, gameState?.status, players, room.botIds, room.id]);

  const playAudioIcon = (type: 'accelerate' | 'turn' | 'crash' | 'repair' | 'oil' | 'shield') => {
    switch (type) {
      case 'accelerate': soundEffects.playAccelerate(); break;
      case 'turn': soundEffects.playTurn(); break;
      case 'crash': soundEffects.playCrash(); break;
      case 'repair': soundEffects.playRepair(); break;
      case 'oil': soundEffects.playOil(); break;
      case 'shield': soundEffects.playShield(); break;
    }
  };

  const handlePlayCard = async (playerId: string, cardIndex: number) => {
    if (!gameState) return;
    const player = players[playerId];
    if (!player) return;

    const card = player.hand[cardIndex];
    const newHand = [...player.hand];
    newHand.splice(cardIndex, 1);
    newHand.push(getRandomCard());

    let newDistance = player.distance;
    let isCrashed = player.isCrashed;
    let hasOil = player.hasOil;
    let hasShield = player.hasShield || false;
    let logMessage = `${player.displayName} ${card.name} kartını oynadı.`;

    const activePlayerIds = Object.keys(players).filter(id => !!players[id]);
    const currentIndex = activePlayerIds.indexOf(playerId);
    const nextPlayerId = activePlayerIds.length > 0
      ? (currentIndex !== -1 ? activePlayerIds[(currentIndex + 1) % activePlayerIds.length] : activePlayerIds[0])
      : playerId;

    if (isCrashed) {
      if (card.name === 'Tamir Kiti' || card.name === 'Hızlı Tamir') {
        isCrashed = false;
        logMessage += ` Aracını tamir etti ve yola devam etmeye hazır.`;
        playAudioIcon('repair');
        if (card.name === 'Hızlı Tamir') {
          newDistance += 50;
          logMessage += ` Ayrıca Hızlı Tamir sayesinde 50 metre öne fırladı! Toplam mesafe: ${newDistance} metre.`;
          playAudioIcon('accelerate');
        }
      } else {
        logMessage = `${player.displayName} kaza yapmış durumda. Elindeki ${card.name} kartını çöpe atıp yeni kart çekti ve sırasını pas geçti.`;
      }
    } else {
      if (card.name === 'Kalkan') {
        hasShield = true;
        logMessage += ` Aracına kalkan taktı. Bir sonraki saldırıdan korunacak.`;
        playAudioIcon('shield');
      } else if (card.type === 'speed') {
        if (hasOil) {
          if (hasShield) {
            hasShield = false;
            hasOil = false;
            logMessage += ` Yoldaki yağa denk geldi ama kalkanı sayesinde kaymadı!`;
            newDistance += card.value;
            logMessage += ` ${card.value} metre ilerledi. Toplam mesafe: ${newDistance} metre.`;
            playAudioIcon('accelerate');
          } else {
            logMessage += ` Ancak yoldaki yağ birikintisi yüzünden kaydı ve kaza yaptı!`;
            isCrashed = true;
            hasOil = false;
            playAudioIcon('crash');
          }
        } else {
          let crashChance = false;
          if (card.name === 'Süper Nitro') {
            crashChance = Math.random() > 0.5;
          }

          if (crashChance) {
            logMessage += ` Süper Nitro motoru zorladı ve araç arıza yaptı! Kaza!`;
            isCrashed = true;
            playAudioIcon('crash');
          } else {
            newDistance += card.value;

            if (card.name === 'Kestirme Yol') {
              logMessage += ` Gizli kestirme yoldan giderek pistteki engellere takılmadan ${card.value} metre güvenle ilerledi! Toplam mesafe: ${newDistance} metre.`;
              playAudioIcon('accelerate');
            } else {
              logMessage += ` ${card.value} metre ilerledi. Toplam mesafe: ${newDistance} metre.`;
              playAudioIcon('accelerate');

              // Check if any obstacle was between player.distance and newDistance on main track
              const passedHazard = gameState.hazards.find(h => h.distance > player.distance && h.distance <= newDistance);
              if (passedHazard) {
                const hazardInfo = HAZARD_INFO[passedHazard.type];
                logMessage += ` Ancak ${passedHazard.distance}. metredeki ${hazardInfo.title} engeline hazırlıksız hızla daldı ve kaza yaptı! (Bu engeli geçmek için "${hazardInfo.requiredCard}" kartı gerekiyordu).`;
                isCrashed = true;
                newDistance = Math.max(player.distance, passedHazard.distance - 50);
                playAudioIcon('crash');
              }
            }
          }
        }
      } else if (card.type === 'maneuver') {
        const upcomingHazard = gameState.hazards.find(h => h.distance > player.distance && h.distance <= player.distance + 100);

        if (upcomingHazard) {
          const hazardInfo = HAZARD_INFO[upcomingHazard.type];
          const isMatching = card.name === hazardInfo.requiredCard;

          if (isMatching) {
            newDistance = upcomingHazard.distance + 50;
            logMessage += ` ${upcomingHazard.distance}. metredeki ${hazardInfo.title} engelini "${card.name}" kartıyla ustalıkla aştı ve ${newDistance}. metreye ulaştı!`;
            playAudioIcon('turn');
          } else {
            logMessage += ` Yanlış manevra kartı! ${upcomingHazard.distance}. metredeki ${hazardInfo.title} engelini geçmek için "${hazardInfo.requiredCard}" kartı gerekiyordu, "${card.name}" oynandı ve araç kaza yaptı!`;
            isCrashed = true;
            newDistance = Math.max(player.distance, upcomingHazard.distance - 50);
            playAudioIcon('crash');
          }
        } else {
          logMessage += ` Yakında (100 metre içinde) engel olmadığı için ${card.name} manevra kartı boşa gitti.`;
        }
      } else if (card.type === 'attack') {
        const nextPlayer = players[nextPlayerId];
        if (nextPlayer) {
          if (nextPlayer.hasShield) {
            await updateDoc(doc(db, 'rooms', room.id, 'sesliPistPlayers', nextPlayerId), {
              hasShield: false
            });
            logMessage += ` Sonraki oyuncuya saldırdı ama oyuncunun kalkanı saldırıyı engelledi!`;
          } else {
            if (card.name === 'Yağ Birikintisi') {
              await updateDoc(doc(db, 'rooms', room.id, 'sesliPistPlayers', nextPlayerId), {
                hasOil: true
              });
              logMessage += ` Sonraki oyuncunun yoluna yağ döktü.`;
              playAudioIcon('oil');
            } else if (card.name === 'Çivi Tuzağı') {
              await updateDoc(doc(db, 'rooms', room.id, 'sesliPistPlayers', nextPlayerId), {
                isCrashed: true
              });
              logMessage += ` Sonraki oyuncunun lastiğini patlattı! Oyuncu kaza yaptı.`;
              playAudioIcon('crash');
            } else if (card.name === 'Çekici') {
              let nextPlayerDist = nextPlayer.distance - 100;
              if (nextPlayerDist < 0) nextPlayerDist = 0;
              await updateDoc(doc(db, 'rooms', room.id, 'sesliPistPlayers', nextPlayerId), {
                distance: nextPlayerDist
              });
              logMessage += ` Sonraki oyuncuyu çekici ile 100 metre geriye çekti!`;
              playAudioIcon('crash');
            }
          }
        }
      }
    }

    let winner = gameState.winner;
    let status = gameState.status;
    if (newDistance >= gameState.trackLength) {
      winner = playerId;
      status = 'finished';
      logMessage += ` Bitiş çizgisine ulaştı ve yarışı kazandı!`;
      soundEffects.playTombala();
    }

    await updateDoc(doc(db, 'rooms', room.id, 'sesliPistPlayers', playerId), {
      distance: newDistance,
      hand: newHand,
      isCrashed: isCrashed,
      hasOil: hasOil,
      hasShield: hasShield
    });

    await updateDoc(doc(db, 'rooms', room.id), {
      'sesliPistState.turn': nextPlayerId,
      'sesliPistState.logs': [...(gameState.logs || []), logMessage],
      'sesliPistState.winner': winner,
      'sesliPistState.status': status
    });
  };

  const handleDiscardCard = async (playerId: string, cardIndex: number) => {
    if (!gameState) return;
    const player = players[playerId];
    if (!player) return;

    const card = player.hand[cardIndex];
    const newHand = [...player.hand];
    newHand.splice(cardIndex, 1);
    newHand.push(getRandomCard());

    const logMessage = `${player.displayName} elindeki ${card.name} kartını çöpe attı ve sırasını pas geçti.`;

    const activePlayerIds = Object.keys(players).filter(id => !!players[id]);
    const currentIndex = activePlayerIds.indexOf(playerId);
    const nextPlayerId = activePlayerIds.length > 0
      ? (currentIndex !== -1 ? activePlayerIds[(currentIndex + 1) % activePlayerIds.length] : activePlayerIds[0])
      : playerId;

    await updateDoc(doc(db, 'rooms', room.id, 'sesliPistPlayers', playerId), {
      hand: newHand
    });

    await updateDoc(doc(db, 'rooms', room.id), {
      'sesliPistState.turn': nextPlayerId,
      'sesliPistState.logs': [...(gameState.logs || []), logMessage]
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (index + 1) % (myPlayer?.hand.length || 1);
      setSelectedCardIndex(nextIndex);
      document.getElementById(`card-${nextIndex}`)?.focus({ preventScroll: true });
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = (index - 1 + (myPlayer?.hand.length || 1)) % (myPlayer?.hand.length || 1);
      setSelectedCardIndex(prevIndex);
      document.getElementById(`card-${prevIndex}`)?.focus({ preventScroll: true });
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (isMyTurn && gameState?.status === 'playing') {
        handlePlayCard(user.uid, index);
      }
    } else if (e.key === 'd' || e.key === 'D' || e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      if (isMyTurn && gameState?.status === 'playing') {
        handleDiscardCard(user.uid, index);
      }
    } else if (e.key === 's' || e.key === 'S') {
      e.preventDefault();
      announceStatus();
    }
  };

  useEffect(() => {
    if (!gameState) return;

    if (isInitialRender.current) {
      prevTurnRef.current = gameState.turn;
      prevLogLengthRef.current = gameState.logs?.length || 0;
      isInitialRender.current = false;
      return;
    }

    const currentTurn = gameState.turn;
    const currentLogsLength = gameState.logs?.length || 0;

    let newAnnouncement = '';

    if (currentLogsLength > prevLogLengthRef.current) {
      const newLogs = gameState.logs.slice(prevLogLengthRef.current);
      newAnnouncement += newLogs.join(' ') + ' ';
    }

    if (currentTurn !== prevTurnRef.current) {
      if (myPlayer && currentTurn === user.uid) {
        soundEffects.playTurnChime();
        const upcomingHazard = gameState.hazards.find(h => h.distance > myPlayer.distance);
        let currentTrackInfo = `Şu an ${myPlayer.distance}. metredesiniz. `;
        if (upcomingHazard) {
          const hazardInfo = HAZARD_INFO[upcomingHazard.type];
          const distToHazard = upcomingHazard.distance - myPlayer.distance;
          currentTrackInfo += `Önünüzde ${distToHazard} metre sonra ${hazardInfo.title} engeli var. (Gereken kart: "${hazardInfo.requiredCard}").`;
        } else {
          currentTrackInfo += `Önünüzde engel yok, bitişe ${gameState.trackLength - myPlayer.distance} metre kaldı.`;
        }

        newAnnouncement += `Sıra sizde! ${currentTrackInfo}`;
      } else {
        const nextPlayerName = players[currentTurn]?.displayName || 'diğer oyuncu';
        newAnnouncement += `Sıra ${nextPlayerName} oyuncusunda.`;
      }
    }

    if (newAnnouncement.trim()) {
      announce(newAnnouncement.trim(), 'assertive');
    }

    prevTurnRef.current = currentTurn;
    prevLogLengthRef.current = currentLogsLength;
  }, [gameState, myPlayer, players, user.uid]);

  if (!gameState) {
    return <div className="p-8 text-center text-neutral-500">Sesli Pist yükleniyor...</div>;
  }

  const allRacers: SesliPistPlayer[] = Object.values(players);
  const leadingRacer = allRacers.slice().sort((a, b) => b.distance - a.distance)[0];
  const upcomingHazard = myPlayer ? gameState.hazards.find(h => h.distance > myPlayer.distance) : null;
  const trackInfo = myPlayer
    ? `Şu an ${myPlayer.distance}. metredesiniz. ` +
      (upcomingHazard
        ? `Önünüzde ${upcomingHazard.distance - myPlayer.distance} metre sonra ${HAZARD_INFO[upcomingHazard.type].title} engeli var (Gereken: "${HAZARD_INFO[upcomingHazard.type].requiredCard}").`
        : `Önünüzde engel yok, bitişe ${gameState.trackLength - myPlayer.distance} metre kaldı.`)
    : (leadingRacer
        ? `İzleyici Modu: Lider ${leadingRacer.displayName} (${leadingRacer.distance} metrede). Toplam pist ${gameState.trackLength} metre.`
        : `İzleyici Modu: Yarış devam ediyor. Toplam pist ${gameState.trackLength} metre.`);

  const announceStatus = () => {
    if (myPlayer) {
      announce(
        `${trackInfo} ${myPlayer.isCrashed ? 'Kaza yapmış durumdasınız, Tamir Kiti oynamalısınız.' : ''} ${myPlayer.hasOil ? 'Yolunuzda yağ var!' : ''} ${myPlayer.hasShield ? 'Kalkanınız aktif.' : ''}`,
        'assertive'
      );
    } else {
      announce(trackInfo, 'assertive');
    }
  };

  return (
    <div className="flex flex-col h-full bg-neutral-950 text-white rounded-3xl border border-white/10 overflow-hidden font-sans">
      {/* Top Accessible Bar */}
      <div className="bg-neutral-900 px-4 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-amber-400">Sesli Pist (Yarış)</span>
          <span className="text-neutral-500">•</span>
          <span className="text-neutral-400">Durum için <kbd className="px-1 py-0.5 bg-neutral-800 rounded font-mono text-amber-300">S</kbd></span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTts}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
              ttsActive ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : 'bg-neutral-800 text-neutral-400 hover:text-white'
            }`}
            aria-pressed={ttsActive}
            aria-label="Sesli Anlatım"
          >
            {ttsActive ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>Sesli Anlatım: {ttsActive ? 'AÇIK' : 'KAPALI'}</span>
          </button>
          <button
            onClick={() => setShowHelpModal(true)}
            className="p-1 text-neutral-400 hover:text-white rounded"
            aria-label="Yardım ve Kısayollar"
          >
            <HelpCircle size={15} />
          </button>
        </div>
      </div>

      {/* Main Header */}
      <header className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 bg-neutral-900/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30">
            <Car size={24} />
          </div>
          <div>
            <h2 className="font-black text-xl tracking-tight uppercase flex items-center gap-2">
              Sesli Pist
              {gameState.status === 'playing' && (
                <span className="text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full font-bold">
                  Yarış Devam Ediyor
                </span>
              )}
            </h2>
            <p className="text-xs text-neutral-400 font-medium">
              Pist Uzunluğu: {gameState.trackLength} Metre • Engellere Dikkat Edin
            </p>
          </div>
        </div>

        <div className={`px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider border shadow-lg ${
          isMyTurn ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 animate-pulse' : 'bg-neutral-900 border-white/10 text-neutral-400'
        }`}>
          {isMyTurn ? '🏁 Senin Sıran! Bir Kart Oyna' : `⏳ Sıra: ${players[gameState.turn]?.displayName || 'Rakip'}`}
        </div>
      </header>

      {/* Main Body */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6">
        {/* Track Status Card */}
        <div
          className="bg-neutral-900 border border-white/10 rounded-3xl p-6 shadow-2xl space-y-3"
          tabIndex={0}
          aria-label={`Pist Durumu: ${trackInfo}`}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-2">
              <AlertTriangle size={16} /> Pist ve Araç Durumu
            </h3>
            <button
              onClick={announceStatus}
              className="text-xs px-3 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg font-bold border border-white/10"
              aria-label="Durumu Seslendir (S)"
            >
              Durumu Seslendir (S)
            </button>
          </div>

          <p className="text-lg font-bold text-white leading-snug">{trackInfo}</p>

          {/* Status Badges */}
          {myPlayer && (
            <div className="flex flex-wrap gap-2 pt-2">
              {myPlayer.isCrashed && (
                <span className="px-3 py-1.5 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 animate-pulse">
                  <AlertTriangle size={14} /> Kaza Yaptınız! Tamir Kiti Gerekiyor
                </span>
              )}
              {myPlayer.hasOil && (
                <span className="px-3 py-1.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <AlertTriangle size={14} /> Yolunuzda Yağ Var!
                </span>
              )}
              {myPlayer.hasShield && (
                <span className="px-3 py-1.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <Shield size={14} /> Kalkanınız Aktif
                </span>
              )}
            </div>
          )}
        </div>

        {/* Opponents Status */}
        <section aria-labelledby="opponents-title" className="space-y-3">
          <h4 id="opponents-title" className="text-xs font-black uppercase tracking-widest text-neutral-500">
            Yarışçılar
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.values(players).map((p: SesliPistPlayer) => {
              const isMe = p.id === user.uid;
              const progressPct = Math.min(100, Math.round((p.distance / gameState.trackLength) * 100));

              return (
                <div
                  key={p.id}
                  className={`p-4 rounded-2xl border flex items-center justify-between ${
                    isMe ? 'bg-amber-500/10 border-amber-500/30' : 'bg-neutral-900 border-white/5'
                  }`}
                  aria-label={`${p.displayName}, ${p.distance} metrede, %${progressPct} ilerledi`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-neutral-800 flex items-center justify-center text-neutral-300 font-bold border border-white/5">
                      <Car size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-white">
                        {p.displayName} {isMe && '(Sen)'}
                      </p>
                      <p className="text-xs text-neutral-400">
                        {p.distance}m / {gameState.trackLength}m
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black px-2.5 py-1 bg-neutral-800 rounded-lg text-amber-400 border border-white/5">
                      %{progressPct}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Hand Cards */}
        <section aria-labelledby="hand-title" className="space-y-3">
          <h4 id="hand-title" className="text-xs font-black uppercase tracking-widest text-neutral-400">
            {myPlayer ? 'Elinizdeki Kartlar (3 Kart)' : 'İzleyici Paneli'}
          </h4>
          {myPlayer ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" role="listbox" ref={cardsListRef}>
              <AnimatePresence>
                {myPlayer.hand.map((card, index) => {
                  let Icon = Play;
                  let colorClass = 'bg-blue-500/20 text-blue-300 border-blue-500/40 hover:bg-blue-500/30';
                  if (card.type === 'maneuver') {
                    Icon = RotateCcw;
                    colorClass = 'bg-purple-500/20 text-purple-300 border-purple-500/40 hover:bg-purple-500/30';
                  }
                  if (card.type === 'attack') {
                    Icon = Zap;
                    colorClass = 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30';
                  }
                  if (card.type === 'defense') {
                    Icon = Shield;
                    colorClass = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30';
                  }

                  const isSelected = index === selectedCardIndex;

                  return (
                    <motion.div
                      key={card.id}
                      id={`card-${index}`}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      onClick={() => {
                        setSelectedCardIndex(index);
                        if (isMyTurn && gameState.status === 'playing') {
                          handlePlayCard(user.uid, index);
                        }
                      }}
                      onKeyDown={(e) => handleKeyDown(e, index)}
                      role="option"
                      aria-selected={isSelected}
                      aria-label={`${card.name}. ${card.description}. Oynamak için Enter, Çöpe atıp pas geçmek için D tuşuna basın.`}
                      tabIndex={isSelected ? 0 : -1}
                      className={`p-5 rounded-3xl border-2 flex flex-col justify-between gap-4 transition-all focus:outline-none focus:ring-4 focus:ring-amber-400 ${colorClass} ${
                        !isMyTurn ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                      } ${isSelected ? 'ring-2 ring-white shadow-2xl' : ''}`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="p-2.5 bg-black/20 rounded-2xl">
                            <Icon size={22} />
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-black/30 rounded-lg">
                            {card.type === 'speed' ? 'Hız' : card.type === 'maneuver' ? 'Manevra' : card.type === 'attack' ? 'Saldırı' : 'Savunma'}
                          </span>
                        </div>
                        <h5 className="text-base font-black text-white">{card.name}</h5>
                        <p className="text-xs text-neutral-300 leading-relaxed">{card.description}</p>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isMyTurn && gameState.status === 'playing') handlePlayCard(user.uid, index);
                          }}
                          disabled={!isMyTurn}
                          className="flex-1 py-2.5 bg-white/20 hover:bg-white/30 rounded-xl text-xs font-black uppercase tracking-wider transition-colors disabled:opacity-50"
                        >
                          Oyna (Enter)
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isMyTurn && gameState.status === 'playing') handleDiscardCard(user.uid, index);
                          }}
                          disabled={!isMyTurn}
                          className="py-2.5 px-3 bg-black/40 hover:bg-black/60 rounded-xl text-xs font-black uppercase tracking-wider transition-colors text-neutral-400 hover:text-white disabled:opacity-50"
                          title="Kartı Çöpe At ve Pas Geç (D)"
                        >
                          At (D)
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          ) : (
            <div className="p-6 bg-neutral-900 rounded-3xl border border-white/10 text-center space-y-2">
              <Eye className="mx-auto text-amber-400" size={32} />
              <p className="font-bold text-white text-base">İzleyici Modundasınız</p>
              <p className="text-xs text-neutral-400 max-w-md mx-auto">
                Yarış devam ediyor. Araçların pistteki ilerlemesini ve telsiz mesajlarını canlı takip edebilirsiniz.
              </p>
            </div>
          )}
        </section>

        {/* Logs */}
        <section aria-labelledby="logs-title" className="space-y-2">
          <h4 id="logs-title" className="text-xs font-black uppercase tracking-widest text-neutral-500">
            Yarış Telsizi
          </h4>
          <div className="bg-neutral-900 border border-white/5 rounded-2xl p-4 max-h-40 overflow-y-auto space-y-1.5 custom-scrollbar">
            {gameState.logs?.slice().reverse().map((log, i) => (
              <p key={i} className="text-xs text-neutral-400 font-medium">
                <span className="text-amber-400 mr-2 font-bold">›</span> {log}
              </p>
            ))}
          </div>
        </section>
      </div>

      {/* Winner Overlay */}
      {gameState.status === 'finished' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" role="alertdialog" aria-modal="true">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-neutral-900 border-2 border-amber-500 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl relative">
            <div className="w-20 h-20 bg-amber-500/20 text-amber-400 rounded-full flex items-center justify-center mx-auto mb-5">
              <Trophy size={40} />
            </div>
            <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">Yarış Bitti!</h3>
            <p className="text-amber-400 font-extrabold text-xl mb-6">
              {players[gameState.winner || '']?.displayName} Kazandı!
            </p>
            <button
              onClick={() => updateDoc(doc(db, 'rooms', room.id), { 'sesliPistState.status': 'waiting', status: 'waiting' })}
              className="w-full py-3.5 bg-amber-600 hover:bg-amber-500 text-white rounded-2xl font-black text-sm uppercase tracking-wider"
            >
              Lobiye Dön
            </button>
          </motion.div>
        </div>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="bg-neutral-900 border border-white/10 rounded-3xl p-6 max-w-lg w-full shadow-2xl relative max-h-[85vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2 text-amber-400">
                <HelpCircle size={20} /> Sesli Pist Kuralları ve Kısayollar
              </h3>
              <button onClick={() => setShowHelpModal(false)} className="p-1.5 text-neutral-400 hover:text-white rounded-lg" aria-label="Kapat">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-sm text-neutral-300">
              {/* Klavye Kısayolları */}
              <div>
                <h4 className="font-bold text-amber-300 mb-2 uppercase text-xs tracking-wider">Klavye Kısayolları</h4>
                <div className="space-y-1.5 bg-neutral-950 p-3 rounded-xl border border-white/5 text-xs">
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="font-bold text-white">Sol / Sağ Ok</span>
                    <span className="text-neutral-400">Kartlar arasında gezin</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="font-bold text-white">Enter / Boşluk</span>
                    <span className="text-neutral-400">Seçili kartı oyna</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span className="font-bold text-white">D / Backspace</span>
                    <span className="text-neutral-400">Seçili kartı at ve yeni kart çek (Pas)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="font-bold text-white">S Tuşu</span>
                    <span className="text-neutral-400">Mesafe, önündeki engel ve araç durumunu seslendir</span>
                  </div>
                </div>
              </div>

              {/* Engeller ve Geçiş Manevraları */}
              <div>
                <h4 className="font-bold text-amber-300 mb-2 uppercase text-xs tracking-wider">Pist Engelleri ve Manevra Kartları</h4>
                <div className="space-y-2 bg-neutral-950 p-3 rounded-xl border border-white/5 text-xs">
                  <div className="p-2 bg-neutral-900 rounded-lg border border-white/5">
                    <div className="flex items-center justify-between font-bold text-white mb-1">
                      <span>🏎️ Keskin Viraj</span>
                      <span className="text-amber-400 font-mono">Keskin Dönüş</span>
                    </div>
                    <p className="text-neutral-400">Viraja girmeden önce "Keskin Dönüş" kartı oynanmalıdır.</p>
                  </div>

                  <div className="p-2 bg-neutral-900 rounded-lg border border-white/5">
                    <div className="flex items-center justify-between font-bold text-white mb-1">
                      <span>🚀 Rampa Engeli</span>
                      <span className="text-amber-400 font-mono">Rampa Atlayışı</span>
                    </div>
                    <p className="text-neutral-400">Uçurum rampasından güvenle uçmak için "Rampa Atlayışı" kartı oynanmalıdır.</p>
                  </div>

                  <div className="p-2 bg-neutral-900 rounded-lg border border-white/5">
                    <div className="flex items-center justify-between font-bold text-white mb-1">
                      <span>🚜 Çamurlu Yol</span>
                      <span className="text-amber-400 font-mono">Arazi Lastiği</span>
                    </div>
                    <p className="text-neutral-400">Bataklık ve çamur birikintilerinden geçmek için "Arazi Lastiği" kartı oynanmalıdır.</p>
                  </div>

                  <div className="p-2 bg-neutral-900 rounded-lg border border-white/5">
                    <div className="flex items-center justify-between font-bold text-white mb-1">
                      <span>🛣️ Dar Yol Geçidi</span>
                      <span className="text-amber-400 font-mono">Dar Geçiş</span>
                    </div>
                    <p className="text-neutral-400">Dar kanyon yolundan çarpmadan geçmek için "Dar Geçiş" kartı oynanmalıdır.</p>
                  </div>

                  <p className="text-[11px] text-amber-400/90 italic pt-1">
                    ⚠️ Önünüzde engel varken hız kartı oynarsanız araç engele çarpar ve kaza yapar! Sadece <strong>Kestirme Yol</strong> engellerin etrafından güvenle dolanır.
                  </p>
                </div>
              </div>

              {/* Özel Kartlar */}
              <div>
                <h4 className="font-bold text-amber-300 mb-2 uppercase text-xs tracking-wider">Taktik ve Savunma Kartları</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-neutral-950 rounded-lg border border-white/5">
                    <div className="font-bold text-emerald-400 mb-0.5">Tamir Kiti / Hızlı Tamir</div>
                    <p className="text-neutral-400">Kaza yapmış aracınızı onarır ve yarışa devam etmenizi sağlar.</p>
                  </div>
                  <div className="p-2 bg-neutral-950 rounded-lg border border-white/5">
                    <div className="font-bold text-blue-400 mb-0.5">Kalkan</div>
                    <p className="text-neutral-400">Rakiplerin saldırı ve yağ tuzaklarından aracınızı korur.</p>
                  </div>
                  <div className="p-2 bg-neutral-950 rounded-lg border border-white/5">
                    <div className="font-bold text-rose-400 mb-0.5">Yağ & Çivi Tuzağı</div>
                    <p className="text-neutral-400">Arkanızdaki/sonraki rakibin kaymasını veya lastiğinin patlamasını sağlar.</p>
                  </div>
                  <div className="p-2 bg-neutral-950 rounded-lg border border-white/5">
                    <div className="font-bold text-purple-400 mb-0.5">Çekici</div>
                    <p className="text-neutral-400">Sonraki oyuncuyu vinçle 100 metre geriye çeker.</p>
                  </div>
                </div>
              </div>
            </div>

            <button onClick={() => setShowHelpModal(false)} className="mt-5 w-full py-3 bg-amber-600 hover:bg-amber-500 rounded-xl font-bold text-white text-sm">
              Anladım
            </button>
          </div>
        </div>
      )}

      {/* Mobile / APK Dedicated Bottom Action Dock */}
      <MobileGameActionBar
        gameTitle="Sesli Pist"
        isMyTurn={isMyTurn}
        turnNotice={isMyTurn ? '🏎️ Senin Sıran: Kart Oyna veya At' : '⏳ Rakipler Sürüyor...'}
        customStatus={myPlayer ? <span>Mesafe: {myPlayer.distance}/1000m</span> : undefined}
        onReadState={announceStatus}
        primaryAction={
          !gameState?.status || gameState.status === 'waiting'
            ? isHost
              ? {
                  label: 'Yarışı Başlat',
                  onClick: () => {
                    const el = document.getElementById('start-race-btn');
                    if (el) el.click();
                  },
                  variant: 'success'
                }
              : undefined
            : isMyTurn && myPlayer && myPlayer.hand.length > 0
            ? {
                label: 'Seçili Kartı Sür',
                onClick: () => {
                  const idx = selectedCardIndex >= 0 && selectedCardIndex < myPlayer.hand.length ? selectedCardIndex : 0;
                  handlePlayCard(user.uid, idx);
                },
                variant: 'primary'
              }
            : undefined
        }
        secondaryActions={[
          {
            id: 'discard-card',
            label: 'Kart At (Pas)',
            onClick: () => {
              if (myPlayer && myPlayer.hand.length > 0) {
                const idx = selectedCardIndex >= 0 && selectedCardIndex < myPlayer.hand.length ? selectedCardIndex : 0;
                handleDiscardCard(user.uid, idx);
              }
            }
          },
          {
            id: 'track-status',
            label: 'Pist Durumu',
            onClick: announceStatus
          }
        ]}
      />
    </div>
  );
};
