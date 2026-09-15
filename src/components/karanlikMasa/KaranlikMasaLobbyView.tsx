import React, { useState, useEffect, useRef } from 'react';
import { ALL_CASE_SCENARIOS } from '../../data/caseRegistry';
import { CaseScenario, KaranlikMasaGameState, KaranlikMasaParticipant } from '../../types/karanlikMasaTypes';
import { 
  ShieldAlert, 
  Users, 
  Play, 
  Clock, 
  UserCheck, 
  Compass, 
  Microscope, 
  Eye, 
  Sparkles,
  Info,
  CheckCircle2,
  FolderOpen,
  Shuffle
} from 'lucide-react';
import { soundEffects } from '../../lib/soundEffects';
import { announce } from '../../lib/announcer';
import { CaseSelectorModal } from './CaseSelectorModal';

interface KaranlikMasaLobbyViewProps {
  scenario: CaseScenario;
  gameState: KaranlikMasaGameState;
  isHost: boolean;
  myRole: 'field_detective' | 'crime_lab_analyst' | 'spectator';
  currentUserId: string;
  currentUserName: string;
  onSelectRole: (role: 'field_detective' | 'crime_lab_analyst') => void;
  onSelectCase?: (caseId: string, variantId?: string) => void;
  onStartGame: () => void;
}

export const KaranlikMasaLobbyView: React.FC<KaranlikMasaLobbyViewProps> = ({
  scenario,
  gameState,
  isHost,
  myRole,
  currentUserId,
  currentUserName,
  onSelectRole,
  onSelectCase,
  onStartGame
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const caseSelectorTriggerRef = useRef<HTMLButtonElement>(null);
  const [showCaseSelector, setShowCaseSelector] = useState(false);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const fieldPlayerId = gameState.players?.fieldDetectiveId;
  const fieldPlayerName = gameState.players?.fieldDetectiveName;
  const labPlayerId = gameState.players?.crimeLabAnalystId;
  const labPlayerName = gameState.players?.crimeLabAnalystName;

  const isFieldMine = fieldPlayerId === currentUserId;
  const isLabMine = labPlayerId === currentUserId;

  // 2 distinct players required for starting the game
  const hasBothDistinctPlayers = !!(
    fieldPlayerId && 
    labPlayerId && 
    fieldPlayerId !== labPlayerId
  );
  const isReadyToStart = hasBothDistinctPlayers;

  const spectatorList = gameState.spectators || [];
  const isSpectator = myRole === 'spectator';

  return (
    <section 
      aria-labelledby="lobby-heading"
      className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 text-neutral-100"
    >
      {/* Case Selector Modal */}
      {showCaseSelector && onSelectCase && (
        <CaseSelectorModal
          currentCaseId={gameState.caseId}
          currentVariantId={gameState.activeVariantId}
          onSelectCase={(caseId, variantId) => {
            onSelectCase(caseId, variantId);
            setShowCaseSelector(false);
            caseSelectorTriggerRef.current?.focus();
          }}
          onClose={() => {
            setShowCaseSelector(false);
            caseSelectorTriggerRef.current?.focus();
          }}
        />
      )}

      {/* Header & Case Dossier Summary */}
      <div className="bg-neutral-900 border border-neutral-700 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3 text-amber-400">
            <ShieldAlert size={28} aria-hidden="true" />
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">
              İstanbul Emniyet Müdürlüğü - Cinayet Büro Amirliği
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Host Case Select Button */}
            {isHost && onSelectCase && (
              <button
                ref={caseSelectorTriggerRef}
                type="button"
                onClick={() => {
                  soundEffects.playUiClick();
                  announce('Vaka arşiv penceresi açılıyor...');
                  setShowCaseSelector(true);
                }}
                className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-neutral-950 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md transition-all cursor-pointer focus:ring-2 focus:ring-amber-300 focus:outline-none"
                aria-label={`Vaka dosyasını değiştir. Şu an seçili: Vaka ${scenario.caseNumber}, ${scenario.title}. Toplam ${ALL_CASE_SCENARIOS.length} vaka mevcut.`}
              >
                <FolderOpen size={14} aria-hidden="true" />
                <span>Vaka Değiştir ({scenario.caseNumber}/{ALL_CASE_SCENARIOS.length})</span>
              </button>
            )}

            {/* Lobby status badge */}
            <div 
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border ${
                isReadyToStart
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
                  : 'bg-amber-950/80 text-amber-300 border-amber-500/50 animate-pulse'
              }`}
              aria-live="polite"
            >
              {isReadyToStart ? (
                <>
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>Masada 2 Dedektif Hazır • Başlatılabilir</span>
                </>
              ) : (
                <>
                  <Clock size={14} aria-hidden="true" />
                  <span>2. Dedektif Oyuncusu Bekleniyor...</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2">
          <h1 
            id="lobby-heading" 
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl sm:text-3xl font-black text-white outline-none"
          >
            {scenario.title} — Bekleme Masası
          </h1>
          {scenario.activeVariantId && (
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-950 text-amber-300 border border-amber-500/40 flex items-center gap-1">
              <Shuffle size={12} />
              <span>Dinamik Gerçeklik Aktif</span>
            </span>
          )}
        </div>

        <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
          {scenario.briefing}
        </p>

        {/* Case Info Snippet */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs sm:text-sm">
          <div className="bg-neutral-950/80 p-3 rounded-2xl border border-neutral-800 space-y-1">
            <span className="text-neutral-400 font-bold block">Maktul:</span>
            <span className="text-white font-semibold">{scenario.victim.name} ({scenario.victim.age} Yaşında)</span>
            <p className="text-neutral-400 text-xs">{scenario.victim.occupation}</p>
          </div>
          <div className="bg-neutral-950/80 p-3 rounded-2xl border border-neutral-800 space-y-1">
            <span className="text-neutral-400 font-bold block">Olay Yeri & Saat:</span>
            <span className="text-white font-semibold">{scenario.incidentLocation}</span>
            <p className="text-neutral-400 text-xs">{scenario.incidentTime}</p>
          </div>
        </div>
      </div>

      {/* Players in Table (Slots) */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Users className="text-amber-400" size={20} aria-hidden="true" />
              <span>Masadaki Dedektif Koltukları (2 Kişilik)</span>
            </h2>
            <p className="text-xs text-neutral-400">
              Oyunun başlayabilmesi için her iki koltukta farklı birer oyuncunun oturması gereklidir.
            </p>
          </div>

          <div className="text-xs font-bold text-neutral-400">
            {spectatorList.length > 0 && (
              <span className="px-2.5 py-1 rounded-xl bg-neutral-800 border border-neutral-700 text-neutral-300 flex items-center gap-1.5">
                <Eye size={14} aria-hidden="true" />
                <span>{spectatorList.length} Seyirci</span>
              </span>
            )}
          </div>
        </div>

        {/* Slot Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Slot 1: Field Detective */}
          <div className={`p-5 rounded-2xl border-2 transition-all ${
            isFieldMine 
              ? 'bg-emerald-950/50 border-emerald-400 ring-2 ring-emerald-500/20 text-white' 
              : fieldPlayerId
                ? 'bg-emerald-950/30 border-emerald-500/40 text-white'
                : 'bg-neutral-950/60 border-neutral-800 text-neutral-400'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Compass size={18} aria-hidden="true" />
                <span>1. Saha Dedektifi</span>
              </div>
              {isFieldMine ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-200 text-xs font-bold border border-emerald-400/30">
                  Sizin Göreviniz
                </span>
              ) : fieldPlayerId ? (
                <span className="px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 text-xs font-bold">
                  {fieldPlayerId === gameState.hostId ? 'Masa Kurucusu' : 'Dolu'}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold">
                  Boş Koltuk
                </span>
              )}
            </div>

            <div className="space-y-1">
              <div className="font-bold text-base text-white">
                {fieldPlayerName || 'Boş Dedektif Koltuğu'}
              </div>
              <p className="text-xs text-neutral-300">
                Olay yerini tarar, fiziksel delilleri toplar ve şüphelileri sorgular.
              </p>
            </div>

            {!isSpectator && !isFieldMine && (
              <button
                type="button"
                onClick={() => {
                  soundEffects.playUiClick();
                  onSelectRole('field_detective');
                }}
                className="mt-4 w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors focus:ring-2 focus:ring-emerald-400 outline-none"
                aria-label="Saha Dedektifi koltuğuna geç"
              >
                <UserCheck size={16} aria-hidden="true" />
                <span>Saha Dedektifi Koltuğuna Geç</span>
              </button>
            )}
          </div>

          {/* Slot 2: Crime Lab Analyst */}
          <div className={`p-5 rounded-2xl border-2 transition-all ${
            isLabMine
              ? 'bg-cyan-950/50 border-cyan-400 ring-2 ring-cyan-500/20 text-white'
              : labPlayerId
                ? 'bg-cyan-950/30 border-cyan-500/40 text-white'
                : 'bg-neutral-950/60 border-neutral-800 text-neutral-400'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                <Microscope size={18} aria-hidden="true" />
                <span>2. Kriminal Analist</span>
              </div>
              {isLabMine ? (
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/30 text-cyan-200 text-xs font-bold border border-cyan-400/30">
                  Sizin Göreviniz
                </span>
              ) : labPlayerId ? (
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold">
                  {labPlayerId === gameState.hostId ? 'Masa Kurucusu' : 'Dolu'}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold animate-pulse">
                  2. Oyuncu Bekleniyor...
                </span>
              )}
            </div>

            <div className="space-y-1">
              <div className="font-bold text-base text-white">
                {labPlayerName || '2. Oyuncu Bekleniyor...'}
              </div>
              <p className="text-xs text-neutral-300">
                Gelen delilleri laboratuvarda test eder ve emniyet arşivini araştırır.
              </p>
            </div>

            {!isSpectator && !isLabMine && (
              <button
                type="button"
                onClick={() => {
                  soundEffects.playUiClick();
                  onSelectRole('crime_lab_analyst');
                }}
                className="mt-4 w-full py-2.5 px-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors focus:ring-2 focus:ring-cyan-400 outline-none"
                aria-label="Kriminal Analist koltuğuna geç"
              >
                <UserCheck size={16} aria-hidden="true" />
                <span>Kriminal Analist Koltuğuna Geç</span>
              </button>
            )}
          </div>
        </div>

        {/* Spectator announcement if current user is spectator */}
        {isSpectator && (
          <div 
            className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs sm:text-sm space-y-1"
            role="status"
          >
            <div className="flex items-center gap-2 font-bold text-amber-300">
              <Eye size={16} aria-hidden="true" />
              <span>Gözlemci (Seyirci) Modundasınız</span>
            </div>
            <p>
              Masa dedektif kadrosu doludur. Oyun başlatıldığında soruşturmayı canlı olarak takip edebileceksiniz.
            </p>
          </div>
        )}

        {/* Action / Start Game Section */}
        <div className="pt-4 border-t border-neutral-800 space-y-3">
          {isHost ? (
            <div className="space-y-2">
              <button
                type="button"
                disabled={!isReadyToStart}
                onClick={onStartGame}
                className={`w-full py-4 px-6 rounded-2xl font-black text-base sm:text-lg flex items-center justify-center gap-3 transition-all outline-none shadow-xl ${
                  isReadyToStart
                    ? 'bg-amber-500 hover:bg-amber-400 text-neutral-950 focus:ring-4 focus:ring-amber-300 cursor-pointer scale-100 hover:scale-[1.01]'
                    : 'bg-neutral-800 text-neutral-500 border border-neutral-700 cursor-not-allowed opacity-70'
                }`}
                aria-label={
                  isReadyToStart
                    ? 'Oyunu Başlat: Masadaki 2 dedektifle soruşturmayı başlat'
                    : 'Oyunu Başlat butonu deaktif. 2. oyuncunun masaya katılması bekleniyor.'
                }
              >
                <Play size={22} aria-hidden="true" className={isReadyToStart ? 'fill-current' : ''} />
                <span>{isReadyToStart ? 'Oyunu Başlat' : '2. Oyuncu Bekleniyor (Oyunu Başlat Deaktif)'}</span>
              </button>

              {!isReadyToStart && (
                <p 
                  className="text-xs text-center text-amber-400 font-medium"
                  aria-live="polite"
                >
                  Masa Kurucususunuz. İkinci oyuncu masaya bağlandığında bu buton aktifleşecektir.
                </p>
              )}
            </div>
          ) : (
            <div 
              className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 text-center space-y-1"
              aria-live="polite"
            >
              <span className="text-sm font-bold text-amber-400 block">
                {isReadyToStart ? 'Masa Hazır!' : 'Oyuncular Bekleniyor...'}
              </span>
              <p className="text-xs text-neutral-400">
                Masa kurucusunun (<strong className="text-neutral-200">{gameState.hostName || 'Host'}</strong>) "Oyunu Başlat" butonuna tıklaması bekleniyor.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
