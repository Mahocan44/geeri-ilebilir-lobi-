import React, { useState, useRef, useEffect } from 'react';
import { 
  CaseScenario, 
  KaranlikMasaGameState 
} from '../../types/karanlikMasaTypes';
import { 
  Scale, 
  ShieldAlert, 
  Award, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  AlertTriangle,
  HelpCircle,
  FileCheck,
  UserCheck,
  CloudFog
} from 'lucide-react';
import { soundEffects } from '../../lib/soundEffects';
import { announce } from '../../lib/announcer';
import { isSuspectRevealed, isWeaponRevealed, isMotiveRevealed } from '../../lib/karanlikMasaFogOfWar';

interface CaseBoardAccusationViewProps {
  scenario: CaseScenario;
  gameState: KaranlikMasaGameState;
  isReadOnly?: boolean;
  onSubmitAccusation: (suspectId: string, weaponId: string, motiveId: string) => void;
  onRestartCase: () => void;
}

export const CaseBoardAccusationView: React.FC<CaseBoardAccusationViewProps> = ({
  scenario,
  gameState,
  isReadOnly = false,
  onSubmitAccusation,
  onRestartCase
}) => {
  const [selectedSuspectId, setSelectedSuspectId] = useState<string>('');
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>('');
  const [selectedMotiveId, setSelectedMotiveId] = useState<string>('');

  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const isResolved = gameState.phase === 'case_resolved' && !!gameState.accusation;
  const accusation = gameState.accusation;

  const handleAccusationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    if (!selectedSuspectId || !selectedWeaponId || !selectedMotiveId) {
      soundEffects.playBuzzer();
      announce('Lütfen katil, cinayet aleti ve motifi eksiksiz seçin!', 'assertive');
      return;
    }

    onSubmitAccusation(selectedSuspectId, selectedWeaponId, selectedMotiveId);
  };

  return (
    <div className="space-y-6 text-neutral-100 max-w-4xl mx-auto">
      {/* Read-only spectator banner */}
      {isReadOnly && !isResolved && (
        <div 
          className="p-3.5 bg-neutral-900 border border-purple-500/40 rounded-2xl flex items-center justify-between gap-3 text-purple-300 text-xs sm:text-sm shadow-md"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2">
            <span className="font-bold uppercase tracking-wider">👁️ Seyirci (Salt Okunur Mod)</span>
            <span className="text-neutral-400">• Dava Tahtası ve İddianame Kararı Canlı İzleniyor</span>
          </div>
          <span className="text-xs text-neutral-500 hidden sm:inline">Dedektiflerin ortak kararı bekleniyor</span>
        </div>
      )}
      {/* CASE RESOLVED / RESULT BANNER */}
      {isResolved && accusation ? (
        <section 
          aria-labelledby="case-result-heading"
          className={`p-6 sm:p-8 rounded-3xl border-2 space-y-6 shadow-2xl animate-fade-in ${
            accusation.resultType === 'perfect' 
              ? 'bg-emerald-950/80 border-emerald-500 text-emerald-100'
              : accusation.resultType === 'partial'
                ? 'bg-amber-950/80 border-amber-500 text-amber-100'
                : 'bg-rose-950/80 border-rose-500 text-rose-100'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              {accusation.resultType === 'perfect' ? (
                <Award size={36} className="text-emerald-400" aria-hidden="true" />
              ) : accusation.resultType === 'partial' ? (
                <AlertTriangle size={36} className="text-amber-400" aria-hidden="true" />
              ) : (
                <XCircle size={36} className="text-rose-400" aria-hidden="true" />
              )}

              <div>
                <span className="text-xs font-bold uppercase tracking-wider block">
                  Cinayet Büro Amirliği Nihai Karar Raporu
                </span>
                <h2 
                  id="case-result-heading"
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-2xl sm:text-3xl font-black text-white outline-none"
                >
                  {accusation.resultType === 'perfect' 
                    ? '★ KUSURSUZ ZAFER (%100 BAŞARI)' 
                    : accusation.resultType === 'partial'
                      ? '⚠️ KISMEN AYDINLATILDI (%60 BAŞARI)'
                      : '❌ YANLIŞ İTHAM & BAŞARISIZLIK'}
                </h2>
              </div>
            </div>

            <div className="text-right bg-black/40 px-4 py-2 rounded-2xl border border-white/10">
              <span className="text-xs text-neutral-300 font-bold block">Toplam Skor:</span>
              <span className="text-2xl font-black text-white">%{accusation.score}</span>
            </div>
          </div>

          {/* Debrief Report Text */}
          <div className="bg-black/50 p-6 rounded-2xl border border-white/10 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
              Başkomiser Tahsin'in Değerlendirmesi:
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-white whitespace-pre-line">
              {accusation.debrief}
            </p>
          </div>

          {/* Restart Button */}
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onRestartCase}
              className="px-6 py-3.5 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-2xl text-sm flex items-center gap-2 transition-colors border border-neutral-700 focus:ring-4 focus:ring-amber-400 outline-none shadow-lg"
              aria-label="Vakayı baştan başlat ve yeni inceleme yap"
            >
              <RotateCcw size={18} aria-hidden="true" />
              <span>Vakayı Yeniden Başlat</span>
            </button>
          </div>
        </section>
      ) : null}

      {/* ACCUSATION SUBMISSION FORM */}
      {!isResolved && (
        <section aria-labelledby="accusation-heading" className="space-y-6">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-3 shadow-xl">
            <div className="flex items-center gap-3 text-amber-400">
              <Scale size={28} aria-hidden="true" />
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">
                Karar & İtham Masası
              </span>
            </div>

            <h2 
              id="accusation-heading"
              ref={headingRef}
              tabIndex={-1}
              className="text-2xl font-black text-white outline-none"
            >
              Savcılık İddianamesi & Tutuklama Talebi
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Saha dedektifi ve kriminal analist delilleri toplayıp analiz ettikten sonra ortak karar vererek katili, cinayet aletini ve cinayet motifini seçmelidir.
            </p>
          </div>

          <form onSubmit={handleAccusationSubmit} className="space-y-6">
            {/* 1. Suspect Selection */}
            <fieldset className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <legend className="text-base font-bold text-emerald-400 px-2 flex items-center gap-2">
                <UserCheck size={18} aria-hidden="true" />
                <span>1. Asıl Katil / Suçlu Kim? (Zorunlu)</span>
              </legend>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" role="radiogroup" aria-label="Katil Şüphelisi">
                {(scenario?.suspects || []).map((s, idx) => {
                  const isRevealed = isSuspectRevealed(s.id, scenario, gameState);
                  const isSelected = selectedSuspectId === s.id;
                  const sState = gameState?.suspectStates?.[s.id];

                  if (!isRevealed) {
                    return (
                      <div
                        key={s.id}
                        className="p-4 rounded-2xl border border-neutral-800/60 bg-neutral-950/70 opacity-60 flex flex-col justify-between select-none"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs text-neutral-500 font-mono mb-1">
                            <span>ŞÜPHELİ #{idx + 1}</span>
                            <span className="flex items-center gap-1 text-[10px] text-amber-400">
                              <CloudFog size={12} aria-hidden="true" />
                              Sis Arkasında
                            </span>
                          </div>
                          <span className="font-bold text-sm block text-neutral-400">??? (Bilinmiyor)</span>
                          <p className="text-[11px] text-neutral-500 mt-1">Delil toplayarak açığa çıkarın.</p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      disabled={isReadOnly}
                      aria-checked={isSelected}
                      onClick={() => {
                        if (isReadOnly) return;
                        soundEffects.playUiClick();
                        setSelectedSuspectId(s.id);
                        announce(`Katil adayı olarak ${s.name} seçildi.`);
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all outline-none focus:ring-4 focus:ring-emerald-400 ${
                        isReadOnly 
                          ? 'opacity-60 cursor-not-allowed bg-neutral-950 border-neutral-800 text-neutral-400' 
                          : isSelected 
                            ? 'bg-emerald-950/60 border-emerald-500 text-white shadow-lg' 
                            : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                      }`}
                      aria-label={isReadOnly ? `${s.name}. ${s.title} (Seyirci modunda deaktif)` : `${s.name}. ${s.title}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-neutral-400">{s.title}</span>
                        {isSelected && <CheckCircle2 size={16} className="text-emerald-400" aria-hidden="true" />}
                      </div>
                      <span className="font-bold text-base block text-white">{s.name}</span>
                      {sState?.isBroken && (
                        <span className="text-[10px] text-rose-400 font-black mt-1 block">
                          [İtiraf Alındı]
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 2. Murder Weapon Selection */}
            <fieldset className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <legend className="text-base font-bold text-cyan-400 px-2 flex items-center gap-2">
                <ShieldAlert size={18} aria-hidden="true" />
                <span>2. Cinayet Aleti & Yöntemi Nedir? (Zorunlu)</span>
              </legend>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Cinayet Aleti">
                {(scenario?.weapons || []).map((w) => {
                  const isSelected = selectedWeaponId === w.id;

                  return (
                    <button
                      key={w.id}
                      type="button"
                      role="radio"
                      disabled={isReadOnly}
                      aria-checked={isSelected}
                      onClick={() => {
                        if (isReadOnly) return;
                        soundEffects.playUiClick();
                        setSelectedWeaponId(w.id);
                        announce(`Cinayet aleti olarak ${w.label} seçildi.`);
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all outline-none focus:ring-4 focus:ring-cyan-400 ${
                        isReadOnly 
                          ? 'opacity-60 cursor-not-allowed bg-neutral-950 border-neutral-800 text-neutral-400' 
                          : isSelected 
                            ? 'bg-cyan-950/60 border-cyan-500 text-white shadow-lg' 
                            : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                      }`}
                      aria-label={isReadOnly ? `${w.label} (Seyirci modunda deaktif)` : w.label}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-cyan-400">Cinayet Silahı</span>
                        {isSelected && <CheckCircle2 size={16} className="text-cyan-400" aria-hidden="true" />}
                      </div>
                      <span className="font-bold text-sm block text-white mb-1">{w.label}</span>
                      <p className="text-xs text-neutral-400">{w.description}</p>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 3. Motive Selection */}
            <fieldset className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 space-y-4 shadow-xl">
              <legend className="text-base font-bold text-amber-400 px-2 flex items-center gap-2">
                <FileCheck size={18} aria-hidden="true" />
                <span>3. Cinayetin Asıl Motifi / Sebebi Nedir? (Zorunlu)</span>
              </legend>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Cinayet Motifi">
                {(scenario?.motives || []).map((m) => {
                  const isSelected = selectedMotiveId === m.id;

                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      disabled={isReadOnly}
                      aria-checked={isSelected}
                      onClick={() => {
                        if (isReadOnly) return;
                        soundEffects.playUiClick();
                        setSelectedMotiveId(m.id);
                        announce(`Cinayet motifi olarak ${m.label} seçildi.`);
                      }}
                      className={`p-4 rounded-2xl border text-left transition-all outline-none focus:ring-4 focus:ring-amber-400 ${
                        isReadOnly 
                          ? 'opacity-60 cursor-not-allowed bg-neutral-950 border-neutral-800 text-neutral-400' 
                          : isSelected 
                            ? 'bg-amber-950/60 border-amber-500 text-white shadow-lg' 
                            : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                      }`}
                      aria-label={isReadOnly ? `${m.label} (Seyirci modunda deaktif)` : m.label}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-amber-400">Motif & Sebep</span>
                        {isSelected && <CheckCircle2 size={16} className="text-amber-400" aria-hidden="true" />}
                      </div>
                      <span className="font-bold text-sm block text-white mb-1">{m.label}</span>
                      <p className="text-xs text-neutral-400">{m.description}</p>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Submit Accusation Button */}
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={isReadOnly}
                className={`w-full sm:w-auto px-10 py-5 font-black text-lg rounded-2xl transition-colors flex items-center justify-center gap-3 focus:ring-4 focus:ring-rose-400 outline-none shadow-2xl ${
                  isReadOnly
                    ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60'
                    : 'bg-rose-600 hover:bg-rose-500 text-white'
                }`}
                aria-label={isReadOnly ? "İddianameyi Sun (Seyirci modunda deaktif)" : "Mahkemeye Sevk Et ve Katili Tutukla"}
              >
                <Scale size={24} aria-hidden="true" />
                <span>İddianameyi Sun & Katili Tutukla</span>
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
};
