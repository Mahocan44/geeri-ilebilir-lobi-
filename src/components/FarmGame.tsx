import React, { useState, useEffect, useRef, useCallback } from 'react';
import { db } from '../firebase';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { 
  Room, 
  UserProfile, 
  FarmState, 
  FarmPlayerState, 
  FarmSeason, 
  FarmWeather, 
  CropType, 
  FarmPlot 
} from '../types';
import { 
  Sprout, 
  Coins, 
  Sun, 
  CloudRain, 
  Wind, 
  Sparkles, 
  Trophy, 
  Volume2, 
  VolumeX, 
  HelpCircle, 
  Play, 
  CheckCircle, 
  ShieldCheck, 
  ShoppingBag, 
  Calendar, 
  User as UserIcon, 
  Bot as BotIcon, 
  UserPlus, 
  UserMinus, 
  Store,
  Droplets,
  ArrowRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { announce, speak } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';
import { recordUserGameResult } from '../lib/userStats';
import { triggerHaptic } from '../lib/mobileApkUtils';
import { MobileGameActionBar } from './MobileGameActionBar';
import { 
  CROPS_CATALOG, 
  ANIMAL_INFO, 
  UPGRADES_INFO, 
  getSeasonName, 
  getWeatherName, 
  calculateBaseMarketPrices, 
  createInitialFarmPlots 
} from '../lib/farmData';
import { requestBotAIComment, speakAsBot } from '../lib/botAiService';

interface FarmGameProps {
  room: Room;
  user: any;
  allUsers?: UserProfile[];
}

export const FarmGame: React.FC<FarmGameProps> = ({ room, user, allUsers = [] }) => {
  const isHost = room.createdBy === user.uid;
  const state = room.farmState;

  const [ttsActive, setTtsActive] = useState<boolean>(true);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [selectedPlotIndex, setSelectedPlotIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'tarla' | 'hayvanlar' | 'pazar' | 'gelistirmeler' | 'skor'>('tarla');
  const [isProcessingAction, setIsProcessingAction] = useState<boolean>(false);

  const stateRef = useRef<FarmState | undefined>(state);
  stateRef.current = state;
  const isBotExecutingRef = useRef<boolean>(false);

  const prevActivePlayerRef = useRef<string | null>(null);
  const prevPhaseRef = useRef<string | null>(null);
  const prevLogsRef = useRef<string[] | null>(null);
  const prevTurnRef = useRef<number | null>(null);
  const audioContextUnlocked = useRef<boolean>(false);
  const lastFocusedElementIdRef = useRef<string | null>(null);

  // Focus preservation helper to prevent screen reader / keyboard focus shifts
  const preserveFocus = useCallback((targetId?: string) => {
    const idToFocus = targetId || lastFocusedElementIdRef.current;
    if (!idToFocus) return;
    
    // Request animation frame to ensure DOM is updated after Firestore / React state sync
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = document.getElementById(idToFocus);
        if (el) {
          el.focus({ preventScroll: true });
        } else {
          // If the specific action button was unmounted (e.g., harvest button after harvest),
          // focus the parent plot card or fallback container so focus is never lost to body
          if (idToFocus.startsWith('plot-action-') || idToFocus.startsWith('plant-seed-')) {
            const plotCard = document.getElementById(`plot-card-${selectedPlotIndex}`);
            if (plotCard) {
              plotCard.focus({ preventScroll: true });
            }
          }
        }
      }, 50);
    });
  }, [selectedPlotIndex]);

  // Safe voice & screen reader speech handler
  const playSpeech = useCallback((text: string, priority: boolean = false) => {
    if (!text || !text.trim()) return;
    if (ttsActive) {
      announce(text, priority ? 'assertive' : 'polite');
    }
  }, [ttsActive]);

  // Voice toggle
  const toggleTts = () => {
    setTtsActive(prev => {
      const nextVal = !prev;
      if (nextVal) {
        announce('Sesli anlatım açıldı');
      } else {
        announce('Sesli anlatım kapatıldı');
      }
      return nextVal;
    });
  };

  // Sound unlock helper
  const handleUserGesture = () => {
    if (!audioContextUnlocked.current) {
      audioContextUnlocked.current = true;
      soundEffects.unlock();
    }
  };

  // Get active player object
  const activePlayer = state?.activePlayerId && state.players ? state.players[state.activePlayerId] : null;
  const myPlayer = state?.players && user?.uid ? state.players[user.uid] : null;
  const isMyTurn = state?.phase === 'turn_action' && state.activePlayerId === user?.uid;

  // Bot Auto-Play Turn Logic & Stuck Turn Watchdog
  useEffect(() => {
    if (!isHost || !state || state.phase !== 'turn_action' || !state.activePlayerId) return;

    const currentPlayer = state.players?.[state.activePlayerId];
    if (!currentPlayer || !currentPlayer.isBot) return;

    const botId = state.activePlayerId;
    const botName = currentPlayer.displayName || 'Bot';

    const timer = setTimeout(async () => {
      const latestState = stateRef.current;
      if (!latestState || latestState.activePlayerId !== botId || latestState.phase !== 'turn_action') return;
      if (isBotExecutingRef.current) return;

      try {
        isBotExecutingRef.current = true;
        await executeBotFarmTurn(botId, botName, room.id, latestState);
      } catch (err) {
        console.error('Error executing bot farm turn, forcing fallback turn advance:', err);
        // Safety Fallback: Never leave game stuck on a bot
        try {
          const fallbackLogs = [...(latestState.logs || []), `⏩ ${botName} sırasını tamamladı.`];
          await finishPlayerTurn(room.id, latestState, latestState.players, fallbackLogs, `${botName} pas geçti.`);
        } catch (fbErr) {
          console.error('Fallback turn advance failed:', fbErr);
        }
      } finally {
        isBotExecutingRef.current = false;
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [isHost, state?.phase, state?.activePlayerId, state?.currentTurn, room.id]);

  // Handle Game Phase & Turn Voice Announcements
  useEffect(() => {
    if (!state) return;

    // Log announcements & Live accessibility broadcasting
    if (state.logs && state.logs.length > 0) {
      const prevLogs = prevLogsRef.current || [];
      if (state.logs.length > prevLogs.length) {
        const newLogs = state.logs.slice(prevLogs.length);
        // Her yeni hamleyi sırayla sesli anlatım ve ekran okuyucuya duyur
        newLogs.forEach((log) => {
          // Temiz metin (emojileri hafiflet veya doğrudan oku)
          playSpeech(log, false);
        });
      }
      prevLogsRef.current = state.logs;
    }

    // Turn change & season announcements
    if (state.phase === 'turn_action' && state.activePlayerId) {
      const activeP = state.players[state.activePlayerId];
      if (prevActivePlayerRef.current !== state.activePlayerId) {
        prevActivePlayerRef.current = state.activePlayerId;
        if (state.activePlayerId === user?.uid) {
          soundEffects.playRoosterCrow();
          playSpeech(`Sıra sende! Tur ${state.currentTurn}/${state.maxTurns}, Mevsim: ${getSeasonName(state.season)}, Hava: ${getWeatherName(state.weather)}. Kasandaki altın: ${activeP?.gold || 0}`, true);
        } else if (activeP) {
          playSpeech(`Sıra ${activeP.displayName} adlı oyuncuda.`);
        }
      }
    }

    // Season change sound
    if (state.currentTurn !== prevTurnRef.current) {
      prevTurnRef.current = state.currentTurn;
      if (state.phase === 'turn_action') {
        soundEffects.playRoosterCrow();
      }
    }

    // Winner announcement
    if (state.phase === 'game_finished' && prevPhaseRef.current !== 'game_finished') {
      prevPhaseRef.current = 'game_finished';
      soundEffects.playKingdomVictory();
      
      const winnerName = state.winnerName || 'Kazanan Çiftçi';
      const winnerScore = state.winnerScore || 0;
      const isWinner = state.winnerId === user?.uid;

      if (isWinner) {
        playSpeech(`Tebrikler! ${winnerScore} toplam çiftlik servetiyle Bereketli Çiftlik Şampiyonu oldun!`, true);
      } else {
        playSpeech(`Oyun bitti! ${winnerName}, ${winnerScore} çiftlik servetiyle oyunu kazandı.`, true);
      }

      // Record user stats once for the logged-in user
      if (user?.uid) {
        recordUserGameResult(user.uid, 'Bereketli Ciftlik', isWinner, room.id, room.name || 'Bereketli Çiftlik Odası');
      }
    } else {
      prevPhaseRef.current = state.phase;
    }
  }, [state, user?.uid, playSpeech, room.id, room.name]);

  // --- BOT ACTIONS ENGINE (GELİŞMİŞ AKILLI STRATEJİ MOTORU) ---
  const executeBotFarmTurn = async (botId: string, botName: string, roomId: string, currentState: FarmState) => {
    const rawBot = currentState.players?.[botId];
    if (!rawBot) {
      console.warn('Bot data not found for', botId);
      const fallbackLogs = [...(currentState.logs || []), `⏩ ${botName} sırasını tamamladı.`];
      await finishPlayerTurn(roomId, currentState, currentState.players, fallbackLogs, `${botName} işlerini bitirdi.`);
      return;
    }

    // Defensive initialization of bot data to prevent any runtime exceptions
    const bot: FarmPlayerState = {
      id: botId,
      displayName: botName,
      gold: typeof rawBot.gold === 'number' ? rawBot.gold : 60,
      plots: Array.isArray(rawBot.plots) && rawBot.plots.length > 0 
        ? rawBot.plots.map(p => ({ ...p })) 
        : createInitialFarmPlots(),
      animals: {
        tavuk: rawBot.animals?.tavuk ?? 0,
        koyun: rawBot.animals?.koyun ?? 0,
        inek: rawBot.animals?.inek ?? 0
      },
      inventory: {
        bugday: rawBot.inventory?.bugday ?? 0,
        misir: rawBot.inventory?.misir ?? 0,
        cilek: rawBot.inventory?.cilek ?? 0,
        balkabagi: rawBot.inventory?.balkabagi ?? 0,
        yumurta: rawBot.inventory?.yumurta ?? 0,
        yun: rawBot.inventory?.yun ?? 0,
        sut: rawBot.inventory?.sut ?? 0
      },
      hasDog: !!rawBot.hasDog,
      hasScarecrow: !!rawBot.hasScarecrow,
      fertilizerBags: rawBot.fertilizerBags ?? 0,
      isBot: true
    };

    const logs = [...(currentState.logs || [])];
    const prices = currentState.marketPrices || calculateBaseMarketPrices(currentState.season || 'ilkbahar');
    const isRaining = currentState.weather === 'yagmurlu';

    // 1. ADIM: HASAT (Olgunlaşmış ve hasada hazır tarlaları topla)
    let harvestedCrops: string[] = [];
    bot.plots = bot.plots.map((p, idx) => {
      if (p.isHarvestReady && p.crop) {
        const yieldAmount = currentState.weather === 'bereket' ? 2 : 1;
        bot.inventory[p.crop] = (bot.inventory[p.crop] || 0) + yieldAmount;
        harvestedCrops.push(`${idx + 1}. parselden ${CROPS_CATALOG[p.crop]?.name || p.crop}`);
        const emptyPlot: FarmPlot = { 
          id: p.id || `plot-${idx + 1}`, 
          crop: null, 
          stage: 0, 
          isWatered: false, 
          isFertilized: false, 
          isHarvestReady: false,
          plantedTurn: 0
        };
        return emptyPlot;
      }
      return p;
    });

    if (harvestedCrops.length > 0) {
      logs.push(`🌾 ${botName}, ${harvestedCrops.join(', ')} hasat etti ve ambara ekledi.`);
    }

    // 2. ADIM: SULAMA (Ekili ama henüz sulanmamış tarlaları sula)
    let wateredPlotsCount = 0;
    if (!isRaining) {
      bot.plots = bot.plots.map(p => {
        if (p.crop && !p.isWatered && !p.isHarvestReady) {
          wateredPlotsCount++;
          return { ...p, isWatered: true };
        }
        return p;
      });
      if (wateredPlotsCount > 0) {
        logs.push(`💧 ${botName}, tarlasındaki ${wateredPlotsCount} parsel ekinini suladı.`);
      }
    }

    // 3. ADIM: AKILLI PAZAR SATIŞI (Ambardaki ürünleri piyasaya satarak altın kazan)
    let goldGained = 0;
    const soldItemsSummary: string[] = [];
    (Object.keys(bot.inventory) as (keyof typeof bot.inventory)[]).forEach(item => {
      const count = bot.inventory[item] || 0;
      if (count > 0) {
        const itemPrice = prices[item] || 10;
        // Satış kararı: Fiyat yüksekse, altın azsa veya son turlardaysak sat
        const isFavorablePrice = itemPrice >= 14;
        const needsCash = bot.gold < 35;
        const isLateGame = currentState.currentTurn >= 8;

        if (isFavorablePrice || needsCash || isLateGame) {
          const revenue = count * itemPrice;
          goldGained += revenue;
          bot.inventory[item] = 0;
          soldItemsSummary.push(`${count} adet ${item} (+${revenue} Altın)`);
        }
      }
    });

    if (goldGained > 0) {
      bot.gold += goldGained;
      logs.push(`💰 ${botName}, pazarda mahsullerini sattı: ${soldItemsSummary.join(', ')}.`);
    }

    // 4. ADIM: GÜBRELEME (Gerekiyorsa ve bütçe uygunsa gübreleme yap)
    if (bot.gold >= UPGRADES_INFO.fertilizer.cost + 25 || bot.fertilizerBags > 0) {
      let fertilizedCount = 0;
      bot.plots = bot.plots.map(p => {
        if (p.crop && !p.isFertilized && !p.isHarvestReady && fertilizedCount === 0) {
          const isPlantedThisTurn = p.plantedTurn === currentState.currentTurn;
          const nextStage = p.stage + 1;
          const cropInfo = CROPS_CATALOG[p.crop];
          const isReady = !isPlantedThisTurn && cropInfo && (nextStage >= cropInfo.growthTurns);
          fertilizedCount++;
          if (bot.fertilizerBags > 0) {
            bot.fertilizerBags -= 1;
          } else {
            bot.gold -= UPGRADES_INFO.fertilizer.cost;
          }
          return {
            ...p,
            isFertilized: true,
            stage: nextStage,
            isHarvestReady: isReady
          };
        }
        return p;
      });
      if (fertilizedCount > 0) {
        logs.push(`✨ ${botName}, ekinlerini hızlandırmak için tarlasını gübreledi.`);
      }
    }

    // 5. ADIM: MEVSİMSEL VE STRATEJİK TOHUM EKME
    const emptyPlots = bot.plots.filter(p => !p.crop);
    if (emptyPlots.length > 0) {
      let plantedSummary: string[] = [];
      const remainingTurns = currentState.maxTurns - currentState.currentTurn;

      bot.plots = bot.plots.map((p, pIdx) => {
        if (!p.crop) {
          // Mevsim & Büyüme süresi optimizasyonu
          let preferredCrop: CropType = 'bugday';

          if (currentState.season === 'sonbahar' && remainingTurns >= 3 && bot.gold >= CROPS_CATALOG.balkabagi.seedCost) {
            preferredCrop = 'balkabagi';
          } else if (currentState.season === 'ilkbahar' && remainingTurns >= 2 && bot.gold >= CROPS_CATALOG.cilek.seedCost) {
            preferredCrop = 'cilek';
          } else if (currentState.season === 'yaz' && remainingTurns >= 2 && bot.gold >= CROPS_CATALOG.misir.seedCost) {
            preferredCrop = 'misir';
          } else if (bot.gold >= CROPS_CATALOG.bugday.seedCost && remainingTurns >= 1) {
            preferredCrop = 'bugday';
          } else {
            return p;
          }

          const cropInfo = CROPS_CATALOG[preferredCrop];
          if (bot.gold >= cropInfo.seedCost) {
            bot.gold -= cropInfo.seedCost;
            plantedSummary.push(`${pIdx + 1}. parsele ${cropInfo.name}`);
            return {
              id: p.id || `plot-${pIdx + 1}`,
              crop: preferredCrop,
              stage: 0,
              isWatered: isRaining, // Yağmurluysa ekilir ekilmez sulanmış sayılır
              isFertilized: false,
              isHarvestReady: false,
              plantedTurn: currentState.currentTurn
            };
          }
        }
        return p;
      });

      if (plantedSummary.length > 0) {
        logs.push(`🌱 ${botName}, ${plantedSummary.join(', ')} ekti.`);
      }
    }

    // 6. ADIM: YATIRIM & SAVUNMA (Tavuk, Koyun, İnek veya Çoban Köpeği)
    if (!bot.hasDog && (bot.animals.tavuk > 0 || bot.animals.koyun > 0) && bot.gold >= UPGRADES_INFO.dog.cost) {
      bot.gold -= UPGRADES_INFO.dog.cost;
      bot.hasDog = true;
      logs.push(`🐕 ${botName}, gece tilkilerinden korunmak için Sadık Çoban Köpeği sahiplendi!`);
    } else if (bot.gold >= ANIMAL_INFO.inek.cost && bot.animals.inek < 2 && currentState.currentTurn <= 9) {
      bot.gold -= ANIMAL_INFO.inek.cost;
      bot.animals.inek += 1;
      logs.push(`🐄 ${botName}, düzenli süt geliri için çiftliğine bir Süt İneği aldı.`);
    } else if (bot.gold >= ANIMAL_INFO.koyun.cost && bot.animals.koyun < 2 && currentState.currentTurn <= 9) {
      bot.gold -= ANIMAL_INFO.koyun.cost;
      bot.animals.koyun += 1;
      logs.push(`🐑 ${botName}, yün üretimi için bir Koyun satın aldı.`);
    } else if (bot.gold >= ANIMAL_INFO.tavuk.cost && bot.animals.tavuk < 3 && currentState.currentTurn <= 10) {
      bot.gold -= ANIMAL_INFO.tavuk.cost;
      bot.animals.tavuk += 1;
      logs.push(`🐔 ${botName}, kümesine yumurta üretimi için bir Tavuk kattı.`);
    }

    // 7. ADIM: Turu tamamla ve sıradaki oyuncuya geçir
    const botActionNarrative = `${botName} tarlasını düzenledi, hamlelerini tamamladı.`;
    const updatedPlayers = { ...currentState.players, [botId]: bot };
    await finishPlayerTurn(roomId, currentState, updatedPlayers, logs, botActionNarrative);

    // AI Bot Esprili Yorum İstemi
    try {
      requestBotAIComment({
        botName: botName,
        gameType: 'Bereketli Çiftlik',
        situation: `Tur: ${currentState.currentTurn}/${currentState.maxTurns}, Mevsim: ${getSeasonName(currentState.season)}, Kasa: ${bot.gold} altın, Hayvanlar: ${bot.animals.tavuk} tavuk, ${bot.animals.inek} inek.`,
        activePlayerName: botName
      }).then(comment => {
        if (comment) speakAsBot(botName, comment);
      });
    } catch (e) {}
  };

  // --- OYUNCU HAMLELERİ ---

  // 1. Tohum Ekme
  const handlePlantCrop = async (plotIndex: number, cropType: CropType) => {
    if (!isMyTurn || !state || !myPlayer || isProcessingAction) return;
    const cropInfo = CROPS_CATALOG[cropType];
    if (myPlayer.gold < cropInfo.seedCost) {
      playSpeech('Yeterli altının yok!', true);
      return;
    }

    const currentPlot = myPlayer.plots[plotIndex];
    if (currentPlot && currentPlot.crop) {
      playSpeech('Bu parselde zaten ekin var!', true);
      return;
    }

    setSelectedPlotIndex(plotIndex);
    lastFocusedElementIdRef.current = `plot-card-${plotIndex}`;
    setIsProcessingAction(true);
    handleUserGesture();
    soundEffects.playPlantSeed();

    try {
      const updatedPlots = [...myPlayer.plots];
      // Tohum ilk ekildiğinde evresi 0'dır, hasada hazır DEĞİLDİR.
      // Sulanmış veya gübrelenmiş olsa bile ekildiği turda hasat edilemez; en erken takip eden turda toplanabilir.
      updatedPlots[plotIndex] = {
        id: updatedPlots[plotIndex].id,
        crop: cropType,
        stage: 0,
        isWatered: state.weather === 'yagmurlu',
        isFertilized: false,
        isHarvestReady: false,
        plantedTurn: state.currentTurn
      };

      const updatedMyPlayer: FarmPlayerState = {
        ...myPlayer,
        gold: myPlayer.gold - cropInfo.seedCost,
        plots: updatedPlots
      };

      const logs = [...state.logs, `🌱 ${myPlayer.displayName}, ${plotIndex + 1}. parsele ${cropInfo.name} ekti (-${cropInfo.seedCost} Altın).`];

      await updateDoc(doc(db, 'rooms', room.id), {
        'farmState.players': {
          ...state.players,
          [user.uid]: updatedMyPlayer
        },
        'farmState.logs': logs
      });

      playSpeech(`${plotIndex + 1}. parsele ${cropInfo.name} ekildi. Sulamayı unutma! Tur sonunda büyüyecektir.`);
    } catch (err) {
      console.error('Plant crop error:', err);
    } finally {
      setIsProcessingAction(false);
      preserveFocus(`plot-card-${plotIndex}`);
    }
  };

  // 2. Tarla Sulama
  const handleWaterPlot = async (plotIndex: number) => {
    if (!isMyTurn || !state || !myPlayer || isProcessingAction) return;
    const plot = myPlayer.plots[plotIndex];
    if (!plot.crop) {
      playSpeech('Bu parselde ekili ürün yok.', true);
      return;
    }
    if (plot.isWatered) {
      playSpeech('Bu tarla zaten sulandı.', true);
      return;
    }

    setSelectedPlotIndex(plotIndex);
    lastFocusedElementIdRef.current = `plot-card-${plotIndex}`;
    setIsProcessingAction(true);
    handleUserGesture();
    soundEffects.playWaterCrop();

    try {
      const updatedPlots = [...myPlayer.plots];
      updatedPlots[plotIndex] = {
        ...plot,
        isWatered: true
      };

      const updatedMyPlayer: FarmPlayerState = {
        ...myPlayer,
        plots: updatedPlots
      };

      const logs = [...state.logs, `💧 ${myPlayer.displayName}, ${plotIndex + 1}. parseldeki ${CROPS_CATALOG[plot.crop].name} ekinini suladı.`];

      await updateDoc(doc(db, 'rooms', room.id), {
        'farmState.players': {
          ...state.players,
          [user.uid]: updatedMyPlayer
        },
        'farmState.logs': logs
      });

      playSpeech(`${plotIndex + 1}. parsel sulandı. Tur geçişinde ekinin büyüyecektir.`);
    } catch (err) {
      console.error('Water plot error:', err);
    } finally {
      setIsProcessingAction(false);
      preserveFocus(`plot-card-${plotIndex}`);
    }
  };

  // 3. Gübreleme (Toprağı besler ve büyüme hızlandırır; ancak aynı turda ekilen ürün hemen toplanmaz, tur geçişinde hasada hazır hale gelir)
  const handleFertilizePlot = async (plotIndex: number) => {
    if (!isMyTurn || !state || !myPlayer || isProcessingAction) return;
    const plot = myPlayer.plots[plotIndex];
    if (!plot.crop) {
      playSpeech('Bu parselde ekin yok.', true);
      return;
    }
    if (plot.isFertilized) {
      playSpeech('Bu tarla zaten gübrelendi.', true);
      return;
    }
    if (myPlayer.fertilizerBags <= 0 && myPlayer.gold < UPGRADES_INFO.fertilizer.cost) {
      playSpeech('Yeterli gübren veya altının yok!', true);
      return;
    }

    setSelectedPlotIndex(plotIndex);
    lastFocusedElementIdRef.current = `plot-card-${plotIndex}`;
    setIsProcessingAction(true);
    handleUserGesture();
    soundEffects.playFertilize();

    try {
      let goldCost = 0;
      let newBags = myPlayer.fertilizerBags;
      if (newBags > 0) {
        newBags -= 1;
      } else {
        goldCost = UPGRADES_INFO.fertilizer.cost;
      }

      const updatedPlots = [...myPlayer.plots];
      // Gübre ekini güçlendirir ve evreyi 1 artırır
      const cropInfo = CROPS_CATALOG[plot.crop];
      const nextStage = plot.stage + 1;
      
      // Gübreleme yapıldığında: Eğer bu tur ekilmemişse (önceki turlardan geliyorsa) ve hedef evreye ulaştıysa hasada hazır olur.
      // Eğer bu tur yeni ekildiyse anında hasat edilemez, tur sonu büyümesiyle olgunlaşacaktır.
      const isPlantedThisTurn = plot.plantedTurn === state.currentTurn;
      const isReady = !isPlantedThisTurn && (nextStage >= cropInfo.growthTurns);

      updatedPlots[plotIndex] = {
        ...plot,
        isFertilized: true,
        stage: nextStage,
        isHarvestReady: isReady
      };

      const updatedMyPlayer: FarmPlayerState = {
        ...myPlayer,
        gold: myPlayer.gold - goldCost,
        fertilizerBags: newBags,
        plots: updatedPlots
      };

      const logs = [...state.logs, `✨ ${myPlayer.displayName}, ${plotIndex + 1}. parseli gübreledi!`];

      await updateDoc(doc(db, 'rooms', room.id), {
        'farmState.players': {
          ...state.players,
          [user.uid]: updatedMyPlayer
        },
        'farmState.logs': logs
      });

      if (isReady) {
        playSpeech(`${plotIndex + 1}. parsel gübrelendi ve olgunlaştı! Artık hasat edebilirsin.`);
      } else {
        playSpeech(`${plotIndex + 1}. parsel gübrelendi, ekin hızla gelişiyor. Tur sonunda olgunlaşacak!`);
      }
    } catch (err) {
      console.error('Fertilize error:', err);
    } finally {
      setIsProcessingAction(false);
      preserveFocus(`plot-card-${plotIndex}`);
    }
  };

  // 4. Hasat Etme
  const handleHarvestPlot = async (plotIndex: number) => {
    if (!isMyTurn || !state || !myPlayer || isProcessingAction) return;
    const plot = myPlayer.plots[plotIndex];
    if (!plot.crop || !plot.isHarvestReady) {
      playSpeech('Bu ekin henüz olgunlaşmadı veya bu tur ekildiği için henüz hasada uygun değil.', true);
      return;
    }

    setSelectedPlotIndex(plotIndex);
    lastFocusedElementIdRef.current = `plot-card-${plotIndex}`;
    setIsProcessingAction(true);
    handleUserGesture();
    soundEffects.playHarvest();

    try {
      const cropType = plot.crop;
      const cropInfo = CROPS_CATALOG[cropType];
      const harvestYield = state.weather === 'bereket' ? 2 : 1;

      const updatedInventory = {
        ...myPlayer.inventory,
        [cropType]: (myPlayer.inventory[cropType] || 0) + harvestYield
      };

      const updatedPlots = [...myPlayer.plots];
      updatedPlots[plotIndex] = {
        id: plot.id,
        crop: null,
        stage: 0,
        isWatered: false,
        isFertilized: false,
        isHarvestReady: false,
        plantedTurn: 0
      };

      const updatedMyPlayer: FarmPlayerState = {
        ...myPlayer,
        inventory: updatedInventory,
        plots: updatedPlots
      };

      const logs = [...state.logs, `🌾 ${myPlayer.displayName}, ${plotIndex + 1}. parselden ${harvestYield} adet ${cropInfo.name} hasat etti!`];

      await updateDoc(doc(db, 'rooms', room.id), {
        'farmState.players': {
          ...state.players,
          [user.uid]: updatedMyPlayer
        },
        'farmState.logs': logs
      });

      playSpeech(`${cropInfo.name} hasat edildi! Ambara ${harvestYield} adet eklendi.`);
    } catch (err) {
      console.error('Harvest plot error:', err);
    } finally {
      setIsProcessingAction(false);
      preserveFocus(`plot-card-${plotIndex}`);
    }
  };

  // 5. Pazarda Ürün Satma
  const handleSellProduce = async (itemKey: CropType | 'yumurta' | 'yun' | 'sut', count: number = 1) => {
    if (!isMyTurn || !state || !myPlayer || isProcessingAction) return;
    const currentCount = myPlayer.inventory[itemKey] || 0;
    if (currentCount <= 0) {
      playSpeech('Ambarında bu üründen kalmadı.', true);
      return;
    }

    const sellCount = Math.min(currentCount, count);
    const unitPrice = state.marketPrices[itemKey] || 10;
    const totalEarnings = sellCount * unitPrice;

    lastFocusedElementIdRef.current = `sell-item-${itemKey}`;
    setIsProcessingAction(true);
    handleUserGesture();
    soundEffects.playMarketCash();

    try {
      const updatedInventory = {
        ...myPlayer.inventory,
        [itemKey]: currentCount - sellCount
      };

      const updatedMyPlayer: FarmPlayerState = {
        ...myPlayer,
        gold: myPlayer.gold + totalEarnings,
        inventory: updatedInventory
      };

      const logs = [...state.logs, `💰 ${myPlayer.displayName}, pazarda ${sellCount} adet ${String(itemKey)} satıp ${totalEarnings} Altın kazandı.`];

      await updateDoc(doc(db, 'rooms', room.id), {
        'farmState.players': {
          ...state.players,
          [user.uid]: updatedMyPlayer
        },
        'farmState.logs': logs
      });

      playSpeech(`${sellCount} adet ${String(itemKey)} satıldı. ${totalEarnings} altın kasana eklendi.`);
    } catch (err) {
      console.error('Sell produce error:', err);
    } finally {
      setIsProcessingAction(false);
      preserveFocus(`sell-item-${itemKey}`);
    }
  };

  // 6. Ambardaki Tüm Mahsulleri Tek Tuşla Sat
  const handleSellAllProduce = async () => {
    if (!isMyTurn || !state || !myPlayer || isProcessingAction) return;
    let totalEarned = 0;
    const updatedInventory = { ...myPlayer.inventory };

    (Object.keys(updatedInventory) as (keyof typeof myPlayer.inventory)[]).forEach(item => {
      const count = updatedInventory[item] || 0;
      if (count > 0) {
        totalEarned += count * (state.marketPrices[item] || 10);
        updatedInventory[item] = 0;
      }
    });

    if (totalEarned <= 0) {
      playSpeech('Satılacak hiçbir mahsulün yok.', true);
      return;
    }

    lastFocusedElementIdRef.current = 'btn-sell-all-produce';
    setIsProcessingAction(true);
    handleUserGesture();
    soundEffects.playMarketCash();

    try {
      const updatedMyPlayer: FarmPlayerState = {
        ...myPlayer,
        gold: myPlayer.gold + totalEarned,
        inventory: updatedInventory
      };

      const logs = [...state.logs, `🌟 ${myPlayer.displayName}, ambarındaki tüm mahsulleri toptan satıp ${totalEarned} Altın kazandı!`];

      await updateDoc(doc(db, 'rooms', room.id), {
        'farmState.players': {
          ...state.players,
          [user.uid]: updatedMyPlayer
        },
        'farmState.logs': logs
      });

      playSpeech(`Bütün ambar satıldı! Toplam ${totalEarned} altın kazandın.`);
    } catch (err) {
      console.error('Sell all error:', err);
    } finally {
      setIsProcessingAction(false);
      preserveFocus('btn-sell-all-produce');
    }
  };

  // 7. Hayvan Satın Alma
  const handleBuyAnimal = async (animalType: 'tavuk' | 'koyun' | 'inek') => {
    if (!isMyTurn || !state || !myPlayer || isProcessingAction) return;
    const animal = ANIMAL_INFO[animalType];
    if (myPlayer.gold < animal.cost) {
      playSpeech(`Yeterli altının yok! ${animal.name} için ${animal.cost} altın gerekiyor.`, true);
      return;
    }

    lastFocusedElementIdRef.current = `buy-animal-${animalType}`;
    setIsProcessingAction(true);
    handleUserGesture();
    if (animalType === 'tavuk') soundEffects.playChickenCluck();
    if (animalType === 'koyun') soundEffects.playSheepBaa();
    if (animalType === 'inek') soundEffects.playCowMoo();

    try {
      const updatedAnimals = {
        ...myPlayer.animals,
        [animalType]: (myPlayer.animals[animalType] || 0) + 1
      };

      const updatedMyPlayer: FarmPlayerState = {
        ...myPlayer,
        gold: myPlayer.gold - animal.cost,
        animals: updatedAnimals
      };

      const logs = [...state.logs, `🐾 ${myPlayer.displayName}, çiftliğine bir ${animal.name} satın aldı (-${animal.cost} Altın).`];

      await updateDoc(doc(db, 'rooms', room.id), {
        'farmState.players': {
          ...state.players,
          [user.uid]: updatedMyPlayer
        },
        'farmState.logs': logs
      });

      playSpeech(`${animal.name} satın alındı! Her tur ürün verecek.`);
    } catch (err) {
      console.error('Buy animal error:', err);
    } finally {
      setIsProcessingAction(false);
      preserveFocus(`buy-animal-${animalType}`);
    }
  };

  // 8. Çiftlik Koruması Satın Alma (Köpek / Korkuluk)
  const handleBuyUpgrade = async (upgradeKey: 'dog' | 'scarecrow') => {
    if (!isMyTurn || !state || !myPlayer || isProcessingAction) return;
    const info = UPGRADES_INFO[upgradeKey];
    if (myPlayer.gold < info.cost) {
      playSpeech(`Yeterli altının yok! ${info.name} için ${info.cost} altın gerekiyor.`, true);
      return;
    }

    if (upgradeKey === 'dog' && myPlayer.hasDog) {
      playSpeech('Zaten bir Çoban Köpeğine sahipsin.', true);
      return;
    }
    if (upgradeKey === 'scarecrow' && myPlayer.hasScarecrow) {
      playSpeech('Zaten tarlalarında Korkuluk var.', true);
      return;
    }

    lastFocusedElementIdRef.current = `buy-upgrade-${upgradeKey}`;
    setIsProcessingAction(true);
    handleUserGesture();
    if (upgradeKey === 'dog') soundEffects.playDogBark();
    if (upgradeKey === 'scarecrow') soundEffects.playFertilize();

    try {
      const updatedMyPlayer: FarmPlayerState = {
        ...myPlayer,
        gold: myPlayer.gold - info.cost,
        hasDog: upgradeKey === 'dog' ? true : myPlayer.hasDog,
        hasScarecrow: upgradeKey === 'scarecrow' ? true : myPlayer.hasScarecrow
      };

      const logs = [...state.logs, `🛡️ ${myPlayer.displayName}, çiftliği için ${info.name} aldı (-${info.cost} Altın).`];

      await updateDoc(doc(db, 'rooms', room.id), {
        'farmState.players': {
          ...state.players,
          [user.uid]: updatedMyPlayer
        },
        'farmState.logs': logs
      });

      playSpeech(`${info.name} kuruldu! Çiftliğin artık güvende.`);
    } catch (err) {
      console.error('Buy upgrade error:', err);
    } finally {
      setIsProcessingAction(false);
      preserveFocus(`buy-upgrade-${upgradeKey}`);
    }
  };

  // 9. TURU TAMAMLAMA / BİTİRME (Pass / End Turn)
  const handleEndTurn = async () => {
    if (!isMyTurn || !state || !myPlayer || isProcessingAction) return;

    lastFocusedElementIdRef.current = 'btn-end-turn';
    setIsProcessingAction(true);
    handleUserGesture();

    try {
      const logs = [...state.logs, `🏁 ${myPlayer.displayName} çiftlik turunu tamamladı.`];
      await finishPlayerTurn(room.id, state, state.players, logs, `${myPlayer.displayName} işlerini bitirdi.`);
    } catch (err) {
      console.error('End turn error:', err);
    } finally {
      setIsProcessingAction(false);
      preserveFocus('tab-tarla');
    }
  };

  // --- TUR GEÇİŞİ VE BÜYÜME / HAYVAN ÜRETİM / MEVSİM DÖNGÜSÜ MOTORU ---
  const finishPlayerTurn = async (
    roomId: string, 
    currentState: FarmState, 
    currentPlayers: Record<string, FarmPlayerState>, 
    logs: string[],
    actionSummary: string
  ) => {
    // Validasyon: Sadece mevcut olan oyuncuların ID'lerini içeren turnOrder kullan
    const availablePlayerIds = Object.keys(currentPlayers);
    const validTurnOrder = (currentState.turnOrder && currentState.turnOrder.length > 0)
      ? currentState.turnOrder.filter(id => availablePlayerIds.includes(id))
      : availablePlayerIds;

    if (validTurnOrder.length === 0) {
      console.error('No valid players in turn order');
      return;
    }

    const currentActiveId = currentState.activePlayerId || '';
    let currentIndex = validTurnOrder.indexOf(currentActiveId);
    if (currentIndex === -1) {
      currentIndex = 0;
    }
    const isRoundComplete = currentIndex >= validTurnOrder.length - 1;

    if (!isRoundComplete) {
      // Sıradaki oyuncuya geç
      const nextPlayerId = validTurnOrder[currentIndex + 1];
      await updateDoc(doc(db, 'rooms', roomId), {
        'farmState.activePlayerId': nextPlayerId,
        'farmState.players': currentPlayers,
        'farmState.logs': logs.slice(-30),
        'farmState.lastEventSummary': actionSummary
      });
      return;
    }

    // --- TÜM OYUNCULAR OYNADI: TUR VE MEVSİM İLERLEMESİ ---
    const nextTurn = currentState.currentTurn + 1;

    // 12. Tur bittiyse OYUN SONU HESAPLAMASI (2. Kazanma Modu: Toplam Çiftlik Değeri)
    if (nextTurn > currentState.maxTurns) {
      const finalPlayers: Record<string, FarmPlayerState> = {};
      let highestScore = -1;
      let winningPlayerId: string | null = null;
      let winningPlayerName: string = '';

      Object.keys(currentPlayers).forEach(pId => {
        const p = currentPlayers[pId];
        
        // 1. Nakit Altın
        const cashGold = p.gold;

        // 2. Tarlalar ve ekili ürün değeri
        let plotsVal = 0;
        p.plots.forEach(plot => {
          plotsVal += 20; // Her parselin arsa değeri
          if (plot.crop) {
            plotsVal += CROPS_CATALOG[plot.crop]?.baseSellPrice || 15;
          }
        });

        // 3. Hayvanların değeri
        let animalsVal = 
          ((p.animals?.tavuk || 0) * ANIMAL_INFO.tavuk.cost) +
          ((p.animals?.koyun || 0) * ANIMAL_INFO.koyun.cost) +
          ((p.animals?.inek || 0) * ANIMAL_INFO.inek.cost);

        // 4. Ambardaki ürünlerin değeri
        let inventoryVal = 0;
        if (p.inventory) {
          (Object.keys(p.inventory) as (keyof typeof p.inventory)[]).forEach(itemKey => {
            const count = p.inventory[itemKey] || 0;
            inventoryVal += count * (currentState.marketPrices?.[itemKey] || 10);
          });
        }

        // 5. Başarı ve Koruma Değeri (Köpek + Korkuluk + Çeşitlilik Bonusu)
        let achievementsVal = 0;
        if (p.hasDog) achievementsVal += 40;
        if (p.hasScarecrow) achievementsVal += 25;
        if ((p.animals?.tavuk || 0) > 0 && (p.animals?.koyun || 0) > 0 && (p.animals?.inek || 0) > 0) {
          achievementsVal += 60; // Usta Hayvancı Bonusu
        }

        const totalNetWorth = cashGold + plotsVal + animalsVal + inventoryVal + achievementsVal;

        finalPlayers[pId] = {
          ...p,
          scoreBreakdown: {
            cashGold,
            plotsValue: plotsVal,
            animalsValue: animalsVal,
            inventoryValue: inventoryVal,
            achievementsValue: achievementsVal,
            totalNetWorth
          }
        };

        if (totalNetWorth > highestScore) {
          highestScore = totalNetWorth;
          winningPlayerId = pId;
          winningPlayerName = p.displayName;
        }
      });

      logs.push(`🏆 12 Tur tamamlandı! ${winningPlayerName}, ${highestScore} Toplam Çiftlik Değeri ile şampiyon oldu!`);

      await updateDoc(doc(db, 'rooms', roomId), {
        'farmState.phase': 'game_finished',
        'farmState.players': finalPlayers,
        'farmState.winnerId': winningPlayerId,
        'farmState.winnerName': winningPlayerName,
        'farmState.winnerScore': highestScore,
        'farmState.logs': logs.slice(-30),
        'status': 'finished'
      });
      return;
    }

    // Yeni Mevsim ve Hava Durumu Belirle
    let newSeason: FarmSeason = 'ilkbahar';
    if (nextTurn <= 3) newSeason = 'ilkbahar';
    else if (nextTurn <= 6) newSeason = 'yaz';
    else if (nextTurn <= 9) newSeason = 'sonbahar';
    else newSeason = 'kis';

    // Rastgele hava durumu
    const weathers: FarmWeather[] = ['gunesli', 'gunesli', 'yagmurlu', 'bereket', 'firtina'];
    const newWeather = weathers[Math.floor(Math.random() * weathers.length)];

    // Güncel pazar fiyatları
    const newMarketPrices = calculateBaseMarketPrices(newSeason);

    // Her oyuncunun tarlalarını büyüt, hayvanlardan ürün topla, olayları uygula
    const updatedPlayers: Record<string, FarmPlayerState> = {};

    Object.keys(currentPlayers).forEach(pId => {
      const p = { ...currentPlayers[pId] };
      const pInventory = { 
        bugday: p.inventory?.bugday || 0,
        misir: p.inventory?.misir || 0,
        cilek: p.inventory?.cilek || 0,
        balkabagi: p.inventory?.balkabagi || 0,
        yumurta: p.inventory?.yumurta || 0,
        yun: p.inventory?.yun || 0,
        sut: p.inventory?.sut || 0
      };
      const pAnimals = {
        tavuk: p.animals?.tavuk || 0,
        koyun: p.animals?.koyun || 0,
        inek: p.animals?.inek || 0
      };

      // A. Hayvanlardan ürün toplama
      if (pAnimals.tavuk > 0) {
        pInventory.yumurta += pAnimals.tavuk;
      }
      if (pAnimals.koyun > 0) {
        pInventory.yun += pAnimals.koyun;
      }
      if (pAnimals.inek > 0) {
        pInventory.sut += pAnimals.inek;
      }

      // B. Tarladaki ekinlerin büyümesi
      const pPlots = Array.isArray(p.plots) ? p.plots : createInitialFarmPlots();
      const updatedPlots = pPlots.map(plot => {
        if (!plot.crop) return plot;

        const cropInfo = CROPS_CATALOG[plot.crop];
        if (!cropInfo) return plot;

        // Eğer sulandıysa veya hava yağmurluysa büyür
        let shouldGrow = plot.isWatered || newWeather === 'yagmurlu';
        let currentStage = plot.stage;

        if (shouldGrow) {
          currentStage += 1;
        }

        const isReady = currentStage >= cropInfo.growthTurns;

        return {
          ...plot,
          stage: currentStage,
          isWatered: newWeather === 'yagmurlu', // Yağmurda otomatik sulanır
          isHarvestReady: isReady
        };
      });

      // C. Rastgele Olay Kontrolü (Tilki / Fırtına)
      const eventRoll = Math.random();
      if (eventRoll < 0.15 && (pAnimals.tavuk > 0 || pAnimals.koyun > 0)) {
        // Kurt/Tilki saldırısı
        if (p.hasDog) {
          logs.push(`🐕 ${p.displayName}'in Çoban Köpeği gece gelen tilkiyi kovaladı!`);
        } else {
          if (pAnimals.tavuk > 0) {
            pAnimals.tavuk -= 1;
            logs.push(`🦊 Tilki gece ${p.displayName}'in kümesinden 1 Tavuk çaldı! (Köpek alarak korunabilirsin)`);
          }
        }
      }

      updatedPlayers[pId] = {
        ...p,
        animals: pAnimals,
        inventory: pInventory,
        plots: updatedPlots
      };
    });

    logs.push(`☀️ Tur ${nextTurn}/${currentState.maxTurns} başladı. Mevsim: ${getSeasonName(newSeason)}, Hava: ${getWeatherName(newWeather)}.`);

    // Başa dön, 1. oyuncu başlasın
    const firstPlayerId = validTurnOrder[0];

    await updateDoc(doc(db, 'rooms', roomId), {
      'farmState.currentTurn': nextTurn,
      'farmState.season': newSeason,
      'farmState.weather': newWeather,
      'farmState.marketPrices': newMarketPrices,
      'farmState.activePlayerId': firstPlayerId,
      'farmState.turnOrder': validTurnOrder,
      'farmState.players': updatedPlayers,
      'farmState.logs': logs.slice(-30),
      'farmState.lastEventSummary': `Tur ${nextTurn} başladı.`
    });
  };

  // --- OYUNU BAŞLATMA (HOST) ---
  const handleStartGame = async () => {
    if (!isHost || isProcessingAction) return;

    setIsProcessingAction(true);
    handleUserGesture();
    soundEffects.playRoosterCrow();

    try {
      const allPlayerIds = Array.from(new Set([...(room.players || []), ...(room.botIds || [])]));
      if (allPlayerIds.length < 1) {
        playSpeech('Oyuna başlamak için en az 1 oyuncu olmalı.', true);
        return;
      }

      // Sıra karıştır
      const turnOrder = [...allPlayerIds].sort(() => Math.random() - 0.5);

      const initialPlayers: Record<string, FarmPlayerState> = {};

      allPlayerIds.forEach(pId => {
        const isBot = room.botIds?.includes(pId);
        let displayName = isBot 
          ? (room.botNames?.[pId] || 'Bot') 
          : (allUsers.find(u => u.uid === pId)?.displayName || 'Çiftçi');

        initialPlayers[pId] = {
          id: pId,
          displayName,
          gold: 60, // Başlangıç altını
          plots: createInitialFarmPlots(),
          animals: { tavuk: 0, koyun: 0, inek: 0 },
          inventory: { bugday: 0, misir: 0, cilek: 0, balkabagi: 0, yumurta: 0, yun: 0, sut: 0 },
          hasDog: false,
          hasScarecrow: false,
          fertilizerBags: 1, // 1 hediye gübre
          isBot
        };
      });

      const initialSeason: FarmSeason = 'ilkbahar';
      const initialWeather: FarmWeather = 'gunesli';
      const initialPrices = calculateBaseMarketPrices(initialSeason);

      const newFarmState: FarmState = {
        phase: 'turn_action',
        currentTurn: 1,
        maxTurns: 12,
        season: initialSeason,
        weather: initialWeather,
        activePlayerId: turnOrder[0],
        turnOrder,
        players: initialPlayers,
        marketPrices: initialPrices,
        logs: [`🌾 Bereketli Çiftlik başladı! İlkbahar geldi. İlk sıra: ${initialPlayers[turnOrder[0]].displayName}`]
      };

      await updateDoc(doc(db, 'rooms', room.id), {
        farmState: newFarmState,
        status: 'playing'
      });

      playSpeech('Bereketli Çiftlik başladı! Toprakları yeşertme ve en zengin çiftliği kurma zamanı.', true);
    } catch (err) {
      console.error('Start game error:', err);
    } finally {
      setIsProcessingAction(false);
    }
  };

  // Bot Ekle / Çıkar
  const handleAddBot = async () => {
    if (!isHost) return;
    const botPersonalities = ['usta_ahmet', 'firlama_can', 'taktisyen_zeynep', 'neseli_murat', 'filozof_derya'];
    const currentBots = room.botIds || [];
    const available = botPersonalities.filter(b => !currentBots.includes(b));
    if (available.length === 0) {
      playSpeech('Masada maksimum bot sayısına ulaşıldı.', true);
      return;
    }

    const botId = available[0];
    const botNameMap: Record<string, string> = {
      usta_ahmet: 'Ahmet Abi (Usta)',
      firlama_can: 'Can (Fırlama)',
      taktisyen_zeynep: 'Zeynep (Stratejist)',
      neseli_murat: 'Murat (Neşeli)',
      filozof_derya: 'Derya (Filozof)'
    };

    const bName = botNameMap[botId] || 'Bot';
    handleUserGesture();
    soundEffects.playRoosterCrow();

    await updateDoc(doc(db, 'rooms', room.id), {
      botIds: arrayUnion(botId),
      [`botNames.${botId}`]: bName
    });

    playSpeech(`${bName} masaya katıldı.`);
  };

  const handleRemoveBot = async (botId: string) => {
    if (!isHost) return;
    handleUserGesture();
    await updateDoc(doc(db, 'rooms', room.id), {
      botIds: arrayRemove(botId)
    });
    playSpeech('Bot masadan ayrıldı.');
  };

  // Yeniden Başlat (Reset)
  const handleResetGame = async () => {
    if (!isHost) return;
    handleUserGesture();
    await updateDoc(doc(db, 'rooms', room.id), {
      farmState: null,
      status: 'waiting'
    });
    playSpeech('Oyun lobiye döndürüldü.');
  };

  // --- BEKLEME EKRANI (LOBİ) ---
  if (!state || state.phase === 'waiting') {
    return (
      <div className="w-full max-w-4xl mx-auto p-4 md:p-6 space-y-6 text-slate-100">
        {/* Başlık & Kontroller */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-emerald-950/40 p-5 rounded-2xl border border-emerald-500/30 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
              <Sprout className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-wide text-emerald-300">Bereketli Çiftlik</h2>
              <p className="text-sm text-emerald-400/80">12 Tur / 4 Mevsim Ekonomi ve Tarım Stratejisi</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTts}
              className={`p-2.5 rounded-xl border transition-all ${
                ttsActive 
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
              aria-label={ttsActive ? 'Sesli anlatımı kapat' : 'Sesli anlatımı aç'}
              title={ttsActive ? 'Sesli Anlatım Açık' : 'Sesli Anlatım Kapalı'}
            >
              {ttsActive ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>

            <button
              onClick={() => setShowHelpModal(true)}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl transition-all"
              aria-label="Nasıl oynanır ve kurallar"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Kurallar & Kazanma Modu Bilgilendirme */}
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-3">
          <h3 className="text-lg font-semibold text-emerald-400 flex items-center gap-2">
            <Award className="w-5 h-5" /> 🏆 Kazanma Kuralı: Toplam Çiftlik Serveti
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Oyun tam **12 Tur (İlkbahar, Yaz, Sonbahar, Kış)** sürer. 12 turun sonunda:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-amber-300">
              💰 **Kasadaki Nakit Altın**
            </div>
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-emerald-300">
              🌾 **Tarlalar ve Ekili Ürünler**
            </div>
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-cyan-300">
              🐄 **Hayvanlar (İnek, Koyun, Tavuk)**
            </div>
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-purple-300">
              🛡️ **Ambar & Koruma Bonusları**
            </div>
          </div>
          <p className="text-xs text-slate-400">
            Tüm bu varlıklar otomatik hesaplanır ve en yüksek çiftlik değerine ulaşan oyuncu şampiyon olur!
          </p>
        </div>

        {/* Masadaki Oyuncular & Botlar */}
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-200">Masadaki Çiftçiler</h3>
            {isHost && (
              <button
                onClick={handleAddBot}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-medium transition-all"
              >
                <UserPlus className="w-4 h-4" /> Bot Çiftçi Ekle
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {(room.players || []).map(pId => {
              const u = allUsers.find(x => x.uid === pId);
              return (
                <div key={pId} className="flex items-center justify-between p-3 bg-slate-950/70 border border-slate-800 rounded-xl">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-emerald-900/40 text-emerald-400 rounded-lg">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-200">{u?.displayName || 'Oyuncu'}</p>
                      <p className="text-xs text-slate-500">{pId === room.createdBy ? 'Oda Sahibi' : 'Oyuncu'}</p>
                    </div>
                  </div>
                </div>
              );
            })}

            {room.botIds?.map(botId => {
              const bName = room.botNames?.[botId] || 'Bot';
              return (
                <div key={botId} className="flex items-center justify-between p-3 bg-slate-950/70 border border-emerald-900/30 rounded-xl">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-purple-900/30 text-purple-400 rounded-lg">
                      <BotIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-purple-300">{bName}</p>
                      <p className="text-xs text-purple-400/60">Yapay Zeka Bot</p>
                    </div>
                  </div>
                  {isHost && (
                    <button
                      onClick={() => handleRemoveBot(botId)}
                      className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                      title="Botu Çıkar"
                      aria-label={`${bName} botunu çıkar`}
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Başlat Butonu */}
        {isHost ? (
          <button
            onClick={handleStartGame}
            disabled={isProcessingAction}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-bold text-lg rounded-2xl shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2 transition-all"
          >
            <Play className="w-6 h-6 fill-current" /> Çiftliği Başlat (12 Tur)
          </button>
        ) : (
          <div className="p-4 bg-slate-900/40 text-center rounded-xl border border-slate-800 text-slate-400 text-sm">
            Oda sahibinin oyunu başlatması bekleniyor...
          </div>
        )}
      </div>
    );
  }

  // --- OYUN SONU EKRANI (ŞAMPİYONLUK & SKOR TABLOSU) ---
  if (state.phase === 'game_finished') {
    const sortedPlayers = (Object.values(state.players || {}) as FarmPlayerState[]).sort((a, b) => {
      return (b.scoreBreakdown?.totalNetWorth || b.gold) - (a.scoreBreakdown?.totalNetWorth || a.gold);
    });

    return (
      <div className="w-full max-w-4xl mx-auto p-4 md:p-6 space-y-6 text-slate-100 animate-fadeIn">
        <div className="text-center bg-emerald-950/40 p-6 md:p-8 rounded-3xl border border-emerald-500/40 space-y-3">
          <div className="inline-flex p-4 bg-amber-500/20 text-amber-300 rounded-full border border-amber-500/30 animate-bounce">
            <Trophy className="w-12 h-12" />
          </div>
          <h2 className="text-3xl font-extrabold text-amber-300">Hasat Sezonu Tamamlandı!</h2>
          <p className="text-lg text-emerald-300">
            🏆 Şampiyon: <span className="font-bold text-white">{state.winnerName}</span> ({state.winnerScore} Çiftlik Serveti)
          </p>
        </div>

        {/* Detaylı Skor Tablosu */}
        <div className="bg-slate-900/70 p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-slate-200">Çiftlik Değerleme Raporu</h3>
          <div className="space-y-3">
            {sortedPlayers.map((p, idx) => {
              const breakdown = p.scoreBreakdown || {
                cashGold: p.gold,
                plotsValue: 0,
                animalsValue: 0,
                inventoryValue: 0,
                achievementsValue: 0,
                totalNetWorth: p.gold
              };
              const isWinner = p.id === state.winnerId;

              return (
                <div 
                  key={p.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isWinner 
                      ? 'bg-amber-950/30 border-amber-500/50 shadow-md shadow-amber-950/30' 
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold ${
                        idx === 0 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {idx + 1}
                      </span>
                      <span className="font-bold text-base text-slate-100">{p.displayName}</span>
                      {p.isBot && <span className="text-[11px] px-2 py-0.5 bg-purple-950 text-purple-300 rounded border border-purple-800">Bot</span>}
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black text-amber-400">{breakdown.totalNetWorth}</span>
                      <span className="text-xs text-slate-400 ml-1">Toplam Servet</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-3 text-xs text-slate-300">
                    <div>
                      <span className="text-slate-500 block">Nakit Altın:</span>
                      <span className="font-semibold text-amber-300">+{breakdown.cashGold}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Tarlalar:</span>
                      <span className="font-semibold text-emerald-300">+{breakdown.plotsValue}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Hayvanlar:</span>
                      <span className="font-semibold text-cyan-300">+{breakdown.animalsValue}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Ambar Mahsulü:</span>
                      <span className="font-semibold text-purple-300">+{breakdown.inventoryValue}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Koruma/Bonus:</span>
                      <span className="font-semibold text-rose-300">+{breakdown.achievementsValue}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {isHost && (
          <button
            onClick={handleResetGame}
            className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all border border-slate-700"
          >
            Yeniden Oyna / Lobiye Dön
          </button>
        )}
      </div>
    );
  }

  // --- CANLI OYUN EKRANI ---
  return (
    <div className="w-full max-w-5xl mx-auto p-3 sm:p-5 space-y-4 sm:space-y-6 text-slate-100">
      {/* 1. ÜST PANEL: Tur, Mevsim, Hava Durumu, Sıradaki Oyuncu & Kontroller */}
      <div className="bg-slate-900/80 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded">
                  Tur {state.currentTurn} / {state.maxTurns}
                </span>
                <span className="text-sm font-semibold text-slate-200">
                  {getSeasonName(state.season)}
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                {state.weather === 'yagmurlu' && <CloudRain className="w-3.5 h-3.5 text-cyan-400" />}
                {state.weather === 'gunesli' && <Sun className="w-3.5 h-3.5 text-amber-400" />}
                {state.weather === 'bereket' && <Sparkles className="w-3.5 h-3.5 text-emerald-400" />}
                {state.weather === 'firtina' && <Wind className="w-3.5 h-3.5 text-rose-400" />}
                {getWeatherName(state.weather)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {myPlayer && (
              <div className="px-3.5 py-1.5 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center gap-2">
                <Coins className="w-5 h-5 text-amber-400" />
                <div>
                  <span className="text-xs text-amber-400/80 block leading-tight">Altının</span>
                  <span className="text-base font-extrabold text-amber-300">{myPlayer.gold}</span>
                </div>
              </div>
            )}

            <button
              onClick={toggleTts}
              className={`p-2.5 rounded-xl border transition-all ${
                ttsActive 
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
              aria-label={ttsActive ? 'Sesli anlatımı kapat' : 'Sesli anlatımı aç'}
            >
              {ttsActive ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Sıra Kimde Bildirimi */}
        <div className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
          isMyTurn 
            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200 animate-pulse' 
            : 'bg-slate-950/60 border-slate-800 text-slate-300'
        }`}>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-bold">Sıra:</span>
            <span>{activePlayer?.displayName || 'Oyuncu'}</span>
            {isMyTurn && <span className="text-xs px-2 py-0.5 bg-emerald-500 text-slate-950 font-bold rounded">SENİN SIRAN</span>}
          </div>

          <div className="flex items-center gap-2">
            {isMyTurn && (
              <button
                id="btn-end-turn"
                onClick={handleEndTurn}
                disabled={isProcessingAction}
                aria-label="Sıranı tamamla ve turu bitir"
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm rounded-lg flex items-center gap-1.5 shadow transition-all active:scale-95 focus:ring-2 focus:ring-emerald-300 focus:outline-none"
              >
                Turu Bitir <ArrowRight className="w-4 h-4" />
              </button>
            )}
            {!isMyTurn && isHost && activePlayer && (
              <button
                onClick={async () => {
                  if (isProcessingAction || !state) return;
                  setIsProcessingAction(true);
                  try {
                    const fallbackLogs = [...state.logs, `⏩ Oda sahibi ${activePlayer.displayName} oyuncusunun turunu ilerletti.`];
                    await finishPlayerTurn(room.id, state, state.players, fallbackLogs, `${activePlayer.displayName} pas geçti.`);
                  } catch (e) {
                    console.error('Host force next turn error:', e);
                  } finally {
                    setIsProcessingAction(false);
                  }
                }}
                disabled={isProcessingAction}
                aria-label="Turu İlerlet (Oda Sahibi)"
                title="Sıradaki oyuncuya / bota geç"
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 font-semibold text-xs rounded-lg flex items-center gap-1 transition-all active:scale-95"
              >
                <ArrowRight className="w-3.5 h-3.5" /> Turu İlerlet
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. ETKİLEŞİM SEKMELERİ (Tarla, Hayvanlar, Pazar, Geliştirmeler, Çiftlik Skoru) */}
      <div 
        role="tablist" 
        aria-label="Çiftlik Yönetim Sekmeleri"
        className="flex items-center gap-2 overflow-x-auto pb-1 text-xs sm:text-sm scrollbar-none"
      >
        <button
          role="tab"
          aria-selected={activeTab === 'tarla'}
          aria-controls="panel-tarla"
          id="tab-tarla"
          onClick={() => setActiveTab('tarla')}
          className={`px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
            activeTab === 'tarla' 
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/50' 
              : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <Sprout className="w-4 h-4" aria-hidden="true" /> Tarlalarım (4 Parsel)
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'hayvanlar'}
          aria-controls="panel-hayvanlar"
          id="tab-hayvanlar"
          onClick={() => setActiveTab('hayvanlar')}
          className={`px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
            activeTab === 'hayvanlar' 
              ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-950/50' 
              : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <span aria-hidden="true">🐄</span> Ahır & Kümes
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'pazar'}
          aria-controls="panel-pazar"
          id="tab-pazar"
          onClick={() => setActiveTab('pazar')}
          className={`px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-amber-400 ${
            activeTab === 'pazar' 
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-950/50' 
              : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <Store className="w-4 h-4" aria-hidden="true" /> Köy Pazarı & Ambar
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'gelistirmeler'}
          aria-controls="panel-gelistirmeler"
          id="tab-gelistirmeler"
          onClick={() => setActiveTab('gelistirmeler')}
          className={`px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-purple-400 ${
            activeTab === 'gelistirmeler' 
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-950/50' 
              : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" aria-hidden="true" /> Çiftlik Koruması
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'skor'}
          aria-controls="panel-skor"
          id="tab-skor"
          onClick={() => setActiveTab('skor')}
          className={`px-4 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-rose-400 ${
            activeTab === 'skor' 
              ? 'bg-rose-600 text-white shadow-lg shadow-rose-950/50' 
              : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" aria-hidden="true" /> Rakipler & Sıralama
        </button>
      </div>

      {/* 3. AKTİF SEKME İÇERİĞİ */}

      {/* SEKME 1: TARLALAR */}
      {activeTab === 'tarla' && myPlayer && (
        <div id="panel-tarla" role="tabpanel" aria-labelledby="tab-tarla" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {myPlayer.plots.map((plot, pIdx) => {
              const cropInfo = plot.crop ? CROPS_CATALOG[plot.crop] : null;

              return (
                <div 
                  key={plot.id}
                  id={`plot-card-${pIdx}`}
                  tabIndex={0}
                  aria-label={`${pIdx + 1}. Parsel Toprak: ${
                    plot.isHarvestReady 
                      ? `${cropInfo?.name} hasada hazır` 
                      : plot.crop 
                        ? `${cropInfo?.name} büyüyor, evre ${plot.stage}/${cropInfo?.growthTurns}, ${plot.isWatered ? 'sulandı' : 'sulama gerekli'}` 
                        : 'Boş toprak, tohum ekilebilir'
                  }`}
                  className={`p-4 rounded-2xl border transition-all focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                    plot.isHarvestReady 
                      ? 'bg-amber-950/30 border-amber-500/50 ring-1 ring-amber-500/40' 
                      : plot.crop 
                        ? 'bg-emerald-950/30 border-emerald-800/60' 
                        : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-sm text-slate-200">
                      {pIdx + 1}. Parsel Toprak
                    </span>
                    {plot.isHarvestReady ? (
                      <span className="text-xs px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full font-bold animate-pulse">
                        🌾 Hasada Hazır!
                      </span>
                    ) : plot.crop ? (
                      <span className="text-xs px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                        Büyüyor ({plot.stage}/{cropInfo?.growthTurns} Tur)
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 bg-slate-800 text-slate-400 rounded-full">
                        Boş Tarla
                      </span>
                    )}
                  </div>

                  {/* Tarla Durumu */}
                  {plot.crop && cropInfo ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-emerald-500/20 text-emerald-300 rounded-xl text-xl" aria-hidden="true">
                          {plot.crop === 'bugday' && '🌾'}
                          {plot.crop === 'misir' && '🌽'}
                          {plot.crop === 'cilek' && '🍓'}
                          {plot.crop === 'balkabagi' && '🎃'}
                        </div>
                        <div>
                          <p className="font-bold text-base text-slate-100">{cropInfo.name}</p>
                          <p className="text-xs text-slate-400">
                            Pazar Değeri: ~{state.marketPrices[plot.crop]} Altın
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <span className={`px-2 py-1 rounded border flex items-center gap-1 ${
                          plot.isWatered 
                            ? 'bg-cyan-950/60 text-cyan-300 border-cyan-800' 
                            : 'bg-slate-950 text-slate-400 border-slate-800'
                        }`}>
                          <Droplets className="w-3.5 h-3.5" aria-hidden="true" /> {plot.isWatered ? 'Sulandı' : 'Kuru (Sulanmalı)'}
                        </span>

                        <span className={`px-2 py-1 rounded border ${
                          plot.isFertilized 
                            ? 'bg-purple-950/60 text-purple-300 border-purple-800' 
                            : 'bg-slate-950 text-slate-400 border-slate-800'
                        }`}>
                          {plot.isFertilized ? '✨ Gübreli' : 'Gübresiz'}
                        </span>
                      </div>

                      {/* Eylemler (Hasat / Sulama / Gübre) */}
                      {isMyTurn && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {plot.isHarvestReady ? (
                            <button
                              id={`plot-action-harvest-${pIdx}`}
                              onClick={() => handleHarvestPlot(pIdx)}
                              disabled={isProcessingAction}
                              aria-label={`${pIdx + 1}. parseldeki olgunlaşmış ${cropInfo.name} ürününü hasat et`}
                              className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-bold text-xs rounded-xl shadow transition-all focus:ring-2 focus:ring-amber-300 focus:outline-none"
                            >
                              🌾 Ürünü Hasat Et
                            </button>
                          ) : (
                            <>
                              {!plot.isWatered && (
                                <button
                                  id={`plot-action-water-${pIdx}`}
                                  onClick={() => handleWaterPlot(pIdx)}
                                  disabled={isProcessingAction}
                                  aria-label={`${pIdx + 1}. parseldeki ${cropInfo.name} ekinini sula`}
                                  className="flex-1 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs rounded-xl transition-all focus:ring-2 focus:ring-cyan-300 focus:outline-none"
                                >
                                  💧 Sula
                                </button>
                              )}
                              {!plot.isFertilized && (
                                <button
                                  id={`plot-action-fertilize-${pIdx}`}
                                  onClick={() => handleFertilizePlot(pIdx)}
                                  disabled={isProcessingAction}
                                  aria-label={`${pIdx + 1}. parseldeki ${cropInfo.name} ekinine gübre at`}
                                  className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-xl transition-all focus:ring-2 focus:ring-purple-300 focus:outline-none"
                                >
                                  ✨ Gübrele ({myPlayer.fertilizerBags > 0 ? '1 Gübre' : `${UPGRADES_INFO.fertilizer.cost} Altın`})
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Boş Tarla: Tohum Seçimi */
                    <div className="space-y-2">
                      <p className="text-xs text-slate-400">Bu parsele ekmek için bir tohum seç:</p>
                      <div className="grid grid-cols-2 gap-2">
                        {(Object.keys(CROPS_CATALOG) as CropType[]).map(cKey => {
                          const c = CROPS_CATALOG[cKey];
                          const canAfford = myPlayer.gold >= c.seedCost;

                          return (
                            <button
                              key={cKey}
                              id={`plant-seed-${pIdx}-${cKey}`}
                              onClick={() => isMyTurn && handlePlantCrop(pIdx, cKey)}
                              disabled={!isMyTurn || !canAfford || isProcessingAction}
                              aria-label={`${pIdx + 1}. parsele ${c.name} ek, tohum fiyatı ${c.seedCost} altın, büyüme süresi ${c.growthTurns} tur`}
                              className={`p-2.5 rounded-xl border text-left transition-all focus:ring-2 focus:ring-emerald-400 focus:outline-none ${
                                canAfford && isMyTurn
                                  ? 'bg-slate-950/80 hover:bg-emerald-950/40 border-slate-700 hover:border-emerald-500/50 text-slate-200'
                                  : 'bg-slate-950/30 border-slate-800 text-slate-600 opacity-60 cursor-not-allowed'
                              }`}
                            >
                              <div className="font-bold text-xs flex items-center justify-between">
                                <span>
                                  {cKey === 'bugday' && '🌾'}
                                  {cKey === 'misir' && '🌽'}
                                  {cKey === 'cilek' && '🍓'}
                                  {cKey === 'balkabagi' && '🎃'} {c.name}
                                </span>
                                <span className="text-amber-400 font-extrabold">{c.seedCost}g</span>
                              </div>
                              <span className="text-[10px] text-slate-400 block mt-0.5">
                                {c.growthTurns} Turda yetişir
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SEKME 2: HAYVANCILIK (AHIR & KÜMES) */}
      {activeTab === 'hayvanlar' && myPlayer && (
        <div id="panel-hayvanlar" role="tabpanel" aria-labelledby="tab-hayvanlar" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Tavuk */}
            <div className="p-4 bg-slate-900/70 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-2xl" aria-hidden="true">🐔</span>
                <span className="text-xs px-2.5 py-1 bg-amber-500/20 text-amber-300 font-bold rounded-lg border border-amber-500/30">
                  {myPlayer.animals.tavuk} Adet
                </span>
              </div>
              <div>
                <h4 className="font-bold text-slate-100">Tavuk</h4>
                <p className="text-xs text-slate-400">{ANIMAL_INFO.tavuk.description}</p>
                <p className="text-xs text-amber-400 font-semibold mt-1">
                  Yumurta Pazar Fiyatı: ~{state.marketPrices.yumurta} Altın
                </p>
              </div>
              {isMyTurn && (
                <button
                  id="buy-animal-tavuk"
                  onClick={() => handleBuyAnimal('tavuk')}
                  disabled={myPlayer.gold < ANIMAL_INFO.tavuk.cost || isProcessingAction}
                  aria-label={`Tavuk satın al, fiyatı ${ANIMAL_INFO.tavuk.cost} altın, her tur yumurta üretir`}
                  className="w-full py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all focus:ring-2 focus:ring-amber-400 focus:outline-none"
                >
                  Tavuk Al ({ANIMAL_INFO.tavuk.cost} Altın)
                </button>
              )}
            </div>

            {/* Koyun */}
            <div className="p-4 bg-slate-900/70 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-2xl" aria-hidden="true">🐑</span>
                <span className="text-xs px-2.5 py-1 bg-cyan-500/20 text-cyan-300 font-bold rounded-lg border border-cyan-500/30">
                  {myPlayer.animals.koyun} Adet
                </span>
              </div>
              <div>
                <h4 className="font-bold text-slate-100">Koyun</h4>
                <p className="text-xs text-slate-400">{ANIMAL_INFO.koyun.description}</p>
                <p className="text-xs text-cyan-400 font-semibold mt-1">
                  Yün Pazar Fiyatı: ~{state.marketPrices.yun} Altın
                </p>
              </div>
              {isMyTurn && (
                <button
                  id="buy-animal-koyun"
                  onClick={() => handleBuyAnimal('koyun')}
                  disabled={myPlayer.gold < ANIMAL_INFO.koyun.cost || isProcessingAction}
                  aria-label={`Koyun satın al, fiyatı ${ANIMAL_INFO.koyun.cost} altın, her tur yün üretir`}
                  className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all focus:ring-2 focus:ring-cyan-400 focus:outline-none"
                >
                  Koyun Al ({ANIMAL_INFO.koyun.cost} Altın)
                </button>
              )}
            </div>

            {/* İnek */}
            <div className="p-4 bg-slate-900/70 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-2xl" aria-hidden="true">🐄</span>
                <span className="text-xs px-2.5 py-1 bg-emerald-500/20 text-emerald-300 font-bold rounded-lg border border-emerald-500/30">
                  {myPlayer.animals.inek} Adet
                </span>
              </div>
              <div>
                <h4 className="font-bold text-slate-100">Süt İneği</h4>
                <p className="text-xs text-slate-400">{ANIMAL_INFO.inek.description}</p>
                <p className="text-xs text-emerald-400 font-semibold mt-1">
                  Süt Pazar Fiyatı: ~{state.marketPrices.sut} Altın
                </p>
              </div>
              {isMyTurn && (
                <button
                  id="buy-animal-inek"
                  onClick={() => handleBuyAnimal('inek')}
                  disabled={myPlayer.gold < ANIMAL_INFO.inek.cost || isProcessingAction}
                  aria-label={`Süt İneği satın al, fiyatı ${ANIMAL_INFO.inek.cost} altın, her tur süt üretir`}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all focus:ring-2 focus:ring-emerald-400 focus:outline-none"
                >
                  İnek Al ({ANIMAL_INFO.inek.cost} Altın)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SEKME 3: PAZAR & AMBAR (SATIŞ) */}
      {activeTab === 'pazar' && myPlayer && (
        <div id="panel-pazar" role="tabpanel" aria-labelledby="tab-pazar" className="space-y-4">
          {/* Ambar Durumu */}
          <div className="bg-slate-900/70 p-5 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-200 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-400" aria-hidden="true" /> Ambarındaki Mahsuller
              </h4>
              {isMyTurn && (
                <button
                  id="btn-sell-all-produce"
                  onClick={handleSellAllProduce}
                  disabled={isProcessingAction}
                  aria-label="Ambardaki tüm ürünleri tek tuşla pazara sat"
                  className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-extrabold text-xs rounded-lg transition-all focus:ring-2 focus:ring-amber-300 focus:outline-none"
                >
                  Tüm Ambarı Sat
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {(Object.keys(myPlayer.inventory) as (CropType | 'yumurta' | 'yun' | 'sut')[]).map(itemKey => {
                const count = myPlayer.inventory[itemKey] || 0;
                const unitPrice = state.marketPrices[itemKey] || 10;

                return (
                  <div key={itemKey} className="p-3 bg-slate-950/70 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="capitalize font-semibold text-slate-300">{itemKey}</span>
                      <span className="font-bold text-amber-400">{unitPrice}g</span>
                    </div>
                    <p className="text-xl font-black text-slate-100">{count} <span className="text-xs text-slate-400 font-normal">Adet</span></p>

                    {isMyTurn && count > 0 && (
                      <button
                        id={`sell-item-${itemKey}`}
                        onClick={() => handleSellProduce(itemKey, 1)}
                        disabled={isProcessingAction}
                        aria-label={`1 adet ${itemKey} sat, ${unitPrice} altın kazan`}
                        className="w-full py-1.5 bg-slate-800 hover:bg-emerald-700 text-slate-200 hover:text-white font-bold text-xs rounded-lg transition-all focus:ring-2 focus:ring-emerald-400 focus:outline-none"
                      >
                        1 Adet Sat (+{unitPrice}g)
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SEKME 4: ÇİFTLİK KORUMASI & GELİŞTİRMELER */}
      {activeTab === 'gelistirmeler' && myPlayer && (
        <div id="panel-gelistirmeler" role="tabpanel" aria-labelledby="tab-gelistirmeler" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Çoban Köpeği */}
          <div className={`p-5 rounded-2xl border transition-all ${
            myPlayer.hasDog 
              ? 'bg-emerald-950/30 border-emerald-600/50' 
              : 'bg-slate-900/70 border-slate-800'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-3xl" aria-hidden="true">🐕</span>
              {myPlayer.hasDog ? (
                <span className="text-xs px-2.5 py-1 bg-emerald-500/20 text-emerald-300 font-bold rounded-lg border border-emerald-500/30">
                  Sahipsin
                </span>
              ) : (
                <span className="text-xs text-amber-400 font-bold">{UPGRADES_INFO.dog.cost} Altın</span>
              )}
            </div>
            <h4 className="font-bold text-slate-100">{UPGRADES_INFO.dog.name}</h4>
            <p className="text-xs text-slate-400 mt-1">{UPGRADES_INFO.dog.description}</p>
            {!myPlayer.hasDog && isMyTurn && (
              <button
                id="buy-upgrade-dog"
                onClick={() => handleBuyUpgrade('dog')}
                disabled={myPlayer.gold < UPGRADES_INFO.dog.cost || isProcessingAction}
                aria-label={`Sadık Çoban Köpeği satın al, fiyatı ${UPGRADES_INFO.dog.cost} altın`}
                className="w-full mt-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all focus:ring-2 focus:ring-emerald-400 focus:outline-none"
              >
                Çoban Köpeği Al ({UPGRADES_INFO.dog.cost} Altın)
              </button>
            )}
          </div>

          {/* Korkuluk */}
          <div className={`p-5 rounded-2xl border transition-all ${
            myPlayer.hasScarecrow 
              ? 'bg-emerald-950/30 border-emerald-600/50' 
              : 'bg-slate-900/70 border-slate-800'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-3xl" aria-hidden="true">🌾</span>
              {myPlayer.hasScarecrow ? (
                <span className="text-xs px-2.5 py-1 bg-emerald-500/20 text-emerald-300 font-bold rounded-lg border border-emerald-500/30">
                  Kurulu
                </span>
              ) : (
                <span className="text-xs text-amber-400 font-bold">{UPGRADES_INFO.scarecrow.cost} Altın</span>
              )}
            </div>
            <h4 className="font-bold text-slate-100">{UPGRADES_INFO.scarecrow.name}</h4>
            <p className="text-xs text-slate-400 mt-1">{UPGRADES_INFO.scarecrow.description}</p>
            {!myPlayer.hasScarecrow && isMyTurn && (
              <button
                id="buy-upgrade-scarecrow"
                onClick={() => handleBuyUpgrade('scarecrow')}
                disabled={myPlayer.gold < UPGRADES_INFO.scarecrow.cost || isProcessingAction}
                aria-label={`Korkuluk satın al, fiyatı ${UPGRADES_INFO.scarecrow.cost} altın`}
                className="w-full mt-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all focus:ring-2 focus:ring-purple-400 focus:outline-none"
              >
                Korkuluk Al ({UPGRADES_INFO.scarecrow.cost} Altın)
              </button>
            )}
          </div>
        </div>
      )}

      {/* SEKME 5: RAKİPLER & ANLIK CANLI SIRALAMA */}
      {activeTab === 'skor' && (
        <div id="panel-skor" role="tabpanel" aria-labelledby="tab-skor" className="bg-slate-900/70 p-5 rounded-2xl border border-slate-800 space-y-3">
          <h4 className="font-bold text-slate-200">Masadaki Çiftliklerin Durumu</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(Object.values(state.players || {}) as FarmPlayerState[]).map(p => {
              const totalAnimals = (p.animals?.tavuk || 0) + (p.animals?.koyun || 0) + (p.animals?.inek || 0);
              const readyPlots = (p.plots || []).filter(x => x.isHarvestReady).length;

              return (
                <div key={p.id} className="p-3 bg-slate-950/70 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-200">{p.displayName}</span>
                      {p.isBot && <span className="text-[10px] px-1.5 bg-purple-950 text-purple-300 rounded">Bot</span>}
                    </div>
                    <span className="text-sm font-extrabold text-amber-400">{p.gold} Altın</span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>🐄 {totalAnimals} Hayvan</span>
                    <span>🌾 {readyPlots} Hasada Hazır Tarla</span>
                    {p.hasDog && <span>🐕 Köpekli</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. CANLI OYUN GÜNLÜĞÜ (LOGS) & EKRAN OKUYUCU CANLI DUYURUSU */}
      <div 
        role="region" 
        aria-label="Çiftlik Günlüğü ve Anlık Bildirimler" 
        className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 space-y-2"
      >
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Çiftlik Günlüğü</h4>
          <span className="text-[10px] text-emerald-400 font-medium">● Canlı Yayınlanıyor</span>
        </div>
        <div 
          aria-live="polite" 
          aria-atomic="false" 
          aria-relevant="additions text"
          className="max-h-28 overflow-y-auto space-y-1 text-xs text-slate-300 scrollbar-none font-mono"
        >
          {state.logs?.slice(-6).map((log, idx) => (
            <p key={idx} className="leading-relaxed">{log}</p>
          ))}
        </div>
      </div>

      {/* YARDIM & KURALLAR MODAL */}
      {showHelpModal && (
        <div 
          role="dialog" 
          aria-modal="true" 
          aria-labelledby="farm-help-title"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-lg w-full space-y-4 text-slate-200 shadow-2xl">
            <h3 id="farm-help-title" className="text-xl font-bold text-emerald-400 flex items-center gap-2">
              <HelpCircle className="w-6 h-6" aria-hidden="true" /> Bereketli Çiftlik Rehberi & Kuralları
            </h3>
            <div className="text-sm space-y-2.5 text-slate-300 max-h-80 overflow-y-auto pr-2">
              <p>🌾 **12 Tur / 4 Mevsim:** Oyun 12 tur boyunca sürer. Her mevsim 3 tur devam eder ve pazardaki ürün fiyatlarını doğrudan etkiler.</p>
              <p>🌱 **Ekim ve Büyüme:** Ekilen tohumlar sulandıklarında tur geçişlerinde büyür. Gübreleme büyümeyi hızlandırır. Hiçbir ekin ekildiği tur anında hasat edilemez; en erken takip eden turda toplanabilir.</p>
              <p>🐄 **Hayvancılık:** Tavuk (Yumurta), Koyun (Yün), İnek (Süt) her tur ambara otomatik mahsul üretir.</p>
              <p>💰 **Köy Pazarı:** Ambardaki ürünleri yüksek talep olan mevsimlerde satarak maksimum kâr elde edebilirsiniz.</p>
              <p>🛡️ **Çiftlik Koruması:** Gece tilkileri hayvanlarınızı çalabilir. Çoban Köpeği ve Korkuluk alarak çiftliğinizi koruyun.</p>
              <p>🏆 **Kazanma Şartı:** 12 turun sonunda Kasadaki Altın + Tarlalar + Hayvanlar + Ambar + Koruma Bonusları toplanır ve en yüksek çiftlik servetine ulaşan çiftçi şampiyon olur!</p>
            </div>
            <button
              onClick={() => setShowHelpModal(false)}
              aria-label="Rehberi kapat ve oyuna dön"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all focus:ring-2 focus:ring-emerald-400 focus:outline-none"
            >
              Anladım, Kapat
            </button>
          </div>
        </div>
      )}

      {/* Mobile / APK Dedicated Bottom Action Dock */}
      <MobileGameActionBar
        gameTitle="Bereketli Çiftlik"
        isMyTurn={isMyTurn}
        turnNotice={isMyTurn ? `🌾 Senin Çiftlik Turun (Tur ${state?.currentTurn || 1}/12)` : '⏳ Diğer Çiftçiler Çalışıyor...'}
        customStatus={myPlayer ? <span>🪙 {myPlayer.gold} Altın | 🌾 {Object.values(myPlayer.inventory || {}).reduce((a: number, b: any) => a + Number(b || 0), 0)} Mahsul</span> : undefined}
        onReadState={() => {
          if (myPlayer) {
            playSpeech(`Çiftlik Durumu: ${myPlayer.gold || 0} altın, ${(myPlayer.plots || []).filter(p => p.crop).length} ekili parsel, ${(myPlayer.plots || []).filter(p => p.isHarvestReady).length} hasada hazır ekin. Hayvanlar: ${myPlayer.animals?.tavuk || 0} tavuk, ${myPlayer.animals?.koyun || 0} koyun, ${myPlayer.animals?.inek || 0} inek.`);
          }
        }}
        primaryAction={
          !state?.phase || state.phase === 'waiting'
            ? isHost
              ? {
                  label: 'Çiftliği Başlat',
                  onClick: () => {
                    const el = document.getElementById('start-farm-game-btn');
                    if (el) el.click();
                  },
                  variant: 'success'
                }
              : undefined
            : isMyTurn
            ? {
                label: 'Turu Bitir (Pass)',
                onClick: handleEndTurn,
                variant: 'primary'
              }
            : undefined
        }
        secondaryActions={
          isMyTurn
            ? [
                {
                  id: 'sell-all',
                  label: 'Tümünü Sat',
                  onClick: handleSellAllProduce
                },
                {
                  id: 'water-all',
                  label: 'Tarlayı Sula',
                  onClick: () => {
                    if (myPlayer) {
                      const unwateredIdx = myPlayer.plots.findIndex(p => p.crop && !p.isWatered);
                      if (unwateredIdx !== -1) handleWaterPlot(unwateredIdx);
                      else playSpeech('Sulanacak ekili parsel kalmadı.');
                    }
                  }
                }
              ]
            : [
                {
                  id: 'read-market',
                  label: 'Piyasa',
                  onClick: () => {
                    if (state && state.marketPrices) {
                      const p = state.marketPrices;
                      playSpeech(`Köy Pazarı Fiyatları (${getSeasonName(state.season)}): Buğday ${p.bugday || 12} altın, Mısır ${p.misir || 18} altın, Havuç ${p.havuc || 25} altın, Domates ${p.domates || 35} altın, Çilek ${p.cilek || 50} altın, Yumurta ${p.yumurta || 10} altın, Yün ${p.yun || 30} altın, Süt ${p.sut || 60} altın.`);
                    }
                  }
                },
                {
                  id: 'read-farm',
                  label: 'Çiftliğim',
                  onClick: () => {
                    if (myPlayer) {
                      playSpeech(`${myPlayer.gold || 0} altın, ${(myPlayer.plots || []).filter(p => p.isHarvestReady).length} hasada hazır tarla, ${myPlayer.animals?.tavuk || 0} tavuk, ${myPlayer.animals?.inek || 0} inek.`);
                    }
                  }
                }
              ]
        }
      />
    </div>
  );
};
