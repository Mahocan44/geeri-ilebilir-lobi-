import React, { useState, useEffect, useRef } from 'react';
import { ALL_CASE_SCENARIOS } from '../../data/caseRegistry';
import { CaseScenario } from '../../types/karanlikMasaTypes';
import { 
  FolderOpen, 
  Check, 
  Clock, 
  Shuffle, 
  Search, 
  X, 
  ChevronDown, 
  ChevronUp, 
  ShieldAlert,
  User,
  Users,
  Info
} from 'lucide-react';
import { soundEffects } from '../../lib/soundEffects';
import { announce } from '../../lib/announcer';

interface CaseSelectorModalProps {
  currentCaseId: string;
  currentVariantId?: string;
  onSelectCase: (caseId: string, variantId?: string) => void;
  onClose: () => void;
}

export const CaseSelectorModal: React.FC<CaseSelectorModalProps> = ({
  currentCaseId,
  currentVariantId,
  onSelectCase,
  onClose
}) => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeExpandedCaseId, setActiveExpandedCaseId] = useState<string>(currentCaseId);
  
  const modalRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Announce modal opening and manage initial focus
  useEffect(() => {
    announce(
      `Vaka arşivi açıldı. Toplam ${ALL_CASE_SCENARIOS.length} vaka dosyası mevcut. Sekme tuşu ile filtreler ve vaka listesi arasında gezinebilirsiniz. Kapatmak için Escape tuşuna basabilirsiniz.`
    );
    
    // Give focus to the heading or close button
    setTimeout(() => {
      titleRef.current?.focus();
    }, 50);

    // Keyboard listener for Escape & Focus trap
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundEffects.playUiClick();
        announce('Vaka seçimi penceresi kapatıldı.');
        onClose();
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement || document.activeElement === titleRef.current) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  // Filter cases based on difficulty and search text
  const filteredCases = ALL_CASE_SCENARIOS.filter(c => {
    const matchesDifficulty = selectedDifficulty === 'all' || c.difficulty === selectedDifficulty;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = !query || 
      c.title.toLowerCase().includes(query) ||
      c.subtitle.toLowerCase().includes(query) ||
      c.briefing.toLowerCase().includes(query) ||
      c.victim.name.toLowerCase().includes(query) ||
      c.caseNumber.toString() === query;
    return matchesDifficulty && matchesSearch;
  });

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'tutorial':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-950 text-blue-300 border border-blue-800">Başlangıç</span>;
      case 'easy':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">Kolay</span>;
      case 'medium':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-950 text-amber-300 border border-amber-800">Orta</span>;
      case 'hard':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-950 text-orange-300 border border-orange-800">Zor</span>;
      case 'expert':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-950 text-red-300 border border-red-800">Çok Zor</span>;
      default:
        return null;
    }
  };

  const getDifficultyName = (diff: string) => {
    switch (diff) {
      case 'tutorial': return 'Başlangıç';
      case 'easy': return 'Kolay';
      case 'medium': return 'Orta';
      case 'hard': return 'Zor';
      case 'expert': return 'Çok Zor';
      default: return diff;
    }
  };

  // Pick a random case
  const handleRandomCaseSelect = () => {
    const randomIndex = Math.floor(Math.random() * ALL_CASE_SCENARIOS.length);
    const chosenCase = ALL_CASE_SCENARIOS[randomIndex];
    soundEffects.playCardFlip();
    announce(`Rastgele vaka seçildi: Vaka ${chosenCase.caseNumber}, ${chosenCase.title}. Dosya yükleniyor.`);
    onSelectCase(chosenCase.id);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-selector-title"
      aria-describedby="case-selector-desc"
    >
      <div 
        ref={modalRef}
        className="bg-neutral-900 border-2 border-neutral-700 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-neutral-100 focus:outline-none"
      >
        {/* Header */}
        <header className="p-4 sm:p-6 border-b border-neutral-800 flex items-center justify-between flex-wrap gap-3 bg-neutral-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400" aria-hidden="true">
              <FolderOpen size={22} />
            </div>
            <div>
              <h2 
                id="case-selector-title" 
                ref={titleRef}
                tabIndex={-1}
                className="text-lg sm:text-2xl font-black text-white outline-none focus:text-amber-400"
              >
                Cinayet Büro Vaka Arşivi ({ALL_CASE_SCENARIOS.length} Vaka)
              </h2>
              <p id="case-selector-desc" className="text-xs sm:text-sm text-neutral-400">
                Soruşturulacak cinayet dosyasını ve olay varyasyonunu seçin.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRandomCaseSelect}
              className="px-3 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all focus:ring-2 focus:ring-amber-400 focus:outline-none"
              aria-label="Rastgele bir vaka dosyası seç"
            >
              <Shuffle size={14} aria-hidden="true" />
              <span>Rastgele Vaka</span>
            </button>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => {
                soundEffects.playUiClick();
                announce('Vaka seçimi penceresi kapatıldı.');
                onClose();
              }}
              className="px-3.5 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all focus:ring-2 focus:ring-amber-400 focus:outline-none"
              aria-label="Vaka arşiv penceresini kapat"
            >
              <X size={16} aria-hidden="true" />
              <span>Kapat (Esc)</span>
            </button>
          </div>
        </header>

        {/* Search & Filter Controls */}
        <section aria-label="Arama ve Filtreleme Seçenekleri" className="p-3 sm:p-4 bg-neutral-950/90 border-b border-neutral-800 space-y-3">
          {/* Search bar */}
          <div className="relative">
            <label htmlFor="case-search-input" className="sr-only">
              Vaka adı, maktul veya anahtar kelime ara
            </label>
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400" aria-hidden="true">
              <Search size={16} />
            </div>
            <input
              id="case-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
              }}
              placeholder="Vaka adı, maktul veya semt ara... (Örn: Galata, Zehir, Pera)"
              className="w-full pl-9 pr-8 py-2 bg-neutral-900 border border-neutral-700 focus:border-amber-500 rounded-xl text-xs sm:text-sm text-neutral-100 placeholder-neutral-500 focus:ring-2 focus:ring-amber-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  announce('Arama temizlendi, tüm vakalar listeleniyor.');
                }}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-white"
                aria-label="Aramayı temizle"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Difficulty Filter Radiogroup */}
          <div 
            role="radiogroup" 
            aria-label="Zorluk derecesine göre filtrele"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs"
          >
            <span className="text-neutral-400 font-semibold mr-1 flex-shrink-0" id="filter-label">
              Zorluk:
            </span>
            {[
              { id: 'all', label: 'Tümü' },
              { id: 'tutorial', label: 'Başlangıç' },
              { id: 'easy', label: 'Kolay' },
              { id: 'medium', label: 'Orta' },
              { id: 'hard', label: 'Zor' },
              { id: 'expert', label: 'Çok Zor' }
            ].map(f => {
              const isChecked = selectedDifficulty === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={isChecked}
                  onClick={() => {
                    soundEffects.playUiClick();
                    setSelectedDifficulty(f.id);
                    const matchingCount = ALL_CASE_SCENARIOS.filter(c => f.id === 'all' || c.difficulty === f.id).length;
                    announce(`${f.label} zorluğu seçildi. ${matchingCount} vaka bulundu.`);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all flex-shrink-0 focus:ring-2 focus:ring-amber-400 focus:outline-none ${
                    isChecked
                      ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                      : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
                  }`}
                  aria-label={`${f.label} zorluğundaki vakaları göster`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Case List Status Summary for Screen Readers */}
        <div className="sr-only" aria-live="polite">
          {filteredCases.length === 0
            ? 'Aradığınız kriterlere uygun vaka bulunamadı.'
            : `${filteredCases.length} vaka listelendi.`}
        </div>

        {/* Cases List */}
        <main 
          className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-4"
          tabIndex={0}
          aria-label="Vaka dosyaları listesi"
        >
          {filteredCases.length === 0 ? (
            <div className="text-center py-12 space-y-3 bg-neutral-950/40 rounded-2xl border border-neutral-800">
              <ShieldAlert size={36} className="mx-auto text-amber-500/60" aria-hidden="true" />
              <p className="text-base font-bold text-neutral-300">Aradığınız kriterde vaka bulunamadı.</p>
              <p className="text-xs text-neutral-500">Filtreleri veya arama kelimenizi sıfırlamayı deneyin.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedDifficulty('all');
                  setSearchQuery('');
                  announce('Tüm filtreler sıfırlandı.');
                }}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-amber-400 rounded-xl text-xs font-bold focus:ring-2 focus:ring-amber-400 focus:outline-none"
              >
                Filtreleri Temizle
              </button>
            </div>
          ) : (
            <ul role="list" className="space-y-4 m-0 p-0 list-none" aria-label="Cinayet Büro Dosyaları">
              {filteredCases.map(c => {
                const isSelected = c.id === currentCaseId;
                const isExpanded = activeExpandedCaseId === c.id;

                return (
                  <li 
                    key={c.id}
                    className={`rounded-2xl border-2 transition-all overflow-hidden ${
                      isSelected
                        ? 'bg-amber-950/30 border-amber-500/90 shadow-xl'
                        : 'bg-neutral-950/60 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    {/* Header bar of the Case Card */}
                    <div className="p-4 sm:p-5 flex items-start justify-between gap-4 flex-wrap sm:flex-nowrap">
                      <div className="space-y-2 flex-1 min-w-[240px]">
                        {/* Meta Tags */}
                        <div className="flex items-center gap-2 flex-wrap" aria-label="Vaka Özellikleri">
                          <span className="font-mono text-xs font-black text-amber-400 bg-amber-950/90 px-2.5 py-0.5 rounded-md border border-amber-500/40">
                            VAKA #{c.caseNumber}
                          </span>
                          {getDifficultyBadge(c.difficulty)}
                          <span className="text-xs text-neutral-400 flex items-center gap-1">
                            <Clock size={13} aria-hidden="true" />
                            <span>Tahmini ~{c.estimatedMinutes} dk</span>
                          </span>
                          {isSelected && (
                            <span 
                              className="text-xs font-bold text-amber-300 bg-amber-500/20 px-2.5 py-0.5 rounded-full border border-amber-400/40 flex items-center gap-1"
                              aria-label="Şu an masada seçili olan dosya"
                            >
                              <Check size={13} aria-hidden="true" />
                              <span>Mevcut Dosya</span>
                            </span>
                          )}
                        </div>

                        {/* Title & Subtitle */}
                        <div>
                          <h3 id={`case-title-${c.id}`} className="text-base sm:text-xl font-black text-white">
                            {c.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-neutral-300 mt-0.5">
                            {c.subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Action Buttons: Expand Details & Select Case */}
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end mt-2 sm:mt-0">
                        {/* Toggle Details Accordion Button */}
                        <button
                          type="button"
                          onClick={() => {
                            const willExpand = !isExpanded;
                            soundEffects.playUiClick();
                            setActiveExpandedCaseId(willExpand ? c.id : '');
                            announce(
                              willExpand 
                                ? `Vaka ${c.caseNumber} (${c.title}) detayları ve maktul bilgisi açıldı.` 
                                : `Vaka ${c.caseNumber} detayları kapatıldı.`
                            );
                          }}
                          aria-expanded={isExpanded}
                          aria-controls={`case-details-${c.id}`}
                          aria-label={`Vaka ${c.caseNumber}: ${c.title} detaylarını ve maktul bilgisini ${isExpanded ? 'gizle' : 'incele'}`}
                          className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all focus:ring-2 focus:ring-amber-400 focus:outline-none"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp size={14} aria-hidden="true" />
                              <span>Detayları Gizle</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown size={14} aria-hidden="true" />
                              <span>Detayları İncele</span>
                            </>
                          )}
                        </button>

                        {/* Select Case Button */}
                        <button
                          type="button"
                          onClick={() => {
                            soundEffects.playCardFlip();
                            announce(`Vaka ${c.caseNumber}: ${c.title} seçildi. Soruşturma masasına aktarılıyor.`);
                            onSelectCase(c.id);
                            onClose();
                          }}
                          className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 focus:ring-2 focus:ring-amber-400 focus:outline-none ${
                            isSelected
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                              : 'bg-amber-500 hover:bg-amber-400 text-neutral-950 shadow-md'
                          }`}
                          aria-label={
                            isSelected
                              ? `Vaka ${c.caseNumber} (${c.title}) zaten seçili. Pencereyi kapat.`
                              : `Vaka ${c.caseNumber}: ${c.title} dosyasını soruşturma masasına seç`
                          }
                        >
                          {isSelected ? (
                            <>
                              <Check size={14} aria-hidden="true" />
                              <span>Mevcut Dosya</span>
                            </>
                          ) : (
                            <>
                              <FolderOpen size={14} aria-hidden="true" />
                              <span>Bu Vakayı Seç</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Detailed Section (Accordion Content) */}
                    {isExpanded && (
                      <section 
                        id={`case-details-${c.id}`}
                        aria-label={`Vaka ${c.caseNumber} Detayları ve Olay İncelemesi`}
                        className="p-4 sm:p-5 bg-neutral-900/95 border-t border-neutral-800 space-y-4"
                      >
                        {/* Briefing text */}
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Info size={13} aria-hidden="true" />
                            <span>Olay Yeri Brifingi</span>
                          </h4>
                          <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed bg-neutral-950/70 p-3 rounded-xl border border-neutral-800/80">
                            {c.briefing}
                          </p>
                        </div>

                        {/* Victim and Suspect Info Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 space-y-1">
                            <span className="text-neutral-400 font-bold flex items-center gap-1">
                              <User size={13} className="text-amber-400" aria-hidden="true" />
                              <span>Maktul:</span>
                            </span>
                            <p className="text-white font-semibold text-sm">
                              {c.victim.name} ({c.victim.age} Yaşında)
                            </p>
                            <p className="text-neutral-400 text-xs">
                              {c.victim.occupation} • {c.victim.causeOfDeath}
                            </p>
                          </div>

                          <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 space-y-1">
                            <span className="text-neutral-400 font-bold flex items-center gap-1">
                              <Users size={13} className="text-amber-400" aria-hidden="true" />
                              <span>Şüpheliler ({c.suspects.length} Kişi):</span>
                            </span>
                            <ul className="text-neutral-300 text-xs list-disc list-inside space-y-0.5">
                              {c.suspects.map(s => (
                                <li key={s.id} className="text-neutral-200 font-medium">
                                  <span className="font-bold text-amber-300">{s.name}</span> — {s.relationToVictim}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Replayability Variations */}
                        {c.variations && c.variations.length > 0 && (
                          <div 
                            role="group" 
                            aria-label={`Vaka ${c.caseNumber} Senaryo Varyasyonları`}
                            className="pt-2 border-t border-neutral-800 space-y-2"
                          >
                            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                              <Shuffle size={14} aria-hidden="true" />
                              <span>Tekrar Oynanabilirlik Varyasyonları (Gerçek Senaryo Çözümü):</span>
                            </div>
                            <p className="text-xs text-neutral-400">
                              Her varyasyon cinayetin gerçek failini, motifi ve delil eşleşmelerini değiştirir.
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {c.variations.map((v, vIndex) => {
                                const isVarActive = (currentVariantId === v.variantId) || (!currentVariantId && vIndex === 0 && isSelected);
                                return (
                                  <button
                                    key={v.variantId}
                                    type="button"
                                    onClick={() => {
                                      soundEffects.playCardFlip();
                                      announce(`Varyasyon seçildi: ${v.variantLabel}. Vaka ${c.caseNumber} yükleniyor.`);
                                      onSelectCase(c.id, v.variantId);
                                      onClose();
                                    }}
                                    className={`p-3 rounded-xl border text-left transition-all focus:ring-2 focus:ring-amber-400 focus:outline-none ${
                                      isVarActive && isSelected
                                        ? 'bg-amber-950/80 border-amber-400 text-amber-200 shadow-md'
                                        : 'bg-neutral-950 hover:bg-neutral-800 border-neutral-800 text-neutral-300'
                                    }`}
                                    aria-pressed={isVarActive && isSelected}
                                    aria-label={`Varyasyon: ${v.variantLabel}. ${isVarActive && isSelected ? 'Şu an aktif varyasyon.' : 'Bu varyasyonla vakayı başlat.'}`}
                                  >
                                    <div className="text-xs font-bold flex items-center justify-between">
                                      <span>{v.variantLabel}</span>
                                      {isVarActive && isSelected && (
                                        <Check size={14} className="text-amber-400" aria-hidden="true" />
                                      )}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </section>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </main>

        {/* Footer */}
        <footer className="p-3 sm:p-4 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between flex-wrap gap-2 text-xs text-neutral-400">
          <div className="flex items-center gap-1.5">
            <Info size={14} className="text-amber-400" aria-hidden="true" />
            <span>Ekran okuyucu ile gezinmek için Sekme (Tab) tuşunu, kapatmak için Esc tuşunu kullanabilirsiniz.</span>
          </div>
          <div className="font-bold text-neutral-300">
            Gösterilen: {filteredCases.length} / {ALL_CASE_SCENARIOS.length} Vaka
          </div>
        </footer>
      </div>
    </div>
  );
};
