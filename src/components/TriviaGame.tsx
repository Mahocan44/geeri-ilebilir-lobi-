import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Room, TriviaState, TriviaQuestionState, UserProfile } from '../types';
import { db, doc, updateDoc, User } from '../firebase';
import { getRandomQuestions, getCategoryBadgeColor } from '../data/triviaQuestions';
import { soundEffects } from '../lib/soundEffects';
import { announce } from '../lib/announcer';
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
  FastForward
} from 'lucide-react';

interface TriviaGameProps {
  room: Room;
  user: User;
  allUsers?: UserProfile[];
}

const QUESTION_DURATION_SEC = 15;
const REVIEW_AUTO_ADVANCE_SEC = 10;
const TOTAL_QUESTIONS_COUNT = 10;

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

  const [remainingTime, setRemainingTime] = useState<number>(QUESTION_DURATION_SEC);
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

  // Get player name helper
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
    const rawQuestions = getRandomQuestions(TOTAL_QUESTIONS_COUNT);
    const preparedQuestions: TriviaQuestionState[] = rawQuestions.map((q) => ({
      questionId: q.id,
      category: q.category,
      questionText: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      startedAtMs: Date.now(),
      timeLimitSeconds: QUESTION_DURATION_SEC,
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
      announce("Bilgi Yarışması başladı! 1. Soru geliyor.", 'assertive');
    } catch (err) {
      console.error("Trivia start error:", err);
    }
  };

  // 2. Host: Advance to Question Review
  const finishQuestionReview = useCallback(async () => {
    if (!isHost || !triviaState || !currentQ) return;

    soundEffects.playTurnChime();
    const roomRef = doc(db, 'rooms', room.id);
    await updateDoc(roomRef, {
      'triviaState.stage': 'question_review'
    });

    // Announce correct answer and auto advance timer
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
  }, [isHost, triviaState, currentQIndex, room.id]);

  // 4. Timer Loop for Question Active Phase
  useEffect(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    if (stage === 'question_active' && currentQ) {
      const updateRemaining = () => {
        const elapsedSec = (Date.now() - currentQ.startedAtMs) / 1000;
        const left = Math.max(0, Math.ceil(currentQ.timeLimitSeconds - elapsedSec));
        setRemainingTime(left);

        // Tick sound for last 5 seconds
        if (left <= 5 && left > 0) {
          soundEffects.playTone(880, 'sine', 0.05, 0.2);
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
  }, [stage, currentQ?.startedAtMs, currentQIndex, isHost, finishQuestionReview]);

  // 5. Early review transition when all active players + bots have answered
  useEffect(() => {
    if (!isHost || stage !== 'question_active' || !currentQ) return;

    const totalParticipants = (room.players || []).length + (room.botIds || []).length;
    const answeredCount = Object.keys(currentQ.playerAnswers || {}).length;

    if (totalParticipants > 0 && answeredCount >= totalParticipants) {
      // Give a tiny 1-second delay so user hears click sound and sees selection
      const timeout = setTimeout(() => {
        finishQuestionReview();
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [isHost, stage, currentQ?.playerAnswers, room.players, room.botIds, finishQuestionReview]);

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
      
      // Auto-focus question heading for NVDA / screen readers without shifting viewport
      setTimeout(() => {
        questionHeadingRef.current?.focus({ preventScroll: true });
      }, 100);

      const optA = currentQ.options?.[0] ?? '';
      const optB = currentQ.options?.[1] ?? '';
      const optC = currentQ.options?.[2] ?? '';
      const optD = currentQ.options?.[3] ?? '';
      const textToRead = `Soru ${currentQIndex + 1} / ${triviaState?.totalQuestions || 10}. Kategori: ${currentQ.category}. ${currentQ.questionText}. A: ${optA}, B: ${optB}, C: ${optC}, D: ${optD}.`;
      
      announce(textToRead, 'assertive');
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
  }, [stage, currentQIndex, currentQ, triviaState?.totalQuestions, myAnswer]);

  // 8. Player Answer Submission
  const submitAnswer = async (choiceIndex: number) => {
    if (stage !== 'question_active' || !currentQ || myAnswer !== undefined) return;

    const now = Date.now();
    const isCorrect = choiceIndex === currentQ.correctIndex;
    const elapsedSec = (now - currentQ.startedAtMs) / 1000;
    
    // Base score = 100, speed bonus up to 50 points based on remaining time
    const speedBonus = Math.max(0, Math.round((QUESTION_DURATION_SEC - elapsedSec) * 3));
    const scoreGained = isCorrect ? 100 + speedBonus : 0;

    if (isCorrect) {
      soundEffects.playCinko();
    } else {
      soundEffects.playMiss();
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

    // Clear previous bot timeouts
    botAnswerTimeoutsRef.current.forEach(t => clearTimeout(t));
    botAnswerTimeoutsRef.current = [];

    room.botIds.forEach(botId => {
      if (currentQ.playerAnswers?.[botId] !== undefined) return;

      // Random response time between 2 and 9 seconds
      const delayMs = 2500 + Math.random() * 6500;
      const timeout = setTimeout(async () => {
        // Bot accuracy ~%65
        const willBeCorrect = Math.random() < 0.65;
        let botChoice = currentQ.correctIndex;
        if (!willBeCorrect) {
          const wrongChoices = [0, 1, 2, 3].filter(c => c !== currentQ.correctIndex);
          botChoice = wrongChoices[Math.floor(Math.random() * wrongChoices.length)];
        }

        const elapsedSec = delayMs / 1000;
        const speedBonus = willBeCorrect ? Math.max(0, Math.round((QUESTION_DURATION_SEC - elapsedSec) * 3)) : 0;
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
        } catch (e) {
          console.error("Bot answer submit error:", e);
        }
      }, delayMs);

      botAnswerTimeoutsRef.current.push(timeout);
    });

    return () => {
      botAnswerTimeoutsRef.current.forEach(t => clearTimeout(t));
    };
  }, [isHost, stage, currentQIndex, room.botIds, currentQ, room.id, triviaState?.scores, triviaState?.questions]);

  // 10. Accessible Keyboard Shortcuts (1, 2, 3, 4 / A, B, C, D, S, P, Space/Enter to advance)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in a text input or textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      const key = e.key.toLowerCase();

      if (stage === 'question_active' && myAnswer === undefined) {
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

      // Repeat question shortcut: S
      if (key === 's' && currentQ) {
        e.preventDefault();
        const optA = currentQ.options?.[0] ?? '';
        const optB = currentQ.options?.[1] ?? '';
        const optC = currentQ.options?.[2] ?? '';
        const optD = currentQ.options?.[3] ?? '';
        announce(`Soru ${currentQIndex + 1}: ${currentQ.questionText}. Şıklar: A: ${optA}, B: ${optB}, C: ${optC}, D: ${optD}`, 'assertive', false);
      }

      // Score check shortcut: P
      if (key === 'p' && triviaState) {
        e.preventDefault();
        const sorted = Object.entries(triviaState.scores || {}).sort(([, a], [, b]) => Number(b) - Number(a));
        const myScore = triviaState.scores?.[user.uid] || 0;
        const myRank = sorted.findIndex(([uid]) => uid === user.uid) + 1;
        const scoresSummary = sorted.map(([uid, sc], idx) => `${idx + 1}. ${getPlayerName(uid)}: ${sc} puan`).join(', ');
        announce(`Puanınız: ${myScore}${myRank > 0 ? ` (${myRank}. sıradasınız)` : ''}. Sıralama: ${scoresSummary || 'Henüz puan yok'}.`, 'assertive', false);
      }

      // Host skip review countdown shortcut: Space / Enter / N
      if (isHost && stage === 'question_review' && (key === 'n' || key === 'enter' || key === ' ')) {
        e.preventDefault();
        nextQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stage, myAnswer, currentQ, triviaState, user.uid, isHost, nextQuestion]);

  return (
    <div className="h-full flex flex-col bg-neutral-900 text-white overflow-y-auto" role="region" aria-label="Bilgi Yarışması Oyun Alanı">
      {/* Top Header & Bar */}
      <div className="p-4 bg-neutral-800/80 backdrop-blur-md border-b border-white/10 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold">
            <HelpCircle size={22} />
          </div>
          <div>
            <h2 className="font-bold text-lg text-white flex items-center gap-2">
              Bilgi Yarışması Düellosu
              {currentQ && (
                <span className={`text-xs px-2.5 py-0.5 rounded-full border ${getCategoryBadgeColor(currentQ.category as any)}`}>
                  {currentQ.category}
                </span>
              )}
            </h2>
            <p className="text-xs text-neutral-400">
              Klavye: 1-4 veya A-D ile cevapla • S: Soruyu tekrar oku • P: Puan durumu
            </p>
          </div>
        </div>

        {/* Controls & Screen Reader Information */}
        <div className="flex items-center gap-2">
          {isHost && stage === 'waiting' && (
            <button
              onClick={startGame}
              className="px-5 py-2 rounded-xl text-sm font-bold bg-amber-500 hover:bg-amber-400 text-black flex items-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              aria-label="Bilgi Yarışmasını Başlat"
            >
              <Zap size={16} />
              Yarışmayı Başlat
            </button>
          )}

          {isHost && stage === 'question_review' && (
            <button
              onClick={nextQuestion}
              className="px-5 py-2 rounded-xl text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-black flex items-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
              aria-label="Hemen Sonraki Soruya Geç (Beklemeden)"
            >
              <FastForward size={16} />
              Hemen Geç ({reviewCountdown}s)
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-4 md:p-6 max-w-5xl mx-auto w-full flex flex-col gap-6">
        {/* Waiting State */}
        {stage === 'waiting' && (
          <div className="my-auto text-center p-8 bg-neutral-800/40 rounded-3xl border border-white/5 space-y-4">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto text-2xl">
              🧠
            </div>
            <h3 className="text-xl font-bold text-white">Yarışma Başlamak Üzere</h3>
            <p className="text-sm text-neutral-300 max-w-md mx-auto leading-relaxed">
              {isHost 
                ? 'Tüm oyuncular ve botlar hazır olduğunda "Yarışmayı Başlat" butonuna tıklayabilirsiniz. Her soru 15 saniye sürer ve cevaplandıktan 10 saniye sonra otomatik olarak diğer soruya geçer.' 
                : 'Masa yöneticisinin yarışmayı başlatması bekleniyor...'}
            </p>
          </div>
        )}

        {/* Active Question or Review Stage */}
        {(stage === 'question_active' || stage === 'question_review') && currentQ && (
          <div className="space-y-6">
            {/* Progress, Countdown & Review Status */}
            <div className="flex items-center justify-between gap-4 bg-neutral-800/60 p-3.5 rounded-2xl border border-white/5">
              <span className="text-sm font-semibold text-neutral-300">
                Soru <strong className="text-amber-400">{currentQIndex + 1}</strong> / {triviaState?.totalQuestions}
              </span>
              
              {stage === 'question_active' ? (
                <div className="flex items-center gap-2">
                  <Clock size={18} className={remainingTime <= 5 ? 'text-red-400 animate-pulse' : 'text-neutral-400'} />
                  <span 
                    className={`text-lg font-black font-mono ${remainingTime <= 5 ? 'text-red-400 animate-pulse' : 'text-white'}`}
                    aria-live="polite"
                    aria-label={`Kalan süre: ${remainingTime} saniye`}
                  >
                    {remainingTime}s
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-emerald-500/10 px-3 py-1 rounded-xl border border-emerald-500/30 text-emerald-400 text-xs font-bold" aria-live="polite">
                  <FastForward size={14} className="animate-bounce" />
                  <span>Sonraki soruya {reviewCountdown}s içinde geçiliyor...</span>
                </div>
              )}
            </div>

            {/* Question Text Heading */}
            <div className="p-6 md:p-8 bg-neutral-800/90 rounded-3xl border border-amber-500/20 shadow-xl space-y-4">
              <h3 
                ref={questionHeadingRef}
                tabIndex={-1} 
                className="text-xl md:text-2xl font-extrabold text-white leading-snug focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-xl p-1"
              >
                {currentQ.questionText}
              </h3>
            </div>

            {/* 4 Choices Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" role="radiogroup" aria-label="Cevap Şıkları">
              {(currentQ.options || []).map((option, idx) => {
                const letter = ['A', 'B', 'C', 'D'][idx];
                const isMyChoice = myAnswer?.choiceIndex === idx;
                const isCorrect = idx === currentQ.correctIndex;
                const isReview = stage === 'question_review';

                let buttonStyle = 'bg-neutral-800/80 hover:bg-neutral-750 border-white/10 text-neutral-200';

                if (isReview) {
                  if (isCorrect) {
                    buttonStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold';
                  } else if (isMyChoice && !isCorrect) {
                    buttonStyle = 'bg-red-500/20 border-red-500 text-red-300';
                  }
                } else if (isMyChoice) {
                  buttonStyle = 'bg-amber-500/20 border-amber-500 text-amber-300 ring-2 ring-amber-400/50';
                }

                return (
                  <button
                    key={idx}
                    onClick={() => submitAnswer(idx)}
                    disabled={stage !== 'question_active' || myAnswer !== undefined}
                    className={`p-5 rounded-2xl border flex items-center justify-between text-left transition-all active:scale-98 ${buttonStyle} focus:outline-none focus:ring-4 focus:ring-amber-400/40`}
                    aria-label={`${letter} şıkkı: ${option}. ${isMyChoice ? '(Seçtiğiniz cevap)' : ''} ${isReview && isCorrect ? '(Doğru Cevap)' : ''}`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="w-9 h-9 rounded-xl bg-white/10 font-black text-sm flex items-center justify-center">
                        {letter}
                      </span>
                      <span className="text-base font-semibold">{option}</span>
                    </div>

                    {isReview && isCorrect && <CheckCircle2 size={22} className="text-emerald-400 shrink-0" />}
                    {isReview && isMyChoice && !isCorrect && <XCircle size={22} className="text-red-400 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Explanation box after review */}
            {stage === 'question_review' && currentQ.explanation && (
              <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl space-y-1" role="note" aria-label="Bilgi Notu">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Award size={16} /> Açıklama & Bilgi Notu:
                </span>
                <p className="text-sm text-neutral-200 leading-relaxed">{currentQ.explanation}</p>
              </div>
            )}
          </div>
        )}

        {/* Finished State */}
        {stage === 'game_finished' && (
          <div className="text-center p-8 bg-neutral-800/80 rounded-3xl border border-amber-500/30 space-y-6">
            <div className="w-20 h-20 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center mx-auto">
              <Trophy size={40} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">Yarışma Tamamlandı!</h3>
              {triviaState.winnerIds && triviaState.winnerIds.length > 0 && (
                <div className="mt-2 text-base font-bold text-amber-400">
                  🏆 Kazanan: {(triviaState.winnerIds || []).map(wId => getPlayerName(wId)).join(' ve ')} ({triviaState.scores?.[triviaState.winnerIds[0]] || 0} Puan)
                </div>
              )}
              <p className="text-sm text-neutral-300 mt-1">
                Tüm soruları tamamladınız. İşte nihai skor tablosu:
              </p>
            </div>

            {isHost && (
              <button
                onClick={startGame}
                className="px-6 py-3 rounded-2xl font-bold bg-amber-500 hover:bg-amber-400 text-black flex items-center gap-2 mx-auto shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
                aria-label="Yarışmayı Yeniden Başlat"
              >
                <RotateCcw size={18} /> Yeniden Oyna
              </button>
            )}
          </div>
        )}

        {/* Live Leaderboard / Scores */}
        {triviaState && (
          <div className="bg-neutral-800/50 p-4 rounded-2xl border border-white/5 space-y-3" role="region" aria-label="Skor Tablosu">
            <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <Trophy size={14} className="text-amber-400" /> Canlı Skor Durumu
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {Object.entries(triviaState.scores || {})
                .sort(([, a], [, b]) => Number(b) - Number(a))
                .map(([pId, score], index) => {
                  const name = getPlayerName(pId);
                  const isBot = room.botIds?.includes(pId);
                  const isMe = pId === user.uid;
                  return (
                    <div 
                      key={pId} 
                      className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                        isMe 
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' 
                          : 'bg-neutral-900/60 border-white/5 text-slate-200'
                      }`}
                      aria-label={`${index + 1}. sıra: ${name}, ${score} puan`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-xs font-bold text-amber-400">#{index + 1}</span>
                        {isBot ? <BotIcon size={14} className="text-indigo-400 shrink-0" /> : null}
                        <span className="text-xs font-medium truncate">{name}</span>
                      </div>
                      <span className="text-xs font-bold text-emerald-400 ml-2 shrink-0">{score}p</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      {/* Mobile / APK Dedicated Bottom Action Dock */}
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
        customStatus={<span>Skorunuz: {triviaState?.scores?.[user.uid] || 0} Puan</span>}
        onReadState={() => {
          if (currentQ && stage === 'question_active') {
            const optA = currentQ.options?.[0] ?? '';
            const optB = currentQ.options?.[1] ?? '';
            const optC = currentQ.options?.[2] ?? '';
            const optD = currentQ.options?.[3] ?? '';
            announce(`Soru: ${currentQ.questionText}. Şıklar: A: ${optA}, B: ${optB}, C: ${optC}, D: ${optD}. Kalan süre: ${remainingTime} saniye.`, 'assertive');
          } else {
            announce(`Mevcut skorunuz: ${triviaState?.scores?.[user.uid] || 0} puan.`, 'assertive');
          }
        }}
        primaryAction={
          stage === 'waiting'
            ? isHost
              ? {
                  label: 'Yarışmayı Başlat',
                  onClick: startGame,
                  variant: 'success'
                }
              : undefined
            : stage === 'game_finished' && isHost
            ? {
                label: 'Yeniden Başlat',
                onClick: startGame,
                variant: 'success'
              }
            : undefined
        }
        secondaryActions={[
          {
            id: 'read-q',
            label: 'Soruyu Oku',
            onClick: () => {
              if (currentQ) {
                announce(`Soru: ${currentQ.questionText}`, 'assertive');
              }
            }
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
