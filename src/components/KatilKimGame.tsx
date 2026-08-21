import React, { useState, useEffect, useRef } from 'react';
import { Room, KatilKimState, KatilKimPlayer, UserProfile } from '../types';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { doc, updateDoc, collection, onSnapshot } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Skull, Shield, HeartPulse, User, Moon, Sun, Vote, Eye, Target, X, Trophy, Volume2, VolumeX, HelpCircle } from 'lucide-react';
import { announce, getTtsEnabled, setTtsEnabled } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';
import { recordUserGameResult } from '../lib/userStats';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { MobileGameActionBar } from './MobileGameActionBar';

interface KatilKimGameProps {
  room: Room;
  user: any;
  allUsers: UserProfile[];
}

export const KatilKimGame: React.FC<KatilKimGameProps> = ({ room, user, allUsers }) => {
  const [players, setPlayers] = useState<KatilKimPlayer[]>([]);
  const [showWinnerNotification, setShowWinnerNotification] = useState(false);
  const [focusedPlayerIndex, setFocusedPlayerIndex] = useState(0);
  const [ttsActive, setTtsActive] = useState<boolean>(getTtsEnabled());
  const [showHelpModal, setShowHelpModal] = useState(false);

  const state = room.katilKimState;
  const isHost = room.createdBy === user.uid;
  const myPlayer = players.find(p => p.id === user.uid);
  const isDead = state?.deadPlayers?.includes(user.uid);

  const toggleTts = () => {
    const next = !ttsActive;
    setTtsEnabled(next);
    setTtsActive(next);
    if (next) {
      announce('Sesli anlatım açıldı.');
    }
  };

  useEffect(() => {
    if (state?.winner) {
      soundEffects.playTombala();
      setShowWinnerNotification(true);

      const isKillerTeam = myPlayer?.role === 'katil' || myPlayer?.role === 'mafya_babasi';
      const isWon = (state.winner === 'katil' && isKillerTeam) || (state.winner === 'siviller' && !isKillerTeam);
      recordUserGameResult(user.uid, 'Katil Kim', isWon, `katil_${room.id}_${state.winner}`, room.name);
    }
  }, [state?.winner, myPlayer?.role, user.uid, room.id, room.name]);

  useEffect(() => {
    const playersRef = collection(db, 'rooms', room.id, 'katilKimPlayers');
    const unsubscribe = onSnapshot(playersRef, (snapshot) => {
      const p: KatilKimPlayer[] = [];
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
        p.push({ id: docSnap.id, ...data, displayName } as KatilKimPlayer);
      });
      setPlayers(p);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `rooms/${room.id}/katilKimPlayers`);
    });
    return () => unsubscribe();
  }, [room.id]);

  const renderRoleName = (role: string) => {
    switch (role) {
      case 'katil': return 'Katil';
      case 'mafya_babasi': return 'Mafya Babası';
      case 'polis': return 'Polis (Dedektif)';
      case 'doktor': return 'Doktor';
      case 'gozcu': return 'Gözcü';
      case 'avci': return 'Avcı';
      case 'sivil': return 'Sivil (Köylü)';
      default: return 'Bilinmiyor';
    }
  };

  // Phase transition and audio announcements
  const prevPhaseRef = useRef<string | null>(null);
  const prevDayRef = useRef<number>(1);
  const isFirstPhaseRender = useRef(true);

  useEffect(() => {
    if (!state) return;

    if (isFirstPhaseRender.current) {
      prevPhaseRef.current = state.phase;
      prevDayRef.current = state.dayCount;
      isFirstPhaseRender.current = false;
      return;
    }

    if (state.phase !== prevPhaseRef.current || state.dayCount !== prevDayRef.current) {
      if (state.phase === 'night') {
        soundEffects.playNightSound();
        let msg = `Gece oldu! ${state.dayCount}. gece başladı. Herkes uyuyor. `;
        if (myPlayer?.role === 'katil' || myPlayer?.role === 'mafya_babasi') {
          msg += 'Katil olarak bu gece öldürmek istediğin birini seç.';
        } else if (myPlayer?.role === 'doktor') {
          msg += 'Doktor olarak bu gece korumak istediğin birini seç.';
        } else if (myPlayer?.role === 'polis') {
          msg += 'Polis olarak kimliğini öğrenmek istediğin birini araştır.';
        } else if (myPlayer?.role === 'gozcu') {
          msg += 'Gözcü olarak bu gece izlemek istediğin birini seç.';
        } else {
          msg += 'Sivil olarak geceyi bekle.';
        }
        announce(msg, 'assertive');
      } else if (state.phase === 'day_discussion') {
        soundEffects.playDaySound();
        let msg = `Gündüz oldu! Köy uyandı. `;
        if (state.lastKilled) {
          const killedPlayer = players.find(p => p.id === state.lastKilled);
          msg += `Bu gece ${killedPlayer?.displayName || 'bir oyuncu'} öldürüldü! `;
        } else {
          msg += `Gece kimse ölmedi. Doktor birini kurtarmış olabilir! `;
        }
        msg += 'Şimdi tartışma zamanı. Katili bulmaya çalışın.';
        announce(msg, 'assertive');
      } else if (state.phase === 'day_voting') {
        soundEffects.playDaySound();
        announce('Oylama başladı! Katil olduğunu düşündüğünüz kişiye oy verin.', 'assertive');
      } else if (state.phase === 'avci_revenge') {
        soundEffects.playCannon();
        const avciPlayer = players.find(p => p.id === state.avciId);
        let msg = `Avcı ${avciPlayer?.displayName || ''} öldü! Son nefesinde intikam almak için birini vuracak.`;
        if (state.avciId === user.uid) {
          msg += ' Yanında götürmek istediğin birini seç!';
        }
        announce(msg, 'assertive');
      }

      prevPhaseRef.current = state.phase;
      prevDayRef.current = state.dayCount;
    }
  }, [state, myPlayer, players, user.uid]);

  // Private Investigation & Watcher Announcement
  useEffect(() => {
    if (myPlayer?.role === 'polis' && !isDead && state?.investigationResult && state.phase !== 'night') {
      const target = players.find(p => p.id === state.investigationResult?.target);
      const isKiller = state.investigationResult.isKiller;
      soundEffects.playTurnChime();
      announce(`Araştırma Sonucunuz: ${target?.displayName || 'Oyuncu'} ${isKiller ? 'KATİLDİR!' : 'Katil Değildir (Temiz).'}`, 'assertive');
    }
  }, [state?.investigationResult, state?.phase, myPlayer?.role, isDead, players]);

  useEffect(() => {
    if (myPlayer?.role === 'gozcu' && !isDead && state?.watchResult && state.phase !== 'night') {
      const target = players.find(p => p.id === state.watchResult?.target);
      soundEffects.playTurnChime();
      announce(`Gözcü Raporunuz: ${target?.displayName || 'Oyuncu'} bu gece ${state.watchResult.visited ? `${renderRoleName(state.watchResult.visited)} rolünde birini ziyaret etti.` : 'kimseyi ziyaret etmedi.'}`, 'assertive');
    }
  }, [state?.watchResult, state?.phase, myPlayer?.role, isDead, players]);

  // Host Automated night resolution check
  useEffect(() => {
    if (!isHost || !state || state.phase !== 'night' || state.winner) return;

    const deadList = state.deadPlayers || [];
    const aliveKatils = players.filter(p => (p.role === 'katil' || p.role === 'mafya_babasi') && !deadList.includes(p.id));
    const aliveDoctors = players.filter(p => p.role === 'doktor' && !deadList.includes(p.id));
    const alivePolice = players.filter(p => p.role === 'polis' && !deadList.includes(p.id));
    const aliveWatchers = players.filter(p => p.role === 'gozcu' && !deadList.includes(p.id));

    const katilActed = aliveKatils.length === 0 || state.nightActions?.killTarget;
    const doctorActed = aliveDoctors.length === 0 || state.nightActions?.saveTarget;
    const policeActed = alivePolice.length === 0 || state.nightActions?.investigateTarget;
    const watcherActed = aliveWatchers.length === 0 || state.nightActions?.watchTarget;

    if (katilActed && doctorActed && policeActed && watcherActed) {
      resolveNight();
    }
  }, [state, players, isHost]);

  // Host Automated voting resolution check
  useEffect(() => {
    if (!isHost || !state || state.phase !== 'day_voting' || state.winner) return;

    const deadList = state.deadPlayers || [];
    const alivePlayersCount = players.filter(p => !deadList.includes(p.id)).length;
    const voteCount = Object.keys(state.votes || {}).length;

    if (voteCount >= alivePlayersCount && alivePlayersCount > 0) {
      resolveVoting();
    }
  }, [state, players, isHost]);

  const resolveNight = async () => {
    if (!state) return;
    let newDeadPlayers = [...(state.deadPlayers || [])];
    let logs = [...(state.logs || [])];
    let killed: string | null = null;
    let hunterDied: boolean = false;
    let hunterId: string | null = null;

    if (state.nightActions?.killTarget && state.nightActions?.killTarget !== state.nightActions?.saveTarget) {
      newDeadPlayers.push(state.nightActions.killTarget);
      killed = state.nightActions.killTarget;
      const killedPlayer = players.find(p => p.id === killed);
      logs.push(`Gece ${killedPlayer?.displayName} öldürüldü. Rolü: ${renderRoleName(killedPlayer?.role || '')}`);

      if (killedPlayer?.role === 'avci') {
        hunterDied = true;
        hunterId = killedPlayer.id;
      }
    } else if (state.nightActions?.killTarget) {
      logs.push(`Gece kimse ölmedi. Doktor birini kurtardı!`);
    } else {
      logs.push(`Gece kimse ölmedi.`);
    }

    let investigationResult = null;
    if (state.nightActions?.investigateTarget) {
      const target = players.find(p => p.id === state.nightActions.investigateTarget);
      if (target) {
        investigationResult = { target: target.id, isKiller: target.role === 'katil' };
      }
    }

    let watchResult = null;
    if (state.nightActions?.watchTarget) {
      const targetId = state.nightActions.watchTarget;
      const visits: Record<string, string> = {};
      const deadList = state.deadPlayers || [];
      if (state.nightActions.killTarget) {
        const killers = players.filter(p => (p.role === 'katil' || p.role === 'mafya_babasi') && !deadList.includes(p.id));
        killers.forEach(k => (visits[k.id] = state.nightActions.killTarget!));
      }
      if (state.nightActions.saveTarget) {
        const doctors = players.filter(p => p.role === 'doktor' && !deadList.includes(p.id));
        doctors.forEach(d => (visits[d.id] = state.nightActions.saveTarget!));
      }
      if (state.nightActions.investigateTarget) {
        const police = players.filter(p => p.role === 'polis' && !deadList.includes(p.id));
        police.forEach(pol => (visits[pol.id] = state.nightActions.investigateTarget!));
      }
      watchResult = { target: targetId, visited: visits[targetId] || null };
    }

    const remainingKatils = players.filter(p => (p.role === 'katil' || p.role === 'mafya_babasi') && !newDeadPlayers.includes(p.id)).length;
    const remainingCivilians = players.filter(p => p.role !== 'katil' && p.role !== 'mafya_babasi' && !newDeadPlayers.includes(p.id)).length;

    let winner: 'katil' | 'siviller' | null = null;
    if (remainingKatils === 0) {
      winner = 'siviller';
      logs.push('Tüm katiller öldü. Siviller kazandı!');
    } else if (remainingKatils >= remainingCivilians) {
      winner = 'katil';
      logs.push('Katillerin sayısı sivillere eşit veya daha fazla. Katiller kazandı!');
    }

    let nextPhase: KatilKimState['phase'] = winner ? 'finished' : 'day_discussion';
    if (!winner && hunterDied) {
      nextPhase = 'avci_revenge';
      logs.push('Avcı öldü! İntikam almak için birini seçecek.');
    }

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'katilKimState.phase': nextPhase,
        'katilKimState.deadPlayers': newDeadPlayers,
        'katilKimState.lastKilled': killed,
        'katilKimState.investigationResult': investigationResult,
        'katilKimState.watchResult': watchResult,
        'katilKimState.logs': logs,
        'katilKimState.winner': winner,
        'katilKimState.avciId': hunterId,
        'katilKimState.nightActions': {}
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
    }
  };

  const resolveVoting = async () => {
    if (!state) return;
    const voteCounts: Record<string, number> = {};
    (Object.values(state.votes || {}) as string[]).forEach(votedId => {
      voteCounts[votedId] = (voteCounts[votedId] || 0) + 1;
    });

    let maxVotes = 0;
    let eliminatedId: string | null = null;
    let isTie = false;

    Object.entries(voteCounts).forEach(([id, count]) => {
      if (count > maxVotes) {
        maxVotes = count;
        eliminatedId = id;
        isTie = false;
      } else if (count === maxVotes) {
        isTie = true;
      }
    });

    let newDeadPlayers = [...state.deadPlayers];
    let logs = [...state.logs];
    let hunterDied: boolean = false;
    let hunterId: string | null = null;

    if (!isTie && eliminatedId) {
      newDeadPlayers.push(eliminatedId);
      const eliminatedPlayer = players.find(p => p.id === eliminatedId);
      logs.push(`Oylama sonucu ${eliminatedPlayer?.displayName} elendi. Rolü: ${renderRoleName(eliminatedPlayer?.role || '')}`);

      if (eliminatedPlayer?.role === 'avci') {
        hunterDied = true;
        hunterId = eliminatedPlayer.id;
      }
    } else {
      logs.push(`Oylamada beraberlik çıktı, kimse elenmedi.`);
    }

    const remainingKatils = players.filter(p => (p.role === 'katil' || p.role === 'mafya_babasi') && !newDeadPlayers.includes(p.id)).length;
    const remainingCivilians = players.filter(p => p.role !== 'katil' && p.role !== 'mafya_babasi' && !newDeadPlayers.includes(p.id)).length;

    let winner: 'katil' | 'siviller' | null = null;
    if (remainingKatils === 0) {
      winner = 'siviller';
      logs.push('Tüm katiller öldü. Siviller kazandı!');
    } else if (remainingKatils >= remainingCivilians) {
      winner = 'katil';
      logs.push('Katillerin sayısı sivillere eşit veya daha fazla. Katiller kazandı!');
    }

    let nextPhase: KatilKimState['phase'] = winner ? 'finished' : 'night';
    if (!winner && hunterDied) {
      nextPhase = 'avci_revenge';
      logs.push('Avcı elendi! İntikam almak için birini seçecek.');
    }

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'katilKimState.phase': nextPhase,
        'katilKimState.dayCount': state.dayCount + 1,
        'katilKimState.deadPlayers': newDeadPlayers,
        'katilKimState.logs': logs,
        'katilKimState.winner': winner,
        'katilKimState.avciId': hunterId,
        'katilKimState.votes': {},
        'katilKimState.investigationResult': null,
        'katilKimState.watchResult': null
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
    }
  };

  const handleNightAction = async (targetId: string) => {
    if (isDead || state?.phase !== 'night' || !myPlayer) return;

    soundEffects.playMarkNumber();
    const target = players.find(p => p.id === targetId);

    const updates: any = {};
    if (myPlayer.role === 'katil' || myPlayer.role === 'mafya_babasi') {
      updates['katilKimState.nightActions.killTarget'] = targetId;
      announce(`${target?.displayName || 'Oyuncu'} öldürmek üzere seçildi.`);
    } else if (myPlayer.role === 'doktor') {
      updates['katilKimState.nightActions.saveTarget'] = targetId;
      announce(`${target?.displayName || 'Oyuncu'} korumak üzere seçildi.`);
    } else if (myPlayer.role === 'polis') {
      updates['katilKimState.nightActions.investigateTarget'] = targetId;
      announce(`${target?.displayName || 'Oyuncu'} araştırılmak üzere seçildi.`);
    } else if (myPlayer.role === 'gozcu') {
      updates['katilKimState.nightActions.watchTarget'] = targetId;
      announce(`${target?.displayName || 'Oyuncu'} izlenmek üzere seçildi.`);
    }

    if (Object.keys(updates).length > 0) {
      try {
        await updateDoc(doc(db, 'rooms', room.id), updates);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
      }
    }
  };

  const handleVote = async (targetId: string) => {
    if (isDead || state?.phase !== 'day_voting') return;

    soundEffects.playMarkNumber();
    const target = players.find(p => p.id === targetId);
    announce(`${target?.displayName || 'Oyuncu'} için oyunuz kaydedildi.`);

    const newVotes = { ...state.votes, [user.uid]: targetId };
    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'katilKimState.votes': newVotes
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
    }
  };

  const handleAvciRevenge = async (targetId: string) => {
    if (state?.phase !== 'avci_revenge' || state.avciId !== user.uid) return;

    soundEffects.playCannon();
    const targetPlayer = players.find(p => p.id === targetId);
    announce(`Avcı intikamını aldı! ${targetPlayer?.displayName} vuruldu.`);

    let newDeadPlayers = [...(state.deadPlayers || []), targetId];
    let logs = [...(state.logs || []), `Avcı intikamını aldı! ${targetPlayer?.displayName} öldürüldü.`];

    const remainingKatils = players.filter(p => (p.role === 'katil' || p.role === 'mafya_babasi') && !newDeadPlayers.includes(p.id)).length;
    const remainingCivilians = players.filter(p => p.role !== 'katil' && p.role !== 'mafya_babasi' && !newDeadPlayers.includes(p.id)).length;

    let winner: 'katil' | 'siviller' | null = null;
    if (remainingKatils === 0) {
      winner = 'siviller';
      logs.push('Tüm katiller öldü. Siviller kazandı!');
    } else if (remainingKatils >= remainingCivilians) {
      winner = 'katil';
      logs.push('Katillerin sayısı sivillere eşit veya daha fazla. Katiller kazandı!');
    }

    try {
      await updateDoc(doc(db, 'rooms', room.id), {
        'katilKimState.phase': winner ? 'finished' : state.lastKilled === state.avciId ? 'day_discussion' : 'night',
        'katilKimState.deadPlayers': newDeadPlayers,
        'katilKimState.logs': logs,
        'katilKimState.winner': winner,
        'katilKimState.avciId': null
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
    }
  };

  // Keyboard Summary Shortcuts
  const announcePhaseSummary = () => {
    if (!state) return;
    let summary = `Şu anki evre: ${
      state.phase === 'night'
        ? 'Gece'
        : state.phase === 'day_discussion'
        ? 'Gündüz Tartışma'
        : state.phase === 'day_voting'
        ? 'Gündüz Oylama'
        : state.phase === 'avci_revenge'
        ? 'Avcı İntikamı'
        : 'Oyun Bitti'
    }. Gün ${state.dayCount}. `;

    if (state.phase === 'night') {
      if (myPlayer?.role === 'katil' || myPlayer?.role === 'mafya_babasi') summary += 'Birini öldürmek için seçmelisin.';
      else if (myPlayer?.role === 'doktor') summary += 'Birini korumak için seçmelisin.';
      else if (myPlayer?.role === 'polis') summary += 'Birini araştırmak için seçmelisin.';
      else if (myPlayer?.role === 'gozcu') summary += 'Birini izlemek için seçmelisin.';
      else summary += 'Geceyi bekle.';
    } else if (state.phase === 'day_discussion') {
      summary += 'Sohbetten tartışın ve katili bulmaya çalışın.';
    } else if (state.phase === 'day_voting') {
      summary += 'Katil olduğunu düşündüğün kişiye oy ver.';
    }
    announce(summary, 'assertive');
  };

  const announcePlayerSummary = () => {
    const deadList = state?.deadPlayers || [];
    const alive = players.filter(p => !deadList.includes(p.id));
    const dead = players.filter(p => deadList.includes(p.id));
    announce(
      `Toplam ${players.length} oyuncu var. ${alive.length} kişi hayatta (${alive.map(a => a.displayName).join(', ')}), ${dead.length} kişi öldü. Senin rolün: ${renderRoleName(myPlayer?.role || '')}.`,
      'assertive'
    );
  };

  const handlePlayerKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex = index;
    switch (e.key) {
      case 'ArrowUp':
      case 'ArrowLeft':
        nextIndex = (index - 1 + players.length) % players.length;
        break;
      case 'ArrowDown':
      case 'ArrowRight':
        nextIndex = (index + 1) % players.length;
        break;
      case 's':
      case 'S':
        e.preventDefault();
        announcePhaseSummary();
        return;
      case 'p':
      case 'P':
        e.preventDefault();
        announcePlayerSummary();
        return;
      case 'h':
      case 'H':
        e.preventDefault();
        announce('Kısayollar: Ok tuşları ile oyuncular arasında gezin. Enter veya Boşluk ile işlem yap. S: Evre durumu. P: Oyuncu listesi.');
        return;
      default:
        return;
    }
    e.preventDefault();
    setFocusedPlayerIndex(nextIndex);
    document.getElementById(`katil-player-btn-${nextIndex}`)?.focus({ preventScroll: true });
  };

  const getMyNightTarget = () => {
    if (!myPlayer || !state?.nightActions) return null;
    if (myPlayer.role === 'katil' || myPlayer.role === 'mafya_babasi') return state.nightActions.killTarget;
    if (myPlayer.role === 'doktor') return state.nightActions.saveTarget;
    if (myPlayer.role === 'polis') return state.nightActions.investigateTarget;
    if (myPlayer.role === 'gozcu') return state.nightActions.watchTarget;
    return null;
  };

  const myNightTarget = getMyNightTarget();

  if (!state) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-neutral-400 p-8 text-center">
        <Skull size={64} className="mb-4 opacity-50 text-red-500 animate-pulse" />
        <h3 className="text-xl font-bold text-white mb-2">Katil Kim</h3>
        <p>Oyunun başlaması bekleniyor...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-neutral-950 text-white rounded-3xl border border-white/10 overflow-hidden font-sans">
      {/* Top Accessible Bar */}
      <div className="bg-neutral-900 px-4 py-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-indigo-400">Katil Kim (Mafya)</span>
          <span className="text-neutral-500">•</span>
          <span className="text-neutral-400">Özet için <kbd className="px-1 py-0.5 bg-neutral-800 rounded text-indigo-300 font-mono">S</kbd>, Oyuncular için <kbd className="px-1 py-0.5 bg-neutral-800 rounded text-indigo-300 font-mono">P</kbd></span>
        </div>
        <div className="flex items-center gap-3">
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
          <div className={`p-2.5 rounded-2xl border ${
            state.phase === 'night' ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
          }`}>
            {state.phase === 'night' ? <Moon size={24} /> : <Sun size={24} />}
          </div>
          <div>
            <h2 className="font-black text-xl tracking-tight uppercase flex items-center gap-2">
              {state.phase === 'night' ? 'Gece Evresi' : state.phase === 'day_discussion' ? 'Gündüz (Tartışma)' : state.phase === 'day_voting' ? 'Gündüz (Oylama)' : state.phase === 'avci_revenge' ? 'Avcı İntikamı' : 'Oyun Bitti'}
              <span className="text-xs px-2 py-0.5 bg-neutral-800 rounded-full font-mono text-neutral-400">
                Gün {state.dayCount}
              </span>
            </h2>
            <p className="text-xs text-neutral-400 font-medium">
              {state.phase === 'night' ? 'Gece vakti roller görevlerini yapıyor' : state.phase === 'day_discussion' ? 'Katili tartışarak bulmaya çalışın' : 'Oylama ile bir kişiyi köyden gönderin'}
            </p>
          </div>
        </div>

        {/* My Role Badge */}
        {myPlayer && (
          <div className="flex items-center gap-2.5 px-4 py-2 bg-neutral-900 border border-white/10 rounded-2xl shadow-lg">
            <div className={`p-1.5 rounded-xl ${
              myPlayer.role === 'katil' || myPlayer.role === 'mafya_babasi' ? 'bg-rose-500/20 text-rose-400' :
              myPlayer.role === 'doktor' ? 'bg-emerald-500/20 text-emerald-400' :
              myPlayer.role === 'polis' ? 'bg-blue-500/20 text-blue-400' :
              myPlayer.role === 'gozcu' ? 'bg-purple-500/20 text-purple-400' :
              myPlayer.role === 'avci' ? 'bg-amber-500/20 text-amber-400' : 'bg-neutral-800 text-neutral-300'
            }`}>
              {myPlayer.role === 'katil' || myPlayer.role === 'mafya_babasi' ? <Skull size={18} /> :
               myPlayer.role === 'doktor' ? <HeartPulse size={18} /> :
               myPlayer.role === 'polis' ? <Shield size={18} /> :
               myPlayer.role === 'gozcu' ? <Eye size={18} /> :
               myPlayer.role === 'avci' ? <Target size={18} /> : <User size={18} />}
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-neutral-400 font-black">Senin Rolün</p>
              <p className="text-sm font-black text-white flex items-center gap-1.5">
                {renderRoleName(myPlayer.role)}
                {isDead && <span className="text-xs text-rose-500 font-bold">(ÖLÜ)</span>}
              </p>
            </div>
          </div>
        )}
      </header>

      {/* Main Game Content */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6">
        
        {/* Police Secret Result Display */}
        {myPlayer?.role === 'polis' && !isDead && state.investigationResult && state.phase !== 'night' && (
          <div className="p-4 bg-blue-500/10 border-2 border-blue-500/30 rounded-2xl flex items-start gap-3 shadow-lg" role="alert">
            <Shield className="text-blue-400 shrink-0 mt-0.5" size={20} />
            <div>
              <h4 className="font-bold text-blue-300 text-sm">Gizli Dedektif Raporu</h4>
              <p className="text-sm text-blue-100 mt-0.5">
                {players.find(p => p.id === state.investigationResult?.target)?.displayName} adlı kişi: 
                <span className="font-black text-base ml-1.5 underline">
                  {state.investigationResult.isKiller ? 'KATİLDİR!' : 'KATİL DEĞİL (TEMİZ)'}
                </span>
              </p>
            </div>
          </div>
        )}

        {/* Watcher Secret Result Display */}
        {myPlayer?.role === 'gozcu' && !isDead && state.watchResult && state.phase !== 'night' && (
          <div className="p-4 bg-purple-500/10 border-2 border-purple-500/30 rounded-2xl flex items-start gap-3 shadow-lg" role="alert">
            <Eye className="text-purple-400 shrink-0 mt-0.5" size={20} />
            <div>
              <h4 className="font-bold text-purple-300 text-sm">Gözcü İstihbarat Raporu</h4>
              <p className="text-sm text-purple-100 mt-0.5">
                {players.find(p => p.id === state.watchResult?.target)?.displayName} adlı kişi bu gece: 
                <span className="font-black ml-1">
                  {state.watchResult.visited ? `${renderRoleName(state.watchResult.visited)} olarak birini ziyaret etti!` : 'Kimseyi ziyaret etmedi.'}
                </span>
              </p>
            </div>
          </div>
        )}

        {/* Action Panel / Players Grid */}
        <section aria-labelledby="players-title" className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 id="players-title" className="text-sm font-black uppercase tracking-widest text-neutral-400 flex items-center gap-2">
              <User size={16} /> Oyuncular ({players.length})
            </h3>
            <button
              onClick={announcePlayerSummary}
              className="text-xs px-3 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg font-bold border border-white/10"
              aria-label="Oyuncu Durumlarını Seslendir (P)"
            >
              Oyuncuları Oku (P)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" role="listbox" aria-label="Oyuncu Listesi">
            {players.map((p, idx) => {
              const isPlayerDead = state.deadPlayers?.includes(p.id);
              const isMe = p.id === user.uid;

              let canInteract = false;
              let isSelected = false;
              let actionText = '';

              if (!isDead && !isPlayerDead) {
                if (state.phase === 'night') {
                  if ((myPlayer?.role === 'katil' || myPlayer?.role === 'mafya_babasi') && !isMe) {
                    canInteract = true;
                    isSelected = myNightTarget === p.id;
                    actionText = 'Öldür';
                  } else if (myPlayer?.role === 'doktor') {
                    canInteract = true;
                    isSelected = myNightTarget === p.id;
                    actionText = 'Koru';
                  } else if (myPlayer?.role === 'polis' && !isMe) {
                    canInteract = true;
                    isSelected = myNightTarget === p.id;
                    actionText = 'Araştır';
                  } else if (myPlayer?.role === 'gozcu' && !isMe) {
                    canInteract = true;
                    isSelected = myNightTarget === p.id;
                    actionText = 'İzle';
                  }
                } else if (state.phase === 'day_voting' && !isMe) {
                  canInteract = true;
                  isSelected = state.votes?.[user.uid] === p.id;
                  actionText = 'Oy Ver';
                } else if (state.phase === 'avci_revenge' && state.avciId === user.uid && !isMe) {
                  canInteract = true;
                  actionText = 'Vur';
                }
              }

              const showRole = state.winner || isMe || isPlayerDead;

              return (
                <button
                  key={p.id}
                  id={`katil-player-btn-${idx}`}
                  onKeyDown={(e) => handlePlayerKeyDown(e, idx)}
                  disabled={!canInteract}
                  onClick={() => {
                    if (state.phase === 'night') handleNightAction(p.id);
                    else if (state.phase === 'day_voting') handleVote(p.id);
                    else if (state.phase === 'avci_revenge') handleAvciRevenge(p.id);
                  }}
                  tabIndex={focusedPlayerIndex === idx ? 0 : -1}
                  role="option"
                  aria-selected={isSelected}
                  aria-label={`${p.displayName}${isMe ? ' (Sen)' : ''}${isPlayerDead ? ', Ölü' : ', Hayatta'}${isSelected ? ', Seçildi' : ''}${canInteract ? `, ${actionText} için tıklayın` : ''}`}
                  className={`p-4 rounded-2xl border-2 text-left transition-all relative flex flex-col justify-between gap-3 focus:outline-none focus:ring-4 focus:ring-indigo-400 ${
                    isPlayerDead
                      ? 'bg-neutral-900/40 border-rose-900/20 opacity-50 cursor-not-allowed'
                      : isSelected
                      ? 'bg-indigo-500/20 border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.3)]'
                      : canInteract
                      ? 'bg-neutral-900 border-white/10 hover:border-white/30 hover:bg-neutral-800 cursor-pointer'
                      : 'bg-neutral-900/80 border-white/5 cursor-default'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                        isPlayerDead ? 'bg-rose-500/20 text-rose-400' : 'bg-neutral-800 text-neutral-300'
                      }`}>
                        {isPlayerDead ? <Skull size={18} /> : <User size={18} />}
                      </div>
                      <div>
                        <p className={`font-black text-sm ${isPlayerDead ? 'line-through text-neutral-500' : 'text-white'}`}>
                          {p.displayName} {isMe && '(Sen)'}
                        </p>
                        {showRole && (
                          <p className="text-xs text-neutral-400 font-bold">
                            {renderRoleName(p.role)}
                          </p>
                        )}
                      </div>
                    </div>

                    {state.phase === 'day_voting' && (
                      <div className="flex items-center gap-1 text-xs font-black bg-neutral-800 px-2.5 py-1 rounded-lg text-amber-400 border border-white/5">
                        <Vote size={13} />
                        {Object.values(state.votes || {}).filter(v => v === p.id).length} Oy
                      </div>
                    )}
                  </div>

                  {canInteract && (
                    <div className={`w-full py-2 rounded-xl text-xs font-black uppercase tracking-wider text-center transition-colors ${
                      isSelected ? 'bg-indigo-500 text-white' : 'bg-white/10 text-neutral-300 hover:bg-white/20'
                    }`}>
                      {isSelected ? 'Seçildi ✓' : actionText}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Game Logs & History */}
        <section aria-labelledby="history-heading" className="space-y-2">
          <h4 id="history-heading" className="text-xs font-black uppercase tracking-widest text-neutral-500">
            Köy Günlüğü
          </h4>
          <div className="bg-neutral-900 border border-white/5 rounded-2xl p-4 max-h-48 overflow-y-auto space-y-1.5 custom-scrollbar" role="log">
            {state.logs?.slice().reverse().map((log, i) => (
              <p key={i} className="text-xs text-neutral-400 font-medium">
                <span className="text-indigo-400 mr-2 font-bold">›</span>
                {log}
              </p>
            ))}
          </div>
        </section>
      </div>

      {/* Winner Celebration Modal */}
      {showWinnerNotification && state.winner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" role="alertdialog" aria-modal="true">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-neutral-900 border-2 border-emerald-500 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl relative">
            <button onClick={() => setShowWinnerNotification(false)} className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-white rounded-full bg-white/5">
              <X size={18} />
            </button>
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 ${
              state.winner === 'katil' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
            }`}>
              <Trophy size={40} />
            </div>
            <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">
              {state.winner === 'katil' ? 'KATİLLER KAZANDI!' : 'SİVİLLER KAZANDI!'}
            </h3>
            <p className="text-neutral-400 text-sm mb-6">
              Oyun sona erdi. Bütün gizli roller açığa çıktı.
            </p>
            <button onClick={() => setShowWinnerNotification(false)} className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-sm uppercase tracking-wider">
              Tamam
            </button>
          </motion.div>
        </div>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" role="dialog" aria-modal="true">
          <div className="bg-neutral-900 border border-white/10 rounded-3xl p-6 max-w-md w-full shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2 text-indigo-400">
                <HelpCircle size={20} /> Katil Kim Kuralları & Kısayollar
              </h3>
              <button onClick={() => setShowHelpModal(false)} className="p-1.5 text-neutral-400 hover:text-white rounded-lg">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-sm text-neutral-300">
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">Ok Tuşları</span>
                <span className="text-neutral-400">Oyuncular arasında gezin</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">Enter / Boşluk</span>
                <span className="text-neutral-400">Aksiyon uygula (Öldür/Koru/Araştır/Oy Ver)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span className="font-bold">S Tuşu</span>
                <span className="text-neutral-400">Evre ve oyun durumunu seslendir</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="font-bold">P Tuşu</span>
                <span className="text-neutral-400">Canlı ve ölü oyuncuları listele</span>
              </div>
            </div>
            <button onClick={() => setShowHelpModal(false)} className="mt-6 w-full py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold text-white text-sm">
              Anladım
            </button>
          </div>
        </div>
      )}

      {/* Mobile / APK Dedicated Bottom Action Dock */}
      <MobileGameActionBar
        gameTitle="Katil Kim"
        isMyTurn={!isDead && (state?.phase === 'night' || state?.phase === 'day_voting' || state?.phase === 'avci_revenge')}
        turnNotice={
          state?.phase === 'night'
            ? '🌙 Gece Evresi - Aksiyonunu Seç'
            : state?.phase === 'day_voting'
            ? '🗳️ Oylama Evresi - Şüpheliyi Seç'
            : state?.phase === 'day_discussion'
            ? '☀️ Gündüz Tartışması'
            : state?.phase === 'avci_revenge'
            ? '🏹 Avcı İntikamı'
            : 'Oyun Bekleniyor'
        }
        customStatus={myPlayer?.role ? <span>Rolünüz: {renderRoleName(myPlayer.role)}</span> : undefined}
        onReadState={announcePhaseSummary}
        primaryAction={
          !state?.phase
            ? isHost
              ? {
                  label: 'Rolleri Dağıt & Başlat',
                  onClick: () => {
                    const el = document.getElementById('start-katil-kim-btn');
                    if (el) el.click();
                  },
                  variant: 'success'
                }
              : undefined
            : state.phase === 'day_discussion' && isHost
            ? {
                label: 'Oylamaya Geç',
                onClick: async () => {
                  try {
                    await updateDoc(doc(db, 'rooms', room.id), { 'katilKimState.phase': 'day_voting' });
                  } catch (e) {}
                },
                variant: 'primary'
              }
            : undefined
        }
        secondaryActions={[
          {
            id: 'read-players',
            label: 'Oyuncular',
            onClick: announcePlayerSummary
          },
          {
            id: 'read-role',
            label: 'Rolüm',
            onClick: () => {
              if (myPlayer?.role) {
                announce(`Rolünüz: ${renderRoleName(myPlayer.role)}. ${myPlayer.role === 'katil' ? 'Gece sivilleri yok edin.' : myPlayer.role === 'doktor' ? 'Gece bir oyuncuyu koruyun.' : myPlayer.role === 'polis' ? 'Gece bir oyuncunun kimliğini araştırın.' : 'Kasabayı korumak için katili bulun ve oylayın.'}`, 'assertive');
              }
            }
          }
        ]}
      />
    </div>
  );
};
