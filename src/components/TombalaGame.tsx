import React, { useState, useEffect, useRef, useCallback } from 'react';
import { doc, collection, onSnapshot, setDoc, updateDoc, runTransaction } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Room, TombalaPlayer, TombalaState } from '../types';
import { User } from 'firebase/auth';
import { Play, Square, Trophy, User as UserIcon, Pause, X, Volume2, VolumeX, Sparkles, Clock, HelpCircle, CheckCircle2 } from 'lucide-react';
import { announce, speak, getTtsEnabled, setTtsEnabled } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';
import { recordUserGameResult } from '../lib/userStats';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { MobileGameActionBar } from './MobileGameActionBar';

interface TombalaGameProps {
  room: Room;
  user: User;
}

// Generate authentic Turkish Tombala card (3 rows x 5 numbers = 15 distinct numbers between 1-90)
export function generateTombalaCard(): number[][] {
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
}

export default function TombalaGame({ room, user }: TombalaGameProps) {
  const [players, setPlayers] = useState<TombalaPlayer[]>([]);
  const [showWinnerNotification, setShowWinnerNotification] = useState(false);
  const [focusedCell, setFocusedCell] = useState<{ rowIdx: number; colIdx: number }>({ rowIdx: 0, colIdx: 0 });
  const [autoMark, setAutoMark] = useState(false);
  const [autoDrawInterval, setAutoDrawInterval] = useState<number | null>(null); // null = manual, number = seconds
  const [ttsActive, setTtsActive] = useState<boolean>(getTtsEnabled());
  const [showHelpModal, setShowHelpModal] = useState(false);

  const autoDrawTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isHost = room.createdBy === user.uid;

  const state: TombalaState = {
    drawnNumbers: Array.isArray(room.tombalaState?.drawnNumbers) ? room.tombalaState.drawnNumbers : [],
    lastDrawn: room.tombalaState?.lastDrawn ?? null,
    isPlaying: room.tombalaState?.isPlaying ?? false,
    cinko1Winner: room.tombalaState?.cinko1Winner ?? null,
    cinko2Winner: room.tombalaState?.cinko2Winner ?? null,
    tombalaWinner: room.tombalaState?.tombalaWinner ?? null
  };

  const myPlayer = players.find(p => p.id === user.uid);

  // Sync TTS preference
  const toggleTts = () => {
    const next = !ttsActive;
    setTtsEnabled(next);
    setTtsActive(next);
    if (next) {
      announce("Sesli anlatım açıldı.");
    }
  };

  // Sync players subcollection
  useEffect(() => {
    const playersRef = collection(db, 'rooms', room.id, 'tombalaPlayers');
    const unsubscribe = onSnapshot(playersRef, (snapshot) => {
      const playersData = snapshot.docs.map(docSnap => {
        const data = docSnap.data();
        let parsedCards: number[][][] = [];
        if (Array.isArray(data.cards)) {
          parsedCards = data.cards.map((c: any) => (typeof c === 'string' ? JSON.parse(c) : c));
        }
        return {
          ...data,
          cards: parsedCards,
          markedNumbers: data.markedNumbers || []
        } as TombalaPlayer;
      });
      setPlayers(playersData);

      // If current player doesn't have a card, create one ONLY if the game has not started yet
      const existingMe = playersData.find(p => p.id === user.uid);
      const myDisplayName = user.displayName || (room.createdBy === user.uid ? room.creatorName : 'Oyuncu');
      const isGameAlreadyStarted = (state.isPlaying) || (state.drawnNumbers && state.drawnNumbers.length > 0);

      if (!existingMe) {
        // Oyun başlamışsa sonradan katılan oyuncuya yeni kart verilmez, izleyici modunda kalır
        if (!isGameAlreadyStarted) {
          const myCard = generateTombalaCard();
          setDoc(doc(db, 'rooms', room.id, 'tombalaPlayers', user.uid), {
            id: user.uid,
            displayName: myDisplayName,
            cards: [JSON.stringify(myCard)],
            markedNumbers: []
          }).catch(error => {
            handleFirestoreError(error, OperationType.WRITE, `rooms/${room.id}/tombalaPlayers/${user.uid}`);
          });
        }
      } else if (existingMe && myDisplayName && existingMe.displayName !== myDisplayName && myDisplayName !== 'Oyuncu' && (!existingMe.displayName || existingMe.displayName === 'Oyuncu' || existingMe.displayName === 'İsimsiz Oyuncu')) {
        updateDoc(doc(db, 'rooms', room.id, 'tombalaPlayers', user.uid), {
          displayName: myDisplayName
        }).catch(() => {});
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `rooms/${room.id}/tombalaPlayers`);
    });
    return () => unsubscribe();
  }, [room.id, room.createdBy, room.creatorName, user.uid, user.displayName, state.isPlaying, state.drawnNumbers]);

  // Track Winner notification
  useEffect(() => {
    if (state.tombalaWinner) {
      setShowWinnerNotification(true);
    }
  }, [state.tombalaWinner]);

  // Number Drawn Announcement & Audio Hook
  const prevLastDrawnRef = useRef<number | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      prevLastDrawnRef.current = state.lastDrawn;
      isFirstRender.current = false;
      return;
    }

    if (state.lastDrawn && state.lastDrawn !== prevLastDrawnRef.current) {
      const drawnNum = state.lastDrawn;
      prevLastDrawnRef.current = drawnNum;

      soundEffects.playNumberDrawn();

      if (autoMark && myPlayer?.cards?.[0]) {
        const myCard = myPlayer.cards[0];
        const hasNumber = myCard.some(row => (row || []).includes(drawnNum));
        const alreadyMarked = (myPlayer.markedNumbers || []).includes(drawnNum);
        if (hasNumber && !alreadyMarked) {
          markNumber(drawnNum);
        }
      }

      // Sadece çekilen sayıyı seslendir (Kullanıcı talebi: elinizde var/yok demesin)
      announce(`${drawnNum}`, 'assertive');
    }
  }, [state.lastDrawn, myPlayer, autoMark]);

  // Çinko & Tombala Announcements
  const prevWinnersRef = useRef<{ c1: string | null; c2: string | null; t: string | null }>({
    c1: null,
    c2: null,
    t: null
  });

  useEffect(() => {
    if (state.cinko1Winner && state.cinko1Winner !== prevWinnersRef.current.c1) {
      soundEffects.playCinko();
      announce(`Tebrikler! ${state.cinko1Winner} 1. Çinko yaptı!`, 'assertive');
      prevWinnersRef.current.c1 = state.cinko1Winner;
    }
    if (state.cinko2Winner && state.cinko2Winner !== prevWinnersRef.current.c2) {
      soundEffects.playCinko();
      announce(`Tebrikler! ${state.cinko2Winner} 2. Çinko yaptı!`, 'assertive');
      prevWinnersRef.current.c2 = state.cinko2Winner;
    }
    if (state.tombalaWinner && state.tombalaWinner !== prevWinnersRef.current.t) {
      soundEffects.playTombala();
      announce(`TOMBALA! ${state.tombalaWinner} Tombala yaptı ve oyunu kazandı!`, 'assertive');
      prevWinnersRef.current.t = state.tombalaWinner;

      const myDisplayName = user.displayName || 'Oyuncu';
      const isWon = state.tombalaWinner === myDisplayName || state.tombalaWinner === user.uid;
      recordUserGameResult(user.uid, 'Tombala', isWon, `tombala_${room.id}_${state.tombalaWinner}`, room.name);
    }
  }, [state.cinko1Winner, state.cinko2Winner, state.tombalaWinner, user.displayName, user.uid, room.id, room.name]);

  // Track opponent markings for accessibility and audible TTS
  const prevOpponentMarksMapRef = useRef<Record<string, number[]>>({});
  useEffect(() => {
    players.forEach(p => {
      if (p.id !== user.uid) {
        const prevList = prevOpponentMarksMapRef.current[p.id] || [];
        const currentList = p.markedNumbers || [];
        // Find newly marked numbers
        const newlyMarked = currentList.filter(n => !prevList.includes(n));
        
        if (newlyMarked.length > 0 && prevList.length > 0) {
          newlyMarked.forEach(num => {
            announce(`${p.displayName} ${num} numaralı sayıyı işaretledi.`, 'polite', true);
          });
        }
        prevOpponentMarksMapRef.current[p.id] = [...currentList];
      }
    });
  }, [players, user.uid]);

  // Bot logic for Host
  useEffect(() => {
    if (!isHost || !state.isPlaying || !state.lastDrawn) return;

    const bots = players.filter(p => p.isBot);
    if (bots.length === 0) return;

    const lastDrawn = state.lastDrawn;

    bots.forEach(async (bot) => {
      const hasNumber = (bot.cards || []).some(card => (card || []).some(row => (row || []).includes(lastDrawn)));
      const alreadyMarked = (bot.markedNumbers || []).includes(lastDrawn);

      if (hasNumber && !alreadyMarked) {
        try {
          const newMarked = [...(bot.markedNumbers || []), lastDrawn];
          await updateDoc(doc(db, 'rooms', room.id, 'tombalaPlayers', bot.id), {
            markedNumbers: newMarked
          });

          // Check if bot made Çinko / Tombala
          checkWinConditions(bot.cards, newMarked, bot.displayName);
        } catch (error) {
          console.error('Bot marking error:', error);
        }
      }
    });
  }, [isHost, state.isPlaying, state.lastDrawn, players, room.id]);

  // Host: Draw number
  const drawNumber = useCallback(async () => {
    if (!isHost || !state.isPlaying || state.tombalaWinner) return;

    const drawnList = state.drawnNumbers || [];
    const availableNumbers = Array.from({ length: 90 }, (_, i) => i + 1).filter(
      n => !drawnList.includes(n)
    );

    if (availableNumbers.length === 0) {
      announce('Torbadaki tüm 90 sayı çekildi! Oyun sona erdi.');
      await updateDoc(doc(db, 'rooms', room.id), {
        'tombalaState.isPlaying': false
      });
      return;
    }

    const randomIndex = Math.floor(Math.random() * availableNumbers.length);
    const drawn = availableNumbers[randomIndex];
    const newDrawnNumbers = [...drawnList, drawn];

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'tombalaState.drawnNumbers': newDrawnNumbers,
        'tombalaState.lastDrawn': drawn
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
    }
  }, [isHost, state.isPlaying, state.tombalaWinner, state.drawnNumbers, room.id]);

  // Auto-draw interval handling
  useEffect(() => {
    if (autoDrawTimerRef.current) {
      clearInterval(autoDrawTimerRef.current);
      autoDrawTimerRef.current = null;
    }

    if (isHost && state.isPlaying && autoDrawInterval && !state.tombalaWinner) {
      autoDrawTimerRef.current = setInterval(() => {
        drawNumber();
      }, autoDrawInterval * 1000);
    }

    return () => {
      if (autoDrawTimerRef.current) {
        clearInterval(autoDrawTimerRef.current);
      }
    };
  }, [isHost, state.isPlaying, autoDrawInterval, state.tombalaWinner, drawNumber]);

  // Win condition checking helper
  const checkWinConditions = async (cards: number[][][], markedNumbers: number[], playerName: string) => {
    let newCinko1: string | null = null;
    let newCinko2: string | null = null;
    let newTombala: string | null = null;

    cards.forEach(card => {
      let completedRows = 0;
      (card || []).forEach(row => {
        if ((row || []).every(n => (markedNumbers || []).includes(n))) {
          completedRows++;
        }
      });

      if (completedRows >= 1 && !state.cinko1Winner) {
        newCinko1 = playerName;
      }
      if (completedRows >= 2 && !state.cinko2Winner) {
        newCinko2 = playerName;
      }
      if (completedRows === 3 && !state.tombalaWinner) {
        newTombala = playerName;
      }
    });

    if (newCinko1 || newCinko2 || newTombala) {
      try {
        await runTransaction(db, async (transaction) => {
          const roomDocRef = doc(db, 'rooms', room.id);
          const roomDoc = await transaction.get(roomDocRef);
          if (!roomDoc.exists()) return;

          const currentRoomData = roomDoc.data() as Room;
          const currentState = currentRoomData.tombalaState;

          const updates: any = {};
          if (newCinko1 && !currentState?.cinko1Winner) {
            updates['tombalaState.cinko1Winner'] = newCinko1;
          }
          if (newCinko2 && !currentState?.cinko2Winner) {
            updates['tombalaState.cinko2Winner'] = newCinko2;
          }
          if (newTombala && !currentState?.tombalaWinner) {
            updates['tombalaState.tombalaWinner'] = newTombala;
            updates['tombalaState.isPlaying'] = false;
            updates['status'] = 'finished';
          }

          if (Object.keys(updates).length > 0) {
            transaction.update(roomDocRef, updates);
          }
        });
      } catch (e) {
        console.error('Win transaction error:', e);
      }
    }
  };

  // Mark number on card - ONLY currently drawn number can be marked! If missed, it cannot be marked later.
  const markNumber = async (num: number) => {
    if ((myPlayer?.markedNumbers || []).includes(num)) {
      announce(`${num} sayısını zaten işaretlediniz.`, 'polite');
      return;
    }

    if (state.lastDrawn !== num) {
      if ((state.drawnNumbers || []).includes(num)) {
        announce(`${num} sayısı önceki turlarda çekilmişti ve zamanında işaretlenmediği için artık işaretlenemez! Sadece en son çekilen sayıyı (${state.lastDrawn || 'yok'}) işaretleyebilirsiniz.`, 'assertive');
      } else {
        announce(`${num} sayısı henüz torbadan çıkmadı!`, 'assertive');
      }
      return;
    }

    soundEffects.playMarkNumber();
    triggerHaptic('success');
    const newMarkedNumbers = [...(myPlayer?.markedNumbers || []), num];

    try {
      await updateDoc(doc(db, 'rooms', room.id, 'tombalaPlayers', user.uid), {
        markedNumbers: newMarkedNumbers
      });

      announce(`${num} işaretlendi.`, 'polite');

      if (myPlayer?.cards) {
        checkWinConditions(myPlayer.cards, newMarkedNumbers, user.displayName || (room.createdBy === user.uid ? room.creatorName : 'Oyuncu'));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}/tombalaPlayers/${user.uid}`);
    }
  };

  // Audio Summaries & Accessibility Shortcuts
  const announceCardSummary = () => {
    if (!myPlayer || !myPlayer.cards?.[0]) return;
    const card = myPlayer.cards[0];
    let summary = `Kart Durumu: `;
    (card || []).forEach((row, i) => {
      const missing = (row || []).filter(n => !(myPlayer.markedNumbers || []).includes(n));
      if (missing.length === 0) {
        summary += `${i + 1}. satır tamamlandı! `;
      } else {
        summary += `${i + 1}. satırda kalan ${missing.length} sayı: ${missing.join(', ')}. `;
      }
    });
    summary += `Toplam ${myPlayer.markedNumbers?.length || 0} sayı işaretlendi, 15 sayıdan ${15 - (myPlayer.markedNumbers?.length || 0)} tanesi kaldı.`;
    announce(summary, 'assertive');
  };

  const announceDrawnSummary = () => {
    const drawn = state.drawnNumbers || [];
    const last5 = drawn.slice(-5).reverse();
    if (last5.length === 0) {
      announce('Henüz hiç sayı çekilmedi.', 'assertive');
    } else {
      announce(`Son çekilen sayılar: ${last5.join(', ')}. Toplam ${drawn.length} sayı çekildi.`, 'assertive');
    }
  };

  const announceRepeatLastDrawn = () => {
    if (state.lastDrawn) {
      announce(`${state.lastDrawn}`, 'assertive');
    } else {
      announce('Henüz sayı çekilmedi.', 'assertive');
    }
  };

  const announceCinkoStatus = () => {
    announce(`Durum: 1. Çinko: ${state.cinko1Winner || 'Henüz yapılmadı'}. 2. Çinko: ${state.cinko2Winner || 'Henüz yapılmadı'}. Tombala: ${state.tombalaWinner || 'Henüz yapılmadı'}.`, 'assertive');
  };

  const announceKeyboardHelp = () => {
    announce('Klavye Kısayolları: Ok tuşları ile kart üzerinde gezinin. Boşluk veya Enter ile sayıyı işaretleyin. S tuşu: Kart durum özeti. D tuşu: Son çıkan sayılar. R tuşu: Son çıkan sayıyı tekrar duy. C tuşu: Çinko durumu. Z tuşu: Yönetici sayı çeker. A tuşu: Otomatik çekilişi aç/kapat.', 'assertive');
  };

  // Keyboard navigation on the card
  const handleCellKeyDown = (e: React.KeyboardEvent, rowIdx: number, colIdx: number, card: number[][]) => {
    let nr = rowIdx;
    let nc = colIdx;
    switch (e.key) {
      case 'ArrowUp':
        nr = Math.max(0, rowIdx - 1);
        break;
      case 'ArrowDown':
        nr = Math.min(card.length - 1, rowIdx + 1);
        break;
      case 'ArrowLeft':
        nc = Math.max(0, colIdx - 1);
        break;
      case 'ArrowRight':
        nc = Math.min(card[rowIdx].length - 1, colIdx + 1);
        break;
      case 's':
      case 'S':
        e.preventDefault();
        announceCardSummary();
        return;
      case 'd':
      case 'D':
        e.preventDefault();
        announceDrawnSummary();
        return;
      case 'r':
      case 'R':
        e.preventDefault();
        announceRepeatLastDrawn();
        return;
      case 'c':
      case 'C':
        e.preventDefault();
        announceCinkoStatus();
        return;
      case 'h':
      case 'H':
        e.preventDefault();
        announceKeyboardHelp();
        return;
      case 'z':
      case 'Z':
        if (isHost && state.isPlaying) {
          e.preventDefault();
          drawNumber();
        }
        return;
      case 'a':
      case 'A':
        if (isHost) {
          e.preventDefault();
          const next = autoDrawInterval ? null : 4;
          setAutoDrawInterval(next);
          announce(next ? 'Otomatik çekiliş 4 saniyede bir olarak başlatıldı.' : 'Otomatik çekiliş durduruldu.');
        }
        return;
      case 'Enter':
      case ' ':
        e.preventDefault();
        markNumber(card[rowIdx][colIdx]);
        return;
      default:
        return;
    }
    e.preventDefault();
    setFocusedCell({ rowIdx: nr, colIdx: nc });
    document.getElementById(`tombala-cell-${nr}-${nc}`)?.focus({ preventScroll: true });
  };

  const pauseGame = async () => {
    if (!isHost) return;
    await updateDoc(doc(db, 'rooms', room.id), {
      'tombalaState.isPlaying': false
    });
    announce('Oyun duraklatıldı.');
  };

  const resumeGame = async () => {
    if (!isHost) return;
    await updateDoc(doc(db, 'rooms', room.id), {
      'tombalaState.isPlaying': true
    });
    announce('Oyun devam ediyor.');
  };

  return (
    <div className="flex flex-col h-full bg-neutral-950 text-white rounded-3xl border border-white/10 overflow-hidden font-sans">
      {/* Top Accessible Bar */}
      <div className="bg-neutral-900 px-4 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-emerald-400">Erişilebilir Tombala</span>
          <span className="text-neutral-500">•</span>
          <span className="text-neutral-400">Kısayollar için <kbd className="px-1 py-0.5 bg-neutral-800 rounded font-mono text-emerald-300">H</kbd></span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAutoMark(!autoMark)}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
              autoMark ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-neutral-800 text-neutral-400 hover:text-white'
            }`}
            aria-pressed={autoMark}
            aria-label="Otomatik Taş İşaretleme"
          >
            <Sparkles size={13} />
            <span>Otomatik İşaretle: {autoMark ? 'AÇIK' : 'KAPALI'}</span>
          </button>
          <button
            onClick={toggleTts}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
              ttsActive ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40' : 'bg-neutral-800 text-neutral-400 hover:text-white'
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
          <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30">
            <Trophy size={24} />
          </div>
          <div>
            <h2 className="font-black text-xl tracking-tight uppercase flex items-center gap-2">
              Tombala Masası
              {state.isPlaying && (
                <span className="text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full font-bold animate-pulse">
                  Oynanıyor
                </span>
              )}
            </h2>
            <p className="text-xs text-neutral-400 font-medium">
              1-90 arası sayılar • 3 Satır x 5 Sayı = 15 Taş
            </p>
          </div>
        </div>

        {/* Host Game Controls */}
        {isHost && (
          <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Yönetici Kontrolleri">
            {state.isPlaying ? (
              <>
                <button
                  onClick={drawNumber}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-900/30 transition-all focus:ring-2 focus:ring-white"
                  aria-label="Torbadan Yeni Sayı Çek (Z tuşu)"
                >
                  <Square size={16} /> Sayı Çek <kbd className="hidden sm:inline opacity-70 font-mono text-xs">(Z)</kbd>
                </button>
                <div className="flex items-center bg-neutral-800 rounded-xl p-1 border border-white/10">
                  <Clock size={14} className="ml-2 text-neutral-400" />
                  <select
                    value={autoDrawInterval || ''}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      setAutoDrawInterval(val);
                      announce(val ? `Otomatik çekiliş ${val} saniyede bir olarak ayarlandı.` : 'Otomatik çekiliş kapatıldı.');
                    }}
                    className="bg-transparent text-xs font-bold text-neutral-300 p-1.5 focus:outline-none"
                    aria-label="Otomatik Çekiliş Hızı"
                  >
                    <option value="">Manuel Çek</option>
                    <option value="3">Oto: 3 saniye</option>
                    <option value="5">Oto: 5 saniye</option>
                    <option value="7">Oto: 7 saniye</option>
                    <option value="10">Oto: 10 saniye</option>
                  </select>
                </div>
                <button
                  onClick={pauseGame}
                  className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl font-bold text-xs flex items-center gap-1.5 border border-white/10"
                  aria-label="Oyunu Duraklat"
                >
                  <Pause size={14} /> Duraklat
                </button>
              </>
            ) : (
              !state.tombalaWinner && (state.drawnNumbers || []).length > 0 && (
                <button
                  onClick={resumeGame}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm flex items-center gap-2"
                  aria-label="Oyuna Devam Et"
                >
                  <Play size={16} /> Devam Et
                </button>
              )
            )}
          </div>
        )}
      </header>

      {/* Screen reader skip & shortcut buttons */}
      <div className="sr-only">
        <button onClick={announceCardSummary}>Kart durumunu oku (S)</button>
        <button onClick={announceDrawnSummary}>Son çıkan sayıları oku (D)</button>
        <button onClick={announceRepeatLastDrawn}>Son çıkan sayıyı tekrarla (R)</button>
        <button onClick={announceCinkoStatus}>Çinko ve skor durumunu oku (C)</button>
      </div>

      {/* Main Game Board Layout */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Player's Interactive Card (7 Cols) */}
        <section className="lg:col-span-7 space-y-6" aria-labelledby="my-card-title">
          <div className="flex items-center justify-between">
            <h3 id="my-card-title" className="text-sm font-black uppercase tracking-widest text-emerald-400 flex items-center gap-2">
              <Sparkles size={16} /> Tombala Kartınız
            </h3>
            <button
              onClick={announceCardSummary}
              className="text-xs px-3 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg font-bold border border-white/10"
              aria-label="Kart Durumunu Seslendir"
            >
              Durumu Seslendir (S)
            </button>
          </div>

          {/* Authentic Tombala Card */}
          {myPlayer?.cards?.[0] ? (
            <div
              className="bg-neutral-900 border-2 border-emerald-500/30 rounded-3xl p-5 shadow-2xl space-y-4"
              role="grid"
              aria-label="Tombala Kartı, 3 satır 5 sütun"
            >
              {myPlayer.cards[0].map((row, rowIdx) => {
                const rowCompleted = (row || []).every(n => (myPlayer.markedNumbers || []).includes(n));
                const markedCount = (row || []).filter(n => (myPlayer.markedNumbers || []).includes(n)).length;

                return (
                  <div key={rowIdx} className="space-y-1.5" role="row">
                    <div className="flex items-center justify-between text-xs px-1 text-neutral-400 font-bold">
                      <span>{rowIdx + 1}. Satır ({markedCount}/5)</span>
                      {rowCompleted && (
                        <span className="text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 size={13} /> Satır Tamamlandı!
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-5 gap-2 sm:gap-3">
                      {(row || []).map((num, colIdx) => {
                        const isCurrentDrawn = state.lastDrawn === num;
                        const isPastDrawnMissed = (state.drawnNumbers || []).includes(num) && state.lastDrawn !== num && !(myPlayer.markedNumbers || []).includes(num);
                        const isMarked = (myPlayer.markedNumbers || []).includes(num);
                        const isFocused = focusedCell.rowIdx === rowIdx && focusedCell.colIdx === colIdx;

                        return (
                          <button
                            key={colIdx}
                            id={`tombala-cell-${rowIdx}-${colIdx}`}
                            onKeyDown={(e) => handleCellKeyDown(e, rowIdx, colIdx, myPlayer.cards[0])}
                            onClick={() => markNumber(num)}
                            disabled={!isCurrentDrawn && !isMarked}
                            tabIndex={isFocused ? 0 : -1}
                            role="gridcell"
                            aria-selected={isMarked}
                            aria-label={
                              isMarked
                                ? `${num}, kapatıldı`
                                : isCurrentDrawn
                                ? `${num}, son çıkan sayı, kapatmak için boşluk veya tıklayın`
                                : isPastDrawnMissed
                                ? `${num}, önceki turlarda kaçırıldı, artık kapatılamaz`
                                : `${num}, henüz çıkmadı`
                            }
                            className={`aspect-square rounded-2xl flex flex-col items-center justify-center font-black text-xl sm:text-2xl transition-all relative border-2 focus:outline-none focus:ring-4 focus:ring-emerald-400 focus:z-20 ${
                              isMarked
                                ? 'bg-emerald-500 border-emerald-400 text-neutral-950 shadow-[0_0_15px_rgba(16,185,129,0.4)] scale-100'
                                : isCurrentDrawn
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 hover:bg-emerald-500/30 cursor-pointer animate-pulse ring-2 ring-emerald-400/50'
                                : isPastDrawnMissed
                                ? 'bg-neutral-900/90 border-red-500/30 text-neutral-500 opacity-50 cursor-not-allowed line-through'
                                : 'bg-neutral-800/80 border-white/5 text-neutral-400 opacity-60 cursor-default'
                            }`}
                          >
                            <span>{num}</span>
                            {isMarked && (
                              <span className="text-[10px] font-extrabold uppercase tracking-widest text-neutral-950/80 -mt-1">
                                KAPALI
                              </span>
                            )}
                            {isCurrentDrawn && !isMarked && (
                              <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400 animate-bounce">
                                ŞİMDİ KAPAT!
                              </span>
                            )}
                            {isPastDrawnMissed && (
                              <span className="text-[8px] font-bold uppercase tracking-wider text-red-400/70">
                                KAÇTI
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 bg-neutral-900 rounded-3xl border border-white/10 text-center space-y-2">
              <p className="font-bold text-emerald-400 text-lg">İzleyici Modu</p>
              <p className="text-xs text-neutral-400">
                Oyun devam ediyor. Çekilen sayıları ve diğer oyuncuların durumunu sağ panelden canlı takip edebilirsiniz.
              </p>
            </div>
          )}

          {/* Opponents Section */}
          <section className="space-y-3" aria-labelledby="other-players-heading">
            <h4 id="other-players-heading" className="text-xs font-black uppercase tracking-widest text-neutral-500">
              Rakipler ({players.filter(p => p.id !== user.uid).length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {players.filter(p => p.id !== user.uid).map(p => {
                const count = p.markedNumbers?.length || 0;
                return (
                  <div
                    key={p.id}
                    className="p-3.5 bg-neutral-900/80 rounded-2xl border border-white/5 flex items-center justify-between"
                    aria-label={`${p.displayName}, 15 taştan ${count} tanesini işaretledi`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-neutral-800 flex items-center justify-center text-neutral-400 font-bold border border-white/5">
                        <UserIcon size={18} />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-white">{p.displayName}</p>
                        <p className="text-xs text-neutral-400">{count}/15 Taş Kapattı</p>
                      </div>
                    </div>
                    <div className="text-xs font-black px-2.5 py-1 bg-neutral-800 rounded-lg text-emerald-400 border border-white/5">
                      %{Math.round((count / 15) * 100)}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </section>

        {/* Right Column: Game Info & Drawn Numbers (5 Cols) */}
        <section className="lg:col-span-5 space-y-6" aria-label="Çekiliş ve Skor Paneli">
          {/* Big Last Drawn Number Display */}
          <div
            className="bg-neutral-900 border-2 border-white/10 rounded-3xl p-6 text-center space-y-2 shadow-2xl relative overflow-hidden"
            tabIndex={0}
            aria-label={`Son Çekilen Sayı: ${state.lastDrawn || 'Henüz sayı çekilmedi'}`}
          >
            <div className="absolute top-3 right-3">
              <button
                onClick={announceRepeatLastDrawn}
                className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-bold flex items-center gap-1 border border-white/5"
                title="Son çıkan sayıyı tekrar seslendir"
                aria-label="Son sayıyı tekrar seslendir"
              >
                <Volume2 size={14} /> Tekrar
              </button>
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-neutral-400">Son Çıkan Sayı</p>
            <div className="text-7xl sm:text-8xl font-black text-emerald-400 tracking-tight py-2 font-mono drop-shadow-[0_0_25px_rgba(52,211,153,0.3)]">
              {state.lastDrawn || '-'}
            </div>
            <p className="text-xs text-neutral-400">
              Toplam {(state.drawnNumbers || []).length} / 90 sayı çekildi
            </p>
          </div>

          {/* Score & Çinko Winners */}
          <div className="bg-neutral-900 border border-white/10 rounded-3xl p-5 space-y-3 shadow-xl" aria-labelledby="winners-heading">
            <h4 id="winners-heading" className="text-xs font-black uppercase tracking-widest text-neutral-400">
              Kazananlar & Çinko Durumu
            </h4>
            <div className="space-y-2 text-sm">
              <div
                className={`p-3 rounded-xl border flex items-center justify-between ${
                  state.cinko1Winner ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-neutral-800/40 border-white/5 text-neutral-400'
                }`}
                role="status"
              >
                <span className="font-bold">1. Çinko (1 Satır)</span>
                <span className="font-black">{state.cinko1Winner || 'Bekleniyor...'}</span>
              </div>
              <div
                className={`p-3 rounded-xl border flex items-center justify-between ${
                  state.cinko2Winner ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-neutral-800/40 border-white/5 text-neutral-400'
                }`}
                role="status"
              >
                <span className="font-bold">2. Çinko (2 Satır)</span>
                <span className="font-black">{state.cinko2Winner || 'Bekleniyor...'}</span>
              </div>
              <div
                className={`p-3 rounded-xl border flex items-center justify-between ${
                  state.tombalaWinner ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.2)]' : 'bg-neutral-800/40 border-white/5 text-neutral-400'
                }`}
                role="status"
              >
                <span className="font-black uppercase tracking-wide">TOMBALA (3 Satır)</span>
                <span className="font-black text-base">{state.tombalaWinner || 'Bekleniyor...'}</span>
              </div>
            </div>
          </div>

          {/* All Drawn Numbers Grid */}
          <div className="bg-neutral-900 border border-white/10 rounded-3xl p-5 space-y-3" aria-labelledby="all-drawn-heading">
            <div className="flex items-center justify-between">
              <h4 id="all-drawn-heading" className="text-xs font-black uppercase tracking-widest text-neutral-400">
                Çıkan Sayılar ({(state.drawnNumbers || []).length})
              </h4>
              <button
                onClick={announceDrawnSummary}
                className="text-[11px] font-bold text-emerald-400 hover:underline"
                aria-label="Son çekilenleri oku (D)"
              >
                Son 5'i Oku (D)
              </button>
            </div>
            <div
              className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-1 bg-neutral-950/60 rounded-2xl border border-white/5 custom-scrollbar"
              role="list"
              aria-label="Çekilen tüm sayılar"
            >
              {(state.drawnNumbers || []).length === 0 ? (
                <p className="text-xs text-neutral-600 p-4 text-center w-full">Henüz taş çekilmedi.</p>
              ) : (
                (state.drawnNumbers || []).map(n => (
                  <span
                    key={n}
                    role="listitem"
                    className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center justify-center text-xs font-black"
                  >
                    {n}
                  </span>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Winner Celebration Modal Overlay */}
      {showWinnerNotification && state.tombalaWinner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" role="alertdialog" aria-modal="true" aria-labelledby="winner-dialog-title">
          <div className="bg-neutral-900 border-2 border-emerald-500 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setShowWinnerNotification(false)}
              className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-white rounded-full bg-white/5"
              aria-label="Kapat"
            >
              <X size={18} />
            </button>
            <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-5 border-2 border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
              <Trophy size={40} />
            </div>
            <h3 id="winner-dialog-title" className="text-3xl font-black text-white uppercase tracking-tighter mb-2">
              TOMBALA!
            </h3>
            <p className="text-emerald-400 font-extrabold text-xl mb-4">
              {state.tombalaWinner} Kazandı!
            </p>
            <div className="bg-neutral-950 p-4 rounded-2xl border border-white/5 space-y-2 text-sm text-neutral-300 mb-6 text-left">
              <p><span className="text-neutral-500 font-bold">1. Çinko:</span> {state.cinko1Winner || '-'}</p>
              <p><span className="text-neutral-500 font-bold">2. Çinko:</span> {state.cinko2Winner || '-'}</p>
              <p><span className="text-neutral-500 font-bold">Tombala:</span> {state.tombalaWinner || '-'}</p>
            </div>
            <button
              onClick={() => setShowWinnerNotification(false)}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-sm uppercase tracking-wider transition-colors"
            >
              Tamam
            </button>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="help-dialog-title">
          <div className="bg-neutral-900 border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
              <h3 id="help-dialog-title" className="text-lg font-bold flex items-center gap-2 text-emerald-400">
                <HelpCircle size={20} /> Erişilebilirlik & Kısayollar
              </h3>
              <button onClick={() => setShowHelpModal(false)} className="p-1.5 text-neutral-400 hover:text-white rounded-lg">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-sm text-neutral-300">
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">Ok Tuşları</span>
                <span className="text-neutral-400">Kart hücreleri arasında gezin</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">Boşluk / Enter</span>
                <span className="text-neutral-400">Seçili sayıyı kartta işaretle</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">S Tuşu</span>
                <span className="text-neutral-400">Kart durumunu seslendir</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">D Tuşu</span>
                <span className="text-neutral-400">Son çıkan 5 sayıyı oku</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">R Tuşu</span>
                <span className="text-neutral-400">Son çekilen sayıyı tekrarla</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">C Tuşu</span>
                <span className="text-neutral-400">Çinko ve skor durumunu oku</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">Z Tuşu (Host)</span>
                <span className="text-neutral-400">Yeni sayı çek</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="font-bold">A Tuşu (Host)</span>
                <span className="text-neutral-400">Otomatik çekilişi aç / kapat</span>
              </div>
            </div>
            <button
              onClick={() => setShowHelpModal(false)}
              className="mt-6 w-full py-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold text-white text-sm"
            >
              Anladım
            </button>
          </div>
        </div>
      )}

      {/* Mobile / APK Dedicated Bottom Action Dock */}
      <MobileGameActionBar
        gameTitle="Tombala"
        isMyTurn={isHost && state.isPlaying}
        turnNotice={state.lastDrawn ? `Son Çıkan Sayı: ${state.lastDrawn}` : 'Sayı Çekilişi Bekleniyor'}
        customStatus={<span>{(state.drawnNumbers || []).length}/90 Taş</span>}
        onReadState={() => {
          if (state.lastDrawn) {
            announceRepeatLastDrawn();
          } else {
            announceCardSummary();
          }
        }}
        primaryAction={
          isHost && !state.isPlaying && (state.drawnNumbers || []).length === 0
            ? {
                label: 'Çekilişi Başlat',
                onClick: async () => {
                  await updateDoc(doc(db, 'rooms', room.id), {
                    'tombalaState.isPlaying': true
                  });
                  drawNumber();
                },
                variant: 'success'
              }
            : isHost && state.isPlaying
            ? {
                label: 'Yeni Sayı Çek (Z)',
                onClick: drawNumber,
                variant: 'primary'
              }
            : {
                label: 'Kartımı Oku (S)',
                onClick: announceCardSummary,
                variant: 'primary'
              }
        }
        secondaryActions={[
          {
            id: 'repeat-last',
            label: 'Son Sayı',
            onClick: announceRepeatLastDrawn
          },
          {
            id: 'cinko-status',
            label: 'Skor',
            onClick: announceCinkoStatus
          }
        ]}
      />
    </div>
  );
}
