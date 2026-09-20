import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { X, LogOut, Trash2, Play, RotateCcw, UserCheck, ShieldAlert, Settings, UserPlus, UserMinus, Square, Users, Crown, Bot, Lock, Unlock, Key, Share2, Check } from 'lucide-react';
import { doc, deleteDoc, updateDoc, setDoc, arrayRemove, collection, getDocs, arrayUnion } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Room, UserProfile, SesliPistHazard } from '../types';
import { User } from 'firebase/auth';
import { BOT_PERSONALITIES } from '../lib/botPersonalities';
import { announce } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';
import { triggerHaptic } from '../lib/mobileApkUtils';

interface RoomSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room;
  user: User;
  allUsers: UserProfile[];
  onLeaveRoom: () => void;
  onOpenInvite?: () => void;
}

const TURKISH_NAMES = [
  'Ahmet Abi (Usta)', 'Can (Fırlama)', 'Zeynep (Taktik)', 'Murat (Neşeli)', 'Derya (Filozof)',
  'Murat', 'Ayşe', 'Mehmet', 'Fatma', 'Ahmet', 'Emine', 'Mustafa', 'Hatice',
  'Hüseyin', 'Zeynep', 'Ali', 'Elif', 'İbrahim', 'Meryem', 'Hasan', 'Zehra',
  'Osman', 'Özlem', 'Gökhan', 'Canan', 'Burak', 'Selin', 'Eren', 'Derya',
  'Mert', 'Aslı', 'Kerem', 'Damla', 'Yavuz', 'Gizem'
];

export default function RoomSettingsModal({ isOpen, onClose, room, user, allUsers, onLeaveRoom, onOpenInvite }: RoomSettingsModalProps) {
  const [isTransferring, setIsTransferring] = useState(false);
  const [isPrivate, setIsPrivate] = useState<boolean>(!!room.isPrivate || !!room.isPasswordProtected);
  const [roomPin, setRoomPin] = useState<string>(room.roomPin || room.password || '1234');
  const [isSavingPrivacy, setIsSavingPrivacy] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const isHost = room.createdBy === user.uid;

  useEffect(() => {
    setIsPrivate(!!room.isPrivate || !!room.isPasswordProtected);
    setRoomPin(room.roomPin || room.password || '1234');
  }, [room.isPrivate, room.isPasswordProtected, room.roomPin, room.password]);

  useEffect(() => {
    if (isOpen) {
      // Focus the heading when the modal opens for screen readers
      headingRef.current?.focus({ preventScroll: true });
      
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
      
      // Simple focus trap
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Tab' && modalRef.current) {
          const focusableElements = modalRef.current.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          const firstElement = focusableElements[0] as HTMLElement;
          const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

          if (e.shiftKey) {
            if (document.activeElement === firstElement) {
              lastElement.focus({ preventScroll: true });
              e.preventDefault();
            }
          } else {
            if (document.activeElement === lastElement) {
              firstElement.focus({ preventScroll: true });
              e.preventDefault();
            }
          }
        }
        if (e.key === 'Escape') {
          onClose();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen, onClose]);

  // Function to generate a random Tombala card
  const generateCard = (): number[][] => {
    const numbers = new Set<number>();
    while (numbers.size < 15) {
      numbers.add(Math.floor(Math.random() * 90) + 1);
    }
    const sorted = Array.from(numbers).sort((a, b) => a - b);
    return [
      sorted.slice(0, 5),
      sorted.slice(5, 10),
      sorted.slice(10, 15)
    ];
  };

  const getPlayerName = (playerId: string): string => {
    const isBot = (room.botIds || []).includes(playerId);
    if (isBot) return room.botNames?.[playerId] || `Bot ${playerId.split('_')[1]}`;
    if (playerId === user.uid) return user.displayName || room.creatorName || 'Oyuncu';
    const userObj = allUsers.find(u => u.uid === playerId);
    if (userObj?.displayName) return userObj.displayName;
    if (playerId === room.createdBy && room.creatorName) return room.creatorName;
    return 'Oyuncu';
  };

  const handleStartGame = async () => {
    if (!isHost) return;
    
    if (room.gameType === 'Tombala') {
      try {
        const players = [...(room.players || [])];
        
        // Initialize/reset cards and displayNames for all players (both human and bot)
        const updatePromises = players.map(playerId => {
          const isBot = (room.botIds || []).includes(playerId);
          const displayName = getPlayerName(playerId);
          const newCard = generateCard();
          
          return setDoc(doc(db, 'rooms', room.id, 'tombalaPlayers', playerId), {
            id: playerId,
            displayName: displayName,
            cards: [JSON.stringify(newCard)],
            markedNumbers: [],
            isBot: isBot
          }, { merge: true }).catch(error => {
            handleFirestoreError(error, OperationType.WRITE, `rooms/${room.id}/tombalaPlayers/${playerId}`);
          });
        });
        
        await Promise.all(updatePromises);
        
        await updateDoc(doc(db, 'rooms', room.id), {
          'tombalaState.isPlaying': true,
          'tombalaState.drawnNumbers': [],
          'tombalaState.lastDrawn': null,
          'tombalaState.cinko1Winner': null,
          'tombalaState.cinko2Winner': null,
          'tombalaState.tombalaWinner': null,
          status: 'playing'
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
        console.error("Oyunu başlatırken hata:", error);
      }
    } else if (room.gameType === 'Katil Kim') {
      try {
        const players = [...(room.players || [])];
        
        // Shuffle players
        for (let i = players.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [players[i], players[j]] = [players[j], players[i]];
        }
        
        const roles: ('katil' | 'polis' | 'doktor' | 'sivil' | 'mafya_babasi' | 'gozcu' | 'avci')[] = [];
        if (players.length <= 7) {
          // 7 veya daha az oyuncu: Tam olarak 1 Katil
          roles.push('katil');
          if (players.length >= 2) roles.push('polis');
          if (players.length >= 3) roles.push('doktor');
          if (players.length >= 5) roles.push('avci');
          if (players.length >= 6) roles.push('gozcu');
        } else {
          // 8 veya daha fazla oyuncu: Tam olarak 2 Katil (1 Katil + 1 Mafya Babası)
          roles.push('katil');
          roles.push('mafya_babasi');
          roles.push('polis');
          roles.push('doktor');
          roles.push('avci');
          roles.push('gozcu');
        }
        
        // Geri kalan tüm oyuncular Sivil (Köylü)
        while (roles.length < players.length) {
          roles.push('sivil');
        }
        
        // Shuffle roles to make it more random
        for (let i = roles.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [roles[i], roles[j]] = [roles[j], roles[i]];
        }
        
        const updatePromises = players.map((playerId, index) => {
          const isBot = (room.botIds || []).includes(playerId);
          const displayName = getPlayerName(playerId);
          
          return setDoc(doc(db, 'rooms', room.id, 'katilKimPlayers', playerId), {
            id: playerId,
            displayName: displayName,
            role: roles[index],
            isDead: false,
            isBot: isBot
          }).catch(error => {
            handleFirestoreError(error, OperationType.WRITE, `rooms/${room.id}/katilKimPlayers/${playerId}`);
          });
        });
        
        await Promise.all(updatePromises);
        
        await updateDoc(doc(db, 'rooms', room.id), {
          'katilKimState': {
            phase: 'night',
            dayCount: 1,
            winner: null,
            nightActions: {},
            votes: {},
            deadPlayers: [],
            lastKilled: null,
            investigationResult: null,
            watchResult: null,
            logs: ['Oyun başladı. Herkes rollerini aldı. Gece oldu...'],
            allVisits: {}
          },
          status: 'playing'
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `rooms/${room.id}`);
        console.error("Katil Kim başlatırken hata:", error);
      }
    } else if (room.gameType === 'Amiral Batti') {
      try {
        const players = [...(room.players || [])];
        const updatePromises = players.map(playerId => {
          const isBot = (room.botIds || []).includes(playerId);
          const displayName = getPlayerName(playerId);
          
          return setDoc(doc(db, 'rooms', room.id, 'battleshipPlayers', playerId), {
            id: playerId,
            displayName: displayName,
            ships: [],
            shots: {},
            isReady: false,
            isBot: isBot
          }).catch(error => {
            handleFirestoreError(error, OperationType.WRITE, `rooms/${room.id}/battleshipPlayers/${playerId}`);
          });
        });

        await Promise.all(updatePromises);

        await updateDoc(doc(db, 'rooms', room.id), {
          'battleshipState': {
            phase: 'placement',
            turn: '',
            winner: null,
            logs: ['Oyun başladı. Gemilerinizi yerleştirin.']
          },
          status: 'playing'
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
        console.error("Amiral Battı başlatırken hata:", error);
      }
    } else if (room.gameType === 'Sesli Pist') {
      try {
        const players = [...(room.players || [])];
        const updatePromises = players.map(playerId => {
          const isBot = (room.botIds || []).includes(playerId);
          const displayName = getPlayerName(playerId);
          
          return setDoc(doc(db, 'rooms', room.id, 'sesliPistPlayers', playerId), {
            id: playerId,
            displayName: displayName,
            distance: 0,
            hand: [],
            isCrashed: false,
            hasOil: false,
            hasShield: false,
            isBot: isBot
          }).catch(error => {
            handleFirestoreError(error, OperationType.WRITE, `rooms/${room.id}/sesliPistPlayers/${playerId}`);
          });
        });

        await Promise.all(updatePromises);

        // Generate dynamic hazards
        const hazards: SesliPistHazard[] = [];
        const trackLength = 1500;
        let currentDist = 200;
        const hazardTypes: ('viraj' | 'rampa' | 'dar_yol' | 'çamur')[] = ['viraj', 'rampa', 'dar_yol', 'çamur'];
        
        while (currentDist < trackLength - 100) {
          hazards.push({
            distance: currentDist,
            type: hazardTypes[Math.floor(Math.random() * hazardTypes.length)]
          });
          currentDist += Math.floor(Math.random() * 200) + 200; // Hazards every 200-400m
        }

        await updateDoc(doc(db, 'rooms', room.id), {
          'sesliPistState': {
            status: 'playing',
            turn: players[0],
            trackLength: trackLength,
            hazards: hazards,
            logs: ['Oyun başladı. İlk sıra ' + getPlayerName(players[0]) + ' adlı oyuncuda.'],
            winner: null
          },
          status: 'playing'
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
        console.error("Sesli Pist başlatırken hata:", error);
      }
    } else {
      try {
        await updateDoc(doc(db, 'rooms', room.id), {
          status: 'playing'
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
      }
    }
    onClose();
  };

  const handleAddBot = async () => {
    if (!isHost) return;
    if ((room.players || []).length >= 8) {
      alert('Masa dolu, daha fazla bot eklenemez.');
      return;
    }
    
    const randomName = TURKISH_NAMES[Math.floor(Math.random() * TURKISH_NAMES.length)];
    const botId = `bot_${Math.random().toString(36).substr(2, 5)}`;
    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        players: arrayUnion(botId),
        botIds: arrayUnion(botId),
        [`botNames.${botId}`]: randomName
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
      console.error("Bot eklenirken hata:", error);
    }
  };

  const handleRemoveBot = async (botId: string) => {
    if (!isHost) return;
    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        players: arrayRemove(botId),
        botIds: arrayRemove(botId)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
      console.error("Bot çıkarılırken hata:", error);
    }
  };

  const handleStopGame = async () => {
    if (!isHost) return;
    
    try {
      const now = Date.now();

      if (room.gameType === 'Tombala') {
        await updateDoc(doc(db, 'rooms', room.id), {
          'tombalaState.isPlaying': false,
          'tombalaState.drawnNumbers': [],
          'tombalaState.lastDrawn': null,
          'tombalaState.cinko1Winner': null,
          'tombalaState.cinko2Winner': null,
          'tombalaState.tombalaWinner': null,
          status: 'waiting',
          lastActiveAt: now
        });
        try {
          const playersRef = collection(db, 'rooms', room.id, 'tombalaPlayers');
          const snapshot = await getDocs(playersRef);
          const resetPromises = snapshot.docs.map(d => updateDoc(d.ref, { markedNumbers: [] }).catch(() => {}));
          await Promise.all(resetPromises);
        } catch (subErr) {
          console.error("Tombala oyuncu sıfırlama:", subErr);
        }
      } else if (room.gameType === 'Katil Kim') {
        await updateDoc(doc(db, 'rooms', room.id), {
          'katilKimState': null,
          status: 'waiting',
          lastActiveAt: now
        });
        try {
          const playersRef = collection(db, 'rooms', room.id, 'katilKimPlayers');
          const snapshot = await getDocs(playersRef);
          const deletePromises = snapshot.docs.map(d => deleteDoc(d.ref).catch(() => {}));
          await Promise.all(deletePromises);
        } catch (subErr) {
          console.error("Katil Kim oyuncu silme:", subErr);
        }
      } else if (room.gameType === 'Amiral Batti') {
        await updateDoc(doc(db, 'rooms', room.id), {
          'battleshipState': null,
          status: 'waiting',
          lastActiveAt: now
        });
        try {
          const playersRef = collection(db, 'rooms', room.id, 'battleshipPlayers');
          const snapshot = await getDocs(playersRef);
          const deletePromises = snapshot.docs.map(d => deleteDoc(d.ref).catch(() => {}));
          await Promise.all(deletePromises);
        } catch (subErr) {
          console.error("Amiral Battı oyuncu silme:", subErr);
        }
      } else if (room.gameType === 'Sesli Pist') {
        await updateDoc(doc(db, 'rooms', room.id), {
          'sesliPistState': null,
          status: 'waiting',
          lastActiveAt: now
        });
        try {
          const playersRef = collection(db, 'rooms', room.id, 'sesliPistPlayers');
          const snapshot = await getDocs(playersRef);
          const deletePromises = snapshot.docs.map(d => deleteDoc(d.ref).catch(() => {}));
          await Promise.all(deletePromises);
        } catch (subErr) {
          console.error("Sesli Pist oyuncu silme:", subErr);
        }
      } else if (room.gameType === 'Bilgi Yarisi') {
        await updateDoc(doc(db, 'rooms', room.id), {
          'triviaState': null,
          status: 'waiting',
          lastActiveAt: now
        });
      } else if (room.gameType === '21 (Blackjack)') {
        await updateDoc(doc(db, 'rooms', room.id), {
          'twentyOneState': null,
          status: 'waiting',
          lastActiveAt: now
        });
      } else if (room.gameType === 'Krallik Savaslari') {
        await updateDoc(doc(db, 'rooms', room.id), {
          'kingdomBattleState': null,
          status: 'waiting',
          lastActiveAt: now
        });
      } else if (room.gameType === 'Bereketli Ciftlik') {
        await updateDoc(doc(db, 'rooms', room.id), {
          'farmState': null,
          status: 'waiting',
          lastActiveAt: now
        });
      } else if (room.gameType === 'Hafiza Oyunu') {
        await updateDoc(doc(db, 'rooms', room.id), {
          'memoryGameState': null,
          status: 'waiting',
          lastActiveAt: now
        });
      } else if (room.gameType === 'Karanlik Masa') {
        await updateDoc(doc(db, 'rooms', room.id), {
          'karanlikMasaState': null,
          status: 'waiting',
          lastActiveAt: now
        });
      } else {
        await updateDoc(doc(db, 'rooms', room.id), {
          status: 'waiting',
          'tombalaState': null,
          'katilKimState': null,
          'battleshipState': null,
          'sesliPistState': null,
          'triviaState': null,
          'twentyOneState': null,
          'kingdomBattleState': null,
          'farmState': null,
          'memoryGameState': null,
          lastActiveAt: now
        });
      }

      soundEffects.playCardFlip();
      announce('Oyun durduruldu ve masa bekleme moduna alındı.', 'assertive');
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
      console.error("Oyunu durdururken hata:", error);
    }
  };

  const handleTransferOwnership = async (newOwnerId: string, newOwnerName: string) => {
    if (!isHost) return;
    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        createdBy: newOwnerId,
        creatorName: newOwnerName
      });
      setIsTransferring(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
      console.error("Masa devredilirken hata:", error);
    }
  };

  const handleCloseRoom = async () => {
    if (!isHost) return;
    try {
      await deleteDoc(doc(db, 'rooms', room.id));
      onLeaveRoom();
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `rooms/${room.id}`);
      console.error("Masa kapatılırken hata:", error);
    }
  };

  const handleLeaveRoom = async () => {
    try {
      const playersList = room.players || [];
      const humanPlayersList = playersList.filter(id => !(room.botIds || []).includes(id));
      const remainingHumans = humanPlayersList.filter(id => id !== user.uid);

      if (remainingHumans.length === 0) {
        // If no human player remains in the room, close and delete the room completely
        await deleteDoc(doc(db, 'rooms', room.id));
      } else if (isHost) {
        // If host leaves but other players exist, transfer host role to the next player automatically
        const nextPlayerId = remainingHumans[0];
        const nextPlayer = allUsers.find(u => u.uid === nextPlayerId);
        if (nextPlayerId && nextPlayer) {
          await updateDoc(doc(db, 'rooms', room.id), {
            players: arrayRemove(user.uid),
            createdBy: nextPlayerId,
            creatorName: nextPlayer.displayName || 'Oyuncu'
          });
        } else {
          await deleteDoc(doc(db, 'rooms', room.id));
        }
      } else {
        // Normal player leaves
        await updateDoc(doc(db, 'rooms', room.id), {
          players: arrayRemove(user.uid),
          lastActiveAt: Date.now()
        });
      }
      onLeaveRoom();
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `rooms/${room.id}`);
      console.error("Masadan ayrılırken hata:", error);
    }
  };

  const humanPlayerIds = (room.players || []).filter(pId => !(room.botIds || []).includes(pId));
  const botPlayerIds = (room.botIds || []);
  const totalParticipantCount = humanPlayerIds.length + botPlayerIds.length;
  const roomPlayers = allUsers.filter(u => humanPlayerIds.includes(u.uid) && u.uid !== user.uid);
  const isTombalaStarted = room.gameType === 'Tombala' && (!!room.tombalaState?.isPlaying || ((room.tombalaState?.drawnNumbers?.length || 0) > 0) || room.status === 'playing');
  const isKatilKimStarted = room.gameType === 'Katil Kim' && (!!room.katilKimState && room.katilKimState.phase !== 'waiting' || room.status === 'playing');
  const isBattleshipStarted = room.gameType === 'Amiral Batti' && (room.status === 'playing' || !!room.battleshipState);
  const isSesliPistStarted = room.gameType === 'Sesli Pist' && (room.status === 'playing' || (!!room.sesliPistState && room.sesliPistState.status !== 'waiting'));
  const isTriviaStarted = room.gameType === 'Bilgi Yarisi' && (room.status === 'playing' || (!!room.triviaState && room.triviaState.stage !== 'waiting'));
  const isTwentyOneStarted = room.gameType === '21 (Blackjack)' && (room.status === 'playing' || !!room.twentyOneState);
  const isKingdomBattleStarted = room.gameType === 'Krallik Savaslari' && (room.status === 'playing' || (!!room.kingdomBattleState && room.kingdomBattleState.phase !== 'waiting'));
  const isFarmStarted = room.gameType === 'Bereketli Ciftlik' && (room.status === 'playing' || (!!room.farmState && room.farmState.phase !== 'waiting'));
  const isGenericPlaying = room.status === 'playing';

  const isGameStarted = isTombalaStarted || isKatilKimStarted || isBattleshipStarted || isSesliPistStarted || isTriviaStarted || isTwentyOneStarted || isKingdomBattleStarted || isFarmStarted || isGenericPlaying;

  const handleSavePrivacy = async () => {
    try {
      setIsSavingPrivacy(true);
      triggerHaptic('medium');
      const roomRef = doc(db, 'rooms', room.id);
      await updateDoc(roomRef, {
        isPrivate: isPrivate,
        isPasswordProtected: isPrivate,
        accessType: isPrivate ? 'password' : 'public',
        roomPin: isPrivate ? roomPin.trim() : null,
        password: isPrivate ? roomPin.trim() : null,
      });
      soundEffects.playUiClick();
      announce(isPrivate ? `Masa özel yapıldı. PIN: ${roomPin}` : 'Masa herkese açık yapıldı.', 'polite');
    } catch (err) {
      console.error('Save privacy error:', err);
    } finally {
      setIsSavingPrivacy(false);
    }
  };

  const handleCopyInviteText = async () => {
    triggerHaptic('light');
    soundEffects.playUiClick();
    const pinText = (isPrivate || room.isPrivate) && (roomPin || room.roomPin) ? ` (Masa PIN: ${roomPin || room.roomPin})` : '';
    const textToCopy = `Bulu oyun masasına davetlisin! Oyun: ${room.gameType}, Masa: "${room.name}"${pinText}. Bulu uygulamasını açarak hemen katılabilirsin!`;

    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(textToCopy);
      }
      setCopiedInvite(true);
      announce('Masa davet bilgileri panoya kopyalandı.', 'polite');
      setTimeout(() => setCopiedInvite(false), 2500);
    } catch (e) {
      announce(`Masa bilgisi: ${textToCopy}`, 'assertive');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        aria-hidden="true"
      />
      <motion.div
        ref={modalRef}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-neutral-900 rounded-3xl border border-white/10 shadow-2xl overflow-hidden"
      >
          <header className="p-6 border-b border-white/10 flex items-center justify-between bg-neutral-800/50">
            <h2 
              id="settings-modal-title" 
              ref={headingRef}
              tabIndex={-1}
              className="text-xl font-bold flex items-center gap-2 outline-none focus:ring-0"
            >
              <Settings className="text-emerald-500" size={24} aria-hidden="true" />
              Masa Ayarları
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors text-neutral-400 hover:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              aria-label="Kapat"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </header>

          <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
            {/* Masadaki Oyuncular Bölümü */}
            <section className="space-y-3" aria-labelledby="room-players-section-title">
              <div className="flex items-center justify-between">
                <h3 id="room-players-section-title" className="text-sm font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                  <Users size={16} className="text-emerald-500" aria-hidden="true" />
                  Masadaki Oyuncular ({totalParticipantCount})
                </h3>
              </div>

              <div className="space-y-2 bg-neutral-950/60 p-3 rounded-2xl border border-white/5" role="list" aria-label="Masa Oyuncu Listesi">
                {/* İnsan Oyuncular */}
                {humanPlayerIds.map((playerId) => {
                  const isCurrentRoomHost = room.createdBy === playerId;
                  const isSelf = user.uid === playerId;
                  const matchedUser = allUsers.find(u => u.uid === playerId);
                  const playerName = isSelf ? (user.displayName || 'Siz') : (matchedUser?.displayName || (isCurrentRoomHost ? room.creatorName : 'Oyuncu'));
                  const playerPhoto = isSelf ? user.photoURL : matchedUser?.photoURL;

                  return (
                    <div
                      key={playerId}
                      role="listitem"
                      tabIndex={0}
                      aria-label={`${playerName}${isCurrentRoomHost ? ', Masa Sahibi' : ''}${isSelf ? ', Siz' : ''}`}
                      className="flex items-center justify-between p-2.5 bg-neutral-900/90 rounded-xl border border-white/5 hover:border-emerald-500/30 transition-all focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    >
                      <div className="flex items-center gap-3">
                        {playerPhoto ? (
                          <img src={playerPhoto} alt="" className="w-8 h-8 rounded-full object-cover border border-white/10" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="w-8 h-8 bg-neutral-800 rounded-full flex items-center justify-center border border-white/10">
                            <UserCheck size={14} className="text-neutral-400" aria-hidden="true" />
                          </div>
                        )}
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-white leading-tight">
                              {playerName}
                            </span>
                            {isSelf && (
                              <span className="text-[10px] bg-white/10 text-neutral-300 font-bold px-1.5 py-0.5 rounded">
                                Siz
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-neutral-400">
                            {isCurrentRoomHost ? 'Masa Sahibi' : 'Oyuncu'}
                          </span>
                        </div>
                      </div>

                      {isCurrentRoomHost && (
                        <div className="flex items-center gap-1 text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg text-xs font-bold" title="Masa Yöneticisi">
                          <Crown size={14} aria-hidden="true" />
                          <span>Yönetici</span>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Botlar */}
                {botPlayerIds.map(botId => (
                  <div
                    key={botId}
                    role="listitem"
                    tabIndex={0}
                    aria-label={`${room.botNames?.[botId] || `Bot ${botId.split('_')[1]}`}, Yapay Zeka Bot`}
                    className="flex items-center justify-between p-2.5 bg-neutral-900/90 rounded-xl border border-white/5 hover:border-indigo-500/30 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-indigo-600/20 rounded-full flex items-center justify-center border border-indigo-500/30">
                        <Bot size={14} className="text-indigo-400" aria-hidden="true" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-indigo-200 leading-tight">
                          {room.botNames?.[botId] || `Bot ${botId.split('_')[1]}`}
                        </span>
                        <span className="text-[11px] text-indigo-400/80">Yapay Zeka Bot</span>
                      </div>
                    </div>

                    {isHost && (
                      <button
                        onClick={() => handleRemoveBot(botId)}
                        className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors focus:ring-2 focus:ring-rose-500 outline-none"
                        title="Botu Çıkar"
                        aria-label={`${room.botNames?.[botId] || 'Bot'} çıkar`}
                      >
                        <UserMinus size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Masa Paylaşım ve Davet Bölümü */}
            <section className="space-y-3 bg-neutral-950/60 p-4 rounded-2xl border border-white/5" aria-labelledby="room-share-section-title">
              <div className="flex items-center justify-between">
                <h3 id="room-share-section-title" className="text-sm font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
                  <Share2 size={16} className="text-emerald-400" />
                  Masa Davet & Paylaşım
                </h3>
                {isPrivate ? (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold flex items-center gap-1">
                    <Lock size={12} /> Özel Masa PIN: {roomPin || '1234'}
                  </span>
                ) : (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                    🌐 Herkese Açık
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {onOpenInvite && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenInvite();
                    }}
                    className="p-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-md"
                    aria-label="Arkadaş listesinden davet et"
                  >
                    <UserPlus size={16} />
                    <span>Arkadaş Davet Et</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCopyInviteText}
                  className={`p-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    copiedInvite
                      ? 'bg-emerald-500 text-black'
                      : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-white/10'
                  }`}
                  aria-label="Masa davet linki ve şifresini panoya kopyala"
                >
                  {copiedInvite ? <Check size={16} /> : <Share2 size={16} />}
                  <span>{copiedInvite ? 'Bilgiler Kopyalandı!' : 'Masa Bilgisini Kopyala'}</span>
                </button>
              </div>
            </section>

            {/* Masa Sahibi: Gizlilik & Şifre Değiştirme */}
            {isHost && (
              <section className="space-y-3 bg-neutral-950/60 p-4 rounded-2xl border border-white/5" aria-labelledby="room-privacy-section-title">
                <h3 id="room-privacy-section-title" className="text-sm font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
                  <Lock size={16} className="text-amber-400" />
                  Masa Gizlilik & Erişim Denetimi
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPrivate(false)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                      !isPrivate
                        ? 'bg-emerald-500 text-black border-emerald-400 shadow-md font-black'
                        : 'bg-neutral-900 text-neutral-400 border-white/5 hover:bg-neutral-800'
                    }`}
                  >
                    🌐 Herkese Açık
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPrivate(true)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                      isPrivate
                        ? 'bg-amber-500 text-black border-amber-400 shadow-md font-black'
                        : 'bg-neutral-900 text-neutral-400 border-white/5 hover:bg-neutral-800'
                    }`}
                  >
                    🔒 Özel Masa (PIN)
                  </button>
                </div>

                {isPrivate && (
                  <div className="space-y-2 pt-1">
                    <label htmlFor="modal-room-pin" className="block text-xs font-bold text-neutral-300">
                      4 Haneli Masa PIN Şifresi
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="modal-room-pin"
                        type="text"
                        inputMode="numeric"
                        maxLength={8}
                        value={roomPin}
                        onChange={(e) => setRoomPin(e.target.value)}
                        placeholder="Örn: 1234"
                        className="flex-1 bg-neutral-900 border border-white/10 focus:border-amber-400 rounded-xl px-3 py-2 text-sm font-mono text-center text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setRoomPin(Math.floor(1000 + Math.random() * 9000).toString())}
                        className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-bold border border-white/10"
                        title="Rastgele 4 haneli PIN üret"
                      >
                        Rastgele
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSavePrivacy}
                  disabled={isSavingPrivacy}
                  className="w-full py-2.5 px-4 bg-neutral-800 hover:bg-neutral-700 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2"
                >
                  <Key size={14} />
                  <span>{isSavingPrivacy ? 'Kaydediliyor...' : 'Gizlilik Ayarını Uygula'}</span>
                </button>
              </section>
            )}

            {isHost ? (
              <section className="space-y-6" aria-label="Yönetici Kontrolleri">
                {/* Host Controls */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider">Oyun Yönetimi</h3>
                  
                  {!isGameStarted ? (
                    <div className="space-y-2">
                      <button
                        onClick={() => {
                          if (room.gameType === 'Amiral Batti' && (room.players || []).length < 2) {
                            alert('Amiral Battı oynamak için en az 2 oyuncu gereklidir.');
                            return;
                          }
                          handleStartGame();
                        }}
                        className="w-full flex items-center justify-between p-4 bg-emerald-600/20 text-emerald-500 hover:bg-emerald-600/30 rounded-xl transition-colors font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        aria-label="Oyunu Başlat"
                      >
                        <div className="flex items-center gap-3">
                          <Play size={20} aria-hidden="true" />
                          <span>Oyunu Başlat</span>
                        </div>
                      </button>

                      {(room.gameType === 'Tombala' || room.gameType === 'Amiral Batti' || room.gameType === 'Sesli Pist' || room.gameType === 'Bilgi Yarisi' || room.gameType === 'Krallik Savaslari' || room.gameType === '21 (Blackjack)' || room.gameType === 'Katil Kim' || room.gameType === 'Bereketli Ciftlik') && (
                        <button
                          onClick={handleAddBot}
                          className="w-full flex items-center justify-between p-4 bg-indigo-600/20 text-indigo-500 hover:bg-indigo-600/30 rounded-xl transition-colors font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          aria-label="Yapay Zeka Bot Ekle"
                        >
                          <div className="flex items-center gap-3">
                            <UserPlus size={20} aria-hidden="true" />
                            <span>Yapay Zeka Bot Ekle (Sesli / Akıllı)</span>
                          </div>
                        </button>
                      )}
                    </div>
                  ) : null}

                  {isGameStarted && (
                    <button
                      onClick={handleStopGame}
                      className="w-full flex items-center justify-between p-4 bg-amber-600/20 text-amber-500 hover:bg-amber-600/30 rounded-xl transition-colors font-bold focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      aria-label="Oyunu Durdur"
                    >
                      <div className="flex items-center gap-3">
                        <Square size={20} aria-hidden="true" />
                        <span>Oyunu Durdur</span>
                      </div>
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider">Masa Yönetimi</h3>

                  {isTransferring ? (
                    <div className="p-4 bg-neutral-800 rounded-xl border border-white/5 space-y-4" role="group" aria-labelledby="transfer-title">
                      <div className="flex items-center justify-between">
                        <span id="transfer-title" className="font-bold text-sm">Yeni Yönetici Seç</span>
                        <button 
                          onClick={() => setIsTransferring(false)} 
                          className="text-neutral-400 hover:text-white focus:ring-2 focus:ring-neutral-400 focus:outline-none rounded-full p-1"
                          aria-label="Transferi İptal Et"
                        >
                          <X size={16} aria-hidden="true" />
                        </button>
                      </div>
                      {roomPlayers.length > 0 ? (
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                          {roomPlayers.map(p => (
                            <button
                              key={p.uid}
                              onClick={() => handleTransferOwnership(p.uid, p.displayName)}
                              className="w-full flex items-center justify-between p-3 bg-neutral-900 hover:bg-neutral-700 rounded-lg transition-colors focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                              aria-label={`${p.displayName} kullanıcısına yönetimi devret`}
                            >
                              <div className="flex items-center gap-3">
                                {p.photoURL ? (
                                  <img src={p.photoURL} alt="" className="w-8 h-8 rounded-full" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className="w-8 h-8 bg-neutral-700 rounded-full flex items-center justify-center">
                                    <UserCheck size={14} className="text-neutral-400" aria-hidden="true" />
                                  </div>
                                )}
                                <span className="font-medium text-sm">{p.displayName}</span>
                              </div>
                              <UserCheck size={16} className="text-emerald-500" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-neutral-500 text-center py-2">Masada devredecek başka oyuncu yok.</p>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsTransferring(true)}
                      className="w-full flex items-center justify-between p-4 bg-blue-600/20 text-blue-500 hover:bg-blue-600/30 rounded-xl transition-colors font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      aria-label="Masayı Devret"
                    >
                      <div className="flex items-center gap-3">
                        <ShieldAlert size={20} aria-hidden="true" />
                        <span>Masayı Devret</span>
                      </div>
                    </button>
                  )}

                  <button
                    onClick={handleLeaveRoom}
                    className="w-full flex items-center justify-between p-4 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl transition-colors font-bold focus:ring-2 focus:ring-neutral-400 focus:outline-none"
                    aria-label="Masadan Ayrıl"
                  >
                    <div className="flex items-center gap-3">
                      <LogOut size={20} aria-hidden="true" />
                      <span>Masadan Ayrıl</span>
                    </div>
                  </button>

                  <button
                    onClick={handleCloseRoom}
                    className="w-full flex items-center justify-between p-4 bg-rose-600/20 text-rose-500 hover:bg-rose-600/30 rounded-xl transition-colors font-bold focus:ring-2 focus:ring-rose-500 focus:outline-none"
                    aria-label="Masayı Kapat"
                  >
                    <div className="flex items-center gap-3">
                      <Trash2 size={20} aria-hidden="true" />
                      <span>Masayı Kapat</span>
                    </div>
                  </button>
                </div>
              </section>
            ) : (
              <section className="space-y-3" aria-label="Oyuncu İşlemleri">
                {/* Player Controls */}
                <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider">Masa İşlemleri</h3>
                
                <button
                  onClick={handleLeaveRoom}
                  className="w-full flex items-center justify-between p-4 bg-rose-600/20 text-rose-500 hover:bg-rose-600/30 rounded-xl transition-colors font-bold focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  aria-label="Masadan Ayrıl"
                >
                  <div className="flex items-center gap-3">
                    <LogOut size={20} aria-hidden="true" />
                    <span>Masadan Ayrıl</span>
                  </div>
                </button>
              </section>
            )}
          </div>
        </motion.div>
      </div>
  );
}
