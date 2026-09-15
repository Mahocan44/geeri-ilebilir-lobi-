import React, { useState, useRef, useEffect } from 'react';
import { 
  CaseScenario, 
  KaranlikMasaGameState, 
  DialogueOption, 
  KaranlikMasaRole,
  Suspect,
  InterrogationTone
} from '../../types/karanlikMasaTypes';
import { 
  User, 
  MessageSquare, 
  ShieldAlert, 
  Lock, 
  Unlock, 
  Flame, 
  HeartHandshake, 
  Briefcase, 
  HelpCircle,
  FileText,
  Microscope,
  Database,
  Search,
  CheckCircle2,
  AlertCircle,
  Split,
  Eye,
  Activity,
  Layers,
  ArrowRight,
  CloudFog
} from 'lucide-react';
import { soundEffects } from '../../lib/soundEffects';
import { announce } from '../../lib/announcer';
import { isSuspectRevealed } from '../../lib/karanlikMasaFogOfWar';

interface InterrogationRoomViewProps {
  scenario: CaseScenario;
  gameState: KaranlikMasaGameState;
  myRole: KaranlikMasaRole;
  isReadOnly?: boolean;
  onInterrogateSuspect: (suspectId: string, dialogueOption: DialogueOption) => void;
}

export const InterrogationRoomView: React.FC<InterrogationRoomViewProps> = ({
  scenario,
  gameState,
  myRole,
  isReadOnly = false,
  onInterrogateSuspect
}) => {
  const [selectedSuspectId, setSelectedSuspectId] = useState<string>(
    scenario.suspects[0]?.id || ''
  );
  const [selectedToneFilter, setSelectedToneFilter] = useState<string>('all');
  const [showAlibiComparison, setShowAlibiComparison] = useState<boolean>(false);
  const [hideLockedQuestions, setHideLockedQuestions] = useState<boolean>(true);

  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  // Update selected suspect if scenario changes
  useEffect(() => {
    if (scenario?.suspects?.length > 0 && !scenario.suspects.some(s => s.id === selectedSuspectId)) {
      setSelectedSuspectId(scenario.suspects[0].id);
    }
  }, [scenario, selectedSuspectId]);

  const discoveredClueIds = gameState?.discoveredClueIds || [];
  const completedLabClueIds = gameState?.completedLabClueIds || [];
  const discoveredArchiveIds = gameState?.discoveredArchiveIds || [];
  const suspectStates = gameState?.suspectStates || {};

  const activeSuspect: Suspect = (scenario?.suspects || []).find(s => s.id === selectedSuspectId) || scenario?.suspects?.[0] || {
    id: 'unknown',
    name: 'Şüpheli',
    title: 'Şüpheli',
    age: 30,
    relationToVictim: '',
    bio: '',
    initialAlibi: '',
    psychologicalTraits: '',
    initialStress: 50,
    breakingPoint: 80,
    confessionText: '',
    dialogueOptions: []
  };

  const activeSuspectState = (activeSuspect && suspectStates[activeSuspect.id]) || {
    stress: activeSuspect.initialStress || 40,
    askedDialogueIds: [],
    isBroken: false
  };

  // Helper to check if a dialogue option is unlocked
  const isDialogueUnlocked = (option: DialogueOption): boolean => {
    if (!option) return false;
    if (gameState?.unlockedDialogueIds?.includes(option.id)) {
      return true;
    }
    if (option.requiresClueId && !discoveredClueIds.includes(option.requiresClueId)) {
      return false;
    }
    if (option.requiresLabResultId && !completedLabClueIds.includes(option.requiresLabResultId)) {
      return false;
    }
    if (option.requiresArchiveId && !discoveredArchiveIds.includes(option.requiresArchiveId)) {
      return false;
    }
    if (option.minStressRequired && (activeSuspectState.stress || 0) < option.minStressRequired) {
      return false;
    }
    return true;
  };

  // Helper to get lock reason without spoiling the case
  const getDialogueLockReason = (option: DialogueOption): string => {
    if (option.requiresClueId && !discoveredClueIds.includes(option.requiresClueId)) {
      return 'Olay Yeri İncelemesi Gerekli (Saha Dedektifi olay yerinde henüz keşfedilmemiş bir delili toplamalı)';
    }
    if (option.requiresLabResultId && !completedLabClueIds.includes(option.requiresLabResultId)) {
      return 'Kriminal Laboratuvar Analizi Gerekli (Kriminal Analist laboratuvardaki delil incelemesini tamamlamalı)';
    }
    if (option.requiresArchiveId && !discoveredArchiveIds.includes(option.requiresArchiveId)) {
      return 'Emniyet Arşiv Araştırması Gerekli (Adli bilişim ve emniyet veri tabanı kayıtları taranmalı)';
    }
    if (option.minStressRequired && (activeSuspectState.stress || 0) < option.minStressRequired) {
      return `Psikolojik Direnç: Şüphelinin stres seviyesi en az %${option.minStressRequired} seviyesine çıkarılmalı`;
    }
    return 'Gizli Sorgu Hamlesi (Gerekli deliller henüz toplanmadı)';
  };

  // Filter dialogue options based on tone and hideLockedQuestions toggle
  const allDialogues = activeSuspect?.dialogueOptions || [];
  const filteredDialogues = allDialogues.filter(opt => {
    if (hideLockedQuestions && !isDialogueUnlocked(opt)) {
      return false;
    }
    if (selectedToneFilter === 'all') return true;
    return opt.tone === selectedToneFilter;
  });

  const roleTitle = myRole === 'field_detective' ? 'Saha Dedektifi' : myRole === 'crime_lab_analyst' ? 'Kriminal Analist' : 'Gözlemci';

  // Stress State Description
  const getPsychologicalStatusText = (stress: number, breakingPoint: number, isBroken: boolean) => {
    if (isBroken) return { text: 'DİRENÇ KIRILDI - İTİRAF AŞAMASINDA', color: 'text-rose-400 bg-rose-950/80 border-rose-500' };
    if (stress >= breakingPoint - 10) return { text: 'KÖŞEYE SIKIŞMIŞ - ÇÖKÜŞ NOKTASINDA', color: 'text-orange-400 bg-orange-950/80 border-orange-500' };
    if (stress > 50) return { text: 'TEDİRGİN & SAVUNMADA', color: 'text-amber-400 bg-amber-950/80 border-amber-500' };
    return { text: 'SAKİN VE KONTROLLÜ', color: 'text-emerald-400 bg-emerald-950/80 border-emerald-500' };
  };

  const statusInfo = getPsychologicalStatusText(
    activeSuspectState.stress, 
    activeSuspect.breakingPoint, 
    activeSuspectState.isBroken
  );

  return (
    <div className="space-y-6 text-neutral-100">
      {/* Header Info Banner */}
      <div className="p-4 sm:p-5 bg-neutral-900 border border-neutral-800 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <User size={18} aria-hidden="true" />
            <span>Ortak Çalışma Alanı: Şüpheli Sorgu & Çapraz Sorgulama Masası</span>
          </div>
          <h2 
            id="interrogation-heading" 
            ref={headingRef}
            tabIndex={-1}
            className="text-xl sm:text-2xl font-black text-white outline-none"
          >
            Cinayet Büro Şüpheli Sorgu Odası
          </h2>
          <p className="text-xs text-neutral-400 max-w-3xl leading-relaxed">
            Bu vakada toplam <strong className="text-amber-400">{scenario.suspects.length} kilit şüpheli</strong> bulunmaktadır. 
            Saha Dedektifi ve Kriminal Analist birlikte delilleri, otopsi ve kriminal laboratuvar raporlarını kullanarak şüphelilerin alibilerindeki çelişkileri ortaya çıkarmalıdır.
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              soundEffects.playUiClick();
              const next = !showAlibiComparison;
              setShowAlibiComparison(next);
              announce(next ? 'Tüm şüphelilerin alibi ve ifade karşılaştırma tablosu açıldı.' : 'Alibi tablosu kapatıldı.');
            }}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all border focus:ring-2 focus:ring-amber-400 focus:outline-none ${
              showAlibiComparison 
                ? 'bg-amber-500 text-neutral-950 border-amber-400 shadow-md font-black' 
                : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border-neutral-700'
            }`}
            aria-pressed={showAlibiComparison}
            aria-label="Tüm şüphelilerin alibilerini yan yana karşılaştır"
          >
            <Split size={15} aria-hidden="true" />
            <span>{showAlibiComparison ? 'Sorgu Masasına Dön' : 'Alibileri Karşılaştır'}</span>
          </button>

          <span className="px-3 py-2 rounded-2xl bg-neutral-950 border border-neutral-800 text-xs font-bold text-neutral-300">
            Aktif Dedektif: <strong className="text-amber-400">{roleTitle}</strong>
          </span>
        </div>
      </div>

      {/* Read-only spectator banner */}
      {isReadOnly && (
        <div 
          className="p-3.5 bg-neutral-900 border border-amber-500/40 rounded-2xl flex items-center justify-between gap-3 text-amber-300 text-xs sm:text-sm shadow-md"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2">
            <span className="font-bold uppercase tracking-wider">👁️ Seyirci Modu (Canlı İzleme)</span>
            <span className="text-neutral-400">• Sorgu hamleleri ve ifadeler anlık olarak ekranınıza yansıtılmaktadır</span>
          </div>
          <span className="text-xs text-neutral-500 hidden sm:inline">Sorgulama yetkisi dedektiflerdedir</span>
        </div>
      )}

      {/* ALIBI COMPARISON TABLE (If toggled) */}
      {showAlibiComparison && (
        <section 
          aria-label="Şüpheli Alibileri ve İfadeleri Karşılaştırma Matrisi"
          className="bg-neutral-900 border-2 border-amber-500/40 rounded-3xl p-4 sm:p-6 space-y-4 shadow-2xl animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <Split size={18} aria-hidden="true" />
              <span>Tüm Şüphelilerin İlk İfadeleri ve Alibi Çelişkileri ({scenario.suspects.length} Şüpheli)</span>
            </div>
            <span className="text-xs text-neutral-400">Cinayet Saati: {scenario.incidentTime}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {scenario.suspects.map((s, idx) => {
              const sState = gameState?.suspectStates?.[s.id] || { stress: s.initialStress || 40, isBroken: false };
              const isCur = s.id === selectedSuspectId;

              return (
                <div 
                  key={s.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 transition-all ${
                    isCur 
                      ? 'bg-amber-950/30 border-amber-500 shadow-lg' 
                      : 'bg-neutral-950 border-neutral-800'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-amber-400">ŞÜPHELİ #{idx + 1}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        sState.isBroken 
                          ? 'bg-rose-950 text-rose-300 border border-rose-800' 
                          : 'bg-neutral-800 text-neutral-300'
                      }`}>
                        {sState.isBroken ? 'İtiraf Etti' : `%${sState.stress} Stres`}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white">{s.name}</h4>
                    <p className="text-[11px] text-neutral-400">{s.title} • {s.relationToVictim}</p>
                    <div className="p-2.5 bg-neutral-900 rounded-xl border border-neutral-800 text-xs text-neutral-300 italic leading-relaxed">
                      "{s.initialAlibi}"
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playUiClick();
                      setSelectedSuspectId(s.id);
                      setShowAlibiComparison(false);
                      announce(`${s.name} sorgu masasına alındı.`);
                    }}
                    className="w-full py-2 bg-neutral-800 hover:bg-neutral-700 text-amber-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all focus:ring-2 focus:ring-amber-400 focus:outline-none"
                    aria-label={`${s.name} sorgusuna geç`}
                  >
                    <span>Sorgu Masasına Al</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SUSPECT SELECTOR TABS (4+ SUSPECTS) */}
      <div 
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" 
        role="tablist" 
        aria-label="Sorgulanacak Şüpheliler Listesi"
      >
        {scenario.suspects.map((s, idx) => {
          const isRevealed = isSuspectRevealed(s.id, scenario, gameState);
          const isSelected = selectedSuspectId === s.id;
          const sState = gameState?.suspectStates?.[s.id] || { 
            stress: s.initialStress || 40, 
            isBroken: false,
            askedDialogueIds: []
          };
          const askedCount = sState.askedDialogueIds?.length || 0;
          const totalCount = s.dialogueOptions?.length || 0;

          if (!isRevealed) {
            return (
              <div
                key={s.id}
                className="p-4 rounded-2xl border border-neutral-800/60 bg-neutral-950/70 opacity-70 flex flex-col justify-between select-none relative overflow-hidden"
              >
                <div className="space-y-2 w-full">
                  <div className="flex items-center justify-between text-xs text-neutral-500 font-mono">
                    <span>ŞÜPHELİ #{idx + 1}</span>
                    <span className="flex items-center gap-1 text-[10px] text-amber-500/80 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/20">
                      <CloudFog size={12} aria-hidden="true" />
                      Sis Arkasında
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="font-bold text-sm block text-neutral-400">??? (Gizli Şüpheli)</span>
                    <p className="text-[11px] text-neutral-500">
                      Saha araştırması, laboratuvar raporu veya emniyet arşivinden açığa çıkarılmalıdır.
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-neutral-900 text-[10px] text-neutral-600 italic">
                  İpucu toplandıkça kimlik netleşecektir.
                </div>
              </div>
            );
          }

          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                soundEffects.playUiClick();
                setSelectedSuspectId(s.id);
                announce(`${s.name} sorgu masasına alındı. Stres seviyesi: yüzde ${sState.stress}.`);
              }}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all outline-none focus:ring-4 focus:ring-emerald-400 ${
                isSelected 
                  ? 'bg-emerald-950/70 border-emerald-500 text-white shadow-xl ring-1 ring-emerald-400' 
                  : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700 text-neutral-300'
              }`}
              aria-label={`${s.name}. ${s.title}. ${s.relationToVictim}. Anlık stres: yüzde ${sState.stress}. ${askedCount}/${totalCount} soru soruldu.${sState.isBroken ? ' İtiraf alındı.' : ''}`}
            >
              <div className="space-y-1.5 w-full">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] font-bold text-neutral-400">Şüpheli {idx + 1}</span>
                  {sState.isBroken ? (
                    <span className="px-2 py-0.5 bg-rose-600/40 border border-rose-400 text-rose-200 text-[10px] font-black rounded-md animate-pulse">
                      İtiraf Etti
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-amber-400">%{sState.stress} Stres</span>
                  )}
                </div>
                
                <span className="font-bold text-base block text-white leading-tight">{s.name}</span>
                <span className="text-xs text-neutral-400 block line-clamp-1">{s.title} ({s.age} Yaş)</span>
                <span className="text-[11px] text-neutral-400 block line-clamp-1">{s.relationToVictim}</span>
              </div>

              {/* Stress progress indicator */}
              <div className="mt-3 pt-2.5 border-t border-neutral-800/80 w-full space-y-1">
                <div className="flex items-center justify-between text-[10px] text-neutral-400">
                  <span>Soru: {askedCount}/{totalCount}</span>
                  <span>Eşik: %{s.breakingPoint}</span>
                </div>
                <div 
                  className="w-full bg-neutral-950 rounded-full h-2 overflow-hidden border border-neutral-800"
                  role="progressbar"
                  aria-valuenow={sState.stress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${s.name} stres seviyesi`}
                >
                  <div 
                    className={`h-full transition-all duration-300 ${
                      sState.isBroken || sState.stress >= s.breakingPoint 
                        ? 'bg-rose-500' 
                        : sState.stress > 50 
                          ? 'bg-amber-500' 
                          : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(5, sState.stress))}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ACTIVE SUSPECT INTERROGATION DESK */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-4 sm:p-6 space-y-6 shadow-xl">
        {/* Suspect Info & Psychological Radar Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-neutral-800 pb-5">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xl sm:text-2xl font-black text-white">{activeSuspect.name}</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-neutral-800 border border-neutral-700 text-xs font-bold text-neutral-300">
                {activeSuspect.title} ({activeSuspect.age} Yaşında)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-neutral-950 border border-neutral-800 text-xs font-bold text-amber-300">
                {activeSuspect.relationToVictim}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-3xl">
              <strong>Kişilik & Psikolojik Profil:</strong> {activeSuspect.psychologicalTraits || activeSuspect.bio}
            </p>
          </div>

          {/* Stress Gauge Card */}
          <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-800 min-w-[260px] space-y-2 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1">
                <Activity size={13} aria-hidden="true" />
                <span>Psikolojik Durum:</span>
              </span>
              <span className={`text-xs font-black px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
                %{activeSuspectState.stress}
              </span>
            </div>

            <div 
              className="w-full bg-neutral-900 rounded-full h-3 overflow-hidden border border-neutral-800"
              role="progressbar"
              aria-valuenow={activeSuspectState.stress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${activeSuspect.name} anlık stres seviyesi`}
            >
              <div 
                className={`h-full transition-all duration-500 ${
                  activeSuspectState.isBroken || activeSuspectState.stress >= activeSuspect.breakingPoint 
                    ? 'bg-gradient-to-r from-amber-500 to-rose-600' 
                    : activeSuspectState.stress > 50 
                      ? 'bg-amber-500' 
                      : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, Math.max(5, activeSuspectState.stress))}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] text-neutral-400">
              <span className="font-semibold">{statusInfo.text}</span>
              <span>İtiraf Eşiği: %{activeSuspect.breakingPoint}</span>
            </div>
          </div>
        </div>

        {/* Initial Alibi Card */}
        <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <FileText size={16} aria-hidden="true" />
              <span>Karakol Tutanak İfadesi & Savunulan Alibi:</span>
            </div>
            <span className="text-neutral-400 font-normal">Olay Saati: {scenario.incidentTime}</span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-200 italic leading-relaxed bg-neutral-900/60 p-3 rounded-xl border border-neutral-800/80">
            "{activeSuspect.initialAlibi || activeSuspect.bio}"
          </p>
        </div>

        {/* Confession Alert Card (When broken) */}
        {activeSuspectState.isBroken && (
          <div 
            className="p-5 bg-rose-950/80 border-2 border-rose-500 rounded-2xl space-y-2 shadow-2xl animate-fade-in"
            role="alert"
          >
            <div className="flex items-center gap-2 text-rose-300 text-xs font-black uppercase tracking-wider">
              <Flame size={18} aria-hidden="true" />
              <span>KRİTİK İTİRAF ALINDI (PSİKOLOJİK DİRENÇ ÇÖKTÜ):</span>
            </div>
            <p className="text-sm sm:text-base text-rose-100 font-bold leading-relaxed whitespace-pre-line bg-black/40 p-4 rounded-xl border border-rose-500/40">
              "{activeSuspect.confessionText}"
            </p>
          </div>
        )}

        {/* Interrogation Tactics Filter Toolbar */}
        <div className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap">
            <h4 className="text-sm font-bold uppercase tracking-wider text-neutral-200 flex items-center gap-2">
              <MessageSquare size={18} className="text-emerald-400" aria-hidden="true" />
              <span>Sorgu Taktikleri ve Çapraz Sorgu Seçenekleri ({filteredDialogues.length}/{allDialogues.length} Soru)</span>
            </h4>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Toggle Hide Locked Questions */}
              <button
                type="button"
                onClick={() => {
                  soundEffects.playUiClick();
                  const next = !hideLockedQuestions;
                  setHideLockedQuestions(next);
                  announce(next ? 'Kilitli sorular gizlendi, sadece açık sorular gösteriliyor.' : 'Tüm sorular gösteriliyor.');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 focus:ring-2 focus:ring-amber-400 focus:outline-none ${
                  hideLockedQuestions
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border-neutral-700'
                }`}
                aria-pressed={hideLockedQuestions}
                aria-label="Kilitli sorgu seçeneklerini gizle veya göster"
              >
                {hideLockedQuestions ? <Eye size={14} aria-hidden="true" /> : <Lock size={14} aria-hidden="true" />}
                <span>{hideLockedQuestions ? 'Sadece Açık Sorular' : 'Kilitlileri Gizle'}</span>
              </button>

              {/* Strategy Filter Tabs */}
              <div 
                role="radiogroup" 
                aria-label="Sorgu taktiği türüne göre filtrele"
                className="flex items-center gap-1.5 overflow-x-auto text-xs"
              >
                {[
                  { id: 'all', label: 'Tüm Sorular' },
                  { id: 'factual', label: '⚖️ Delil & Alibi' },
                  { id: 'pressure', label: '🔥 Sert Baskı' },
                  { id: 'empathy', label: '🤝 Empati' },
                  { id: 'bluff', label: '🃏 Blöf' }
                ].map(t => (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={selectedToneFilter === t.id}
                    onClick={() => {
                      soundEffects.playUiClick();
                      setSelectedToneFilter(t.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 focus:ring-2 focus:ring-amber-400 focus:outline-none ${
                      selectedToneFilter === t.id
                        ? 'bg-emerald-500 text-neutral-950 font-black shadow-md'
                        : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
                    }`}
                    aria-label={`${t.label} kategorisini göster`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dialogue List */}
          {filteredDialogues.length === 0 ? (
            <div className="p-6 bg-neutral-950/80 border border-neutral-800 rounded-2xl text-center space-y-2">
              <p className="text-sm font-bold text-neutral-300">Bu filtrede soru bulunamadı.</p>
              <p className="text-xs text-neutral-500">
                {hideLockedQuestions ? 'Bazı sorular kilitli olduğu için gizlendi. Olay yerinde delil toplayın veya kilitlileri gösterin.' : 'Tüm sorular sekmesine dönerek mevcut sorgu hamlelerini inceleyin.'}
              </p>
            </div>
          ) : (
            <ul className="space-y-3 m-0 p-0 list-none" aria-label={`${activeSuspect.name} için sorgu listesi`}>
              {filteredDialogues.map((option) => {
                const isUnlocked = isDialogueUnlocked(option);
                const isAsked = (activeSuspectState?.askedDialogueIds || []).includes(option.id);
                const lockReason = !isUnlocked ? getDialogueLockReason(option) : '';

                return (
                  <li 
                    key={option.id}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                      !isUnlocked 
                        ? 'bg-neutral-950/50 border-dashed border-neutral-800' 
                        : isAsked 
                          ? 'bg-neutral-950/90 border-neutral-800' 
                          : 'bg-neutral-950 border-neutral-700 hover:border-emerald-500 shadow-md'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        {/* Tags and badges */}
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Tone Badge */}
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                            !isUnlocked 
                              ? 'bg-neutral-900 text-neutral-500 border border-neutral-800'
                              : option.tone === 'pressure'
                                ? 'bg-rose-950 text-rose-300 border border-rose-500/40'
                                : option.tone === 'empathy'
                                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                                  : option.tone === 'bluff'
                                    ? 'bg-purple-950 text-purple-300 border border-purple-500/40'
                                    : 'bg-amber-950 text-amber-300 border border-amber-500/40'
                          }`}>
                            {!isUnlocked 
                              ? '🔒 Kilitli Sorgu Taktiği'
                              : option.tone === 'pressure' 
                                ? '🔥 Sert Baskı' 
                                : option.tone === 'empathy' 
                                  ? '🤝 Empati & İtiraf' 
                                  : option.tone === 'bluff' 
                                    ? '🃏 Taktiksel Blöf' 
                                    : '⚖️ Somut Delil & Alibi'}
                          </span>

                          {/* Stress Delta Badge (only visible if unlocked to avoid giving hints) */}
                          {isUnlocked && option.stressDelta !== 0 && (
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                              option.stressDelta > 0 
                                ? 'bg-rose-950/60 text-rose-400 border border-rose-800/60' 
                                : 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60'
                            }`}>
                              {option.stressDelta > 0 ? `+${option.stressDelta}% Stres` : `${option.stressDelta}% Stres`}
                            </span>
                          )}

                          {isAsked && (
                            <span className="px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 text-xs font-bold flex items-center gap-1">
                              <CheckCircle2 size={12} className="text-emerald-400" aria-hidden="true" />
                              <span>Soruldu</span>
                            </span>
                          )}

                          {!isUnlocked && (
                            <span className="px-2.5 py-0.5 rounded-full bg-neutral-900 border border-neutral-700 text-neutral-400 text-xs font-bold flex items-center gap-1">
                              <Lock size={12} aria-hidden="true" />
                              <span>Henüz Açılmadı</span>
                            </span>
                          )}
                        </div>

                        {/* Question Label - Concealed when locked! */}
                        {isUnlocked ? (
                          <p className="text-sm sm:text-base font-bold leading-relaxed text-white">
                            "{option.label}"
                          </p>
                        ) : (
                          <div className="p-3 bg-neutral-900/60 rounded-xl border border-neutral-800/80 space-y-1">
                            <p className="text-xs sm:text-sm font-semibold text-neutral-400 italic flex items-center gap-2">
                              <Lock size={14} className="text-amber-500 shrink-0" aria-hidden="true" />
                              <span>[Gizli Çapraz Sorgu Seçeneği]</span>
                            </p>
                            <p className="text-[11px] text-neutral-500 leading-relaxed">
                              Bu sorgu seçeneğini açığa çıkarmak için olay yeri araştırmasını derinleştirmeli ve laboratuvarda kriminal delilleri incelemelisiniz.
                            </p>
                          </div>
                        )}

                        {/* Lock Explanation (If locked) */}
                        {!isUnlocked && (
                          <div className="p-2.5 bg-neutral-900/90 rounded-xl border border-neutral-800 flex items-center gap-2 text-xs text-amber-300/90">
                            <AlertCircle size={14} className="shrink-0 text-amber-400" aria-hidden="true" />
                            <span><strong>Gereksinim:</strong> {lockReason}</span>
                          </div>
                        )}

                        {/* Response (If already asked) */}
                        {isAsked && (
                          <div className="mt-2 p-3.5 bg-neutral-900 rounded-xl border border-neutral-800 space-y-1.5">
                            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
                              {activeSuspect.name}'nin Yanıtı:
                            </span>
                            <p className="text-xs sm:text-sm text-neutral-200 italic leading-relaxed whitespace-pre-line">
                              "{option.response}"
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Action Button */}
                      <div className="shrink-0 flex items-center">
                        {isUnlocked ? (
                          <button
                            type="button"
                            disabled={isReadOnly}
                            onClick={() => {
                              soundEffects.playButtonClick();
                              onInterrogateSuspect(activeSuspect.id, option);
                            }}
                            className={`px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm transition-all focus:ring-4 focus:ring-emerald-400 outline-none flex items-center gap-2 ${
                              isReadOnly
                                ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed border border-neutral-800'
                                : isAsked
                                  ? 'bg-neutral-800 hover:bg-neutral-700 text-emerald-400 border border-neutral-700'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg cursor-pointer'
                            }`}
                            aria-label={
                              isReadOnly 
                                ? `Sorgu seçeneği (Seyirci modunda deaktif)` 
                                : `Soruyu Yönelt: ${option.label}`
                            }
                          >
                            <MessageSquare size={16} aria-hidden="true" />
                            <span>{isAsked ? 'Tekrar Sor' : 'Soruyu Yönelt'}</span>
                          </button>
                        ) : (
                          <div 
                            className="px-4 py-2 bg-neutral-900 border border-neutral-800 text-neutral-500 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-not-allowed"
                            aria-label="Kilitli sorgu seçeneği"
                          >
                            <Lock size={14} aria-hidden="true" />
                            <span>Kilitli</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
