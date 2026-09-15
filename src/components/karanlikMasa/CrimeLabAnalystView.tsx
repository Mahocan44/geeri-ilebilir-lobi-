import React, { useState, useRef, useEffect } from 'react';
import { 
  CaseScenario, 
  KaranlikMasaGameState, 
  EvidenceClue, 
  ArchiveRecord 
} from '../../types/karanlikMasaTypes';
import { 
  Microscope, 
  Database, 
  Search, 
  CheckCircle2, 
  Flame, 
  Cpu, 
  FileText, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Send,
  Radio
} from 'lucide-react';
import { soundEffects } from '../../lib/soundEffects';
import { announce } from '../../lib/announcer';
import { getDynamicArchiveSuggestions } from '../../lib/karanlikMasaFogOfWar';

interface CrimeLabAnalystViewProps {
  scenario: CaseScenario;
  gameState: KaranlikMasaGameState;
  isReadOnly?: boolean;
  onStartLabAnalysis: (clueId: string) => void;
  onAdvanceLabStep: () => void;
  onSearchArchive: (keyword: string) => void;
  onSendRadioMessage: (text: string) => void;
}

export const CrimeLabAnalystView: React.FC<CrimeLabAnalystViewProps> = ({
  scenario,
  gameState,
  isReadOnly = false,
  onStartLabAnalysis,
  onAdvanceLabStep,
  onSearchArchive,
  onSendRadioMessage
}) => {
  const [subTab, setSubTab] = useState<'lab' | 'archive' | 'radio'>('lab');
  const [searchQuery, setSearchQuery] = useState('');
  const [radioInput, setRadioInput] = useState('');

  const headingRef = useRef<HTMLHeadingElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [subTab]);

  const activeClue = gameState?.activeLabClueId 
    ? (scenario?.clues || []).find(c => c.id === gameState.activeLabClueId) 
    : null;

  const currentStep = (activeClue && activeClue.labSteps && activeClue.labSteps[gameState?.labCurrentStepIndex || 0]) || null;
  const totalSteps = activeClue && activeClue.labSteps ? activeClue.labSteps.length : 0;

  const sentToLabClueIds = gameState?.sentToLabClueIds || [];
  const completedLabClueIds = gameState?.completedLabClueIds || [];
  const discoveredArchiveIds = gameState?.discoveredArchiveIds || [];
  const labReports = gameState?.labReports || {};

  // Clues in lab queue
  const labQueueClues = (scenario?.clues || []).filter(c => 
    sentToLabClueIds.includes(c.id) && !completedLabClueIds.includes(c.id)
  );

  // Completed lab clues
  const completedClues = (scenario?.clues || []).filter(c => 
    completedLabClueIds.includes(c.id)
  );

  // Discovered archive records
  const discoveredRecords = (scenario?.archiveRecords || []).filter(r => 
    discoveredArchiveIds.includes(r.id)
  );

  const handleArchiveSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    onSearchArchive(searchQuery.trim());
    setSearchQuery('');
  };

  const handleRadioSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!radioInput.trim()) return;
    onSendRadioMessage(radioInput.trim());
    setRadioInput('');
  };

  return (
    <div className="space-y-6 text-neutral-100">
      {/* Read-only spectator banner */}
      {isReadOnly && (
        <div 
          className="p-3.5 bg-neutral-900 border border-cyan-500/40 rounded-2xl flex items-center justify-between gap-3 text-cyan-300 text-xs sm:text-sm shadow-md"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2">
            <span className="font-bold uppercase tracking-wider">👁️ Seyirci (Salt Okunur Mod)</span>
            <span className="text-neutral-400">• Laboratuvar ve Arşiv incelemeleri canlı izleniyor</span>
          </div>
          <span className="text-xs text-neutral-500 hidden sm:inline">Raporlar ve arşiv taramaları anlık yansıtılır</span>
        </div>
      )}

      {/* Sub Navigation */}
      <nav aria-label="Kriminal Analist Menüsü" className="grid grid-cols-3 gap-2 p-1.5 bg-neutral-900 border border-neutral-800 rounded-2xl">
        <button
          type="button"
          onClick={() => {
            soundEffects.playUiClick();
            setSubTab('lab');
            announce('Laboratuvar Masası açıldı.');
          }}
          className={`py-3 px-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors outline-none focus:ring-2 focus:ring-cyan-400 ${
            subTab === 'lab' 
              ? 'bg-cyan-600 text-white shadow-md' 
              : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
          }`}
          aria-current={subTab === 'lab' ? 'page' : undefined}
          aria-label={`Laboratuvar Masası. Bekleyen delil: ${labQueueClues.length}`}
        >
          <Microscope size={16} aria-hidden="true" />
          <span>1. Laboratuvar ({labQueueClues.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEffects.playUiClick();
            setSubTab('archive');
            announce('Merkez Emniyet Arşivi ve Veritabanı açıldı.');
          }}
          className={`py-3 px-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors outline-none focus:ring-2 focus:ring-cyan-400 ${
            subTab === 'archive' 
              ? 'bg-cyan-600 text-white shadow-md' 
              : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
          }`}
          aria-current={subTab === 'archive' ? 'page' : undefined}
          aria-label={`Merkez Emniyet Arşivi. Bulunan kayıt: ${discoveredRecords.length}`}
        >
          <Database size={16} aria-hidden="true" />
          <span>2. Arşiv & HTS ({discoveredRecords.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEffects.playUiClick();
            setSubTab('radio');
            announce('Saha Telsiz İletişimi açıldı.');
          }}
          className={`py-3 px-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors outline-none focus:ring-2 focus:ring-cyan-400 ${
            subTab === 'radio' 
              ? 'bg-cyan-600 text-white shadow-md' 
              : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
          }`}
          aria-current={subTab === 'radio' ? 'page' : undefined}
          aria-label="Saha Telsiz İletişimi ve Mesajlaşma"
        >
          <Radio size={16} aria-hidden="true" />
          <span>3. Saha Telsizi</span>
        </button>
      </nav>

      {/* SUB-TAB 1: LABORATORY DESK & FORENSIC TESTS */}
      {subTab === 'lab' && (
        <section aria-labelledby="lab-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
            <div>
              <h2 
                id="lab-heading" 
                ref={headingRef}
                tabIndex={-1}
                className="text-xl font-bold text-white outline-none flex items-center gap-2"
              >
                <Microscope className="text-cyan-400" size={22} aria-hidden="true" />
                Adli Tıp & Kriminal İnceleme Masası
              </h2>
              <p className="text-xs text-neutral-400">
                Saha dedektifinin gönderdiği fiziksel delilleri spektrometre, AFIS ve siber adli araçlarla analiz edin.
              </p>
            </div>
          </div>

          {/* Active Ongoing Forensic Test Container */}
          {activeClue && currentStep ? (
            <div 
              className="bg-cyan-950/60 border-2 border-cyan-500 rounded-3xl p-6 space-y-6 shadow-2xl animate-fade-in"
              role="region"
              aria-labelledby="active-analysis-heading"
            >
              <div className="flex items-center justify-between border-b border-cyan-500/40 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                    🔬 Aktif İnceleme Sürüyor
                  </span>
                  <h3 id="active-analysis-heading" className="text-2xl font-black text-white">
                    {activeClue.name}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-cyan-300 block">Aşama:</span>
                  <span className="text-lg font-black text-white">
                    {gameState.labCurrentStepIndex + 1} / {totalSteps}
                  </span>
                </div>
              </div>

              {/* Step Instruction */}
              <div className="bg-neutral-950 p-5 rounded-2xl border border-cyan-500/30 space-y-2">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
                  İnceleme Talimatı:
                </span>
                <p className="text-base text-neutral-100 font-semibold leading-relaxed">
                  {currentStep.instruction}
                </p>
              </div>

              {/* Action Button */}
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={isReadOnly}
                  onClick={onAdvanceLabStep}
                  className={`w-full sm:w-auto px-8 py-4 text-white font-black rounded-2xl transition-colors flex items-center justify-center gap-2 focus:ring-4 focus:ring-cyan-300 outline-none shadow-xl text-sm sm:text-base ${
                    isReadOnly
                      ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60'
                      : 'bg-cyan-600 hover:bg-cyan-500'
                  }`}
                  aria-label={isReadOnly ? `${currentStep.actionLabel} (Seyirci modunda deaktif)` : `${currentStep.actionLabel} butonuna tıkla ve aşamayı tamamla`}
                >
                  <Cpu size={20} aria-hidden="true" />
                  <span>{currentStep.actionLabel}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}

          {/* Pending Queue List */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
              <span>Sahadan Gelen & İncelenmeyi Bekleyen Deliller</span>
              <span className="px-2 py-0.5 rounded-full bg-cyan-600/30 text-cyan-300 text-xs font-bold">
                {labQueueClues.length}
              </span>
            </h3>

            {labQueueClues.length === 0 && !activeClue ? (
              <div className="p-8 text-center bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3">
                <Microscope size={36} className="mx-auto text-neutral-600" aria-hidden="true" />
                <h4 className="text-lg font-bold text-white">Laboratuvar Masası Temiz</h4>
                <p className="text-sm text-neutral-400 max-w-md mx-auto">
                  Saha dedektifi olay yerinden delil bulup "Merkeze Gönder" butonuna bastığında deliller burada sıralanacaktır.
                </p>
              </div>
            ) : (
              <ul className="space-y-3" aria-label="İncelenmeyi bekleyen deliller">
                {labQueueClues.map((clue) => {
                  const isCurrentActive = activeClue?.id === clue.id;
                  if (isCurrentActive) return null;

                  return (
                    <li 
                      key={clue.id}
                      className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md"
                    >
                      <div className="space-y-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                          {clue.labAnalysisType.toUpperCase()}
                        </span>
                        <h4 className="text-lg font-bold text-white">{clue.name}</h4>
                        <p className="text-xs text-neutral-300 leading-relaxed">
                          {clue.detailedDescription}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isReadOnly}
                        onClick={() => onStartLabAnalysis(clue.id)}
                        className={`px-6 py-3 text-white font-bold rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors focus:ring-4 focus:ring-cyan-400 outline-none shrink-0 ${
                          isReadOnly
                            ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60'
                            : 'bg-cyan-600 hover:bg-cyan-500'
                        }`}
                        aria-label={isReadOnly ? `${clue.name} analizi (Seyirci modunda deaktif)` : `${clue.name} için kriminal laboratuvar analizini başlat`}
                      >
                        <Microscope size={16} aria-hidden="true" />
                        <span>Analizi Başlat</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Completed Lab Reports List */}
          {completedClues.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-neutral-800">
              <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>Tamamlanan Kriminal Raporlar ({completedClues.length})</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completedClues.map((clue) => {
                  const report = gameState.labReports[clue.id];
                  return (
                    <div 
                      key={clue.id}
                      className="p-5 bg-neutral-900 border border-emerald-500/40 rounded-3xl space-y-3 shadow-lg"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                          {clue.labAnalysisType.toUpperCase()} RAPORU
                        </span>
                        <span className="text-xs text-emerald-300 font-bold">✓ İletildi</span>
                      </div>
                      <h4 className="text-base font-bold text-white">{clue.name}</h4>
                      <p className="text-xs text-emerald-100 bg-emerald-950/60 p-3 rounded-2xl border border-emerald-500/30 leading-relaxed">
                        {report?.summary || clue.labAnalysisReport}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* SUB-TAB 2: CENTRAL POLICE ARCHIVES & GSM/HTS RECORDS */}
      {subTab === 'archive' && (
        <section aria-labelledby="archive-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
            <div>
              <h2 
                id="archive-heading" 
                ref={headingRef}
                tabIndex={-1}
                className="text-xl font-bold text-white outline-none flex items-center gap-2"
              >
                <Database className="text-cyan-400" size={22} aria-hidden="true" />
                Merkez Emniyet Arşivi & HTS Veritabanı
              </h2>
              <p className="text-xs text-neutral-400">
                Şüpheli isimleri, sabıka kayıtları, telefon sinyalleri veya kurbanın banka hesaplarını sorgulayın.
              </p>
            </div>
          </div>

          {/* Search Form */}
          <form 
            onSubmit={handleArchiveSearchSubmit}
            className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3 shadow-xl"
            role="search"
          >
            <label htmlFor="archive-search-input" className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
              Emniyet Veritabanı Arama Çubuğu
            </label>
            <div className="flex gap-2">
              <input
                id="archive-search-input"
                ref={searchInputRef}
                type="text"
                disabled={isReadOnly}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isReadOnly ? "Seyirci modundasınız. Sorguları Kriminal Analist gerçekleştirir." : "Örn: derya, kemal, riza, hts pera, otopsi, kasa sifresi..."}
                className={`flex-1 bg-neutral-950 border border-neutral-800 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-400 outline-none text-white ${isReadOnly ? 'opacity-60 cursor-not-allowed' : ''}`}
                aria-label={isReadOnly ? "Arşiv araması seyirci modunda deaktiftir" : "Arşiv sorgusu için anahtar kelime girin"}
              />
              <button
                type="submit"
                disabled={isReadOnly}
                className={`px-6 py-3 text-white font-bold rounded-2xl text-sm flex items-center gap-2 transition-colors focus:ring-4 focus:ring-cyan-400 outline-none shrink-0 ${
                  isReadOnly 
                    ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60' 
                    : 'bg-cyan-600 hover:bg-cyan-500'
                }`}
                aria-label={isReadOnly ? "Arşivde ara (Seyirci modunda deaktif)" : "Arşivde ara"}
              >
                <Search size={18} aria-hidden="true" />
                <span>Sorgula</span>
              </button>
            </div>

            {/* Quick Suggestion Chips (Dynamic based on Fog of War & Discovered Clues) */}
            <div className="pt-2 flex flex-wrap items-center gap-1.5 text-xs text-neutral-400">
              <span className="font-semibold">Hızlı Sorgu Önerileri:</span>
              {getDynamicArchiveSuggestions(scenario, gameState).map((kw) => (
                <button
                  key={kw}
                  type="button"
                  disabled={isReadOnly}
                  onClick={() => {
                    onSearchArchive(kw);
                  }}
                  className={`px-2.5 py-1 bg-neutral-950 text-neutral-300 rounded-lg border border-neutral-800 text-xs font-medium transition-colors ${
                    isReadOnly 
                      ? 'opacity-50 cursor-not-allowed' 
                      : 'hover:bg-cyan-950 hover:text-cyan-300'
                  }`}
                  aria-label={`Öneri: "${kw}" sorgula`}
                >
                  {kw}
                </button>
              ))}
            </div>
          </form>

          {/* Discovered Records List */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-wider">
              Açığa Çıkarılan Emniyet & İstihbarat Dosyaları ({discoveredRecords.length})
            </h3>

            {discoveredRecords.length === 0 ? (
              <div className="p-8 text-center bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3">
                <Database size={36} className="mx-auto text-neutral-600" aria-hidden="true" />
                <h4 className="text-lg font-bold text-white">Henüz Arşiv Kaydı Açılmadı</h4>
                <p className="text-sm text-neutral-400 max-w-sm mx-auto">
                  Yukarıdaki arama kutusuna şüpheli isimlerini veya delillerden öğrendiğiniz terimleri yazarak sorgulama yapın.
                </p>
              </div>
            ) : (
              <ul className="space-y-4" aria-label="Bulunan arşiv kayıtları">
                {discoveredRecords.map((record) => (
                  <li 
                    key={record.id}
                    className="p-6 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3 shadow-lg"
                  >
                    <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                        {record.categoryLabel}
                      </span>
                      <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                        <ShieldCheck size={14} aria-hidden="true" /> Doğrulandı
                      </span>
                    </div>

                    <h4 className="text-lg font-bold text-white">{record.title}</h4>
                    <p className="text-xs text-neutral-300 font-medium">{record.summary}</p>
                    
                    <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-800 text-xs sm:text-sm text-neutral-200 whitespace-pre-line leading-relaxed">
                      {record.content}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* SUB-TAB 3: INTERCOM RADIO BROADCAST */}
      {subTab === 'radio' && (
        <section aria-labelledby="radio-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
            <div>
              <h2 
                id="radio-heading" 
                ref={headingRef}
                tabIndex={-1}
                className="text-xl font-bold text-white outline-none flex items-center gap-2"
              >
                <Radio className="text-cyan-400" size={22} aria-hidden="true" />
                Saha Ekibi Telsiz İletişimi
              </h2>
              <p className="text-xs text-neutral-400">
                Saha dedektifine anlık talimat, koordinat veya bulduğunuz adli sonuçları telsizden iletin.
              </p>
            </div>
          </div>

          <form onSubmit={handleRadioSubmit} className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3 shadow-xl">
            <label htmlFor="radio-input" className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
              Telsiz Anonsu Yaz
            </label>
            <div className="flex gap-2">
              <input
                id="radio-input"
                type="text"
                disabled={isReadOnly}
                value={radioInput}
                onChange={(e) => setRadioInput(e.target.value)}
                placeholder={isReadOnly ? "Seyirci modundasınız. Telsiz dinleniyor..." : "Örn: Masadaki çayda zehir bulduk, Kemal'e fincanı kimin getirdiğini sor..."}
                className={`flex-1 bg-neutral-950 border border-neutral-800 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-cyan-400 outline-none text-white ${isReadOnly ? 'opacity-60 cursor-not-allowed' : ''}`}
                aria-label={isReadOnly ? "Telsiz anonsu seyirci modunda deaktiftir" : "Telsiz anons mesajı yaz"}
              />
              <button
                type="submit"
                disabled={isReadOnly}
                className={`px-6 py-3 text-white font-bold rounded-2xl text-sm flex items-center gap-2 transition-colors focus:ring-4 focus:ring-cyan-400 outline-none shrink-0 ${
                  isReadOnly 
                    ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60' 
                    : 'bg-cyan-600 hover:bg-cyan-500'
                }`}
                aria-label={isReadOnly ? "Telsiz anonsunu sahaya gönder (Seyirci modunda deaktif)" : "Telsiz anonsunu sahaya gönder"}
              >
                <Send size={18} aria-hidden="true" />
                <span>Telsize Bas</span>
              </button>
            </div>
          </form>

          {/* Quick preset radio alerts */}
          <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
              Hızlı Telsiz Şablonları
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                'Merkez dinlemede: Otopsi zehirlenmeye işaret ediyor, atölyeyi detaylı arayın.',
                'HTS kayıtlarında Derya olay saatinde dükkanda sinyal verdi, alibisini sıkıştırın.',
                'Kasa şifresini arşivden bulduk: 190584. Gizli kasa odasını açabilirsiniz.',
                'Büst üzerinde zümrüt yüzük çiziği tespit edildi, şüphelilerin ellerini kontrol edin.'
              ].map((templateText, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isReadOnly}
                  onClick={() => onSendRadioMessage(templateText)}
                  className={`p-3 text-left text-xs border border-neutral-800 rounded-2xl transition-colors outline-none focus:ring-2 focus:ring-cyan-400 ${
                    isReadOnly
                      ? 'bg-neutral-950 text-neutral-600 opacity-60 cursor-not-allowed'
                      : 'bg-neutral-950 hover:bg-cyan-950/60 text-neutral-300 hover:text-cyan-200'
                  }`}
                  aria-label={isReadOnly ? `Telsiz şablonu (Seyirci modunda deaktif): ${templateText}` : `Telsiz şablonu gönder: ${templateText}`}
                >
                  "{templateText}"
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
