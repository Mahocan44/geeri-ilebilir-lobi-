import React, { useState, useRef, useEffect } from 'react';
import { 
  CaseScenario, 
  KaranlikMasaGameState, 
  CrimeLocation, 
  EvidenceClue 
} from '../../types/karanlikMasaTypes';
import { 
  MapPin, 
  Search, 
  Send, 
  CheckCircle2, 
  Lock, 
  Unlock, 
  Briefcase, 
  HelpCircle,
  FileText,
  Eye,
  Sparkles,
  CloudFog
} from 'lucide-react';
import { soundEffects } from '../../lib/soundEffects';
import { announce } from '../../lib/announcer';
import { isClueSwept } from '../../lib/karanlikMasaFogOfWar';

interface FieldDetectiveViewProps {
  scenario: CaseScenario;
  gameState: KaranlikMasaGameState;
  isReadOnly?: boolean;
  onSweepLocationZone?: (clueId: string) => void;
  onCollectClue: (clueId: string) => void;
  onSendClueToLab: (clueId: string) => void;
}

export const FieldDetectiveView: React.FC<FieldDetectiveViewProps> = ({
  scenario,
  gameState,
  isReadOnly = false,
  onSweepLocationZone,
  onCollectClue,
  onSendClueToLab
}) => {
  const [subTab, setSubTab] = useState<'locations' | 'inventory'>('locations');
  const [selectedLocationId, setSelectedLocationId] = useState<string>(
    scenario?.locations?.[0]?.id || 'loc_office'
  );

  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [subTab]);

  const discoveredClueIds = gameState?.discoveredClueIds || [];
  const sentToLabClueIds = gameState?.sentToLabClueIds || [];
  const completedLabClueIds = gameState?.completedLabClueIds || [];
  const unlockedLocationIds = gameState?.unlockedLocationIds || [];
  const fogLevel = typeof gameState?.fogLevel === 'number' ? gameState.fogLevel : 100;

  const activeLocation = (scenario?.locations || []).find(l => l.id === selectedLocationId) || scenario?.locations?.[0] || {
    id: 'loc_office',
    name: 'Olay Yeri',
    shortAtmosphere: 'Olay yeri alanı',
    fullDescription: 'Olay yerini dikkatle inceleyin.',
    isLocked: false
  };

  // Helper to check if location is unlocked
  const isLocationUnlocked = (loc: CrimeLocation): boolean => {
    if (!loc) return false;
    if (!loc.isLocked) return true;
    return unlockedLocationIds.includes(loc.id);
  };

  return (
    <div className="space-y-6 text-neutral-100">
      {/* Fog of War Tracker Bar */}
      <div 
        className="p-4 bg-gradient-to-r from-neutral-900 via-neutral-900 to-indigo-950/40 border border-neutral-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md"
        role="region"
        aria-label="Soruşturma Sisi ve Aydınlanma Durumu"
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300">
            <CloudFog size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-300">Soruşturma Sisi (Fog of War)</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 font-bold">
                %{fogLevel} Karanlıkta
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Olay yeri taraması yaptıkça, delilleri topladıkça ve kriminal analizler tamamlandıkça sis dağılır ve gizli şüpheliler belirir.
            </p>
          </div>
        </div>

        <div className="w-full sm:w-48 flex flex-col gap-1">
          <div className="flex justify-between text-2xs text-neutral-400 font-mono">
            <span>Aydınlanma</span>
            <span className="font-bold text-emerald-400">%{100 - fogLevel}</span>
          </div>
          <div className="h-2 w-full bg-neutral-950 rounded-full overflow-hidden border border-neutral-800">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 via-emerald-500 to-cyan-400 transition-all duration-500" 
              style={{ width: `${100 - fogLevel}%` }}
              role="progressbar"
              aria-valuenow={100 - fogLevel}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      </div>

      {/* Read-only spectator banner */}
      {isReadOnly && (
        <div 
          className="p-3.5 bg-neutral-900 border border-emerald-500/40 rounded-2xl flex items-center justify-between gap-3 text-emerald-300 text-xs sm:text-sm shadow-md"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2">
            <span className="font-bold uppercase tracking-wider">👁️ Seyirci (Salt Okunur Mod)</span>
            <span className="text-neutral-400">• Saha Dedektifi olay yeri arama eylemleri canlı izleniyor</span>
          </div>
          <span className="text-xs text-neutral-500 hidden sm:inline">Tüm bulunan deliller anlık yansıtılır</span>
        </div>
      )}

      {/* Sub navigation buttons */}
      <nav aria-label="Saha Dedektifi Çalışma Menüsü" className="grid grid-cols-2 gap-2 p-1.5 bg-neutral-900 border border-neutral-800 rounded-2xl">
        <button
          type="button"
          onClick={() => {
            soundEffects.playUiClick();
            setSubTab('locations');
            announce('Olay Yeri Mekanları ve Arama Alanı açıldı.');
          }}
          className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors outline-none focus:ring-2 focus:ring-emerald-400 ${
            subTab === 'locations' 
              ? 'bg-emerald-600 text-white shadow-md' 
              : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
          }`}
          aria-current={subTab === 'locations' ? 'page' : undefined}
          aria-label="Olay Yeri İnceleme ve Arama Mekanları"
        >
          <MapPin size={16} aria-hidden="true" />
          <span>1. Olay Yeri & Mekanlar</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEffects.playUiClick();
            setSubTab('inventory');
            announce(`Delil Çantası açıldı. ${discoveredClueIds.length} adet delil toplandı.`);
          }}
          className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors outline-none focus:ring-2 focus:ring-emerald-400 ${
            subTab === 'inventory' 
              ? 'bg-emerald-600 text-white shadow-md' 
              : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
          }`}
          aria-current={subTab === 'inventory' ? 'page' : undefined}
          aria-label={`Saha Delil Çantası. ${discoveredClueIds.length} delil bulundu.`}
        >
          <Briefcase size={16} aria-hidden="true" />
          <span>2. Delil Çantası ({discoveredClueIds.length})</span>
        </button>
      </nav>

      {/* SUB-TAB 1: CRIME LOCATIONS & CLUE SEARCH */}
      {subTab === 'locations' && (
        <section aria-labelledby="locations-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
            <div>
              <h2 
                id="locations-heading" 
                ref={headingRef}
                tabIndex={-1}
                className="text-xl font-bold text-white outline-none flex items-center gap-2"
              >
                <MapPin className="text-emerald-400" size={22} aria-hidden="true" />
                Olay Yeri Arama & Mekan İncelemesi
              </h2>
              <p className="text-xs text-neutral-400">
                Mekanları seçerek fenerle tarama yapın, sisi dağıtarak gizlenmiş delilleri toplayın ve incelemek üzere Kriminal Analist'e iletin.
              </p>
            </div>
          </div>

          {/* Location Selection Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="tablist" aria-label="Olay Yeri Mekanları">
            {(scenario?.locations || []).map((loc) => {
              const isSelected = selectedLocationId === loc.id;
              const isUnlocked = isLocationUnlocked(loc);

              // Count clues discovered vs total in this location
              const locClues = (scenario?.clues || []).filter(c => c.locationId === loc.id);
              const locDiscoveredCount = locClues.filter(c => discoveredClueIds.includes(c.id)).length;

              return (
                <button
                  key={loc.id}
                  type="button"
                  role="tab"
                  disabled={!isUnlocked}
                  aria-selected={isSelected}
                  aria-disabled={!isUnlocked}
                  onClick={() => {
                    if (!isUnlocked) return;
                    soundEffects.playUiClick();
                    setSelectedLocationId(loc.id);
                    announce(`${loc.name} seçildi. ${locDiscoveredCount} / ${locClues.length} delil toplandı.`);
                  }}
                  className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all outline-none focus:ring-4 focus:ring-emerald-400 ${
                    !isUnlocked
                      ? 'bg-neutral-950/40 border-neutral-900 text-neutral-600 opacity-60 cursor-not-allowed'
                      : isSelected
                        ? 'bg-emerald-950/60 border-emerald-500 text-white shadow-lg'
                        : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700 text-neutral-300'
                  }`}
                  aria-label={`${loc.name}. ${loc.shortAtmosphere}. ${isUnlocked ? `${locDiscoveredCount} bölü ${locClues.length} delil bulundu.` : 'Kilitli mekan.'}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                        {loc.name}
                      </span>
                      {isUnlocked ? (
                        <Unlock size={14} className="text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Lock size={14} className="text-rose-400" aria-hidden="true" />
                      )}
                    </div>
                    <span className="text-xs text-neutral-400 block line-clamp-2">{loc.shortAtmosphere}</span>
                  </div>

                  <div className="mt-3 pt-2 border-t border-neutral-800 flex items-center justify-between text-xs">
                    <span className="text-neutral-400">Deliller:</span>
                    <span className="font-bold text-white">{locDiscoveredCount} / {locClues.length}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Location Detail & Searchable Clues */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-5 sm:p-6 space-y-6 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800 pb-4">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  İncelenen Bölge
                </span>
                <h3 className="text-2xl font-black text-white">{activeLocation.name}</h3>
                <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
                  {activeLocation.fullDescription}
                </p>
              </div>
            </div>

            {/* Clues Available to Search/Collect */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
                <Search size={16} className="text-emerald-400" aria-hidden="true" />
                <span>Bu Mekanda Bulunabilecek İpuçları & Maddi Deliller</span>
              </h4>

              <ul className="space-y-3" aria-label={`${activeLocation?.name || 'Olay Yeri'} mekanındaki deliller`}>
                {(scenario?.clues || []).filter(c => c.locationId === activeLocation?.id).map((clue, clueIdx) => {
                  const isDiscovered = discoveredClueIds.includes(clue.id);
                  const isSentToLab = sentToLabClueIds.includes(clue.id);
                  const isAnalyzed = completedLabClueIds.includes(clue.id);
                  const isSwept = isClueSwept(clue.id, gameState);

                  return (
                    <li 
                      key={clue.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        isAnalyzed
                          ? 'bg-neutral-950/90 border-cyan-500/40 shadow-sm'
                          : isDiscovered 
                            ? 'bg-neutral-950/80 border-emerald-500/30 shadow-sm' 
                            : isSwept
                              ? 'bg-neutral-950 border-neutral-800 hover:border-emerald-500/50'
                              : 'bg-neutral-950/60 border-neutral-900 hover:border-indigo-500/40'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h5 className="font-bold text-base text-white">
                              {isSwept ? clue.name : `Gizli Araştırma Noktası #${clueIdx + 1}`}
                            </h5>
                            
                            {/* Badges */}
                            {!isSwept && (
                              <span className="px-2 py-0.5 rounded-full bg-indigo-950 border border-indigo-500/40 text-indigo-300 text-xs font-bold flex items-center gap-1">
                                <CloudFog size={12} aria-hidden="true" />
                                <span>Sis Altında</span>
                              </span>
                            )}
                            {isAnalyzed && (
                              <span className="px-2 py-0.5 rounded-full bg-cyan-600/30 border border-cyan-400/40 text-cyan-300 text-xs font-bold">
                                Adli Rapor Hazır
                              </span>
                            )}
                            {isSentToLab && !isAnalyzed && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-600/30 border border-amber-400/40 text-amber-300 text-xs font-bold">
                                Analiste İletildi
                              </span>
                            )}
                            {isDiscovered && !isSentToLab && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-600/30 border border-emerald-400/40 text-emerald-300 text-xs font-bold">
                                Çantada (Merkeze Gönderilmedi)
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-neutral-300">
                            {isDiscovered 
                              ? clue.detailedDescription 
                              : isSwept 
                                ? clue.shortDescription 
                                : 'Bu bölge henüz fenerle taranmadı. Şüpheli bir leke, iz veya cisim saklı olabilir.'}
                          </p>
                        </div>

                        {/* Action buttons */}
                        <div className="flex flex-wrap items-center gap-2">
                          {!isSwept ? (
                            <button
                              type="button"
                              disabled={isReadOnly}
                              onClick={() => {
                                soundEffects.playCardFlip();
                                if (onSweepLocationZone) {
                                  onSweepLocationZone(clue.id);
                                } else {
                                  onCollectClue(clue.id);
                                }
                              }}
                              className={`px-4 py-2.5 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center gap-1.5 transition-colors focus:ring-2 focus:ring-indigo-400 outline-none ${
                                isReadOnly 
                                  ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60'
                                  : 'bg-indigo-600 hover:bg-indigo-500 shadow-md'
                              }`}
                              aria-label={isReadOnly ? `Bölgeyi tara (Seyirci modunda deaktif)` : `Fenerle bu araştırma noktasını tara ve sisi dağıt`}
                            >
                              <Eye size={16} aria-hidden="true" />
                              <span>Fenerle Tara & Sisi Dağıt</span>
                            </button>
                          ) : !isDiscovered ? (
                            <button
                              type="button"
                              disabled={isReadOnly}
                              onClick={() => {
                                soundEffects.playButtonClick();
                                onCollectClue(clue.id);
                              }}
                              className={`px-4 py-2.5 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center gap-1.5 transition-colors focus:ring-2 focus:ring-emerald-400 outline-none ${
                                isReadOnly 
                                  ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60'
                                  : 'bg-emerald-600 hover:bg-emerald-500 shadow-md'
                              }`}
                              aria-label={isReadOnly ? `${clue.name} delilini topla (Seyirci modunda deaktif)` : `${clue.name} delilini topla ve çantaya koy: ${clue.searchActionName}`}
                            >
                              <Search size={16} aria-hidden="true" />
                              <span>Delili Topla</span>
                            </button>
                          ) : !isSentToLab ? (
                            <button
                              type="button"
                              disabled={isReadOnly}
                              onClick={() => {
                                soundEffects.playUiClick();
                                onSendClueToLab(clue.id);
                              }}
                              className={`px-4 py-2.5 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center gap-1.5 transition-colors focus:ring-2 focus:ring-amber-400 outline-none shadow-md ${
                                isReadOnly 
                                  ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60'
                                  : 'bg-amber-600 hover:bg-amber-500'
                              }`}
                              aria-label={isReadOnly ? `${clue.name} delilini laboratuvara gönder (Seyirci modunda deaktif)` : `${clue.name} delilini Kriminal Analist'e (Laboratuvara) gönder`}
                            >
                              <Send size={16} aria-hidden="true" />
                              <span>Kriminal Analist'e Gönder</span>
                            </button>
                          ) : (
                            <div className="text-xs text-neutral-400 font-semibold flex items-center gap-1">
                              <CheckCircle2 size={14} className="text-cyan-400" aria-hidden="true" />
                              <span>Kriminal Analist'in Masasında</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Lab report summary if completed */}
                      {isAnalyzed && gameState.labReports[clue.id] && (
                        <div className="mt-3 p-3 rounded-xl bg-cyan-950/70 border border-cyan-500/40 text-xs text-cyan-200 space-y-1">
                          <span className="font-bold block uppercase tracking-wider text-cyan-300">
                            🔬 Kriminal Analiz Sonucu:
                          </span>
                          <p>{gameState.labReports[clue.id].summary}</p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* SUB-TAB 2: EVIDENCE INVENTORY & TRANSFER TO LAB */}
      {subTab === 'inventory' && (
        <section aria-labelledby="inventory-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
            <div>
              <h2 
                id="inventory-heading" 
                ref={headingRef}
                tabIndex={-1}
                className="text-xl font-bold text-white outline-none flex items-center gap-2"
              >
                <Briefcase className="text-emerald-400" size={22} aria-hidden="true" />
                Saha Delil Çantası & Kriminal Masaya Sevk
              </h2>
              <p className="text-xs text-neutral-400">
                Olay yerinden topladığınız tüm deliller. Detaylı adli tıp, kimyasal ve balistik inceleme için butonla Kriminal Analist'in masasına gönderebilirsiniz.
              </p>
            </div>
          </div>

          {discoveredClueIds.length === 0 ? (
            <div className="p-8 text-center bg-neutral-900 border border-neutral-800 rounded-3xl space-y-3">
              <Briefcase size={36} className="mx-auto text-neutral-600" aria-hidden="true" />
              <h3 className="text-lg font-bold text-white">Çantanız Henüz Boş</h3>
              <p className="text-sm text-neutral-400 max-w-sm mx-auto">
                Olay Yeri menüsüne giderek fenerle araştırma noktalarını tarayın ve delilleri toplayın.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(discoveredClueIds || []).map((clueId) => {
                const clue = (scenario?.clues || []).find(c => c.id === clueId);
                if (!clue) return null;

                const isSentToLab = sentToLabClueIds.includes(clueId);
                const isAnalyzed = completedLabClueIds.includes(clueId);

                return (
                  <div 
                    key={clue.id}
                    className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-4 flex flex-col justify-between shadow-lg"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                          {clue.labAnalysisType.toUpperCase()} DELİLİ
                        </span>
                        {isAnalyzed ? (
                          <span className="px-2 py-0.5 rounded-full bg-cyan-600/30 border border-cyan-400 text-cyan-300 text-xs font-bold">
                            ✓ Analiz Edildi
                          </span>
                        ) : isSentToLab ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-600/30 border border-amber-400 text-amber-300 text-xs font-bold">
                            Laboratuvarda İnceleniyor
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-600/30 border border-emerald-400 text-emerald-300 text-xs font-bold">
                            Çantada Bekliyor
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-white">{clue.name}</h3>
                      <p className="text-xs text-neutral-300 leading-relaxed">
                        {clue.detailedDescription}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-neutral-800">
                      {!isSentToLab ? (
                        <button
                          type="button"
                          disabled={isReadOnly}
                          onClick={() => {
                            soundEffects.playUiClick();
                            onSendClueToLab(clue.id);
                          }}
                          className={`w-full py-3 text-white font-bold rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors focus:ring-4 focus:ring-amber-400 outline-none ${
                            isReadOnly
                              ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed opacity-60'
                              : 'bg-amber-600 hover:bg-amber-500 shadow-md'
                          }`}
                          aria-label={isReadOnly ? `${clue.name} delilini laboratuvara gönder (Seyirci modunda deaktif)` : `${clue.name} delilini Kriminal Analist'in laboratuvar masasına gönder`}
                        >
                          <Send size={16} aria-hidden="true" />
                          <span>Kriminal Analist'e Gönder (Masaya Sevk Et)</span>
                        </button>
                      ) : (
                        <div className="p-3 bg-neutral-950/80 rounded-2xl border border-neutral-800/80 text-xs text-neutral-300">
                          <span className="font-bold text-cyan-400 block mb-1">Analiz Durumu:</span>
                          {isAnalyzed ? clue.labAnalysisReport : 'Kriminal Analist laboratuvarda testleri yürütüyor...'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

