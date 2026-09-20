import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Room, TriviaState, TriviaQuestionState, UserProfile } from '../types';
import { db, doc, updateDoc, User } from '../firebase';
import { 
  getRandomQuestions, 
  getCategoryBadgeColor, 
  TRIVIA_CATEGORIES, 
  TriviaCategory 
} from '../data/triviaQuestions';
import { soundEffects } from '../lib/soundEffects';
import { announce, getTtsEnabled, setTtsEnabled } from '../lib/announcer';
import { recordUserGameResult } from '../lib/userStats';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { MobileGameActionBar } from './MobileGameActionBar';
import { 
  HelpCircle, 
  Trophy, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Award, 
  RotateCcw, 
  Zap, 
  Sparkles,
  Bot as BotIcon,
  FastForward,
  Volume2,
  VolumeX,
  Sliders,
  Flame,
  Check,
  Medal,
  Users,
  Radio
} from 'lucide-react';

interface TriviaGameProps {
  room: Room;
  user: User;
  allUsers?: UserProfile[];
}

const DEFAULT_DURATION_SEC = 15;
const REVIEW_AUTO_ADVANCE_SEC = 10;

const CATEGORY_ICONS: Record<string, string> = {
  'all': '🌟',
  'Tarih': '🏛️',
  'Bilim ve Doğa': '🔬',
  'Coğrafya': '🌍',
  'Sanat ve Edebiyat': '🎨',
  'Spor': '⚽',
  'Genel Kültür ve Mantık': '💡',
  'Teknoloji ve Bilişim': '💻',
  'Görme Engelliler ve Erişilebilirlik Dünyası': '🦯'
};

function normalizeQuestions(questions: any): TriviaQuestionState[] {
  if (!questions) return [];
  if (Array.isArray(questions)) return questions;
  if (typeof questions === 'object') {
    return Object.keys(questions)
      .sort((a, b) => Number(a) - Number(b))
      .map(k => questions[k]);
  }
  return [];
}

export const TriviaGame: React.FC<TriviaGameProps> = ({ room, user, allUsers = [] }) => {
  const isHost = room.createdBy === user.uid;
  const triviaState = room.triviaState;

  // Pre-game config states (for host)
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCount, setSelectedCount] = useState<number>(10);
  const [selectedDuration, setSelectedDuration] = useState<number>(15);

  // Audio / Accessibility settings
  const [autoSpeechEnabled, setAutoSpeechEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('trivia_auto_speech');
    return saved !== null ? saved === 'true' : true;
  });

  const [remainingTime, setRemainingTime] = useState<number>(DEFAULT_DURATION_SEC);
  const [reviewCountdown, setReviewCountdown] = useState<number>(REVIEW_AUTO_ADVANCE_SEC);
  const questionHeadingRef = useRef<HTMLHeadingElement>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const reviewTimerRef = useRef<NodeJS.Timeout | null>(null);
  const botAnswerTimeoutsRef = useRef<NodeJS.Timeout[]>([]);

  const questionsList = normalizeQuestions(triviaState?.questions);
  const currentQIndex = triviaState?.currentQuestionIndex ?? 0;
  const currentQ: TriviaQuestionState | undefined = questionsList[currentQIndex];
  const myAnswer = currentQ?.playerAnswers?.[user.uid];
  const stage = triviaState?.stage ?? 'waiting';

  const toggleAutoSpeech = () => {
    const nextVal = !autoSpeechEnabled;
    setAutoSpeechEnabled(nextVal);
    localStorage.setItem('trivia_auto_speech', nextVal ? 'true' : 'false');
    triggerHaptic('light');
    soundEffects.playUiClick();
    announce(`Soruları otomatik seslendirme: ${nextVal ? 'Açık' : 'Kapalı'}`, 'polite');
  };

  // Helper: player display name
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

  // 1. Initialize Game (Host only)
  const startGame = async () => {
    if (!isHost) return;

    soundEffects.playMarkNumber();
    triggerHaptic('medium');

    const catParam = selectedCategory === 'all' ? undefined : (selectedCategory as TriviaCategory);
    const rawQuestions = getRandomQuestions(selectedCount, catParam);
    const duration = selectedDuration;

    const preparedQuestions: TriviaQuestionState[] = rawQuestions.map((q) => ({
      questionId: q.id,
      category: q.category,
      questionText: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      startedAtMs: Date.now(),
      timeLimitSeconds: duration,
      playerAnswers: {}
    }));

    // Initialize all scores to 0
    const initialScores: Record<string, number> = {};
    (room.players || []).forEach(pId => { initialScores[pId] = 0; });
    if (room.botIds) {
      room.botIds.forEach(bId => { initialScores[bId] = 0; });
    }

    const newTriviaState: TriviaState = {
      currentQuestionIndex: 0,
      totalQuestions: preparedQuestions.length,
      stage: 'question_active',
      questions: preparedQuestions,
      scores: initialScores
    };

    try {
      const roomRef = doc(db, 'rooms', room.id);
      await updateDoc(roomRef, {
        status: 'playing',
        triviaState: newTriviaState
      });
      announce(`Bilgi Yarışması başladı! Toplam ${preparedQuestions.length} soru. 1. Soru geliyor.`, 'assertive');
    } catch (err) {
      console.error("Trivia start error:", err);
    }
  };

  // 2. Host: Advance to Question Review
  const finishQuestionReview = useCallback(async () => {
    if (!isHost || !triviaState || !currentQ) return;

    soundEffects.playTurnChime();
    triggerHaptic('light');
    const roomRef = doc(db, 'rooms', room.id);
    await updateDoc(roomRef, {
      'triviaState.stage': 'question_review'
    });

    const correctLetter = ['A', 'B', 'C', 'D'][currentQ.correctIndex] || 'A';
    const correctText = currentQ.options?.[currentQ.correctIndex] ?? '';
    const explanationText = currentQ.explanation ? ` Bilgi Notu: ${currentQ.explanation}.` : '';
    announce(`Cevaplama süresi bitti! Doğru cevap: ${correctLetter} şıkkı, ${correctText}.${explanationText} 10 saniye sonra sonraki soruya geçilecek.`, 'assertive');
  }, [isHost, triviaState, currentQ, room.id]);

  // 3. Host: Next Question or Finish
  const nextQuestion = useCallback(async () => {
    if (!isHost || !triviaState) return;

    if (reviewTimerRef.current) {
      clearInterval(reviewTimerRef.current);
      reviewTimerRef.current = null;
    }

    const nextIdx = currentQIndex + 1;
    const roomRef = doc(db, 'rooms', room.id);
    const currentQuestions = normalizeQuestions(triviaState.questions);

    if (nextIdx >= triviaState.totalQuestions || nextIdx >= currentQuestions.length) {
      // Game finished, calculate winners
      let maxScore = -1;
      let winners: string[] = [];
      Object.entries(triviaState.scores || {}).forEach(([uid, val]) => {
        const score = Number(val) || 0;
        if (score > maxScore) {
          maxScore = score;
          winners = [uid];
        } else if (score === maxScore) {
          winners.push(uid);
        }
      });

      soundEffects.playTombala();
      triggerHaptic('success');
      await updateDoc(roomRef, {
        'triviaState.stage': 'game_finished',
        'triviaState.winnerIds': winners
      });
      const winnerNames = winners.map(wId => getPlayerName(wId)).join(' ve ');
      announce(`Bilgi Yarışması tamamlandı! Kazanan: ${winnerNames || 'Oyuncu'} (${maxScore >= 0 ? maxScore : 0} puan). Tebrikler!`, 'assertive');
    } else {
      // Reset start time for next question
      const updatedQuestions = [...currentQuestions];
      if (updatedQuestions[nextIdx]) {
        updatedQuestions[nextIdx] = {
          ...updatedQuestions[nextIdx],
          startedAtMs: Date.now()
        };
      }

      await updateDoc(roomRef, {
        'triviaState.currentQuestionIndex': nextIdx,
        'triviaState.stage': 'question_active',
        'triviaState.questions': updatedQuestions
      });
      announce(`Soru ${nextIdx + 1} geliyor!`, 'polite');
    }
  }, [isHost, triviaState, currentQIndex, room.id, getPlayerName]);

  // 4. Timer Loop for Question Active Phase
  useEffect(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    if (stage === 'question_active' && currentQ) {
      const qLimit = currentQ.timeLimitSeconds || DEFAULT_DURATION_SEC;
      const updateRemaining = () => {
        const elapsedSec = (Date.now() - currentQ.startedAtMs) / 1000;
        const left = Math.max(0, Math.ceil(qLimit - elapsedSec));
        setRemainingTime(left);

        // Tick sound and light vibration for last 5 seconds
        if (left <= 5 && left > 0) {
          soundEffects.playTone(880, 'sine', 0.05, 0.2);
          triggerHaptic('light');
        }

        // If time expired, Host advances to review
        if (left <= 0 && isHost) {
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          finishQuestionReview();
        }
      };

      updateRemaining();
      timerIntervalRef.current = setInterval(updateRemaining, 1000);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [stage, currentQ?.startedAtMs, currentQIndex, isHost, finishQuestionReview, currentQ]);

  // 5. Early review transition when all active players + bots have answered
  useEffect(() => {
    if (!isHost || stage !== 'question_active' || !currentQ) return;

    const totalParticipants = (room.players || []).length + (room.botIds || []).length;
    const answeredCount = Object.keys(currentQ.playerAnswers || {}).length;

    if (totalParticipants > 0 && answeredCount >= totalParticipants) {
      const timeout = setTimeout(() => {
        finishQuestionReview();
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [isHost, stage, currentQ?.playerAnswers, room.players, room.botIds, finishQuestionReview, currentQ]);

  // 6. Review Stage: 10-Second Auto Advance Countdown
  useEffect(() => {
    if (reviewTimerRef.current) clearInterval(reviewTimerRef.current);

    if (stage === 'question_review') {
      setReviewCountdown(REVIEW_AUTO_ADVANCE_SEC);

      let currentCount = REVIEW_AUTO_ADVANCE_SEC;
      reviewTimerRef.current = setInterval(() => {
        currentCount -= 1;
        setReviewCountdown(Math.max(0, currentCount));

        if (currentCount <= 0) {
          if (reviewTimerRef.current) clearInterval(reviewTimerRef.current);
          if (isHost) {
            nextQuestion();
          }
        }
      }, 1000);
    }

    return () => {
      if (reviewTimerRef.current) clearInterval(reviewTimerRef.current);
    };
  }, [stage, isHost, nextQuestion]);

  // 7. Screen Reader Announcements for Questions, Answers, and Info Notes
  useEffect(() => {
    if (stage === 'question_active' && currentQ) {
      soundEffects.playMarkNumber();
      
      setTimeout(() => {
        questionHeadingRef.current?.focus({ preventScroll: true });
      }, 100);

      const optA = currentQ.options?.[0] ?? '';
      const optB = currentQ.options?.[1] ?? '';
      const optC = currentQ.options?.[2] ?? '';
      const optD = currentQ.options?.[3] ?? '';
      const textToRead = `Soru ${currentQIndex + 1} / ${triviaState?.totalQuestions || 10}. Kategori: ${currentQ.category}. ${currentQ.questionText}. A: ${optA}, B: ${optB}, C: ${optC}, D: ${optD}.`;
      
      announce(textToRead, 'assertive', autoSpeechEnabled);
    } else if (stage === 'question_review' && currentQ) {
      const correctLetter = ['A', 'B', 'C', 'D'][currentQ.correctIndex];
      const correctText = currentQ.options?.[currentQ.correctIndex] ?? '';
      const isMyCorrect = myAnswer?.isCorrect;
      
      let reviewText = '';
      if (myAnswer !== undefined) {
        reviewText = isMyCorrect 
          ? `Tebrikler, doğru cevap verdiniz! Doğru seçenek ${correctLetter} şıkkı: ${correctText}.`
          : `Yanlış cevap! Doğru seçenek ${correctLetter} şıkkı: ${correctText}.`;
      } else {
        reviewText = `Süre doldu! Doğru seçenek ${correctLetter} şıkkı: ${correctText}.`;
      }

      if (currentQ.explanation) {
        reviewText += ` Bilgi notu ve açıklama: ${currentQ.explanation}`;
      }

      reviewText += ` Sonraki soruya ${reviewCountdown} saniye sonra geçilecek.`;
      announce(reviewText, 'assertive');
    } else if (stage === 'game_finished' && triviaState) {
      const myScore = triviaState.scores?.[user.uid] || 0;
      const isWon = (triviaState.winnerIds || []).includes(user.uid);
      recordUserGameResult(user.uid, 'Bilgi Yarisi', isWon, `trivia_${room.id}_finished`, room.name);

      const sortedScores = Object.entries(triviaState.scores || {}).sort(([, a], [, b]) => Number(b) - Number(a));
      const topWinner = sortedScores[0];
      const topScore = topWinner ? topWinner[1] : 0;
      const winnersText = (triviaState.winnerIds && triviaState.winnerIds.length > 0)
        ? triviaState.winnerIds.map(wId => getPlayerName(wId)).join(' ve ')
        : (topWinner ? getPlayerName(topWinner[0]) : 'Oyuncu');

      const finishText = `Bilgi yarışması sona erdi! Kazanan: ${winnersText} (${topScore} puan). Toplam puanınız: ${myScore}. Liderlik tablosunu inceleyebilirsiniz.`;
      announce(finishText, 'assertive');
    }
  }, [stage, currentQIndex, currentQ, triviaState?.totalQuestions, myAnswer, getPlayerName, room.id, room.name, triviaState, user.uid, reviewCountdown]);

  // 8. Player Answer Submission
  const submitAnswer = async (choiceIndex: number) => {
    if (stage !== 'question_active' || !currentQ || myAnswer !== undefined) return;

    const now = Date.now();
    const isCorrect = choiceIndex === currentQ.correctIndex;
    const qDuration = currentQ.timeLimitSeconds || DEFAULT_DURATION_SEC;
    const elapsedSec = (now - currentQ.startedAtMs) / 1000;
    
    // Base score = 100, speed bonus up to 50 points based on speed
    const speedBonus = Math.max(0, Math.round((qDuration - elapsedSec) * 3));
    const scoreGained = isCorrect ? 100 + speedBonus : 0;

    if (isCorrect) {
      soundEffects.playCinko();
      triggerHaptic('success');
    } else {
      soundEffects.playMiss();
      triggerHaptic('error');
    }

    const letter = ['A', 'B', 'C', 'D'][choiceIndex];
    announce(`${letter} şıkkını işaretlediniz.`, 'polite', false);

    try {
      const roomRef = doc(db, 'rooms', room.id);
      const updatedAnswers = {
        ...(currentQ.playerAnswers || {}),
        [user.uid]: {
          choiceIndex,
          answeredAtMs: now,
          isCorrect,
          scoreGained
        }
      };

      const updatedScores = {
        ...(triviaState?.scores || {}),
        [user.uid]: ((triviaState?.scores?.[user.uid] || 0) + scoreGained)
      };

      const currentQuestions = normalizeQuestions(triviaState?.questions);
      const updatedQuestions = [...currentQuestions];
      if (updatedQuestions[currentQIndex]) {
        updatedQuestions[currentQIndex] = {
          ...updatedQuestions[currentQIndex],
          playerAnswers: updatedAnswers
        };
      }

      await updateDoc(roomRef, {
        'triviaState.questions': updatedQuestions,
        'triviaState.scores': updatedScores
      });
    } catch (err) {
      console.error("Answer submit error:", err);
    }
  };

  // 9. Bot Simulation for Trivia
  useEffect(() => {
    if (!isHost || stage !== 'question_active' || !currentQ || !room.botIds || room.botIds.length === 0) return;

    botAnswerTimeoutsRef.current.forEach(t => clearTimeout(t));
    botAnswerTimeoutsRef.current = [];

    const qDuration = currentQ.timeLimitSeconds || DEFAULT_DURATION_SEC;

    room.botIds.forEach(botId => {
      if (currentQ.playerAnswers?.[botId] !== undefined) return;

      const delayMs = 2500 + Math.random() * 6500;
      const timeout = setTimeout(async () => {
        const willBeCorrect = Math.random() < 0.65;
        let botChoice = currentQ.correctIndex;
        if (!willBeCorrect) {
          const wrongChoices = [0, 1, 2, 3].filter(c => c !== currentQ.correctIndex);
          botChoice = wrongChoices[Math.floor(Math.random() * wrongChoices.length)];
        }

        const elapsedSec = delayMs / 1000;
        const speedBonus = willBeCorrect ? Math.max(0, Math.round((qDuration - elapsedSec) * 3)) : 0;
        const scoreGained = willBeCorrect ? 100 + speedBonus : 0;

        try {
          const roomRef = doc(db, 'rooms', room.id);
          const latestAnswers = {
            ...(currentQ.playerAnswers || {}),
            [botId]: {
              choiceIndex: botChoice,
              answeredAtMs: Date.now(),
              isCorrect: willBeCorrect,
              scoreGained
            }
          };

          const latestScores = {
            ...(triviaState?.scores || {}),
            [botId]: ((triviaState?.scores?.[botId] || 0) + scoreGained)
          };

          const currentQuestions = normalizeQuestions(triviaState?.questions);
          const updatedQuestions = [...currentQuestions];
          if (updatedQuestions[currentQIndex]) {
            updatedQuestions[currentQIndex] = {
              ...updatedQuestions[currentQIndex],
              playerAnswers: latestAnswers
            };
          }

          await updateDoc(roomRef, {
            'triviaState.questions': updatedQuestions,
            'triviaState.scores': latestScores
          });
        } catch (err) {
          console.error("Bot answer submit error:", err);
        }
      }, delayMs);

      botAnswerTimeoutsRef.current.push(timeout);
    });

    return () => {
      botAnswerTimeoutsRef.current.forEach(t => clearTimeout(t));
    };
  }, [stage, currentQ?.startedAtMs, currentQIndex, isHost, room.botIds, room.id, currentQ, triviaState?.scores, triviaState?.questions]);

  // 10. Direct Readout Action
  const handleReadQuestionAndOptions = () => {
    triggerHaptic('light');
    if (!currentQ) return;
    const optA = currentQ.options?.[0] ?? '';
    const optB = currentQ.options?.[1] ?? '';
    const optC = currentQ.options?.[2] ?? '';
    const optD = currentQ.options?.[3] ?? '';
    announce(`Kategori: ${currentQ.category}. Soru: ${currentQ.questionText}. Şıklar: A: ${optA}, B: ${optB}, C: ${optC}, D: ${optD}. Kalan süre: ${remainingTime} saniye.`, 'assertive');
  };

  // Keyboard accessibility: 1-4 or A-D
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

      const key = e.key.toLowerCase();

      if (stage === 'question_active' && myAnswer === undefined && currentQ) {
        if (key === '1' || key === 'a') {
          e.preventDefault();
          submitAnswer(0);
        } else if (key === '2' || key === 'b') {
          e.preventDefault();
          submitAnswer(1);
        } else if (key === '3' || key === 'c') {
          e.preventDefault();
          submitAnswer(2);
        } else if (key === '4' || key === 'd') {
          e.preventDefault();
          submitAnswer(3);
        }
      }

      if (key === 's') {
        e.preventDefault();
        handleReadQuestionAndOptions();
      }

      if (isHost && stage === 'question_review' && (key === 'n' || key === 'enter' || key === ' ')) {
        e.preventDefault();
        nextQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stage, myAnswer, currentQ, isHost, nextQuestion]);

  // Timer Progress Calculation
  const totalLimit = currentQ?.timeLimitSeconds || DEFAULT_DURATION_SEC;
  const progressPercent = Math.max(0, Math.min(100, (remainingTime / totalLimit) * 100));
  const timerColor = remainingTime <= 5 ? 'bg-rose-500 shadow-rose-500/50' : remainingTime <= 8 ? 'bg-amber-500 shadow-amber-500/50' : 'bg-emerald-500 shadow-emerald-500/50';

  // Stats calculation for summary
  const myTotalScore = triviaState?.scores?.[user.uid] || 0;
  const answeredQuestions = questionsList.filter(q => q.playerAnswers?.[user.uid]);
  const correctCount = answeredQuestions.filter(q => q.playerAnswers?.[user.uid]?.isCorrect).length;

  return (
    <div className="h-full flex flex-col bg-neutral-950 text-white overflow-y-auto" role="region" aria-label="Bilgi Yarışması Oyun Alanı">
      {/* Top Header & Bar */}
      <div className="p-3 sm:p-4 bg-neutral-900/90 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-2.5 sticky top-0 z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-black shadow-inner shrink-0">
            <HelpCircle size={22} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="font-extrabold text-sm sm:text-lg text-white truncate">
                Bilgi Yarışması
              </h2>
              {currentQ && (
                <span className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full border truncate ${getCategoryBadgeColor(currentQ.category as any)}`}>
                  {CATEGORY_ICONS[currentQ.category] || '💡'} {currentQ.category}
                </span>
              )}
            </div>
            <p className="text-[11px] text-neutral-400 truncate">
              Skor: <strong className="text-amber-400 font-bold">{myTotalScore} Puan</strong> • Tuşlar: 1-4 / A-D
            </p>
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* 🔊 Auto TTS Voice Toggle */}
          <button
            type="button"
            onClick={toggleAutoSpeech}
            className={`px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
              autoSpeechEnabled
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40 shadow-sm'
                : 'bg-neutral-800 text-neutral-400 border-white/10'
            }`}
            title={autoSpeechEnabled ? "Otomatik soru seslendirmesi Açık" : "Otomatik soru seslendirmesi Kapalı"}
            aria-label={`Otomatik seslendirme ${autoSpeechEnabled ? 'Açık' : 'Kapalı'}, değiştirmek için dokunun`}
          >
            {autoSpeechEnabled ? <Volume2 size={16} className="text-amber-400" /> : <VolumeX size={16} />}
            <span className="hidden sm:inline">{autoSpeechEnabled ? 'Sesli Oku: Açık' : 'Sesli: Kapalı'}</span>
          </button>

          {isHost && stage === 'waiting' && (
            <button
              onClick={startGame}
              className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-amber-500 hover:bg-amber-400 text-black flex items-center gap-1.5 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              aria-label="Bilgi Yarışmasını Başlat"
            >
              <Zap size={16} />
              <span className="hidden xs:inline sm:inline">Başlat</span>
            </button>
          )}

          {isHost && stage === 'question_review' && (
            <button
              onClick={nextQuestion}
              className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-emerald-500 hover:bg-emerald-400 text-black flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
              aria-label="Hemen Sonraki Soruya Geç"
            >
              <FastForward size={16} />
              <span>Geç ({reviewCountdown}s)</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area with Safe Bottom Padding */}
      <div className="flex-1 p-3 sm:p-6 max-w-4xl mx-auto w-full flex flex-col gap-4 sm:gap-5 pb-44 sm:pb-20">
        {/* WAITING STAGE (Lobby & Host Options) */}
        {stage === 'waiting' && (
          <div className="my-auto p-5 sm:p-8 bg-neutral-900/80 rounded-3xl border border-white/10 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-3xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto text-3xl shadow-lg shadow-amber-500/10">
                🧠
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">Bilgi Yarışması Arenası</h3>
              <p className="text-xs sm:text-sm text-neutral-300 max-w-md mx-auto leading-relaxed">
                Tarih, bilim, sanat, spor ve erişilebilirlik kategorilerinde binlerce soruyla bilginizi sınayın!
              </p>
            </div>

            {/* Host Game Settings */}
            {isHost ? (
              <div className="bg-neutral-950/80 p-4 sm:p-5 rounded-2xl border border-white/5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                  <Sliders size={16} />
                  <span>Masa Yöneticisi: Yarışma Ayarları</span>
                </div>

                {/* Touch-Friendly Category Chips */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-400 block">Soru Kategorisi</label>
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundEffects.playUiClick();
                        triggerHaptic('light');
                        setSelectedCategory('all');
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 min-h-[38px] ${
                        selectedCategory === 'all'
                          ? 'bg-amber-500 text-black border-amber-400 font-black shadow-md'
                          : 'bg-neutral-900 text-neutral-300 border-white/10 hover:bg-neutral-800'
                      }`}
                    >
                      🌟 Tüm Kategoriler (Karışık)
                    </button>
                    {TRIVIA_CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          soundEffects.playUiClick();
                          triggerHaptic('light');
                          setSelectedCategory(cat);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-1 min-h-[38px] ${
                          selectedCategory === cat
                            ? 'bg-amber-500 text-black border-amber-400 font-bold shadow-md'
                            : 'bg-neutral-900 text-neutral-400 border-white/10 hover:bg-neutral-850 hover:text-white'
                        }`}
                      >
                        <span>{CATEGORY_ICONS[cat] || '💡'}</span>
                        <span>{cat}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {/* Question Count Segmented Buttons */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-400 block">Soru Sayısı</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { count: 5, label: '5 (Hızlı)' },
                        { count: 10, label: '10 (Klasik)' },
                        { count: 15, label: '15 (Maraton)' }
                      ].map(item => (
                        <button
                          key={item.count}
                          type="button"
                          onClick={() => {
                            soundEffects.playUiClick();
                            triggerHaptic('light');
                            setSelectedCount(item.count);
                          }}
                          className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center min-h-[40px] ${
                            selectedCount === item.count
                              ? 'bg-amber-500 text-black border-amber-400 font-black shadow-md'
                              : 'bg-neutral-900 text-neutral-400 border-white/10 hover:bg-neutral-800'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Question Duration Segmented Buttons */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-400 block">Soru Başı Süre</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[10, 15, 20, 30].map(sec => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => {
                            soundEffects.playUiClick();
                            triggerHaptic('light');
                            setSelectedDuration(sec);
                          }}
                          className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all text-center min-h-[40px] ${
                            selectedDuration === sec
                              ? 'bg-amber-500 text-black border-amber-400 font-black shadow-md'
                              : 'bg-neutral-900 text-neutral-400 border-white/10 hover:bg-neutral-800'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={startGame}
                  className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-black font-black rounded-2xl text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl shadow-amber-500/20 active:scale-98 transition-all min-h-[48px]"
                >
                  <Zap size={20} />
                  <span>Yarışmayı Şimdi Başlat</span>
                </button>
              </div>
            ) : (
              <div className="p-4 bg-neutral-950/60 rounded-2xl border border-white/5 text-center text-xs sm:text-sm text-neutral-400">
                <span>Masa yöneticisi ({room.creatorName || 'Yönetici'}) yarışmayı başlatmak üzere...</span>
              </div>
            )}
          </div>
        )}

        {/* ACTIVE QUESTION OR REVIEW STAGE */}
        {(stage === 'question_active' || stage === 'question_review') && currentQ && (
          <div className="space-y-4 sm:space-y-5">
            {/* Countdown & Stage Header Card */}
            <div className="bg-neutral-900/90 p-3.5 sm:p-4 rounded-3xl border border-white/10 shadow-lg space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-neutral-400">
                    Soru <strong className="text-amber-400 text-sm sm:text-base">{currentQIndex + 1}</strong> / {triviaState?.totalQuestions || 10}
                  </span>
                  <span className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full border ${getCategoryBadgeColor(currentQ.category as any)}`}>
                    {CATEGORY_ICONS[currentQ.category] || '💡'} {currentQ.category}
                  </span>
                </div>

                {stage === 'question_active' ? (
                  <div className="flex items-center gap-1.5 bg-neutral-950 px-2.5 py-1 rounded-xl border border-white/10">
                    <Clock size={16} className={remainingTime <= 5 ? 'text-rose-400 animate-bounce' : 'text-neutral-400'} />
                    <span 
                      className={`text-sm sm:text-base font-black font-mono ${remainingTime <= 5 ? 'text-rose-400 animate-pulse' : 'text-white'}`}
                      aria-live="polite"
                      aria-label={`Kalan süre: ${remainingTime} saniye`}
                    >
                      {remainingTime}s
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                    <FastForward size={14} className="animate-bounce" />
                    <span>Sonraki soru: {reviewCountdown}s</span>
                  </div>
                )}
              </div>

              {/* Glowing Dynamic Progress Bar */}
              {stage === 'question_active' && (
                <div className="w-full h-2.5 bg-neutral-950 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className={`h-full transition-all duration-1000 ease-linear rounded-full shadow-md ${timerColor}`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              )}
            </div>

            {/* Question Text Box */}
            <div className="p-4 sm:p-7 bg-neutral-900/90 rounded-3xl border border-amber-500/30 shadow-xl relative">
              <div className="flex items-start justify-between gap-3">
                <h3 
                  ref={questionHeadingRef}
                  tabIndex={-1} 
                  className="text-base sm:text-2xl font-black text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-xl p-1 flex-1"
                >
                  {currentQ.questionText}
                </h3>
                
                {/* 🔊 Speak Question Button */}
                <button
                  type="button"
                  onClick={handleReadQuestionAndOptions}
                  className="p-3 bg-neutral-800 hover:bg-neutral-700 text-amber-400 rounded-2xl border border-white/10 shrink-0 transition-all focus:ring-2 focus:ring-amber-400 min-h-[44px] min-w-[44px] flex items-center justify-center"
                  title="Soruyu ve Şıkları Seslendir"
                  aria-label="Soruyu ve Şıkları Seslendir"
                >
                  <Volume2 size={20} />
                </button>
              </div>

              {/* Speed bonus indicator banner if user answered */}
              {myAnswer && (
                <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-950 border border-white/10 text-xs font-bold">
                  {myAnswer.isCorrect ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 size={14} /> Doğru Cevap! (+{myAnswer.scoreGained} Puan)
                    </span>
                  ) : (
                    <span className="text-rose-400 flex items-center gap-1">
                      <XCircle size={14} /> Yanlış Seçim! (0 Puan)
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* 4 Choices Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Cevap Şıkları">
              {(currentQ.options || []).map((option, idx) => {
                const letter = ['A', 'B', 'C', 'D'][idx];
                const isMyChoice = myAnswer?.choiceIndex === idx;
                const isCorrect = idx === currentQ.correctIndex;
                const isReview = stage === 'question_review';

                // Find who chose this option
                const respondents = Object.entries(currentQ.playerAnswers || {})
                  .filter(([, ans]) => ans.choiceIndex === idx)
                  .map(([uid]) => getPlayerName(uid));

                let cardStyle = 'bg-neutral-900 border-white/10 text-neutral-200 hover:border-amber-400/50 hover:bg-neutral-850';

                if (isReview) {
                  if (isCorrect) {
                    cardStyle = 'bg-emerald-950/80 border-emerald-500 text-emerald-200 ring-2 ring-emerald-500/40 font-bold';
                  } else if (isMyChoice && !isCorrect) {
                    cardStyle = 'bg-rose-950/80 border-rose-500 text-rose-200 ring-2 ring-rose-500/40';
                  } else {
                    cardStyle = 'bg-neutral-900/60 border-white/5 text-neutral-400 opacity-60';
                  }
                } else if (isMyChoice) {
                  cardStyle = 'bg-amber-500/20 border-amber-500 text-amber-300 ring-2 ring-amber-400/50 shadow-lg shadow-amber-500/10 font-bold';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => submitAnswer(idx)}
                    disabled={stage !== 'question_active' || myAnswer !== undefined}
                    className={`p-3.5 sm:p-5 rounded-3xl border flex flex-col justify-between text-left transition-all active:scale-98 ${cardStyle} focus:outline-none focus:ring-4 focus:ring-amber-400/40 min-h-[75px] sm:min-h-[85px]`}
                    aria-label={`${letter} şıkkı: ${option}. ${isMyChoice ? '(Seçtiğiniz cevap)' : ''} ${isReview && isCorrect ? '(Doğru Cevap)' : ''}`}
                  >
                    <div className="flex items-center justify-between w-full gap-2.5">
                      <div className="flex items-center gap-3">
                        <span className={`w-9 h-9 rounded-2xl font-black text-sm flex items-center justify-center shrink-0 border ${
                          isReview && isCorrect
                            ? 'bg-emerald-500 text-black border-emerald-400'
                            : isMyChoice
                            ? 'bg-amber-500 text-black border-amber-400'
                            : 'bg-neutral-800 text-white border-white/10'
                        }`}>
                          {letter}
                        </span>
                        <span className="text-sm sm:text-base font-bold leading-snug">{option}</span>
                      </div>

                      {isReview && isCorrect && <CheckCircle2 size={22} className="text-emerald-400 shrink-0" />}
                      {isReview && isMyChoice && !isCorrect && <XCircle size={22} className="text-rose-400 shrink-0" />}
                    </div>

                    {/* Show player chips who chose this answer during review */}
                    {isReview && respondents.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-neutral-400 font-medium">Cevaplayanlar:</span>
                        {respondents.map((name, rIdx) => (
                          <span 
                            key={rIdx} 
                            className="px-2 py-0.5 rounded-md bg-white/10 text-white text-[10px] font-bold"
                          >
                            {name}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Mobile Thumb-Friendly Quick Answer Console (Sticky bar for 1-thumb fast answering) */}
            {stage === 'question_active' && (
              <div 
                className="md:hidden p-2.5 bg-neutral-900/95 backdrop-blur-md rounded-2xl border border-amber-500/30 shadow-2xl space-y-1.5"
                role="region"
                aria-label="Hızlı Cevap Konsolu"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                    <Radio size={12} className="animate-pulse" /> Hızlı Cevap Butonları
                  </span>
                  <span className="text-[10px] text-neutral-400">
                    {myAnswer ? 'İşaretlendi' : 'Tek dokunuşla seç'}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {['A', 'B', 'C', 'D'].map((letter, idx) => {
                    const isSelected = myAnswer?.choiceIndex === idx;
                    return (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => submitAnswer(idx)}
                        disabled={myAnswer !== undefined}
                        className={`h-12 rounded-xl text-base font-black border transition-all flex flex-col items-center justify-center active:scale-95 ${
                          isSelected
                            ? 'bg-amber-500 text-black border-amber-400 shadow-lg'
                            : myAnswer !== undefined
                            ? 'bg-neutral-900 text-neutral-500 border-white/5 opacity-50'
                            : 'bg-neutral-800 text-white border-white/15 hover:bg-neutral-700 active:bg-amber-500 active:text-black'
                        }`}
                        aria-label={`${letter} Şıkkını Seç`}
                      >
                        <span>{letter}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Educational Explanation Box (Review Stage) */}
            {stage === 'question_review' && (
              <div className="p-4 sm:p-5 bg-neutral-900/90 rounded-3xl border border-emerald-500/30 shadow-lg space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  <Sparkles size={16} />
                  <span>Doğru Cevap & Bilgi Notu</span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed font-medium">
                  {currentQ.explanation || `Doğru cevap: ${['A', 'B', 'C', 'D'][currentQ.correctIndex]} şıkkı (${currentQ.options?.[currentQ.correctIndex]}).`}
                </p>
              </div>
            )}
          </div>
        )}

        {/* FINISHED STAGE (Podium & Final Results) */}
        {stage === 'game_finished' && triviaState && (
          <div className="p-5 sm:p-8 bg-neutral-900/90 rounded-3xl border border-amber-500/40 shadow-2xl space-y-5 text-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center mx-auto shadow-xl shadow-amber-500/20">
              <Trophy size={36} />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xl sm:text-3xl font-black text-white">Yarışma Tamamlandı!</h3>
              <p className="text-xs sm:text-sm text-neutral-300 max-w-md mx-auto">
                Tüm sorular tamamlandı. İşte yarışmanın şampiyonları ve skor tablosu:
              </p>
            </div>

            {/* Podium Display (Top 3) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {Object.entries(triviaState.scores || {})
                .sort(([, a], [, b]) => Number(b) - Number(a))
                .slice(0, 3)
                .map(([pId, score], idx) => {
                  const name = getPlayerName(pId);
                  const isMe = pId === user.uid;
                  const medalEmoji = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
                  const borderStyle = idx === 0 ? 'border-amber-500/50 bg-amber-500/10' : 'border-white/10 bg-neutral-950';

                  return (
                    <div 
                      key={pId}
                      className={`p-3.5 rounded-2xl border flex flex-col items-center gap-1 shadow-lg ${borderStyle}`}
                    >
                      <span className="text-xl sm:text-2xl">{medalEmoji}</span>
                      <span className="text-xs font-bold text-white truncate max-w-[150px]">
                        {name} {isMe ? '(Sen)' : ''}
                      </span>
                      <span className="text-base sm:text-lg font-black text-amber-400 font-mono">
                        {score} Puan
                      </span>
                    </div>
                  );
                })}
            </div>

            {/* My Stats Card */}
            <div className="p-3.5 bg-neutral-950 rounded-2xl border border-white/5 flex items-center justify-around text-center">
              <div>
                <span className="text-[11px] text-neutral-400 block">Doğru Sayınız</span>
                <span className="text-base sm:text-lg font-black text-emerald-400">{correctCount} / {triviaState.totalQuestions}</span>
              </div>
              <div className="h-7 w-px bg-white/10" />
              <div>
                <span className="text-[11px] text-neutral-400 block">Kazanılan Puan</span>
                <span className="text-base sm:text-lg font-black text-amber-400">{myTotalScore} Puan</span>
              </div>
            </div>

            {/* Host Restart Button */}
            {isHost && (
              <button
                type="button"
                onClick={startGame}
                className="px-6 py-3.5 rounded-2xl font-black bg-amber-500 hover:bg-amber-400 text-black flex items-center justify-center gap-2 mx-auto shadow-xl shadow-amber-500/20 active:scale-95 transition-all text-sm min-h-[48px]"
                aria-label="Yarışmayı Yeniden Başlat"
              >
                <RotateCcw size={18} />
                <span>Yeniden Oyna</span>
              </button>
            )}
          </div>
        )}

        {/* Live Leaderboard Strip */}
        {triviaState && (
          <div className="bg-neutral-900/60 p-3.5 sm:p-4 rounded-2xl border border-white/5 space-y-2.5" role="region" aria-label="Canlı Skor Durumu">
            <h4 className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Trophy size={14} className="text-amber-400" /> Canlı Skor Tablosu
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {Object.entries(triviaState.scores || {})
                .sort(([, a], [, b]) => Number(b) - Number(a))
                .map(([pId, score], index) => {
                  const name = getPlayerName(pId);
                  const isBot = room.botIds?.includes(pId);
                  const isMe = pId === user.uid;

                  return (
                    <div 
                      key={pId} 
                      className={`p-2 sm:p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                        isMe 
                          ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 font-bold' 
                          : 'bg-neutral-950 border-white/5 text-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="text-[11px] font-black text-amber-400">#{index + 1}</span>
                        {isBot ? <BotIcon size={12} className="text-indigo-400 shrink-0" /> : null}
                        <span className="text-xs truncate">{name}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-400 shrink-0 ml-1.5">{score}p</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      {/* Mobile / APK Dedicated Bottom Action Bar */}
      <MobileGameActionBar
        gameTitle="Bilgi Yarışı"
        isMyTurn={stage === 'question_active' && !myAnswer}
        turnNotice={
          stage === 'question_active'
            ? `Soru ${currentQIndex + 1}/${triviaState?.totalQuestions || 10} (${remainingTime}s)`
            : stage === 'question_review'
            ? 'Cevap Kontrol Ediliyor'
            : stage === 'game_finished'
            ? 'Yarışma Bitti'
            : 'Yarışma Başlatılmayı Bekliyor'
        }
        customStatus={<span>Skor: {myTotalScore} P</span>}
        onReadState={handleReadQuestionAndOptions}
        primaryAction={
          stage === 'waiting'
            ? isHost
              ? {
                  label: 'Yarışmayı Başlat',
                  onClick: startGame,
                  variant: 'success'
                }
              : undefined
            : stage === 'question_review' && isHost
            ? {
                label: `Sonraki Soru (${reviewCountdown}s)`,
                onClick: nextQuestion,
                variant: 'success'
              }
            : stage === 'game_finished' && isHost
            ? {
                label: 'Yeniden Oyna',
                onClick: startGame,
                variant: 'success'
              }
            : undefined
        }
        secondaryActions={[
          {
            id: 'read-q',
            label: 'Soruyu Oku',
            onClick: handleReadQuestionAndOptions
          },
          {
            id: 'toggle-speech',
            label: autoSpeechEnabled ? 'Sesi Kapat' : 'Sesli Oku',
            onClick: toggleAutoSpeech
          },
          {
            id: 'read-scores',
            label: 'Skorlar',
            onClick: () => {
              const scoresText = Object.entries(triviaState?.scores || {})
                .sort(([, a], [, b]) => Number(b) - Number(a))
                .map(([pId, score], i) => `${i + 1}. ${getPlayerName(pId)}: ${score} puan`)
                .join(', ');
              announce(`Canlı Skorlar: ${scoresText || 'Henüz puan yok.'}`, 'assertive');
            }
          }
        ]}
      />
    </div>
  );
};
export default TriviaGame;
