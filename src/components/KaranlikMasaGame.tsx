import React, { useState, useEffect } from 'react';
import { useKaranlikMasaGame } from '../hooks/useKaranlikMasaGame';
import { KaranlikMasaLobbyView } from './karanlikMasa/KaranlikMasaLobbyView';
import { RoleSelectionView } from './karanlikMasa/RoleSelectionView';
import { FieldDetectiveView } from './karanlikMasa/FieldDetectiveView';
import { CrimeLabAnalystView } from './karanlikMasa/CrimeLabAnalystView';
import { InterrogationRoomView } from './karanlikMasa/InterrogationRoomView';
import { CaseBoardAccusationView } from './karanlikMasa/CaseBoardAccusationView';
import { IntercomDrawer } from './karanlikMasa/IntercomDrawer';
import { 
  ShieldAlert, 
  Compass, 
  Microscope, 
  Scale, 
  Info, 
  Users,
  X,
  UserCheck,
  Eye,
  LogOut
} from 'lucide-react';
import { soundEffects } from '../lib/soundEffects';
import { announce } from '../lib/announcer';

interface KaranlikMasaGameProps {
  room?: any;
  user?: any;
  allUsers?: any;
  onExit?: () => void;
}

export const KaranlikMasaGame: React.FC<KaranlikMasaGameProps> = ({ room, user, allUsers, onExit }) => {
  const {
    scenario,
    gameState,
    myRole,
    isHost,
    currentUserId,
    currentUserName,
    activeTab,
    setActiveTab,
    startGame,
    selectRole,
    selectCase,
    switchRole,
    sweepLocationZone,
    collectClue,
    sendClueToLab,
    startLabAnalysis,
    advanceLabStep,
    searchArchive,
    interrogateSuspect,
    sendRadioMessage,
    submitAccusation,
    restartCase
  } = useKaranlikMasaGame({ room, user, allUsers });

  const [showBriefingModal, setShowBriefingModal] = useState(false);
  const [showIntercom, setShowIntercom] = useState(true);

  const isSpectator = myRole === 'spectator';
  const isFieldDetective = myRole === 'field_detective';
  const isCrimeLabAnalyst = myRole === 'crime_lab_analyst';

  // Strict Role Tab Isolation: Prevent unauthorized cross-role tab viewing
  useEffect(() => {
    if (isFieldDetective && activeTab === 'lab') {
      setActiveTab('scene');
    } else if (isCrimeLabAnalyst && activeTab === 'scene') {
      setActiveTab('lab');
    }
  }, [isFieldDetective, isCrimeLabAnalyst, activeTab, setActiveTab]);

  // 1. Lobby Waiting Phase: When roomStatus is not IN_PROGRESS, show Lobby view
  if (gameState.roomStatus !== 'IN_PROGRESS') {
    return (
      <main className="min-h-screen bg-neutral-950 text-neutral-100 py-6 px-4">
        {onExit && (
          <div className="max-w-4xl mx-auto mb-4 flex justify-end">
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-2xl border border-neutral-800 text-xs font-bold flex items-center gap-2 transition-colors focus:ring-2 focus:ring-amber-400 outline-none"
              aria-label="Lobiden ve Masadan Ayrıl"
            >
              <LogOut size={16} aria-hidden="true" />
              <span>Masadan Ayrıl</span>
            </button>
          </div>
        )}
        <KaranlikMasaLobbyView
          scenario={scenario}
          gameState={gameState}
          isHost={isHost}
          myRole={myRole}
          currentUserId={currentUserId}
          currentUserName={currentUserName}
          onSelectRole={selectRole}
          onSelectCase={selectCase}
          onStartGame={startGame}
        />
      </main>
    );
  }

  // 2. If game is in role selection phase and player hasn't chosen role yet
  if (gameState.phase === 'role_selection' && myRole === 'spectator' && !gameState.players.fieldDetectiveId) {
    return (
      <main className="min-h-screen bg-neutral-950 text-neutral-100 py-6 px-4">
        <RoleSelectionView 
          scenario={scenario} 
          gameState={gameState} 
          onSelectRole={selectRole} 
        />
      </main>
    );
  }

  const roleLabel = 
    isFieldDetective ? 'Saha Dedektifi' : 
    isCrimeLabAnalyst ? 'Kriminal Analist' : 'Gözlemci (Seyirci)';

  const roleColor = 
    isFieldDetective ? 'text-emerald-400 bg-emerald-950/60 border-emerald-500/40' : 
    isCrimeLabAnalyst ? 'text-cyan-400 bg-cyan-950/60 border-cyan-500/40' : 
    'text-amber-300 bg-amber-950/60 border-amber-500/40';

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 p-3 sm:p-6 pb-24 space-y-6">
      {/* Top Header Bar */}
      <header className="bg-neutral-900 border border-neutral-800 rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <ShieldAlert size={18} aria-hidden="true" />
              <span>Karanlık Masa: Cinayet Büro</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">
              {scenario.title}
            </h1>
          </div>

          {/* Role Status & Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <div className={`px-3.5 py-1.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2 ${roleColor}`}>
              {isSpectator ? (
                <Eye size={16} aria-hidden="true" />
              ) : (
                <UserCheck size={16} aria-hidden="true" />
              )}
              <span>Göreviniz: {roleLabel}</span>
            </div>

            {/* Case Briefing Button */}
            <button
              type="button"
              onClick={() => {
                soundEffects.playUiClick();
                setShowBriefingModal(true);
                announce('Vaka dosyası ve maktul bilgisi açıldı.');
              }}
              className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold rounded-2xl border border-neutral-700 transition-colors flex items-center gap-1.5 focus:ring-2 focus:ring-amber-400 outline-none"
              aria-label="Vaka Dosyası ve Maktul Brifingini İncele"
            >
              <Info size={14} aria-hidden="true" />
              <span>Vaka Dosyası</span>
            </button>

            {onExit && (
              <button
                type="button"
                onClick={onExit}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-rose-300 hover:text-rose-200 text-xs font-bold rounded-2xl border border-neutral-700 transition-colors flex items-center gap-1.5 focus:ring-2 focus:ring-rose-400 outline-none"
                aria-label="Oyundan Çık ve Lobiye Dön"
              >
                <LogOut size={14} aria-hidden="true" />
                <span>Çıkış</span>
              </button>
            )}
          </div>
        </div>

        {/* Primary View Navigation Tabs - Strictly Isolated by Role */}
        <nav 
          aria-label={`${roleLabel} Menü Sekmeleri`} 
          className={`grid gap-2 pt-2 border-t border-neutral-800 ${
            isSpectator ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {/* Saha Dedektifi Tab (Visible ONLY to Field Detective & Spectator) */}
          {(isFieldDetective || isSpectator) && (
            <button
              type="button"
              onClick={() => {
                soundEffects.playUiClick();
                setActiveTab('scene');
                announce('Saha Olay Yeri ve Delil Arama Alanı seçildi.');
              }}
              className={`py-3 px-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all outline-none focus:ring-2 focus:ring-emerald-400 ${
                activeTab === 'scene'
                  ? 'bg-emerald-600 text-white shadow-lg'
                  : 'bg-neutral-950 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-neutral-800'
              }`}
              aria-current={activeTab === 'scene' ? 'page' : undefined}
              aria-label="Saha Dedektifi Paneli: Olay Yeri Mekanları ve Delil Toplama Çantası"
            >
              <Compass size={18} aria-hidden="true" />
              <span>{isSpectator ? '1. Olay Yeri (İzle)' : '1. Olay Yeri & Deliller'}</span>
            </button>
          )}

          {/* Kriminal Analist Tab (Visible ONLY to Crime Lab Analyst & Spectator) */}
          {(isCrimeLabAnalyst || isSpectator) && (
            <button
              type="button"
              onClick={() => {
                soundEffects.playUiClick();
                setActiveTab('lab');
                announce('Adli Tıp Laboratuvarı ve Emniyet Arşivi seçildi.');
              }}
              className={`py-3 px-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all outline-none focus:ring-2 focus:ring-cyan-400 ${
                activeTab === 'lab'
                  ? 'bg-cyan-600 text-white shadow-lg'
                  : 'bg-neutral-950 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-neutral-800'
              }`}
              aria-current={activeTab === 'lab' ? 'page' : undefined}
              aria-label="Kriminal Analist Paneli: Adli Tıp Laboratuvarı ve Merkez Emniyet Arşivi"
            >
              <Microscope size={18} aria-hidden="true" />
              <span>{isSpectator ? '2. Laboratuvar & Arşiv (İzle)' : '1. Laboratuvar & Arşiv'}</span>
            </button>
          )}

          {/* Ortak Şüpheli Sorgu Odası Tab (Visible to BOTH Roles & Spectator) */}
          <button
            type="button"
            onClick={() => {
              soundEffects.playUiClick();
              setActiveTab('interrogation');
              announce('Ortak Şüpheli Sorgu Odası seçildi.');
            }}
            className={`py-3 px-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all outline-none focus:ring-2 focus:ring-amber-400 ${
              activeTab === 'interrogation'
                ? 'bg-amber-600 text-white shadow-lg'
                : 'bg-neutral-950 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-neutral-800'
            }`}
            aria-current={activeTab === 'interrogation' ? 'page' : undefined}
            aria-label="Ortak Şüpheli Sorgu Odası: Şüphelileri Sorgula ve Çapraz Sorgulama Yap"
          >
            <Users size={18} aria-hidden="true" />
            <span>{isSpectator ? '3. Sorgu Odası (İzle)' : '2. Sorgu Odası (Ortak)'}</span>
          </button>

          {/* Karar & İtham Masası Tab (Visible to BOTH Roles & Spectator) */}
          <button
            type="button"
            onClick={() => {
              soundEffects.playUiClick();
              setActiveTab('board');
              announce('Karar ve İtham Masası seçildi.');
            }}
            className={`py-3 px-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all outline-none focus:ring-2 focus:ring-rose-400 ${
              activeTab === 'board'
                ? 'bg-rose-600 text-white shadow-lg'
                : 'bg-neutral-950 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-neutral-800'
            }`}
            aria-current={activeTab === 'board' ? 'page' : undefined}
            aria-label="Karar ve İtham Masası: Katili Belirle ve Ortak Kararla Mahkemeye Sevk Et"
          >
            <Scale size={18} aria-hidden="true" />
            <span>{isSpectator ? '4. Karar & İtham (İzle)' : '3. Karar & İtham (Ortak)'}</span>
          </button>
        </nav>
      </header>

      {/* Main Active Panel View - Role Enforced & Render Isolated */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Saha Dedektifi View: Only rendered for field detective or spectator */}
          {(isFieldDetective || isSpectator) && activeTab === 'scene' && (
            <FieldDetectiveView
              scenario={scenario}
              gameState={gameState}
              isReadOnly={isSpectator}
              onCollectClue={collectClue}
              onSendClueToLab={sendClueToLab}
              onSweepLocationZone={sweepLocationZone}
            />
          )}

          {/* Kriminal Analist View: Only rendered for crime lab analyst or spectator */}
          {(isCrimeLabAnalyst || isSpectator) && activeTab === 'lab' && (
            <CrimeLabAnalystView
              scenario={scenario}
              gameState={gameState}
              isReadOnly={isSpectator}
              onStartLabAnalysis={startLabAnalysis}
              onAdvanceLabStep={advanceLabStep}
              onSearchArchive={searchArchive}
              onSendRadioMessage={sendRadioMessage}
            />
          )}

          {/* Ortak Şüpheli Sorgu Odası: Rendered for both roles and spectator */}
          {activeTab === 'interrogation' && (
            <InterrogationRoomView
              scenario={scenario}
              gameState={gameState}
              myRole={myRole}
              isReadOnly={isSpectator}
              onInterrogateSuspect={interrogateSuspect}
            />
          )}

          {/* Ortak Karar & İtham Masası: Rendered for both roles and spectator */}
          {activeTab === 'board' && (
            <CaseBoardAccusationView
              scenario={scenario}
              gameState={gameState}
              isReadOnly={isSpectator}
              onSubmitAccusation={submitAccusation}
              onRestartCase={restartCase}
            />
          )}
        </div>

        {/* Side Operational Intercom / Radio Drawer */}
        <div className="lg:col-span-1">
          <IntercomDrawer
            gameState={gameState}
            isReadOnly={isSpectator}
            onSendRadioMessage={sendRadioMessage}
            isOpen={showIntercom}
            onToggle={() => setShowIntercom(!showIntercom)}
          />
        </div>
      </div>

      {/* Case Briefing Accessible Modal */}
      {showBriefingModal && (
        <div 
          role="dialog" 
          aria-modal="true" 
          aria-labelledby="briefing-dialog-title"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="bg-neutral-900 border border-neutral-700 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div className="flex items-center gap-2 text-amber-400">
                <ShieldAlert size={24} aria-hidden="true" />
                <h2 id="briefing-dialog-title" className="text-xl font-bold text-white">
                  Resmi Vaka Dosyası
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowBriefingModal(false)}
                className="p-2 text-neutral-400 hover:text-white rounded-xl bg-neutral-800 focus:ring-2 focus:ring-amber-400 outline-none"
                aria-label="Vaka dosyasını kapat"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 text-neutral-300 text-sm leading-relaxed">
              <p>{scenario.briefing}</p>

              <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-800 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
                  Maktul Bilgisi:
                </span>
                <p><strong>İsim:</strong> {scenario.victim.name} ({scenario.victim.age} Yaşında)</p>
                <p><strong>Meslek:</strong> {scenario.victim.occupation}</p>
                <p><strong>Ölüm Sebebi:</strong> {scenario.victim.causeOfDeath}</p>
                <p><strong>Bulunma Hali:</strong> {scenario.victim.foundCondition}</p>
                <p><strong>Arka Plan:</strong> {scenario.victim.background}</p>
              </div>

              <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-800 space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
                  Olay Yeri & Saat:
                </span>
                <p>{scenario.incidentLocation}</p>
                <p className="text-neutral-400">{scenario.incidentTime}</p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-neutral-800">
              <button
                type="button"
                onClick={() => setShowBriefingModal(false)}
                className="px-6 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-2xl text-sm focus:ring-2 focus:ring-amber-400 outline-none"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
