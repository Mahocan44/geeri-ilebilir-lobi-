import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, Target, Ship, Anchor, Bomb, X, RotateCcw, Play, CheckCircle2, Volume2, VolumeX, HelpCircle, Sparkles } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { doc, updateDoc, collection, onSnapshot, getDocs, setDoc, arrayUnion } from 'firebase/firestore';
import { Room, BattleshipState, BattleshipPlayerData, BattleshipShip } from '../types';
import { motion } from 'motion/react';
import { announce, getTtsEnabled, setTtsEnabled } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';
import { recordUserGameResult } from '../lib/userStats';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { MobileGameActionBar } from './MobileGameActionBar';

interface BattleshipGameProps {
  room: Room;
  user: any;
}

const GRID_SIZE = 10;
const SHIPS_CONFIG = [
  { name: 'Uçak Gemisi', size: 5 },
  { name: 'Kruvazör', size: 4 },
  { name: 'Denizaltı', size: 3 },
  { name: 'Muhrip', size: 3 },
  { name: 'Hücumbot', size: 2 },
];

export default function BattleshipGame({ room, user }: BattleshipGameProps) {
  const [myPlayerData, setMyPlayerData] = useState<BattleshipPlayerData | null>(null);
  const [opponentData, setOpponentData] = useState<{
    id: string;
    displayName: string;
    shots: Record<string, 'hit' | 'miss'>;
    isReady: boolean;
    ships?: BattleshipShip[];
  } | null>(null);
  const [focusedCell, setFocusedCell] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [placementOrientation, setPlacementOrientation] = useState<'h' | 'v'>('h');
  const [ttsActive, setTtsActive] = useState<boolean>(getTtsEnabled());
  const [showHelpModal, setShowHelpModal] = useState(false);

  const state = {
    phase: room.battleshipState?.phase || 'placement',
    turn: room.battleshipState?.turn || '',
    winner: room.battleshipState?.winner || null,
    logs: Array.isArray(room.battleshipState?.logs) ? room.battleshipState.logs : []
  };
  const isHost = room.createdBy === user.uid;
  const opponentId = (room.players || []).find(id => id !== user.uid);
  const currentShipIndex = myPlayerData?.ships?.length || 0;

  const toggleTts = () => {
    const next = !ttsActive;
    setTtsEnabled(next);
    setTtsActive(next);
    if (next) {
      announce('Sesli anlatım açıldı.');
    }
  };

  const updateRoomState = async (updates: any) => {
    try {
      await updateDoc(doc(db, 'rooms', room.id), updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
    }
  };

  const updatePlayerState = async (playerId: string, updates: any) => {
    try {
      await updateDoc(doc(db, 'rooms', room.id, 'battleshipPlayers', playerId), updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}/battleshipPlayers/${playerId}`);
    }
  };

  useEffect(() => {
    const myDataRef = doc(db, 'rooms', room.id, 'battleshipPlayers', user.uid);
    const unsubscribe = onSnapshot(myDataRef, (docSnap) => {
      const myDisplayName = user.displayName || (room.createdBy === user.uid ? room.creatorName : 'Oyuncu');
      if (docSnap.exists()) {
        const data = docSnap.data() as BattleshipPlayerData;
        if ((!data.displayName || data.displayName === 'Oyuncu' || data.displayName === 'İsimsiz Oyuncu') && myDisplayName !== 'Oyuncu') {
          updateDoc(myDataRef, { displayName: myDisplayName }).catch(() => {});
        }
        setMyPlayerData(data);
      } else {
        setDoc(myDataRef, {
          id: user.uid,
          displayName: myDisplayName,
          ships: [],
          shots: {},
          isReady: false
        }).catch(error => {
          handleFirestoreError(error, OperationType.WRITE, `rooms/${room.id}/battleshipPlayers/${user.uid}`);
        });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `rooms/${room.id}/battleshipPlayers/${user.uid}`);
    });
    return () => unsubscribe();
  }, [room.id, room.createdBy, room.creatorName, user.uid, user.displayName]);

  useEffect(() => {
    if (!opponentId) return;
    const oppDataRef = doc(db, 'rooms', room.id, 'battleshipPlayers', opponentId);
    const unsubscribe = onSnapshot(oppDataRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        let oppName = data.displayName;
        if (!oppName || oppName === 'Oyuncu') {
          if (room.botNames?.[opponentId]) oppName = room.botNames[opponentId];
          else if (opponentId === room.createdBy) oppName = room.creatorName;
        }
        setOpponentData({
          id: data.id,
          displayName: oppName || 'Rakip',
          shots: data.shots || {},
          isReady: data.isReady || false,
          ships: data.ships || []
        });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `rooms/${room.id}/battleshipPlayers/${opponentId}`);
    });
    return () => unsubscribe();
  }, [room.id, opponentId]);

  // Bot logic: Host handles bot actions
  useEffect(() => {
    if (!isHost || state.phase === 'finished') return;

    const botId = (room.players || []).find(id => (room.botIds || []).includes(id));
    if (!botId) return;

    const handleBotAction = async () => {
      const botDataRef = doc(db, 'rooms', room.id, 'battleshipPlayers', botId);
      const botSnap = await getDocs(collection(db, 'rooms', room.id, 'battleshipPlayers'));
      const botDoc = botSnap.docs.find(d => d.id === botId);
      if (!botDoc) return;
      const botData = botDoc.data() as BattleshipPlayerData;

      if (state.phase === 'placement' && !botData.isReady) {
        const ships: BattleshipShip[] = [];
        const occupied = new Set<string>();

        for (const config of SHIPS_CONFIG) {
          let placed = false;
          while (!placed) {
            const orientation = Math.random() > 0.5 ? 'h' : 'v';
            const r = Math.floor(Math.random() * GRID_SIZE);
            const c = Math.floor(Math.random() * GRID_SIZE);

            const positions: string[] = [];
            let canPlace = true;
            for (let i = 0; i < config.size; i++) {
              const currR = orientation === 'h' ? r : r + i;
              const currC = orientation === 'h' ? c + i : c;
              if (currR >= GRID_SIZE || currC >= GRID_SIZE || occupied.has(`${currR}-${currC}`)) {
                canPlace = false;
                break;
              }
              positions.push(`${currR}-${currC}`);
            }

            if (canPlace) {
              ships.push({
                id: `${config.name}-${Date.now()}-${Math.random()}`,
                name: config.name,
                size: config.size,
                positions,
                hits: [],
                isSunk: false
              });
              positions.forEach(p => occupied.add(p));
              placed = true;
            }
          }
        }

        await updateDoc(botDataRef, {
          ships,
          isReady: true
        });
      } else if (state.phase === 'battle' && state.turn === botId) {
        const possibleShots: string[] = [];
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            const pos = `${r}-${c}`;
            if (!botData.shots[pos]) {
              possibleShots.push(pos);
            }
          }
        }

        if (possibleShots.length > 0) {
          const randomPos = possibleShots[Math.floor(Math.random() * possibleShots.length)];

          setTimeout(async () => {
            const roomRef = doc(db, 'rooms', room.id);
            const roomSnap = await getDocs(collection(db, 'rooms'));
            const currentRoom = roomSnap.docs.find(d => d.id === room.id)?.data() as Room;
            if (currentRoom?.battleshipState?.turn !== botId) return;

            await updateDoc(roomRef, {
              'battleshipState.lastShot': { by: botId, to: user.uid, pos: randomPos, timestamp: Date.now() }
            });
          }, 2500);
        }
      }
    };

    handleBotAction();
  }, [isHost, state.phase, state.turn, room.id, room.players, room.botIds, user.uid]);

  // Bot logic: Host handles shots fired AT the bot
  useEffect(() => {
    if (!isHost || state.phase !== 'battle' || !room.botIds || room.botIds.length === 0) return;

    const botId = room.botIds[0];
    const lastShot = (room.battleshipState as any)?.lastShot;

    if (lastShot && lastShot.to === botId && lastShot.timestamp > ((room.battleshipState as any).lastProcessedBotShotTime || 0)) {
      processShotAtBot(lastShot, botId);
    }
  }, [room.battleshipState, isHost, room.botIds]);

  const processShotAtBot = async (shot: any, botId: string) => {
    const botDataRef = doc(db, 'rooms', room.id, 'battleshipPlayers', botId);
    const botSnap = await getDocs(collection(db, 'rooms', room.id, 'battleshipPlayers'));
    const botDoc = botSnap.docs.find(d => d.id === botId);
    if (!botDoc) return;
    const botData = botDoc.data() as BattleshipPlayerData;

    const { pos, by } = shot;
    let newlySunkShip: BattleshipShip | undefined;
    let hit = false;
    const updatedShips = (botData.ships || []).map(s => {
      if ((s.positions || []).includes(pos)) {
        hit = true;
        const newHits = [...(s.hits || []), pos];
        const isSunk = newHits.length === s.size;
        const updated = { ...s, hits: newHits, isSunk };
        if (isSunk) newlySunkShip = updated;
        return updated;
      }
      return s;
    });

    const result = hit ? 'hit' : 'miss';
    const coord = `${String.fromCharCode(65 + parseInt(pos.split('-')[0]))}-${parseInt(pos.split('-')[1]) + 1}`;
    const shooterName = by === user.uid ? (myPlayerData?.displayName || 'Oyuncu') : (opponentData?.displayName || 'Oyuncu');
    let logMsg = '';

    if (result === 'hit') {
      logMsg = `${shooterName}, ${botData.displayName} oyuncusunun gemisini VURDU! ${coord} koordinatında isabet.`;
      if (newlySunkShip) {
        logMsg += ` ${botData.displayName} oyuncusunun ${newlySunkShip.name} gemisi BATTI!`;
      }
      logMsg += ` ${shooterName} tekrar ateş ediyor.`;
    } else {
      logMsg = `${shooterName} ${coord} koordinatına ateş etti ve KARAVANA! Sıra ${botData.displayName} oyuncusunda.`;
    }

    const allSunk = updatedShips.every(s => s.isSunk);

    await updateDoc(doc(db, 'rooms', room.id), {
      'battleshipState.turn': result === 'hit' ? by : botId,
      'battleshipState.logs': arrayUnion(logMsg),
      'battleshipState.winner': allSunk ? by : null,
      'battleshipState.phase': allSunk ? 'finished' : 'battle',
      'battleshipState.lastProcessedBotShotTime': shot.timestamp
    });

    await updateDoc(doc(db, 'rooms', room.id, 'battleshipPlayers', by), {
      [`shots.${pos}`]: result
    });

    await updateDoc(botDataRef, {
      ships: updatedShips
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent, r: number, c: number, isOpponent: boolean) => {
    let nr = r;
    let nc = c;
    switch (e.key) {
      case 'ArrowUp': nr = Math.max(0, r - 1); break;
      case 'ArrowDown': nr = Math.min(GRID_SIZE - 1, r + 1); break;
      case 'ArrowLeft': nc = Math.max(0, c - 1); break;
      case 'ArrowRight': nc = Math.min(GRID_SIZE - 1, c + 1); break;
      case 'r':
      case 'R':
        if (state.phase === 'placement') {
          e.preventDefault();
          setPlacementOrientation(prev => {
            const next = prev === 'h' ? 'v' : 'h';
            announce(`Gemi yönü ${next === 'h' ? 'Yatay' : 'Dikey'} olarak ayarlandı.`);
            return next;
          });
        }
        return;
      case 's':
      case 'S':
        e.preventDefault();
        announceBoardSummary();
        return;
      case 'h':
      case 'H':
        e.preventDefault();
        announce('Kısayollar: Ok tuşları ile gezinin. Enter ile gemi yerleştirin veya ateş edin. R tuşu: Yön değiştir. S tuşu: Donanma özeti.');
        return;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (state.phase === 'placement') {
          placeShip(r, c);
        } else if (state.phase === 'battle' && isOpponent) {
          fireShot(r, c);
        }
        return;
      default: return;
    }
    e.preventDefault();
    setFocusedCell({ r: nr, c: nc });
    const cellId = isOpponent ? `opp-cell-${nr}-${nc}` : `cell-${nr}-${nc}`;
    document.getElementById(cellId)?.focus({ preventScroll: true });
  };

  const announceBoardSummary = () => {
    if (state.phase === 'placement') {
      const placedCount = myPlayerData?.ships?.length || 0;
      const totalCount = SHIPS_CONFIG.length;
      if (placedCount < totalCount) {
        announce(`${totalCount} gemiden ${placedCount} tanesi yerleştirildi. Sıradaki gemi: ${SHIPS_CONFIG[placedCount].name}, boyutu ${SHIPS_CONFIG[placedCount].size}.`, 'assertive');
      } else {
        announce('Tüm gemiler yerleştirildi. Rakibin hazır olması bekleniyor.', 'assertive');
      }
    } else if (state.phase === 'battle') {
      const myShipsAlive = myPlayerData?.ships?.filter(s => !s.isSunk).length || 0;
      const oppShipsSunk = opponentData?.ships?.filter(s => s.isSunk).length || 0;
      const myShots = Object.keys(myPlayerData?.shots || {}).length;
      const myHits = Object.values(myPlayerData?.shots || {}).filter(s => s === 'hit').length;

      announce(`Donanma Durumu: Senin ${myShipsAlive} gemin hayatta. Rakibin ${oppShipsSunk} gemisini batırdın. Toplam ${myShots} atış yaptın, ${myHits} isabet. Sıra ${state.turn === user.uid ? 'sende!' : 'rakipte.'}`, 'assertive');
    }
  };

  const autoPlaceShips = async () => {
    soundEffects.playMarkNumber();
    const newShips: BattleshipShip[] = [];
    const occupied = new Set<string>();

    for (const config of SHIPS_CONFIG) {
      let placed = false;
      while (!placed) {
        const r = Math.floor(Math.random() * GRID_SIZE);
        const c = Math.floor(Math.random() * GRID_SIZE);
        const orientation = Math.random() > 0.5 ? 'h' : 'v';
        const positions: string[] = [];
        let possible = true;

        for (let i = 0; i < config.size; i++) {
          const nr = orientation === 'v' ? r + i : r;
          const nc = orientation === 'h' ? c + i : c;
          if (nr >= GRID_SIZE || nc >= GRID_SIZE || occupied.has(`${nr}-${nc}`)) {
            possible = false;
            break;
          }
          positions.push(`${nr}-${nc}`);
        }

        if (possible) {
          positions.forEach(p => occupied.add(p));
          newShips.push({
            id: config.name,
            name: config.name,
            size: config.size,
            positions,
            hits: [],
            isSunk: false
          });
          placed = true;
        }
      }
    }

    await updateDoc(doc(db, 'rooms', room.id, 'battleshipPlayers', user.uid), {
      ships: newShips,
      isReady: true
    });
    announce('Gemileriniz otomatik yerleştirildi. Savaşa hazırsınız!', 'assertive');
  };

  const placeShip = async (r: number, c: number) => {
    if (!myPlayerData || currentShipIndex >= SHIPS_CONFIG.length) return;

    const config = SHIPS_CONFIG[currentShipIndex];
    const positions: string[] = [];
    for (let i = 0; i < config.size; i++) {
      const nr = placementOrientation === 'v' ? r + i : r;
      const nc = placementOrientation === 'h' ? c + i : c;
      if (nr >= GRID_SIZE || nc >= GRID_SIZE) {
        announce('Gemi tahta dışına taşıyor! Başka bir yer seçin.');
        return;
      }
      const pos = `${nr}-${nc}`;
      if ((myPlayerData?.ships || []).some(s => (s.positions || []).includes(pos))) {
        announce('Bu karede zaten başka bir gemi var!');
        return;
      }
      positions.push(pos);
    }

    soundEffects.playMarkNumber();
    const newShip: BattleshipShip = {
      id: config.name,
      name: config.name,
      size: config.size,
      positions,
      hits: [],
      isSunk: false
    };

    const updatedShips = [...(myPlayerData?.ships || []), newShip];
    await updateDoc(doc(db, 'rooms', room.id, 'battleshipPlayers', user.uid), {
      ships: updatedShips,
      isReady: updatedShips.length === SHIPS_CONFIG.length
    });

    announce(`${config.name} yerleştirildi.`);
    if (updatedShips.length === SHIPS_CONFIG.length) {
      announce('Tüm gemileriniz yerleştirildi. Rakibin hazır olması bekleniyor.');
    }
  };

  const resetPlacement = async () => {
    await updatePlayerState(user.uid, {
      ships: [],
      isReady: false
    });
    announce('Gemi yerleşimi sıfırlandı.');
  };

  const lastAnnouncedLogIndexRef = useRef<number>(-1);

  // Audio effects on new logs
  useEffect(() => {
    if (state.logs && state.logs.length > 0) {
      if (lastAnnouncedLogIndexRef.current === -1) {
        lastAnnouncedLogIndexRef.current = state.logs.length - 1;
        return;
      }

      if (state.logs.length - 1 > lastAnnouncedLogIndexRef.current) {
        const newLogs = state.logs.slice(lastAnnouncedLogIndexRef.current + 1);

        newLogs.forEach(log => {
          if (log.includes('VURDU') || log.includes('VURULDU')) {
            soundEffects.playHit();
          } else if (log.includes('KARAVANA') || log.includes('karavana')) {
            soundEffects.playMiss();
          }
          if (log.includes('BATTI') || log.includes('batırdı')) {
            soundEffects.playShipSunk();
          }
          announce(log, 'assertive');
        });

        lastAnnouncedLogIndexRef.current = state.logs.length - 1;
      }
    }
  }, [state.logs]);

  // Announce turn changes
  const prevTurnRef = useRef<string>('');
  useEffect(() => {
    if (state.phase === 'battle' && state.turn && state.turn !== prevTurnRef.current) {
      if (state.turn === user.uid) {
        soundEffects.playTurnChime();
        announce('Sıra sizde! Ateş etmek için rakip alandan bir kare seçin.', 'assertive');
      }
      prevTurnRef.current = state.turn;
    }
  }, [state.turn, state.phase, user.uid]);

  // Announce winner
  useEffect(() => {
    if (state.phase === 'finished' && state.winner) {
      soundEffects.playTombala();
      const winnerName = state.winner === user.uid ? 'Tebrikler, siz kazandınız!' : `${opponentData?.displayName || 'Rakip'} kazandı!`;
      announce(`Oyun bitti! ${winnerName}`, 'assertive');
    }
  }, [state.phase, state.winner, user.uid, opponentData?.displayName]);

  const fireShot = async (r: number, c: number) => {
    if (state.phase !== 'battle' || state.turn !== user.uid || !opponentId) return;
    const pos = `${r}-${c}`;
    const coord = `${String.fromCharCode(65 + r)}-${c + 1}`;

    const existingShot = myPlayerData?.shots[pos];
    if (existingShot) {
      announce(`${coord} koordinatına zaten ateş ettiniz!`);
      return;
    }

    soundEffects.playCannon();
    await updateDoc(doc(db, 'rooms', room.id), {
      'battleshipState.lastShot': { by: user.uid, to: opponentId, pos, timestamp: Date.now() }
    });
  };

  // Listen for shots fired at me
  useEffect(() => {
    if (state.phase !== 'battle' || !myPlayerData || !opponentId) return;
    const lastShot = (room.battleshipState as any)?.lastShot;
    if (lastShot && lastShot.to === user.uid && lastShot.timestamp > ((myPlayerData as any).lastProcessedShotTime || 0)) {
      processIncomingShot(lastShot);
    }
  }, [room.battleshipState, myPlayerData]);

  const processIncomingShot = async (shot: any) => {
    if (!myPlayerData) return;
    const { pos, by } = shot;
    let newlySunkShip: BattleshipShip | undefined;
    let hit = false;
    const updatedShips = myPlayerData.ships.map(s => {
      if (s.positions.includes(pos)) {
        hit = true;
        const newHits = [...s.hits, pos];
        const isSunk = newHits.length === s.size;
        const updated = { ...s, hits: newHits, isSunk };
        if (isSunk) newlySunkShip = updated;
        return updated;
      }
      return s;
    });

    const result = hit ? 'hit' : 'miss';
    const coord = `${String.fromCharCode(65 + parseInt(pos.split('-')[0]))}-${parseInt(pos.split('-')[1]) + 1}`;

    const oppName = opponentData?.displayName || 'Rakip';
    const myName = myPlayerData?.displayName || 'Oyuncu';
    let logMsg = '';
    if (result === 'hit') {
      logMsg = `${oppName}, ${myName} oyuncusunun gemisini VURDU! ${coord} koordinatında isabet.`;
      if (newlySunkShip) {
        logMsg += ` ${myName} oyuncusunun ${newlySunkShip.name} gemisi BATTI!`;
      }
      logMsg += ` ${oppName} tekrar ateş ediyor.`;
    } else {
      logMsg = `${oppName} ${coord} koordinatına ateş etti ve KARAVANA! Sıra ${myName} oyuncusunda.`;
    }

    const allSunk = updatedShips.every(s => s.isSunk);

    await updateDoc(doc(db, 'rooms', room.id), {
      'battleshipState.turn': result === 'hit' ? by : user.uid,
      'battleshipState.logs': arrayUnion(logMsg),
      'battleshipState.winner': allSunk ? by : null,
      'battleshipState.phase': allSunk ? 'finished' : 'battle'
    });

    await updateDoc(doc(db, 'rooms', room.id, 'battleshipPlayers', by), {
      [`shots.${pos}`]: result
    });

    await updateDoc(doc(db, 'rooms', room.id, 'battleshipPlayers', user.uid), {
      ships: updatedShips,
      lastProcessedShotTime: shot.timestamp
    });
  };

  useEffect(() => {
    if (state.phase === 'finished' && state.winner) {
      const isWon = state.winner === user.uid;
      recordUserGameResult(user.uid, 'Amiral Batti', isWon, `battleship_${room.id}_${state.winner}`, room.name);
    }
  }, [state.phase, state.winner, user.uid, room.id, room.name]);

  useEffect(() => {
    if (state.phase === 'placement' && myPlayerData?.isReady && opponentData?.isReady) {
      updateDoc(doc(db, 'rooms', room.id), {
        'battleshipState.phase': 'battle',
        'battleshipState.turn': room.createdBy,
        'battleshipState.logs': ['Her iki oyuncu da hazır. Savaş başladı!']
      });
    }
  }, [state.phase, myPlayerData?.isReady, opponentData?.isReady, room.id, room.createdBy]);

  const getCellAriaLabel = (r: number, c: number, isOpponent: boolean) => {
    const coord = `${String.fromCharCode(65 + r)}-${c + 1}`;
    const oppName = opponentData?.displayName || 'Rakip';
    if (isOpponent) {
      const shot = myPlayerData?.shots[`${r}-${c}`];
      let label = `${oppName} alanı, ${coord}`;
      if (shot === 'hit') {
        const sunkShip = (opponentData?.ships || []).find(s => s.isSunk && (s.positions || []).includes(`${r}-${c}`));
        label += `, Vuruldu${sunkShip ? ` (${sunkShip.name} battı)` : ''}`;
      } else if (shot === 'miss') {
        label += ', Karavana';
      } else {
        label += ', Ateş etmek için tıklayın';
      }
      return label;
    } else {
      const pos = `${r}-${c}`;
      const ship = (myPlayerData?.ships || []).find(s => (s.positions || []).includes(pos));
      const shot = opponentData?.shots[pos];
      let label = `Senin alanın, ${coord}`;
      if (ship) {
        label += `, Senin ${ship.name} gemin`;
        if (shot === 'hit') label += ', Vuruldu!';
      } else {
        if (shot === 'miss') label += `, ${oppName} karavana attı`;
        else label += ', Boş deniz';
      }
      return label;
    }
  };

  return (
    <div className="flex flex-col h-full bg-neutral-950 text-white rounded-3xl border border-white/10 overflow-hidden font-sans">
      {/* Top Accessible Bar */}
      <div className="bg-neutral-900 px-4 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-blue-400">Erişilebilir Amiral Battı</span>
          <span className="text-neutral-500">•</span>
          <span className="text-neutral-400">Özet için <kbd className="px-1 py-0.5 bg-neutral-800 rounded font-mono text-blue-300">S</kbd></span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTts}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
              ttsActive ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40' : 'bg-neutral-800 text-neutral-400 hover:text-white'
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

      {/* Header */}
      <header className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 bg-neutral-900/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-500/20 text-blue-400 rounded-2xl border border-blue-500/30">
            <Anchor size={24} />
          </div>
          <div>
            <h2 className="font-black text-xl tracking-tight uppercase flex items-center gap-2">
              Amiral Battı
              {state.phase === 'battle' && (
                <span className="text-xs px-2 py-0.5 bg-rose-500/20 text-rose-400 rounded-full font-bold">
                  Savaş Devam Ediyor
                </span>
              )}
            </h2>
            <p className="text-xs text-neutral-400 font-medium">
              {state.phase === 'placement' ? 'Gemilerinizi 10x10 haritaya yerleştirin' : state.phase === 'battle' ? 'Hedef koordinatlara top ateşi açın' : 'Savaş sona erdi'}
            </p>
          </div>
        </div>

        {state.phase === 'battle' && (
          <div className={`px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider border shadow-lg ${
            state.turn === user.uid ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 animate-pulse' : 'bg-neutral-900 border-white/10 text-neutral-400'
          }`}>
            {state.turn === user.uid ? '🎯 Senin Sıran! Ateş Et' : `⏳ ${opponentData?.displayName || 'Rakip'} Sırası`}
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto p-4 lg:p-6 flex flex-col items-center gap-6">
        {state.phase === 'placement' && (
          <div className="w-full max-w-3xl space-y-6">
            <div className="bg-neutral-900 border border-white/10 rounded-3xl p-6 shadow-2xl">
              <h3 className="text-base font-black uppercase tracking-widest text-blue-400 mb-4 flex items-center gap-2">
                <Ship size={18} /> Donanmanızı Konumlandırın
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <p className="text-xs text-neutral-400">
                    Ok tuşları ile haritada gezinin. Enter ile yerleştirin. Yön değiştirmek için R tuşuna basın.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setPlacementOrientation(prev => prev === 'h' ? 'v' : 'h')}
                      className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-white/10"
                    >
                      <RotateCcw size={14} /> Yön: {placementOrientation === 'h' ? 'Yatay (R)' : 'Dikey (R)'}
                    </button>
                    <button
                      onClick={autoPlaceShips}
                      className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                      <Play size={14} /> Otomatik Yerleştir
                    </button>
                    <button
                      onClick={resetPlacement}
                      className="px-3 py-2 bg-rose-600/20 text-rose-400 hover:bg-rose-600/30 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                      <X size={14} /> Sıfırla
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-black uppercase tracking-widest text-neutral-500">Sıradaki Gemi</p>
                    {currentShipIndex < SHIPS_CONFIG.length ? (
                      <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-between">
                        <span className="font-bold text-sm text-blue-300">{SHIPS_CONFIG[currentShipIndex].name}</span>
                        <span className="text-xs bg-blue-500/30 text-blue-300 font-black px-2.5 py-1 rounded-lg">
                          {SHIPS_CONFIG[currentShipIndex].size} Birim
                        </span>
                      </div>
                    ) : (
                      <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex flex-col gap-1 text-emerald-400">
                        <div className="flex items-center gap-2 font-bold text-sm">
                          <CheckCircle2 size={18} /> Tüm gemiler yerleştirildi!
                        </div>
                        {!opponentData?.isReady && (
                          <p className="text-xs text-neutral-400 animate-pulse">Rakibin hazır olması bekleniyor...</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Placement Grid */}
                <div className="flex justify-center">
                  <table className="border-collapse bg-neutral-950 rounded-2xl overflow-hidden border border-white/10 shadow-xl" role="grid" aria-label="Gemi Yerleştirme Alanı">
                    <thead>
                      <tr>
                        <th className="w-8 h-8 text-[10px] text-neutral-600"></th>
                        {Array.from({ length: GRID_SIZE }).map((_, i) => (
                          <th key={i} className="w-8 h-8 text-[10px] text-neutral-600 font-bold">{i + 1}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: GRID_SIZE }).map((_, r) => (
                        <tr key={r}>
                          <th className="w-8 h-8 text-[10px] text-neutral-600 font-bold">{String.fromCharCode(65 + r)}</th>
                          {Array.from({ length: GRID_SIZE }).map((_, c) => {
                            const pos = `${r}-${c}`;
                            const isShip = (myPlayerData?.ships || []).some(s => (s.positions || []).includes(pos));
                            return (
                              <td key={c} className="p-0">
                                <button
                                  id={`cell-${r}-${c}`}
                                  onKeyDown={(e) => handleKeyDown(e, r, c, false)}
                                  onClick={() => placeShip(r, c)}
                                  className={`w-8 h-8 border border-white/5 transition-all focus:outline-none focus:ring-2 focus:ring-blue-400 focus:z-10 ${
                                    isShip ? 'bg-blue-600 shadow-[inset_0_0_8px_rgba(0,0,0,0.5)]' : 'hover:bg-white/5'
                                  }`}
                                  aria-label={getCellAriaLabel(r, c, false)}
                                />
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {state.phase === 'battle' && (
          <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* My Board */}
            <div className="space-y-3 flex flex-col items-center">
              <div className="flex items-center justify-between w-full px-2">
                <h3 className="text-xs font-black uppercase tracking-widest text-neutral-400 flex items-center gap-2">
                  <Anchor size={14} /> Senin Donanman
                </h3>
                <span className="text-xs text-blue-400 font-bold">
                  {(myPlayerData?.ships || []).filter(s => !s.isSunk).length || 0} Gemi Hayatta
                </span>
              </div>
              <table className="border-collapse bg-neutral-900 border-2 border-white/10 rounded-2xl overflow-hidden shadow-2xl" role="grid" aria-label="Senin Savunma Haritan">
                <thead>
                  <tr>
                    <th className="w-9 h-9 text-[11px] text-neutral-600"></th>
                    {Array.from({ length: GRID_SIZE }).map((_, i) => (
                      <th key={i} className="w-9 h-9 text-[11px] text-neutral-600 font-bold">{i + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: GRID_SIZE }).map((_, r) => (
                    <tr key={r}>
                      <th className="w-9 h-9 text-[11px] text-neutral-600 font-bold">{String.fromCharCode(65 + r)}</th>
                      {Array.from({ length: GRID_SIZE }).map((_, c) => {
                        const pos = `${r}-${c}`;
                        const ship = (myPlayerData?.ships || []).find(s => (s.positions || []).includes(pos));
                        const shot = opponentData?.shots[pos];
                        return (
                          <td key={c} className="p-0">
                            <div
                              className={`w-9 h-9 border border-white/5 flex items-center justify-center relative ${ship ? 'bg-blue-900/40' : ''}`}
                              aria-label={getCellAriaLabel(r, c, false)}
                            >
                              {ship && !shot && <Ship size={14} className="text-blue-400/60" />}
                              {shot === 'hit' && <Bomb size={18} className="text-rose-500 animate-pulse" />}
                              {shot === 'miss' && <div className="w-2 h-2 bg-white/20 rounded-full" />}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Opponent Board */}
            <div className="space-y-3 flex flex-col items-center">
              <div className="flex items-center justify-between w-full px-2">
                <h3 className="text-xs font-black uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                  <Target size={14} /> {opponentData?.displayName || 'Rakip'} Donanması (Ateş Et!)
                </h3>
                <span className="text-xs text-emerald-400 font-bold">
                  {(opponentData?.ships || []).filter(s => s.isSunk).length || 0} Batırıldı
                </span>
              </div>
              <table className="border-collapse bg-neutral-900 border-2 border-emerald-500/30 rounded-2xl overflow-hidden shadow-2xl" role="grid" aria-label={`${opponentData?.displayName || 'Rakip'} Hedef Haritası`}>
                <thead>
                  <tr>
                    <th className="w-9 h-9 text-[11px] text-neutral-600"></th>
                    {Array.from({ length: GRID_SIZE }).map((_, i) => (
                      <th key={i} className="w-9 h-9 text-[11px] text-neutral-600 font-bold">{i + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: GRID_SIZE }).map((_, r) => (
                    <tr key={r}>
                      <th className="w-9 h-9 text-[11px] text-neutral-600 font-bold">{String.fromCharCode(65 + r)}</th>
                      {Array.from({ length: GRID_SIZE }).map((_, c) => {
                        const pos = `${r}-${c}`;
                        const shot = myPlayerData?.shots[pos];
                        const sunkShip = (opponentData?.ships || []).find(s => s.isSunk && (s.positions || []).includes(pos));

                        return (
                          <td key={c} className="p-0">
                            <button
                              id={`opp-cell-${r}-${c}`}
                              onKeyDown={(e) => handleKeyDown(e, r, c, true)}
                              onClick={() => {
                                if (state.turn !== user.uid) {
                                  announce('Şu an sizin sıranız değil.');
                                  return;
                                }
                                if (shot) {
                                  announce('Bu koordinata zaten ateş ettiniz.');
                                  return;
                                }
                                fireShot(r, c);
                              }}
                              aria-disabled={state.turn !== user.uid || !!shot}
                              className={`w-9 h-9 border border-white/5 flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:z-10 ${
                                state.turn === user.uid && !shot ? 'hover:bg-emerald-500/20 cursor-crosshair' : 'cursor-default'
                              } ${sunkShip ? 'bg-rose-900/30' : ''}`}
                              aria-label={getCellAriaLabel(r, c, true)}
                            >
                              {shot === 'hit' && (
                                <div className="relative flex items-center justify-center">
                                  <Bomb size={18} className="text-rose-500" />
                                  {sunkShip && <Ship size={10} className="absolute -top-1 -right-1 text-white/40" />}
                                </div>
                              )}
                              {shot === 'miss' && <div className="w-2 h-2 bg-white/20 rounded-full" />}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {state.phase === 'finished' && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-neutral-900 border-2 border-emerald-500 rounded-3xl p-8 text-center shadow-2xl my-auto"
          >
            <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-400">
              <Trophy size={40} />
            </div>
            <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">Savaş Sona Erdi!</h2>
            <p className="text-emerald-400 font-extrabold text-xl mb-6">
              {state.winner === user.uid ? 'Tebrikler, Kazandınız!' : `${opponentData?.displayName || 'Rakip'} Kazandı!`}
            </p>
            <button
              onClick={() => updateRoomState({ status: 'waiting', battleshipState: null })}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 rounded-2xl font-bold transition-all text-white"
            >
              Lobiye Dön
            </button>
          </motion.div>
        )}
      </main>

      {/* Logs Footer */}
      <footer className="h-32 border-t border-white/10 bg-neutral-900/80 p-4 overflow-y-auto custom-scrollbar" aria-label="Savaş Günlüğü">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-2">Savaş Günlüğü</h4>
        <div className="space-y-1">
          {state.logs.slice().reverse().map((log, i) => (
            <p key={i} className="text-xs text-neutral-400 font-medium">
              <span className="text-blue-400 mr-2">›</span> {log}
            </p>
          ))}
        </div>
      </footer>

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="bg-neutral-900 border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2 text-blue-400">
                <HelpCircle size={20} /> Amiral Battı Kısayolları
              </h3>
              <button onClick={() => setShowHelpModal(false)} className="p-1.5 text-neutral-400 hover:text-white rounded-lg">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-sm text-neutral-300">
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">Ok Tuşları</span>
                <span className="text-neutral-400">Izgarada koordinatlar arasında gezin</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">Enter / Boşluk</span>
                <span className="text-neutral-400">Gemi yerleştir veya Hedefe ateş et</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">R Tuşu</span>
                <span className="text-neutral-400">Gemi yerleştirme yönünü değiştir (Yatay / Dikey)</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="font-bold">S Tuşu</span>
                <span className="text-neutral-400">Donanma ve vuruş özetini seslendir</span>
              </div>
            </div>
            <button onClick={() => setShowHelpModal(false)} className="mt-6 w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-white text-sm">
              Anladım
            </button>
          </div>
        </div>
      )}

      {/* Mobile / APK Dedicated Bottom Action Dock */}
      <MobileGameActionBar
        gameTitle="Amiral Battı"
        isMyTurn={state.phase === 'battle' ? state.turn === user.uid : state.phase === 'placement' && !myPlayerData?.isReady}
        turnNotice={
          state.phase === 'placement'
            ? myPlayerData?.isReady ? 'Filo Hazır - Rakip Bekleniyor' : 'Gemi Yerleşimi Yapılıyor'
            : state.phase === 'battle'
            ? state.turn === user.uid ? '🎯 Senin Sıran - Atış Yap!' : '⏳ Rakibin Atışı Bekleniyor'
            : 'Oyun Sona Erdi'
        }
        customStatus={
          state.phase === 'battle' ? (
            <span>
              Batırılan: {opponentData?.ships?.filter(s => s.isSunk).length || 0}/5 Gemi
            </span>
          ) : undefined
        }
        onReadState={() => {
          if (state.phase === 'placement') {
            announce(`Gemi Yerleşimi Evresi. ${myPlayerData?.ships?.length || 0} / 5 gemi yerleştirildi. Yön: ${placementOrientation === 'h' ? 'Yatay' : 'Dikey'}.`, 'assertive');
          } else if (state.phase === 'battle') {
            const isTurn = state.turn === user.uid;
            announce(`Savaş Devam Ediyor. ${isTurn ? 'Sıra sizde, hedef koordinat seçip ateş ediniz.' : 'Rakibin atışı bekleniyor.'} Batırılan düşman gemisi: ${opponentData?.ships?.filter(s => s.isSunk).length || 0} / 5.`, 'assertive');
          }
        }}
        primaryAction={
          state.phase === 'placement' && !myPlayerData?.isReady
            ? {
                label: 'Otomatik Yerleştir',
                onClick: autoPlaceShips,
                variant: 'success'
              }
            : state.phase === 'placement' && myPlayerData?.isReady
            ? {
                label: 'Yeniden Diz',
                onClick: resetPlacement,
                variant: 'danger'
              }
            : undefined
        }
        secondaryActions={[
          {
            id: 'rotate-ship',
            label: state.phase === 'placement' ? `Yön: ${placementOrientation === 'h' ? 'Yatay' : 'Dikey'}` : 'Filo Durumu',
            onClick: () => {
              if (state.phase === 'placement') {
                const next = placementOrientation === 'h' ? 'v' : 'h';
                setPlacementOrientation(next);
                announce(`Gemi yerleşim yönü ${next === 'h' ? 'Yatay' : 'Dikey'} olarak değiştirildi.`);
              } else {
                const myAlive = myPlayerData?.ships?.filter(s => !s.isSunk).length || 0;
                const oppAlive = 5 - (opponentData?.ships?.filter(s => s.isSunk).length || 0);
                announce(`Kalan filonuz: ${myAlive} gemi. Kalan düşman filosu: ${oppAlive} gemi.`);
              }
            }
          },
          {
            id: 'auto-place',
            label: 'Oto Diz',
            onClick: autoPlaceShips
          }
        ]}
      />
    </div>
  );
}
