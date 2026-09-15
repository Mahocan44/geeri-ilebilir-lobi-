import React, { useEffect, useRef } from 'react';
import { CaseScenario, KaranlikMasaGameState } from '../../types/karanlikMasaTypes';
import { Compass, Microscope, ShieldAlert, Sparkles, UserCheck, Play } from 'lucide-react';
import { soundEffects } from '../../lib/soundEffects';

interface RoleSelectionViewProps {
  scenario: CaseScenario;
  gameState: KaranlikMasaGameState;
  onSelectRole: (role: 'field_detective' | 'crime_lab_analyst') => void;
}

export const RoleSelectionView: React.FC<RoleSelectionViewProps> = ({
  scenario,
  gameState,
  onSelectRole
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section 
      aria-labelledby="case-briefing-heading"
      className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 text-neutral-100"
    >
      {/* Case Header & Briefing */}
      <div className="bg-neutral-900 border border-neutral-700 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
        <div className="flex items-center gap-3 text-amber-400">
          <ShieldAlert size={28} aria-hidden="true" />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">
            İstanbul Emniyet Müdürlüğü - Cinayet Büro Amirliği
          </span>
        </div>

        <h1 
          id="case-briefing-heading" 
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl sm:text-3xl font-black text-white outline-none"
        >
          {scenario.title}
        </h1>

        <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
          {scenario.briefing}
        </p>

        {/* Case Metadata Box */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs sm:text-sm">
          <div className="bg-neutral-950/80 p-3 rounded-2xl border border-neutral-800 space-y-1">
            <span className="text-neutral-400 font-bold block">Maktul:</span>
            <span className="text-white font-semibold">{scenario.victim.name} ({scenario.victim.age} Yaşında)</span>
            <p className="text-neutral-400 text-xs">{scenario.victim.occupation}</p>
          </div>
          <div className="bg-neutral-950/80 p-3 rounded-2xl border border-neutral-800 space-y-1">
            <span className="text-neutral-400 font-bold block">Olay Yeri & Zamanı:</span>
            <span className="text-white font-semibold">{scenario.incidentLocation}</span>
            <p className="text-neutral-400 text-xs">{scenario.incidentTime}</p>
          </div>
        </div>
      </div>

      {/* Role Picker Section */}
      <div className="space-y-4">
        <h2 id="role-selection-heading" className="text-xl font-bold text-white">
          Operasyonel Görevinizi Seçin
        </h2>
        <p className="text-sm text-neutral-400">
          İki dedektif birlikte çalışır: Biri sahada delil arayıp şüphelileri sorgularken, diğeri laboratuvar analizleri ve emniyet arşiviyle kritik sırları çözer.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Field Detective Card */}
          <div className="bg-neutral-900 border-2 border-emerald-500/40 hover:border-emerald-500 rounded-3xl p-6 space-y-4 transition-all flex flex-col justify-between shadow-lg">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Compass size={28} aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-emerald-400">
                1. Saha Dedektifi (Field Detective)
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                Olay yerindeki 4 farklı mekanı inceler, fiziksel kanıtları toplar ve kilitli kasaları arar. 
                Şüphelileri seçim tabanlı Eldrum psikolojik stres/ikna mekaniğiyle sorgular ve bulunan delilleri tek tuşla Merkeze (Laboratuvara) gönderir.
              </p>
              <ul className="text-xs text-neutral-400 space-y-1 list-disc list-inside">
                <li>Olay Yeri Arama & Delil Toplama</li>
                <li>Şüpheli Sorgulama & İtiraf Alma</li>
                <li>Laboratuvara Delil Sevkiyatı</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEffects.playUiClick();
                onSelectRole('field_detective');
              }}
              className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl transition-colors flex items-center justify-center gap-2 focus:ring-4 focus:ring-emerald-400 outline-none"
              aria-label="Saha Dedektifi rolünü seç ve olay yerine geç"
            >
              <Play size={18} aria-hidden="true" />
              <span>Saha Dedektifi Olarak Başla</span>
            </button>
          </div>

          {/* Crime Lab Analyst Card */}
          <div className="bg-neutral-900 border-2 border-cyan-500/40 hover:border-cyan-500 rounded-3xl p-6 space-y-4 transition-all flex flex-col justify-between shadow-lg">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Microscope size={28} aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-cyan-400">
                2. Kriminal Analist (Crime Lab Analyst)
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                Sahadan gelen zehir, parmak izi, balistik ve kırık telefon delillerini laboratuvar masasında adli testlerden geçirir. 
                Merkez Arşivden şüphelilerin sabıka, HTS baz istasyonu sinyalleri ve banka hesap hareketlerini tarayarak sahaya yeni diyalog ve ipucu kapıları açar.
              </p>
              <ul className="text-xs text-neutral-400 space-y-1 list-disc list-inside">
                <li>Adli Toksikoloji, Balistik & Bilişim Testleri</li>
                <li>Emniyet Arşivi & HTS Telefon Kayıtları</li>
                <li>Sahaya Telsiz İstihbaratı Sağlama</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEffects.playUiClick();
                onSelectRole('crime_lab_analyst');
              }}
              className="w-full py-3.5 px-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-2xl transition-colors flex items-center justify-center gap-2 focus:ring-4 focus:ring-cyan-400 outline-none"
              aria-label="Kriminal Analist rolünü seç ve laboratuvara geç"
            >
              <Play size={18} aria-hidden="true" />
              <span>Kriminal Analist Olarak Başla</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
