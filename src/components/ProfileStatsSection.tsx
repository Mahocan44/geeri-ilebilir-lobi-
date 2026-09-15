import React, { useState } from 'react';
import { 
  Gamepad2, 
  Trophy, 
  Percent, 
  Flame, 
  Award, 
  TrendingUp, 
  Volume2, 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  BarChart3,
  Dices,
  Skull,
  Anchor,
  Car,
  HelpCircle,
  Medal,
  ChevronRight,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserStats, GameType } from '../types';
import { calculateStatsSummary, FormattedGameStat, GAME_TYPE_CONFIG } from '../lib/userStats';
import { announce, speak } from '../lib/announcer';
import { soundEffects } from '../lib/soundEffects';

interface ProfileStatsSectionProps {
  stats?: UserStats;
  userName: string;
}

export const ProfileStatsSection: React.FC<ProfileStatsSectionProps> = ({ stats, userName }) => {
  const summary = calculateStatsSummary(stats);
  const [activeTab, setActiveTab] = useState<'overview' | 'breakdown' | 'achievements' | 'history'>('overview');

  const getGameIcon = (gameType: GameType) => {
    switch (gameType) {
      case 'Tombala': return <Dices className="text-amber-400" size={20} aria-hidden="true" />;
      case 'Katil Kim': return <Skull className="text-rose-400" size={20} aria-hidden="true" />;
      case 'Amiral Batti': return <Anchor className="text-cyan-400" size={20} aria-hidden="true" />;
      case 'Sesli Pist': return <Car className="text-indigo-400" size={20} aria-hidden="true" />;
      case 'Bilgi Yarisi': return <HelpCircle className="text-emerald-400" size={20} aria-hidden="true" />;
      case '21 (Blackjack)': return <span className="text-yellow-400 font-black text-base" aria-hidden="true">♠️</span>;
      case 'Krallik Savaslari': return <span className="text-purple-400 font-black text-base" aria-hidden="true">👑</span>;
      case 'Bereketli Ciftlik': return <span className="text-emerald-400 font-black text-base" aria-hidden="true">🌾</span>;
      default: return <Gamepad2 className="text-neutral-400" size={20} aria-hidden="true" />;
    }
  };

  const handleReadStatsSummary = () => {
    soundEffects.playMarkNumber();
    const mostPlayedText = summary.mostPlayedGame 
      ? `En çok oynadığınız oyun türü ${summary.mostPlayedGame.played} maç ile ${summary.mostPlayedGame.label}.` 
      : 'Henüz favori bir oyununuz bulunmuyor.';
    
    const text = `${userName} için oyun istatistikleri özeti: Toplam ${summary.totalPlayed} oyun oynandı, ${summary.totalWon} oyun kazanıldı. Kazanma oranınız yüzde ${summary.winRate}. ${mostPlayedText}`;
    
    announce(text, 'assertive', false);
    speak(text, true);
  };

  return (
    <section 
      aria-labelledby="stats-heading" 
      className="space-y-6 bg-neutral-900 border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl"
    >
      {/* Header and Voice Summary Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <BarChart3 size={24} aria-hidden="true" />
            </div>
            <div>
              <h3 id="stats-heading" className="text-2xl font-bold text-white tracking-tight">
                Oyun İstatistikleri
              </h3>
              <p className="text-sm text-neutral-400">
                Oynadığınız oyunlar, galibiyetleriniz ve oyun türü dağılımınız
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleReadStatsSummary}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl font-medium text-sm transition-all focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          aria-label="İstatistik özetini sesli olarak dinle"
        >
          <Volume2 size={18} aria-hidden="true" />
          <span>İstatistikleri Seslendir</span>
        </button>
      </div>

      {/* Primary KPI Grid (4 Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4" role="region" aria-label="Temel Göstergeler">
        {/* Total Played */}
        <div className="bg-neutral-950/70 border border-white/5 p-4 sm:p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs uppercase font-bold tracking-wider">Oynanan Oyun</span>
            <Gamepad2 size={18} className="text-emerald-400" aria-hidden="true" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {summary.totalPlayed}
            </div>
            <p className="text-xs text-neutral-500 mt-1">Toplam tamamlanan maç</p>
          </div>
        </div>

        {/* Total Won */}
        <div className="bg-neutral-950/70 border border-white/5 p-4 sm:p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs uppercase font-bold tracking-wider">Kazanılan Oyun</span>
            <Trophy size={18} className="text-amber-400" aria-hidden="true" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-300">
              {summary.totalWon}
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              {summary.totalLost} Mağlubiyet
            </p>
          </div>
        </div>

        {/* Win Rate */}
        <div className="bg-neutral-950/70 border border-white/5 p-4 sm:p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs uppercase font-bold tracking-wider">Kazanma Oranı</span>
            <Percent size={18} className="text-cyan-400" aria-hidden="true" />
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-cyan-300">
              %{summary.winRate}
            </div>
            <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-cyan-400 h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, Math.max(0, summary.winRate))}%` }}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Most Played Game */}
        <div className="bg-neutral-950/70 border border-white/5 p-4 sm:p-5 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs uppercase font-bold tracking-wider">En Çok Oynanan</span>
            <Flame size={18} className="text-rose-400" aria-hidden="true" />
          </div>
          <div>
            {summary.mostPlayedGame ? (
              <>
                <div className="text-lg sm:text-xl font-bold text-white truncate">
                  {summary.mostPlayedGame.label}
                </div>
                <p className="text-xs text-emerald-400 mt-1 font-medium">
                  {summary.mostPlayedGame.played} maç ({summary.mostPlayedGame.won} galibiyet)
                </p>
              </>
            ) : (
              <>
                <div className="text-lg font-bold text-neutral-400">Henüz Yok</div>
                <p className="text-xs text-neutral-500 mt-1">Oyun oynayarak başlatın</p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Sub Navigation Tabs */}
      <div className="flex border-b border-white/10 gap-2 overflow-x-auto pb-2 custom-scrollbar" role="tablist" aria-label="İstatistik Detayları">
        <button
          role="tab"
          id="tab-overview"
          aria-selected={activeTab === 'overview'}
          aria-controls="panel-overview"
          onClick={() => {
            setActiveTab('overview');
            announce('Oyun Türleri Dağılımı sekmesi seçildi.', 'polite');
          }}
          className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
            activeTab === 'overview'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
              : 'text-neutral-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Oyun Türleri Dağılımı
        </button>

        <button
          role="tab"
          id="tab-breakdown"
          aria-selected={activeTab === 'breakdown'}
          aria-controls="panel-breakdown"
          onClick={() => {
            setActiveTab('breakdown');
            announce('Detaylı Oyun Karnesi sekmesi seçildi.', 'polite');
          }}
          className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
            activeTab === 'breakdown'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
              : 'text-neutral-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Detaylı Oyun Karnesi
        </button>

        <button
          role="tab"
          id="tab-achievements"
          aria-selected={activeTab === 'achievements'}
          aria-controls="panel-achievements"
          onClick={() => {
            setActiveTab('achievements');
            announce('Başarı Rozetleri sekmesi seçildi.', 'polite');
          }}
          className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
            activeTab === 'achievements'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
              : 'text-neutral-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Başarılar ({(summary.achievements || []).filter(a => a.unlocked).length}/{(summary.achievements || []).length})
        </button>

        {(summary.recentGames || []).length > 0 && (
          <button
            role="tab"
            id="tab-history"
            aria-selected={activeTab === 'history'}
            aria-controls="panel-history"
            onClick={() => {
              setActiveTab('history');
              announce('Son Oyunlar sekmesi seçildi.', 'polite');
            }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all focus:ring-2 focus:ring-emerald-500 focus:outline-none ${
              activeTab === 'history'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/30'
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Son Oyunlar
          </button>
        )}
      </div>

      {/* Tab Panels */}
      <div>
        {/* Panel 1: Overview & Most Played Game Types Breakdown */}
        {activeTab === 'overview' && (
          <div 
            id="panel-overview" 
            role="tabpanel" 
            aria-labelledby="tab-overview"
            className="space-y-4"
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp size={18} className="text-emerald-400" aria-hidden="true" />
                En Çok Oynanan Oyun Türleri Sıralaması
              </h4>
              <span className="text-xs text-neutral-400">
                {summary.totalPlayed > 0 ? `Toplam ${summary.totalPlayed} maç` : 'Henüz veri yok'}
              </span>
            </div>

            {summary.totalPlayed === 0 ? (
              <div className="text-center py-10 bg-neutral-950/40 rounded-2xl border border-white/5 p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                  <Gamepad2 size={24} />
                </div>
                <h5 className="font-bold text-white">Henüz Kayıtlı Oyun Yok</h5>
                <p className="text-sm text-neutral-400 max-w-sm mx-auto">
                  Lobide Tombala, Katil Kim, Amiral Battı, Sesli Pist veya Bilgi Yarışması oynayarak istatistiklerinizi oluşturmaya başlayabilirsiniz.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {summary.gameStatsList.map((stat, idx) => {
                  const isTop = idx === 0 && stat.played > 0;
                  return (
                    <div
                      key={stat.gameType}
                      className="bg-neutral-950/60 border border-white/5 hover:border-white/10 rounded-2xl p-4 transition-all"
                    >
                      <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                        <div className="flex items-center gap-3">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            isTop 
                              ? 'bg-amber-500 text-neutral-950' 
                              : idx === 1 && stat.played > 0 
                              ? 'bg-neutral-300 text-neutral-950' 
                              : 'bg-neutral-800 text-neutral-400'
                          }`}>
                            {idx + 1}
                          </span>
                          <div className="flex items-center gap-2">
                            {getGameIcon(stat.gameType)}
                            <span className="font-bold text-white text-base">
                              {stat.label}
                            </span>
                          </div>
                          {isTop && (
                            <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] uppercase font-extrabold rounded-md">
                              Favori
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-sm">
                          <span className="text-neutral-300 font-semibold">
                            {stat.played} Oyun
                          </span>
                          <span className="text-emerald-400 font-medium">
                            {stat.won} Galibiyet
                          </span>
                          <span className="px-2 py-0.5 bg-white/5 rounded-lg text-xs font-bold text-cyan-300">
                            %{stat.winRate} Başarı
                          </span>
                        </div>
                      </div>

                      {/* Bar indicator */}
                      <div className="w-full bg-neutral-800/80 h-2.5 rounded-full overflow-hidden flex" aria-hidden="true">
                        <div
                          className={`h-full rounded-full ${stat.config.barCol} transition-all duration-500`}
                          style={{
                            width: summary.totalPlayed > 0 
                              ? `${Math.max(4, Math.round((stat.played / summary.totalPlayed) * 100))}%` 
                              : '0%'
                          }}
                        />
                      </div>
                      <div className="flex justify-between items-center text-[11px] text-neutral-500 mt-1.5">
                        <span>Toplam oyunların %{stat.percentageOfTotal}'i</span>
                        <span>{stat.lost} Mağlubiyet</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Panel 2: Detailed Game Breakdown Cards */}
        {activeTab === 'breakdown' && (
          <div 
            id="panel-breakdown" 
            role="tabpanel" 
            aria-labelledby="tab-breakdown"
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {(summary.gameStatsList || []).map((stat) => (
              <div 
                key={stat.gameType}
                className="bg-neutral-950/70 border border-white/5 rounded-2xl p-5 space-y-4 hover:border-white/10 transition-all"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-xl ${stat.config.badgeBg} border ${stat.config.borderCol}`}>
                      {getGameIcon(stat.gameType)}
                    </div>
                    <div>
                      <h5 className="font-bold text-white text-base">{stat.label}</h5>
                      <span className="text-xs text-neutral-400">
                        {stat.played > 0 ? `${stat.played} maç yapıldı` : 'Henüz oynanmadı'}
                      </span>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${stat.config.badgeBg} ${stat.config.textCol}`}>
                    %{stat.winRate} Galibiyet
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-white/5 p-2.5 rounded-xl">
                    <p className="text-[10px] text-neutral-400 uppercase font-bold">Oynanan</p>
                    <p className="text-lg font-bold text-white">{stat.played}</p>
                  </div>
                  <div className="bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20">
                    <p className="text-[10px] text-emerald-400 uppercase font-bold">Zafer</p>
                    <p className="text-lg font-bold text-emerald-300">{stat.won}</p>
                  </div>
                  <div className="bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20">
                    <p className="text-[10px] text-rose-400 uppercase font-bold">Yenilgi</p>
                    <p className="text-lg font-bold text-rose-300">{stat.lost}</p>
                  </div>
                </div>

                {stat.played > 0 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-neutral-400">
                      <span>Kazanma Oranı</span>
                      <span className="font-bold text-white">%{stat.winRate}</span>
                    </div>
                    <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden" aria-hidden="true">
                      <div 
                        className={`h-full ${stat.config.barCol}`} 
                        style={{ width: `${stat.winRate}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Panel 3: Achievements & Milestones */}
        {activeTab === 'achievements' && (
          <div 
            id="panel-achievements" 
            role="tabpanel" 
            aria-labelledby="tab-achievements"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
          >
            {(summary.achievements || []).map((ach) => (
              <div 
                key={ach.id}
                className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                  ach.unlocked 
                    ? 'bg-emerald-950/20 border-emerald-500/30' 
                    : 'bg-neutral-950/40 border-white/5 opacity-60'
                }`}
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                  ach.unlocked ? 'bg-emerald-500/20 border border-emerald-500/30' : 'bg-neutral-800 text-neutral-500'
                }`}>
                  {ach.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <h5 className={`font-bold text-sm ${ach.unlocked ? 'text-emerald-300' : 'text-neutral-300'}`}>
                      {ach.title}
                    </h5>
                    {ach.unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold px-1.5 py-0.5 bg-emerald-500/20 rounded">
                        <CheckCircle2 size={12} /> Açıldı
                      </span>
                    ) : (
                      <span className="text-[10px] text-neutral-500 font-bold px-1.5 py-0.5 bg-neutral-800 rounded">
                        Kilitli
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-400 mb-2 leading-relaxed">
                    {ach.description}
                  </p>
                  <p className="text-[11px] font-semibold text-neutral-400">
                    İlerleme: <span className={ach.unlocked ? 'text-emerald-400' : 'text-neutral-300'}>{ach.progressText}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Panel 4: Recent Game History */}
        {activeTab === 'history' && (summary.recentGames || []).length > 0 && (
          <div 
            id="panel-history" 
            role="tabpanel" 
            aria-labelledby="tab-history"
            className="space-y-2.5"
          >
            {(summary.recentGames || []).map((rec) => {
              const cfg = GAME_TYPE_CONFIG[rec.gameType] || GAME_TYPE_CONFIG['Genel'];
              const dateStr = new Date(rec.timestamp).toLocaleDateString('tr-TR', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <div 
                  key={rec.id}
                  className="flex items-center justify-between p-3.5 bg-neutral-950/60 border border-white/5 rounded-2xl"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${cfg.badgeBg} border ${cfg.borderCol}`}>
                      {getGameIcon(rec.gameType)}
                    </div>
                    <div>
                      <h5 className="font-bold text-white text-sm">{rec.roomName || cfg.label}</h5>
                      <span className="text-xs text-neutral-500">{dateStr}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {rec.isWon ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/20 px-2.5 py-1 rounded-xl border border-emerald-500/30">
                        <Trophy size={14} /> Zafer
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-400 bg-neutral-800 px-2.5 py-1 rounded-xl">
                        Tamamlandı
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
