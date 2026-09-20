import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Trophy, 
  Target, 
  Ship, 
  Anchor, 
  Bomb, 
  X, 
  RotateCcw, 
  Play, 
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  Compass, 
  Crosshair, 
  Shield, 
  Flame, 
  Waves, 
  ChevronRight,
  Radio,
  ScrollText,
  Volume2
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { doc, updateDoc, collection, onSnapshot, getDocs, setDoc, arrayUnion } from 'firebase/firestore';
import { Room, BattleshipState, BattleshipPlayerData, BattleshipShip } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { announce } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';
import { recordUserGameResult } from '../lib/userStats';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { MobileGameActionBar } from './MobileGameActionBar';

interface BattleshipGameProps {
  room: Room;
  user: any;
}

const GRID_SIZE = 10;
const ROW_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const COL_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const SHIPS_CONFIG = [
  { id: 'carrier', name: 'Uçak Gemisi', size: 5, icon: '🚢', desc: '5 birimlik ana sancak gemisi' },
  { id: 'battleship', name: 'Kruvazör', size: 4, icon: '🛳️', desc: '4 birimlik ağır zırhlı kruvazör' },
  { id: 'submarine', name: 'Denizaltı', size: 3, icon: '🤿', desc: '3 birimlik taktik denizaltı' },
  { id: 'destroyer', name: 'Muhrip', size: 3, icon: '⚔️', desc: '3 birimlik çevik muhrip' },
  { id: 'patrol', name: 'Hücumbot', size: 2, icon: '🚤', desc: '2 birimlik hızlı hücumbot' },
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

  // Mobile navigation tabs: 'target' (Ateş et) | 'defense' (Kendi filom) | 'logs' (Seyir defteri)
  const [mobileActiveTab, setMobileActiveTab] = useState<'target' | 'defense' | 'logs'>('target');
  
  // Accessible coordinate selector (Quick Aim Console)
  const [selectedRow, setSelectedRow] = useState<number>(0);
  const [selectedCol, setSelectedCol] = useState<number>(0);
  
  const [focusedCell, setFocusedCell] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [placementOrientation, setPlacementOrientation] = useState<'h' | 'v'>('h');
  const [hoverPlacementPos, setHoverPlacementPos] = useState<{ r: number; c: number } | null>(null);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showLogsDrawer, setShowLogsDrawer] = useState(false);

  const state = {
    phase: room.battleshipState?.phase || 'placement',
    turn: room.battleshipState?.turn || '',
    winner: room.battleshipState?.winner || null,
    logs: Array.isArray(room.battleshipState?.logs) ? room.battleshipState.logs : []
  };

  const isHost = room.createdBy === user.uid;
  const opponentId = (room.players || []).find(id => id !== user.uid);
  const currentShipIndex = myPlayerData?.ships?.length || 0;
  const isMyTurn = state.phase === 'battle' && state.turn === user.uid;

  // Sound and haptic wrapper
  const playSoundAndHaptic = (sound: () => void, hapticType: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'turn') => {
    try {
      sound();
    } catch (e) {}
    triggerHaptic(hapticType);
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

  // Subscribe to my player data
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

  // Subscribe to opponent player data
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
  }, [room.id, opponentId, room.botNames, room.createdBy, room.creatorName]);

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
          }, 2200);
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
    const coord = `${ROW_LETTERS[parseInt(pos.split('-')[0])]}-${parseInt(pos.split('-')[1]) + 1}`;
    const shooterName = by === user.uid ? (myPlayerData?.displayName || 'Oyuncu') : (opponentData?.displayName || 'Oyuncu');
    let logMsg = '';

    if (result === 'hit') {
      logMsg = `💥 ${shooterName}, ${botData.displayName} oyuncusunun gemisini VURDU! (${coord})`;
      if (newlySunkShip) {
        logMsg += ` 🏴‍☠️ ${botData.displayName} oyuncusunun ${newlySunkShip.name} gemisi BATTI!`;
      }
      logMsg += ` ${shooterName} bir kez daha ateş hakkı kazandı.`;
    } else {
      logMsg = `🌊 ${shooterName} ${coord} koordinatına ateş etti: KARAVANA! Sıra ${botData.displayName} oyuncusuna geçti.`;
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

  // Keyboard Navigation Support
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
          togglePlacementOrientation();
        }
        return;
      case 's':
      case 'S':
        e.preventDefault();
        announceBoardSummary();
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
    setSelectedRow(nr);
    setSelectedCol(nc);
    const cellId = isOpponent ? `opp-cell-${nr}-${nc}` : `cell-${nr}-${nc}`;
    document.getElementById(cellId)?.focus({ preventScroll: true });
  };

  const togglePlacementOrientation = () => {
    const next = placementOrientation === 'h' ? 'v' : 'h';
    setPlacementOrientation(next);
    triggerHaptic('light');
    announce(`Gemi yönü ${next === 'h' ? 'Yatay' : 'Dikey'} olarak ayarlandı.`);
  };

  const announceBoardSummary = () => {
    if (state.phase === 'placement') {
      const placedCount = myPlayerData?.ships?.length || 0;
      const totalCount = SHIPS_CONFIG.length;
      if (placedCount < totalCount) {
        announce(`${totalCount} gemiden ${placedCount} tanesi yerleştirildi. Sıradaki: ${SHIPS_CONFIG[placedCount].name}, boyutu ${SHIPS_CONFIG[placedCount].size}.`, 'assertive');
      } else {
        announce('Tüm gemileriniz hazır! Rakibin gemilerini dizmesi bekleniyor.', 'assertive');
      }
    } else if (state.phase === 'battle') {
      const myAlive = myPlayerData?.ships?.filter(s => !s.isSunk).length || 0;
      const oppSunk = opponentData?.ships?.filter(s => s.isSunk).length || 0;
      const myShots = Object.keys(myPlayerData?.shots || {}).length;
      const myHits = Object.values(myPlayerData?.shots || {}).filter(s => s === 'hit').length;

      announce(`Muharebe Durumu: Senin ${myAlive} gemin sağlam. Rakibin ${oppSunk} gemisi batırıldı. Toplam ${myShots} atış, ${myHits} isabet. Sıra ${isMyTurn ? 'sende!' : 'rakipte.'}`, 'assertive');
    }
  };

  const autoPlaceShips = async () => {
    playSoundAndHaptic(() => soundEffects.playMarkNumber(), 'medium');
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
    triggerHaptic('success');
    announce('Tüm filonuz otomatik olarak taktiksel yerleştirildi. Savaşa hazırsınız!', 'assertive');
  };

  const placeShip = async (r: number, c: number) => {
    if (!myPlayerData || currentShipIndex >= SHIPS_CONFIG.length) return;

    const config = SHIPS_CONFIG[currentShipIndex];
    const positions: string[] = [];
    for (let i = 0; i < config.size; i++) {
      const nr = placementOrientation === 'v' ? r + i : r;
      const nc = placementOrientation === 'h' ? c + i : c;
      if (nr >= GRID_SIZE || nc >= GRID_SIZE) {
        triggerHaptic('warning');
        announce('Gemi haritanın dışına taşıyor! Farklı bir başlangıç noktası seçin.');
        return;
      }
      const pos = `${nr}-${nc}`;
      if ((myPlayerData?.ships || []).some(s => (s.positions || []).includes(pos))) {
        triggerHaptic('warning');
        announce('Bu koordinatta zaten başka bir gemi konuşlu!');
        return;
      }
      positions.push(pos);
    }

    playSoundAndHaptic(() => soundEffects.playMarkNumber(), 'light');
    const newShip: BattleshipShip = {
      id: config.name,
      name: config.name,
      size: config.size,
      positions,
      hits: [],
      isSunk: false
    };

    const updatedShips = [...(myPlayerData?.ships || []), newShip];
    const allReady = updatedShips.length === SHIPS_CONFIG.length;

    await updateDoc(doc(db, 'rooms', room.id, 'battleshipPlayers', user.uid), {
      ships: updatedShips,
      isReady: allReady
    });

    if (allReady) {
      triggerHaptic('success');
      announce('Mükemmel! Bütün donanmanız yerleştirildi. Rakibin hazır olması bekleniyor.', 'assertive');
    } else {
      const nextShip = SHIPS_CONFIG[updatedShips.length];
      announce(`${config.name} yerleştirildi. Sıradaki: ${nextShip.name} (${nextShip.size} kare).`);
    }
  };

  const resetPlacement = async () => {
    playSoundAndHaptic(() => soundEffects.playCrash(), 'medium');
    await updatePlayerState(user.uid, {
      ships: [],
      isReady: false
    });
    announce('Gemi yerleşimi sıfırlandı. Filoyu baştan dizebilirsiniz.');
  };

  const lastAnnouncedLogIndexRef = useRef<number>(-1);

  // Audio & Haptic feedback on combat log updates
  useEffect(() => {
    if (state.logs && state.logs.length > 0) {
      if (lastAnnouncedLogIndexRef.current === -1) {
        lastAnnouncedLogIndexRef.current = state.logs.length - 1;
        return;
      }

      if (state.logs.length - 1 > lastAnnouncedLogIndexRef.current) {
        const newLogs = state.logs.slice(lastAnnouncedLogIndexRef.current + 1);

        newLogs.forEach(log => {
          if (log.includes('BATTI') || log.includes('batırdı') || log.includes('🏴‍☠️')) {
            playSoundAndHaptic(() => soundEffects.playShipSunk(), 'heavy');
          } else if (log.includes('VURDU') || log.includes('VURULDU') || log.includes('💥')) {
            playSoundAndHaptic(() => soundEffects.playHit(), 'success');
          } else if (log.includes('KARAVANA') || log.includes('🌊')) {
            playSoundAndHaptic(() => soundEffects.playMiss(), 'light');
          }
          announce(log, 'assertive');
        });

        lastAnnouncedLogIndexRef.current = state.logs.length - 1;
      }
    }
  }, [state.logs]);

  // Turn Change Announcements
  const prevTurnRef = useRef<string>('');
  useEffect(() => {
    if (state.phase === 'battle' && state.turn && state.turn !== prevTurnRef.current) {
      if (state.turn === user.uid) {
        playSoundAndHaptic(() => soundEffects.playTurnChime(), 'medium');
        announce('Sıra sizde! Düşman sahasından bir koordinat seçip ateş açın.', 'assertive');
        // Auto-switch mobile view to target board
        setMobileActiveTab('target');
      }
      prevTurnRef.current = state.turn;
    }
  }, [state.turn, state.phase, user.uid]);

  // Winner Announcements
  useEffect(() => {
    if (state.phase === 'finished' && state.winner) {
      const isWon = state.winner === user.uid;
      if (isWon) {
        playSoundAndHaptic(() => soundEffects.playTombala(), 'heavy');
        announce('Zafer! Düşmanın tüm filosunu batırdınız! Tebrikler!', 'assertive');
      } else {
        playSoundAndHaptic(() => soundEffects.playBuzzer(), 'heavy');
        announce('Muharebe kaybedildi. Filonuz batırıldı.', 'assertive');
      }
    }
  }, [state.phase, state.winner, user.uid]);

  const fireShot = async (r: number, c: number) => {
    if (state.phase !== 'battle') {
      announce('Oyun henüz savaş aşamasında değil.');
      return;
    }
    if (state.turn !== user.uid) {
      triggerHaptic('warning');
      announce('Lütfen bekleyin, şu an sıra rakibinizde.');
      return;
    }
    if (!opponentId) return;

    const pos = `${r}-${c}`;
    const coord = `${ROW_LETTERS[r]}-${c + 1}`;

    const existingShot = myPlayerData?.shots?.[pos];
    if (existingShot) {
      triggerHaptic('warning');
      announce(`${coord} koordinatına daha önce ateş ettiniz. Lütfen farklı bir hedef seçin.`);
      return;
    }

    playSoundAndHaptic(() => soundEffects.playCannon(), 'heavy');
    await updateDoc(doc(db, 'rooms', room.id), {
      'battleshipState.lastShot': { by: user.uid, to: opponentId, pos, timestamp: Date.now() }
    });
  };

  // Listen for shots fired AT me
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
    const updatedShips = (myPlayerData?.ships || []).map(s => {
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
    const coord = `${ROW_LETTERS[parseInt(pos.split('-')[0])]}-${parseInt(pos.split('-')[1]) + 1}`;

    const oppName = opponentData?.displayName || 'Rakip';
    const myName = myPlayerData?.displayName || 'Oyuncu';
    let logMsg = '';
    if (result === 'hit') {
      logMsg = `💥 ${oppName}, ${myName} donanmasından bir gemiyi VURDU! (${coord})`;
      if (newlySunkShip) {
        logMsg += ` 🏴‍☠️ ${myName} filosunun ${newlySunkShip.name} gemisi BATTI!`;
      }
      logMsg += ` ${oppName} tekrar ateş ediyor.`;
    } else {
      logMsg = `🌊 ${oppName} ${coord} koordinatına ateş etti: KARAVANA! Sıra ${myName} oyuncusunda.`;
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

  // Record user game result when finished
  useEffect(() => {
    if (state.phase === 'finished' && state.winner) {
      const isWon = state.winner === user.uid;
      recordUserGameResult(user.uid, 'Amiral Batti', isWon, `battleship_${room.id}_${state.winner}`, room.name);
    }
  }, [state.phase, state.winner, user.uid, room.id, room.name]);

  // Phase change to battle when both ready
  useEffect(() => {
    if (state.phase === 'placement' && myPlayerData?.isReady && opponentData?.isReady) {
      updateDoc(doc(db, 'rooms', room.id), {
        'battleshipState.phase': 'battle',
        'battleshipState.turn': room.createdBy,
        'battleshipState.logs': ['⚓ Donanmalar mevzilendi. Amiral Battı Muharebesi Başladı!']
      });
      announce('Her iki donanma da hazır! Muharebe başladı!', 'assertive');
    }
  }, [state.phase, myPlayerData?.isReady, opponentData?.isReady, room.id, room.createdBy]);

  // Accessible Cell ARIA Labels
  const getCellAriaLabel = (r: number, c: number, isOpponent: boolean) => {
    const coord = `${ROW_LETTERS[r]}-${c + 1}`;
    const oppName = opponentData?.displayName || 'Rakip';
    if (isOpponent) {
      const shot = myPlayerData?.shots?.[`${r}-${c}`];
      let label = `Hedef Alanı, Koordinat ${coord}`;
      if (shot === 'hit') {
        const sunkShip = (opponentData?.ships || []).find(s => s.isSunk && (s.positions || []).includes(`${r}-${c}`));
        label += `, İSABET Vuruldu${sunkShip ? ` (${sunkShip.name} battı)` : ''}`;
      } else if (shot === 'miss') {
        label += ', KARAVANA (Boş su)';
      } else {
        label += `, Henüz ateş edilmedi. ${isMyTurn ? 'Ateş etmek için tıklayın' : 'Sıranızı bekleyin'}`;
      }
      return label;
    } else {
      const pos = `${r}-${c}`;
      const ship = (myPlayerData?.ships || []).find(s => (s.positions || []).includes(pos));
      const shot = opponentData?.shots?.[pos];
      let label = `Savunma Alanın, Koordinat ${coord}`;
      if (ship) {
        label += `, Senin ${ship.name} gemin`;
        if (shot === 'hit') label += ', Vuruldu hasarlı!';
      } else {
        if (shot === 'miss') label += `, ${oppName} karavana attı`;
        else label += ', Boş deniz';
      }
      return label;
    }
  };

  // Fleet Statistics
  const myShipsAlive = (myPlayerData?.ships || []).filter(s => !s.isSunk).length;
  const oppShipsSunk = (opponentData?.ships || []).filter(s => s.isSunk).length;
  const oppShipsAlive = 5 - oppShipsSunk;
  const myTotalShots = Object.keys(myPlayerData?.shots || {}).length;
  const myTotalHits = Object.values(myPlayerData?.shots || {}).filter(s => s === 'hit').length;
  const myAccuracy = myTotalShots > 0 ? Math.round((myTotalHits / myTotalShots) * 100) : 0;

  // Selected cell state for Accessible Quick Aim
  const currentAimPos = `${selectedRow}-${selectedCol}`;
  const currentAimShot = myPlayerData?.shots?.[currentAimPos];
  const currentAimCoord = `${ROW_LETTERS[selectedRow]}-${selectedCol + 1}`;

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden font-sans select-none">
      {/* Top Tactical Status Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
          <span className="font-extrabold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
            <Radio size={14} /> Amiral Battı Taktik Köprüsü
          </span>
          <span className="hidden sm:inline text-slate-500">|</span>
          <span className="hidden sm:inline text-slate-400">
            {state.phase === 'placement' ? 'Gemi Konuşlandırma' : state.phase === 'battle' ? 'Muharebe Alanı' : 'Sonuç'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={announceBoardSummary}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 hover:text-white rounded-lg border border-slate-700 flex items-center gap-1.5 transition-all text-xs font-semibold"
            aria-label="Durumu Seslendir (Kısayol: S)"
          >
            <Volume2 size={14} />
            <span className="hidden sm:inline">Durum Oku</span>
          </button>
          <button
            onClick={() => setShowHelpModal(true)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 hover:text-white rounded-lg border border-slate-700 transition-all"
            aria-label="Yardım ve Kısayollar"
          >
            <HelpCircle size={16} />
          </button>
        </div>
      </div>

      {/* Naval Header & Fleet Status */}
      <header className="p-4 bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-900 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-inner">
            <Anchor size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-black text-lg sm:text-xl tracking-tight uppercase text-white">
                Amiral Battı
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
                10x10 Harita
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              {state.phase === 'placement' 
                ? 'Donanmanızı stratejik olarak gizleyin ve savaşa hazırlanın'
                : state.phase === 'battle'
                ? `Hedef koordinatları belirleyin, düşman donanmasını yok edin`
                : 'Muharebe sonuçlandı'}
            </p>
          </div>
        </div>

        {/* Dynamic Turn Indicator */}
        {state.phase === 'battle' && (
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider border shadow-xl flex items-center gap-2 transition-all ${
              isMyTurn
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-emerald-950/50 animate-pulse'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}>
              {isMyTurn ? (
                <>
                  <Crosshair size={18} className="text-emerald-400 animate-spin" />
                  <span>🎯 Sizin Sıranız! Ateş Açın</span>
                </>
              ) : (
                <>
                  <Waves size={18} className="text-slate-500 animate-bounce" />
                  <span>⏳ {opponentData?.displayName || 'Rakip'} Nişan Alıyor...</span>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Fleet Comparison Deck (During Battle) */}
      {state.phase === 'battle' && (
        <div className="grid grid-cols-2 gap-2 sm:gap-4 px-4 py-2.5 bg-slate-950/80 border-b border-slate-800 text-xs">
          {/* My Fleet Card */}
          <div className="p-2.5 rounded-2xl bg-slate-900/60 border border-blue-500/20 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-black text-blue-400 flex items-center gap-1.5 text-xs truncate">
                <Shield size={14} /> {myPlayerData?.displayName || 'Senin Filon'}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 font-extrabold text-[11px]">
                {myShipsAlive} / 5 Sağlam
              </span>
            </div>
            {/* Visual Ship Pips */}
            <div className="flex items-center gap-1">
              {(myPlayerData?.ships || []).map((s, idx) => (
                <div 
                  key={idx}
                  title={`${s.name}: ${s.isSunk ? 'BATTI' : 'Sağlam'}`}
                  className={`h-2 flex-1 rounded-sm transition-all ${
                    s.isSunk ? 'bg-rose-600/50 border border-rose-500/40' : 'bg-blue-500 shadow-sm shadow-blue-500/50'
                  }`} 
                />
              ))}
            </div>
          </div>

          {/* Opponent Fleet Card */}
          <div className="p-2.5 rounded-2xl bg-slate-900/60 border border-emerald-500/20 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-black text-emerald-400 flex items-center gap-1.5 text-xs truncate">
                <Target size={14} /> {opponentData?.displayName || 'Düşman Filosu'}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-extrabold text-[11px]">
                {oppShipsSunk} / 5 Batırıldı
              </span>
            </div>
            {/* Visual Ship Sunk Pips */}
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, idx) => {
                const isSunk = idx < oppShipsSunk;
                return (
                  <div 
                    key={idx} 
                    className={`h-2 flex-1 rounded-sm transition-all ${
                      isSunk ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-slate-800 border border-slate-700'
                    }`} 
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6 flex flex-col items-center gap-5">
        
        {/* =========================================================================
            PHASE 1: FLEET PLACEMENT
            ========================================================================= */}
        {state.phase === 'placement' && (
          <div className="w-full max-w-4xl space-y-6">
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
                <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-blue-400 flex items-center gap-2">
                  <Ship size={20} /> Donanma Konuşlandırma Alanı
                </h2>
                <span className="text-xs font-bold px-3 py-1 bg-slate-800 rounded-xl text-slate-300 border border-slate-700">
                  {currentShipIndex < SHIPS_CONFIG.length 
                    ? `${currentShipIndex + 1} / 5 Gemi Yerleştiriliyor` 
                    : 'Tüm Gemiler Konuşlandı'}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Controls & Ship Selection */}
                <div className="lg:col-span-5 space-y-4">
                  {/* Action Buttons */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={togglePlacementOrientation}
                      className="p-3 bg-slate-800 hover:bg-slate-700 active:scale-95 rounded-2xl text-xs font-bold flex flex-col items-center justify-center gap-1.5 border border-slate-700 transition-all text-slate-200"
                      aria-label={`Gemi Yönünü Değiştir. Şu anki yön: ${placementOrientation === 'h' ? 'Yatay' : 'Dikey'}. Kısayol: R`}
                    >
                      <RotateCcw size={16} className="text-blue-400" />
                      <span>{placementOrientation === 'h' ? 'Yatay ↔' : 'Dikey ↕'}</span>
                    </button>

                    <button
                      onClick={autoPlaceShips}
                      className="p-3 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white rounded-2xl text-xs font-bold flex flex-col items-center justify-center gap-1.5 shadow-lg shadow-blue-900/30 transition-all"
                      aria-label="Tüm gemileri otomatik olarak rastgele yerleştir"
                    >
                      <Play size={16} />
                      <span>Oto Diz</span>
                    </button>

                    <button
                      onClick={resetPlacement}
                      disabled={!myPlayerData?.ships?.length}
                      className="p-3 bg-rose-600/20 text-rose-400 hover:bg-rose-600/30 disabled:opacity-40 disabled:pointer-events-none active:scale-95 rounded-2xl text-xs font-bold flex flex-col items-center justify-center gap-1.5 border border-rose-500/20 transition-all"
                      aria-label="Tüm gemileri sıfırla ve yeniden diz"
                    >
                      <X size={16} />
                      <span>Sıfırla</span>
                    </button>
                  </div>

                  {/* Ship List Tray */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                      Gemi Filosu
                    </p>
                    <div className="space-y-1.5">
                      {SHIPS_CONFIG.map((config, idx) => {
                        const isPlaced = (myPlayerData?.ships || []).some(s => s.name === config.name);
                        const isCurrent = idx === currentShipIndex;

                        return (
                          <div
                            key={config.id}
                            className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                              isCurrent
                                ? 'bg-blue-600/20 border-blue-500 text-blue-200 shadow-md ring-1 ring-blue-500/50'
                                : isPlaced
                                ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300 opacity-80'
                                : 'bg-slate-900 border-slate-800 text-slate-400'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-lg">{config.icon}</span>
                              <div>
                                <p className="font-bold text-xs">{config.name}</p>
                                <p className="text-[10px] text-slate-500">{config.desc}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {/* Visual Size Blocks */}
                              <div className="flex gap-0.5">
                                {Array.from({ length: config.size }).map((_, i) => (
                                  <div 
                                    key={i} 
                                    className={`w-2.5 h-3.5 rounded-xs ${
                                      isPlaced ? 'bg-emerald-500' : isCurrent ? 'bg-blue-400' : 'bg-slate-700'
                                    }`} 
                                  />
                                ))}
                              </div>
                              {isPlaced && <CheckCircle2 size={16} className="text-emerald-400" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Ready Status Notice */}
                  {myPlayerData?.isReady && (
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-300">
                      <CheckCircle2 size={24} className="text-emerald-400 flex-shrink-0" />
                      <div className="text-xs">
                        <p className="font-bold">Filonuz savaşa hazır!</p>
                        <p className="text-slate-400 text-[11px]">
                          {opponentData?.isReady 
                            ? 'Rakip de hazır, muharebe başlıyor...' 
                            : 'Rakip donanmanın mevzilenmesi bekleniyor...'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Placement Grid */}
                <div className="lg:col-span-7 flex flex-col items-center">
                  <p className="text-xs text-slate-400 mb-2 font-medium">
                    Yerleştirmek istediğiniz başlangıç karesine dokunun veya tıklayın:
                  </p>
                  <div className="overflow-x-auto max-w-full p-2 bg-slate-950 rounded-3xl border border-slate-800 shadow-inner">
                    <table className="border-collapse" role="grid" aria-label="Gemi Yerleştirme Haritası">
                      <thead>
                        <tr>
                          <th className="w-7 h-7 sm:w-8 sm:h-8 text-[11px] text-slate-500 font-bold"></th>
                          {COL_NUMBERS.map(col => (
                            <th key={col} className="w-7 h-7 sm:w-8 sm:h-8 text-[11px] text-slate-400 font-extrabold text-center">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {ROW_LETTERS.map((letter, r) => (
                          <tr key={letter}>
                            <th className="w-7 h-7 sm:w-8 sm:h-8 text-[11px] text-slate-400 font-extrabold text-center">
                              {letter}
                            </th>
                            {COL_NUMBERS.map((_, c) => {
                              const pos = `${r}-${c}`;
                              const isShip = (myPlayerData?.ships || []).some(s => (s.positions || []).includes(pos));
                              
                              // Check if cell is in hover placement preview
                              let isHoverPreview = false;
                              if (hoverPlacementPos && currentShipIndex < SHIPS_CONFIG.length) {
                                const cfg = SHIPS_CONFIG[currentShipIndex];
                                for (let i = 0; i < cfg.size; i++) {
                                  const pr = placementOrientation === 'v' ? hoverPlacementPos.r + i : hoverPlacementPos.r;
                                  const pc = placementOrientation === 'h' ? hoverPlacementPos.c + i : hoverPlacementPos.c;
                                  if (pr === r && pc === c) {
                                    isHoverPreview = true;
                                    break;
                                  }
                                }
                              }

                              return (
                                <td key={c} className="p-0.5">
                                  <button
                                    id={`cell-${r}-${c}`}
                                    onKeyDown={(e) => handleKeyDown(e, r, c, false)}
                                    onClick={() => placeShip(r, c)}
                                    onMouseEnter={() => setHoverPlacementPos({ r, c })}
                                    onMouseLeave={() => setHoverPlacementPos(null)}
                                    disabled={myPlayerData?.isReady}
                                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border transition-all focus:outline-none focus:ring-2 focus:ring-blue-400 focus:z-10 text-xs font-bold flex items-center justify-center ${
                                      isShip
                                        ? 'bg-blue-600 border-blue-400 text-white shadow-md shadow-blue-900/50'
                                        : isHoverPreview
                                        ? 'bg-blue-500/30 border-blue-400 text-blue-200'
                                        : 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-transparent hover:border-slate-700'
                                    }`}
                                    aria-label={getCellAriaLabel(r, c, false)}
                                  >
                                    {isShip ? '⚓' : ''}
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

              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            PHASE 2: BATTLE (DUAL BOARDS WITH MOBILE VIEW SWITCHER)
            ========================================================================= */}
        {state.phase === 'battle' && (
          <div className="w-full max-w-5xl space-y-4">

            {/* Mobile View Switcher Tabs (<lg screens) */}
            <div className="flex lg:hidden rounded-2xl bg-slate-900 p-1 border border-slate-800 shadow-lg">
              <button
                onClick={() => setMobileActiveTab('target')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                  mobileActiveTab === 'target'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40'
                    : 'text-slate-400 hover:text-white'
                }`}
                aria-selected={mobileActiveTab === 'target'}
                role="tab"
              >
                <Crosshair size={16} />
                <span>🎯 Hedef Alanı (Ateş Et)</span>
                {isMyTurn && <span className="w-2 h-2 rounded-full bg-white animate-ping" />}
              </button>

              <button
                onClick={() => setMobileActiveTab('defense')}
                className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                  mobileActiveTab === 'defense'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                    : 'text-slate-400 hover:text-white'
                }`}
                aria-selected={mobileActiveTab === 'defense'}
                role="tab"
              >
                <Shield size={16} />
                <span>🛡️ Savunma ({myShipsAlive}/5)</span>
              </button>

              <button
                onClick={() => setMobileActiveTab('logs')}
                className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                  mobileActiveTab === 'logs'
                    ? 'bg-slate-700 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
                aria-selected={mobileActiveTab === 'logs'}
                role="tab"
              >
                <ScrollText size={16} />
                <span className="hidden sm:inline">Seyir</span>
              </button>
            </div>

            {/* Accessible Quick Aim Console (Direct Row + Column Selector) */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-3.5 sm:p-4 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Crosshair size={16} /> Erişilebilir Hızlı Atış Konsolu
                </span>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  currentAimShot ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  Hedef: {currentAimCoord} ({currentAimShot ? 'Daha Önce Ateş Edildi' : 'Temiz Hedef'})
                </span>
              </div>

              {/* Row & Col Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                {/* Row Buttons (A-J) */}
                <div className="sm:col-span-5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Satır (A-J)
                  </p>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-1">
                    {ROW_LETTERS.map((letter, r) => (
                      <button
                        key={letter}
                        onClick={() => {
                          setSelectedRow(r);
                          triggerHaptic('light');
                        }}
                        className={`h-8 rounded-lg text-xs font-black transition-all ${
                          selectedRow === r
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-900/50 scale-105'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                        aria-label={`Satır ${letter}`}
                      >
                        {letter}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Col Buttons (1-10) */}
                <div className="sm:col-span-5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Sütun (1-10)
                  </p>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-1">
                    {COL_NUMBERS.map((col, c) => (
                      <button
                        key={col}
                        onClick={() => {
                          setSelectedCol(c);
                          triggerHaptic('light');
                        }}
                        className={`h-8 rounded-lg text-xs font-black transition-all ${
                          selectedCol === c
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-900/50 scale-105'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                        aria-label={`Sütun ${col}`}
                      >
                        {col}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fire Button */}
                <div className="sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-transparent hidden sm:block mb-1">
                    Ateş
                  </p>
                  <button
                    onClick={() => fireShot(selectedRow, selectedCol)}
                    disabled={!isMyTurn || !!currentAimShot}
                    className={`w-full h-8 sm:h-9 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-lg ${
                      isMyTurn && !currentAimShot
                        ? 'bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white shadow-emerald-900/40 cursor-pointer animate-pulse'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                    }`}
                    aria-label={`${currentAimCoord} koordinatına top ateşi aç`}
                  >
                    <Bomb size={15} />
                    <span>Ateş Aç!</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Boards Grid Container (Dual on LG+, Tabbed on Mobile) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* OPPONENT TARGET BOARD (Primary Action Area) */}
              <div className={`space-y-3 flex flex-col items-center ${
                mobileActiveTab === 'target' ? 'block' : 'hidden lg:flex'
              }`}>
                <div className="flex items-center justify-between w-full px-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                    <Crosshair size={16} /> {opponentData?.displayName || 'Düşman'} Hedef Haritası
                  </h3>
                  <span className="text-xs text-emerald-300 font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    {oppShipsSunk} / 5 Batırıldı
                  </span>
                </div>

                <div className="overflow-x-auto max-w-full p-2.5 bg-slate-900/90 border-2 border-emerald-500/30 rounded-3xl shadow-2xl">
                  <table className="border-collapse" role="grid" aria-label={`${opponentData?.displayName || 'Düşman'} Hedef Haritası`}>
                    <thead>
                      <tr>
                        <th className="w-8 h-8 sm:w-9 sm:h-9 text-[11px] text-slate-500 font-bold"></th>
                        {COL_NUMBERS.map(col => (
                          <th key={col} className="w-8 h-8 sm:w-9 sm:h-9 text-[11px] text-emerald-400/80 font-black text-center">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ROW_LETTERS.map((letter, r) => (
                        <tr key={letter}>
                          <th className="w-8 h-8 sm:w-9 sm:h-9 text-[11px] text-emerald-400/80 font-black text-center">
                            {letter}
                          </th>
                          {COL_NUMBERS.map((_, c) => {
                            const pos = `${r}-${c}`;
                            const shot = myPlayerData?.shots?.[pos];
                            const sunkShip = (opponentData?.ships || []).find(s => s.isSunk && (s.positions || []).includes(pos));
                            const isAimSelected = selectedRow === r && selectedCol === c;

                            return (
                              <td key={c} className="p-0.5">
                                <button
                                  id={`opp-cell-${r}-${c}`}
                                  onKeyDown={(e) => handleKeyDown(e, r, c, true)}
                                  onClick={() => {
                                    setSelectedRow(r);
                                    setSelectedCol(c);
                                    if (isMyTurn && !shot) {
                                      fireShot(r, c);
                                    } else if (!isMyTurn) {
                                      triggerHaptic('warning');
                                      announce('Şu anda sıra rakibinizde.');
                                    } else if (shot) {
                                      triggerHaptic('warning');
                                      announce('Bu koordinata zaten ateş açıldı.');
                                    }
                                  }}
                                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border transition-all focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:z-10 flex items-center justify-center relative touch-manipulation ${
                                    isAimSelected
                                      ? 'ring-2 ring-emerald-400 scale-105 z-10'
                                      : ''
                                  } ${
                                    shot === 'hit'
                                      ? 'bg-rose-950/80 border-rose-500 shadow-inner'
                                      : shot === 'miss'
                                      ? 'bg-slate-800/80 border-slate-700'
                                      : isMyTurn
                                      ? 'bg-slate-950 border-slate-800 hover:bg-emerald-950/40 hover:border-emerald-500/50 cursor-crosshair'
                                      : 'bg-slate-950 border-slate-800/60 cursor-default'
                                  }`}
                                  aria-label={getCellAriaLabel(r, c, true)}
                                >
                                  {shot === 'hit' && (
                                    <div className="flex items-center justify-center animate-bounce">
                                      <Flame size={18} className="text-rose-400" />
                                      {sunkShip && <span className="absolute -top-1 -right-1 text-[10px]">☠️</span>}
                                    </div>
                                  )}
                                  {shot === 'miss' && (
                                    <div className="w-2.5 h-2.5 bg-cyan-200/50 rounded-full animate-ping" />
                                  )}
                                  {!shot && isAimSelected && (
                                    <div className="w-2 h-2 bg-emerald-400 rounded-full" />
                                  )}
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

              {/* MY DEFENSE BOARD */}
              <div className={`space-y-3 flex flex-col items-center ${
                mobileActiveTab === 'defense' ? 'block' : 'hidden lg:flex'
              }`}>
                <div className="flex items-center justify-between w-full px-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-blue-400 flex items-center gap-2">
                    <Shield size={16} /> Senin Savunma Filom
                  </h3>
                  <span className="text-xs text-blue-300 font-extrabold px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                    {myShipsAlive} / 5 Hayatta
                  </span>
                </div>

                <div className="overflow-x-auto max-w-full p-2.5 bg-slate-900/90 border-2 border-blue-500/30 rounded-3xl shadow-2xl">
                  <table className="border-collapse" role="grid" aria-label="Senin Savunma Haritan">
                    <thead>
                      <tr>
                        <th className="w-8 h-8 sm:w-9 sm:h-9 text-[11px] text-slate-500 font-bold"></th>
                        {COL_NUMBERS.map(col => (
                          <th key={col} className="w-8 h-8 sm:w-9 sm:h-9 text-[11px] text-blue-400/80 font-black text-center">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ROW_LETTERS.map((letter, r) => (
                        <tr key={letter}>
                          <th className="w-8 h-8 sm:w-9 sm:h-9 text-[11px] text-blue-400/80 font-black text-center">
                            {letter}
                          </th>
                          {COL_NUMBERS.map((_, c) => {
                            const pos = `${r}-${c}`;
                            const ship = (myPlayerData?.ships || []).find(s => (s.positions || []).includes(pos));
                            const shot = opponentData?.shots?.[pos];

                            return (
                              <td key={c} className="p-0.5">
                                <div
                                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border flex items-center justify-center relative ${
                                    shot === 'hit'
                                      ? 'bg-rose-900/70 border-rose-500 shadow-inner'
                                      : ship
                                      ? 'bg-blue-600/30 border-blue-500/50 shadow-sm'
                                      : shot === 'miss'
                                      ? 'bg-slate-800/80 border-slate-700'
                                      : 'bg-slate-950 border-slate-800/60'
                                  }`}
                                  aria-label={getCellAriaLabel(r, c, false)}
                                >
                                  {ship && !shot && <Ship size={14} className="text-blue-300" />}
                                  {shot === 'hit' && <Flame size={16} className="text-rose-400 animate-pulse" />}
                                  {shot === 'miss' && <div className="w-2 h-2 bg-slate-400/40 rounded-full" />}
                                </div>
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

            {/* Mobile Logs View */}
            {mobileActiveTab === 'logs' && (
              <div className="lg:hidden bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <ScrollText size={16} /> Muharebe Seyir Defteri
                </h4>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                  {state.logs.slice().reverse().map((log, i) => (
                    <div key={i} className="p-2 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* =========================================================================
            PHASE 3: FINISHED / GAME OVER
            ========================================================================= */}
        {state.phase === 'finished' && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-slate-900/95 border-2 border-emerald-500/50 rounded-3xl p-6 sm:p-8 text-center shadow-2xl my-auto"
          >
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 shadow-2xl ${
              state.winner === user.uid
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
            }`}>
              <Trophy size={40} />
            </div>

            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mb-2 text-white">
              Muharebe Sona Erdi!
            </h2>

            <p className={`font-extrabold text-lg sm:text-xl mb-6 ${
              state.winner === user.uid ? 'text-emerald-400' : 'text-rose-400'
            }`}>
              {state.winner === user.uid
                ? '🏆 Muhteşem Zafer! Düşman Filosu Batırıldı!'
                : `⚓ ${opponentData?.displayName || 'Rakip'} Kazandı!`}
            </p>

            {/* End Game Stats Overview */}
            <div className="grid grid-cols-3 gap-2 bg-slate-950 p-4 rounded-2xl border border-slate-800 mb-6 text-xs">
              <div>
                <p className="text-slate-500 font-bold">Toplam Atış</p>
                <p className="font-extrabold text-base text-white">{myTotalShots}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold">İsabet</p>
                <p className="font-extrabold text-base text-emerald-400">{myTotalHits}</p>
              </div>
              <div>
                <p className="text-slate-500 font-bold">İsabet Oranı</p>
                <p className="font-extrabold text-base text-blue-400">%{myAccuracy}</p>
              </div>
            </div>

            <button
              onClick={() => updateRoomState({ status: 'waiting', battleshipState: null })}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 active:scale-95 rounded-2xl font-black text-white uppercase tracking-wider transition-all shadow-lg shadow-emerald-900/50"
            >
              Lobiye Dön
            </button>
          </motion.div>
        )}

      </main>

      {/* Desktop Combat Log (Bottom Strip) */}
      <footer className="hidden lg:block border-t border-slate-800 bg-slate-900/80 p-3 overflow-y-auto max-h-28" aria-label="Savaş Günlüğü">
        <div className="flex items-center justify-between mb-1.5 px-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
            <ScrollText size={12} /> Muharebe Seyir Defteri
          </span>
          <span className="text-[10px] text-slate-500">
            Son {Math.min(state.logs.length, 5)} bildirim
          </span>
        </div>
        <div className="space-y-1">
          {state.logs.slice().reverse().slice(0, 4).map((log, i) => (
            <p key={i} className="text-xs text-slate-400 font-medium truncate">
              <span className="text-blue-400 mr-1.5">›</span> {log}
            </p>
          ))}
        </div>
      </footer>

      {/* Help Modal */}
      <AnimatePresence>
        {showHelpModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" role="dialog" aria-modal="true">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <h3 className="text-base font-black uppercase tracking-wider flex items-center gap-2 text-blue-400">
                  <HelpCircle size={20} /> Amiral Battı Rehberi
                </h3>
                <button 
                  onClick={() => setShowHelpModal(false)} 
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3 text-xs text-slate-300">
                <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                  <p className="font-bold text-white mb-1">Oyunun Amacı</p>
                  <p className="text-slate-400">
                    Rakibin 10x10 haritasında gizlenmiş 5 gemisini (toplam 17 birim) isabetli top atışları yaparak batıran ilk oyuncu kazanır.
                  </p>
                </div>

                <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5">
                  <p className="font-bold text-white">Erişilebilir Kısayollar</p>
                  <div className="flex justify-between border-b border-slate-800 py-1">
                    <span className="font-semibold text-slate-300">Ok Tuşları</span>
                    <span className="text-slate-400">Izgarada gezin</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 py-1">
                    <span className="font-semibold text-slate-300">Enter / Boşluk</span>
                    <span className="text-slate-400">Gemi yerleştir / Ateş aç</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 py-1">
                    <span className="font-semibold text-slate-300">R Tuşu</span>
                    <span className="text-slate-400">Gemi yönü (Yatay/Dikey)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="font-semibold text-slate-300">S Tuşu</span>
                    <span className="text-slate-400">Muharebe durumunu seslendir</span>
                  </div>
                </div>

                <div className="p-2.5 bg-blue-950/30 border border-blue-500/20 rounded-xl text-blue-300 text-[11px]">
                  💡 <strong>Mobil ve TalkBack İpucu:</strong> Ekrandaki "Erişilebilir Hızlı Atış Konsolu" ile Satır ve Sütun seçerek 100 kare içinde kaybolmadan anında ateş edebilirsiniz.
                </div>
              </div>

              <button
                onClick={() => setShowHelpModal(false)}
                className="mt-5 w-full py-3 bg-blue-600 hover:bg-blue-500 active:scale-95 rounded-xl font-bold text-white text-xs uppercase tracking-wider transition-all"
              >
                Anladım, Savaşa Devam Et
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile / APK Dedicated Bottom Action Dock */}
      <MobileGameActionBar
        gameTitle="Amiral Battı"
        isMyTurn={state.phase === 'battle' ? isMyTurn : state.phase === 'placement' && !myPlayerData?.isReady}
        turnNotice={
          state.phase === 'placement'
            ? myPlayerData?.isReady ? 'Filonuz Hazır - Rakip Bekleniyor' : 'Gemi Yerleşimi Yapılıyor'
            : state.phase === 'battle'
            ? isMyTurn ? '🎯 Sıra Sizde - Hedef Seçip Ateş Edin!' : '⏳ Rakibin Atışı Bekleniyor'
            : 'Oyun Sona Erdi'
        }
        customStatus={
          state.phase === 'battle' ? (
            <span>
              Batırılan: {oppShipsSunk}/5 Gemi
            </span>
          ) : undefined
        }
        onReadState={announceBoardSummary}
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
            : state.phase === 'battle' && isMyTurn
            ? {
                label: `${currentAimCoord} Ateş Aç`,
                onClick: () => fireShot(selectedRow, selectedCol),
                variant: 'primary'
              }
            : undefined
        }
        secondaryActions={[
          {
            id: 'toggle-orientation-or-status',
            label: state.phase === 'placement' ? `Yön: ${placementOrientation === 'h' ? 'Yatay' : 'Dikey'}` : 'Filo Durumu',
            onClick: () => {
              if (state.phase === 'placement') {
                togglePlacementOrientation();
              } else {
                announce(`Kalan filonuz: ${myShipsAlive} gemi. Kalan düşman: ${oppShipsAlive} gemi.`);
              }
            }
          },
          ...(state.phase === 'placement' && !myPlayerData?.isReady ? [
            {
              id: 'auto-place-btn',
              label: 'Oto Diz',
              onClick: autoPlaceShips
            }
          ] : [])
        ]}
      />
    </div>
  );
}
