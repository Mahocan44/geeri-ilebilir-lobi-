import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { X, Volume2, VolumeX, Gauge, Sliders, MessageSquare, Sparkles, RefreshCw, Check, Plus, Minus, Smartphone, Vibrate } from 'lucide-react';
import {
  getTtsEnabled,
  setTtsEnabled,
  getSpeechRate,
  setSpeechRate,
  getSpeechVolume,
  setSpeechVolume,
  getSpeechPitch,
  setSpeechPitch,
  getChatTtsEnabled,
  setChatTtsEnabled,
  getSelectedVoiceURI,
  setSelectedVoiceURI,
  getAvailableVoices,
  speak,
  announce,
} from '../lib/announcer';
import { triggerHaptic } from '../lib/mobileApkUtils';

interface AccessibilitySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccessibilitySettingsModal: React.FC<AccessibilitySettingsModalProps> = ({ isOpen, onClose }) => {
  const [ttsEnabled, setLocalTtsEnabled] = useState(getTtsEnabled());
  const [rate, setLocalRate] = useState(getSpeechRate());
  const [volume, setLocalVolume] = useState(getSpeechVolume());
  const [pitch, setLocalPitch] = useState(getSpeechPitch());
  const [chatEnabled, setLocalChatEnabled] = useState(getChatTtsEnabled());
  const [selectedVoice, setLocalSelectedVoice] = useState(getSelectedVoiceURI());
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [hapticFeedbackEnabled, setHapticFeedbackEnabled] = useState(() => localStorage.getItem('bulu_haptic_enabled') !== 'false');
  const [forceMobileMode, setForceMobileMode] = useState<string>(() => localStorage.getItem('bulu_force_mobile_layout') || 'auto');

  const headingRef = useRef<HTMLHeadingElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    setLocalTtsEnabled(getTtsEnabled());
    setLocalRate(getSpeechRate());
    setLocalVolume(getSpeechVolume());
    setLocalPitch(getSpeechPitch());
    setLocalChatEnabled(getChatTtsEnabled());
    setLocalSelectedVoice(getSelectedVoiceURI());
    setHapticFeedbackEnabled(localStorage.getItem('bulu_haptic_enabled') !== 'false');
    setForceMobileMode(localStorage.getItem('bulu_force_mobile_layout') || 'auto');

    // Load voices
    const updateVoices = () => {
      const v = getAvailableVoices();
      setVoices(v);
    };

    updateVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }

    headingRef.current?.focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTtsToggle = (enabled: boolean) => {
    setLocalTtsEnabled(enabled);
    setTtsEnabled(enabled);
    triggerHaptic('medium');
    announce(
      enabled
        ? 'Dahili konuşma motoru açıldı.'
        : 'Dahili konuşma motoru kapatıldı. Bildirimler TalkBack ve VoiceOver ekran okuyucunuzla doğrudan seslendirilecektir.',
      'assertive'
    );
  };

  const handleRateChange = (newRate: number, announceChange: boolean = false) => {
    const rounded = Math.min(4.0, Math.max(0.5, Math.round(newRate * 10) / 10));
    setLocalRate(rounded);
    setSpeechRate(rounded);
    triggerHaptic('light');
    if (announceChange) {
      announce(`Konuşma hızı ${rounded} katına ayarlandı ve kaydedildi.`, 'polite');
    }
  };

  const handleVolumeChange = (newVol: number) => {
    const rounded = Math.round(newVol * 100) / 100;
    setLocalVolume(rounded);
    setSpeechVolume(rounded);
  };

  const handlePitchChange = (newPitch: number) => {
    const rounded = Math.round(newPitch * 10) / 10;
    setLocalPitch(rounded);
    setSpeechPitch(rounded);
  };

  const handleChatToggle = (enabled: boolean) => {
    setLocalChatEnabled(enabled);
    setChatTtsEnabled(enabled);
    triggerHaptic('medium');
    announce(enabled ? 'Sohbet mesajlarının seslendirilmesi açıldı.' : 'Sohbet mesajlarının seslendirilmesi kapatıldı.', 'polite');
  };

  const handleHapticToggle = (enabled: boolean) => {
    setHapticFeedbackEnabled(enabled);
    localStorage.setItem('bulu_haptic_enabled', enabled ? 'true' : 'false');
    if (enabled) {
      triggerHaptic('turn');
      announce('Titreşimli geri bildirim açıldı.', 'polite');
    } else {
      announce('Titreşimli geri bildirim kapatıldı.', 'polite');
    }
  };

  const handleMobileModeChange = (mode: string) => {
    setForceMobileMode(mode);
    localStorage.setItem('bulu_force_mobile_layout', mode);
    triggerHaptic('medium');
    const msg = mode === 'true' 
      ? 'Mobil / APK ergonomik arayüz modu aktif edildi.' 
      : mode === 'false' 
      ? 'Klasik masaüstü görünümü aktif edildi.' 
      : 'Otomatik cihaz algılama moduna geçildi.';
    announce(msg, 'assertive');
  };

  const handleVoiceChange = (uri: string) => {
    setLocalSelectedVoice(uri);
    setSelectedVoiceURI(uri);
    const chosen = voices.find(v => (v.voiceURI && v.voiceURI === uri) || v.name === uri);
    announce(`Ses değiştirildi: ${chosen?.name || 'Varsayılan'}`, 'assertive');
  };

  const handleTestSpeech = () => {
    triggerHaptic('success');
    speak('Merhaba! BULU sesli oyun odasına hoş geldiniz. Ses hızınız ve ses seviyeniz bu şekilde duyulacaktır.');
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  const handleResetDefaults = () => {
    handleTtsToggle(true);
    handleRateChange(2.0, false);
    handleVolumeChange(1.0);
    handlePitchChange(1.0);
    handleChatToggle(true);
    handleHapticToggle(true);
    handleMobileModeChange('auto');
    handleVoiceChange('');
    announce('Tüm ayarlar varsayılana döndürüldü.', 'assertive');
  };

  // Deduplicate and separate voices
  const uniqueVoices = voices.filter((v, index, self) => 
    index === self.findIndex((t) => (t.voiceURI && t.voiceURI === v.voiceURI) || (t.name === v.name && t.lang === v.lang))
  );
  const turkishVoices = uniqueVoices.filter(v => v.lang.startsWith('tr') || v.lang.includes('TR'));
  const otherVoices = uniqueVoices.filter(v => !v.lang.startsWith('tr') && !v.lang.includes('TR'));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="accessibility-settings-heading"
      onClick={onClose}
    >
      <motion.div
        ref={modalRef}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-neutral-900 border border-white/10 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-2xl">
              <Volume2 size={24} aria-hidden="true" />
            </div>
            <div>
              <h2
                id="accessibility-settings-heading"
                ref={headingRef}
                tabIndex={-1}
                className="text-xl font-black text-white outline-none"
              >
                Ses & Mobil APK Ayarları
              </h2>
              <p className="text-xs text-neutral-400">Ekran okuyucu, ses hızları, haptik ve mobil arayüz</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-full hover:bg-white/10 focus:ring-2 focus:ring-emerald-500 outline-none"
            aria-label="Ayarları Kapat"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Controls */}
        <div className="space-y-5">
          {/* Main TTS Toggle */}
          <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 pr-2">
              <div className="flex items-center gap-2">
                <Volume2 size={16} className="text-emerald-400" />
                <span className="font-bold text-sm text-white">Dahili Konuşma Motoru (TTS)</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  TalkBack / VoiceOver
                </span>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Android TalkBack ve Apple VoiceOver kullanıcıları için <strong>KAPALI</strong> olması önerilir. Ekran okuyucular tüm hamleleri, zarları ve bildirimleri doğrudan okur. Ekran okuyucu kullanmıyorsanız bu motoru açabilirsiniz.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleTtsToggle(!ttsEnabled)}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shrink-0 focus:ring-2 focus:ring-emerald-400 ${
                ttsEnabled 
                  ? 'bg-amber-500 text-black shadow-lg shadow-amber-900/30' 
                  : 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/30'
              }`}
              aria-pressed={ttsEnabled}
              aria-label={`Dahili Konuşma Motoru: ${ttsEnabled ? 'Açık' : 'Kapalı (TalkBack ve VoiceOver etkin)'}`}
            >
              {ttsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              <span>{ttsEnabled ? 'TTS: AÇIK' : 'TTS: KAPALI (Ekran Okuyucu)'}</span>
            </button>
          </div>

          {/* Mobile / APK Mode Selector */}
          <div className="space-y-2 p-4 bg-neutral-950/80 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-neutral-200 flex items-center gap-2">
                <Smartphone size={16} className="text-emerald-400" />
                <span>Mobil / APK Arayüz Modu</span>
              </span>
              <span className="text-xs text-emerald-400 font-bold">
                {forceMobileMode === 'auto' ? 'Otomatik' : forceMobileMode === 'true' ? 'Mobil APK' : 'Masaüstü'}
              </span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Mobil APK arayüzü; ekranın altında sabit kumanda çubuğu, büyük butonlar ve tek elle kolay oynanabilirlik sağlar.
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleMobileModeChange('auto')}
                className={`py-2 px-2 text-xs rounded-xl font-bold border transition-all ${
                  forceMobileMode === 'auto'
                    ? 'bg-emerald-500 text-black border-emerald-400 font-black'
                    : 'bg-neutral-900 text-neutral-300 border-white/5 hover:bg-neutral-800'
                }`}
              >
                Otomatik
              </button>
              <button
                type="button"
                onClick={() => handleMobileModeChange('true')}
                className={`py-2 px-2 text-xs rounded-xl font-bold border transition-all ${
                  forceMobileMode === 'true'
                    ? 'bg-emerald-500 text-black border-emerald-400 font-black'
                    : 'bg-neutral-900 text-neutral-300 border-white/5 hover:bg-neutral-800'
                }`}
              >
                Mobil APK
              </button>
              <button
                type="button"
                onClick={() => handleMobileModeChange('false')}
                className={`py-2 px-2 text-xs rounded-xl font-bold border transition-all ${
                  forceMobileMode === 'false'
                    ? 'bg-emerald-500 text-black border-emerald-400 font-black'
                    : 'bg-neutral-900 text-neutral-300 border-white/5 hover:bg-neutral-800'
                }`}
              >
                Masaüstü
              </button>
            </div>
          </div>

          {/* Haptic & Vibration Feedback Toggle */}
          <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="font-bold text-sm text-white flex items-center gap-2">
                <Vibrate size={16} className="text-emerald-400" />
                Titreşimli Geri Bildirim (Haptik)
              </span>
              <span className="text-xs text-neutral-400 block">
                Sıranız geldiğinde, zar attığınızda ve kazandığınızda telefonunuz titreşir.
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleHapticToggle(!hapticFeedbackEnabled)}
              className={`px-4 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 transition-colors focus:ring-2 focus:ring-emerald-400 ${
                hapticFeedbackEnabled ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-900/40' : 'bg-neutral-800 text-neutral-400'
              }`}
              aria-pressed={hapticFeedbackEnabled}
              aria-label={`Titreşimli Geri Bildirim: ${hapticFeedbackEnabled ? 'Açık' : 'Kapalı'}`}
            >
              <Vibrate size={16} />
              <span>{hapticFeedbackEnabled ? 'AÇIK' : 'KAPALI'}</span>
            </button>
          </div>

          {/* Volume Control */}
          <div className="space-y-2 p-4 bg-neutral-950/60 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="volume-slider" className="font-bold text-neutral-200 flex items-center gap-2">
                <Volume2 size={16} className="text-emerald-400" />
                <span>Ses Seviyesi</span>
              </label>
              <span className="font-mono text-xs font-bold px-2 py-0.5 bg-neutral-800 rounded-md text-emerald-300">
                %{Math.round(volume * 100)}
              </span>
            </div>
            <input
              id="volume-slider"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="w-full accent-emerald-500 h-2 bg-neutral-800 rounded-lg cursor-pointer"
              aria-label={`Ses seviyesi yüzde ${Math.round(volume * 100)}`}
            />
          </div>

          {/* Speech Rate Control */}
          <div className="space-y-3 p-4 bg-neutral-950/60 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="rate-slider" className="font-bold text-neutral-200 flex items-center gap-2">
                <Gauge size={16} className="text-emerald-400" />
                <span>Konuşma Hızı (Sesli Anlatıcı)</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2 py-0.5 bg-neutral-800 rounded-md text-emerald-300">
                  {rate.toFixed(1)}x {rate === 2.0 ? '(Varsayılan 2x)' : ''}
                </span>
              </div>
            </div>

            {/* Slider with fine-tune plus/minus buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleRateChange(rate - 0.1, true)}
                disabled={rate <= 0.5}
                className="p-1.5 bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed text-neutral-300 rounded-lg border border-white/5 transition-colors focus:ring-2 focus:ring-emerald-400"
                aria-label="Konuşma hızını 0.1 yavaşlat"
                title="Yavaşlat (-0.1x)"
              >
                <Minus size={16} />
              </button>

              <input
                id="rate-slider"
                type="range"
                min="0.5"
                max="4.0"
                step="0.1"
                value={rate}
                onChange={(e) => handleRateChange(parseFloat(e.target.value))}
                className="w-full accent-emerald-500 h-2 bg-neutral-800 rounded-lg cursor-pointer"
                aria-label={`Konuşma hızı ${rate.toFixed(1)} katı. Minimum 0.5, maksimum 4.0.`}
              />

              <button
                type="button"
                onClick={() => handleRateChange(rate + 0.1, true)}
                disabled={rate >= 4.0}
                className="p-1.5 bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed text-neutral-300 rounded-lg border border-white/5 transition-colors focus:ring-2 focus:ring-emerald-400"
                aria-label="Konuşma hızını 0.1 hızlandır"
                title="Hızlandır (+0.1x)"
              >
                <Plus size={16} />
              </button>
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
              {[
                { label: 'Normal (1.0x)', val: 1.0 },
                { label: 'Akıcı (1.5x)', val: 1.5 },
                { label: 'Standart (2.0x)', val: 2.0 },
                { label: 'Hızlı (2.5x)', val: 2.5 },
                { label: 'Çok Hızlı (3.0x)', val: 3.0 },
                { label: 'Maks (4.0x)', val: 4.0 },
              ].map(preset => (
                <button
                  key={preset.val}
                  type="button"
                  onClick={() => handleRateChange(preset.val, true)}
                  className={`py-1.5 px-2 text-xs rounded-xl font-bold border transition-colors ${
                    Math.abs(rate - preset.val) < 0.05
                      ? 'bg-emerald-500 text-black border-emerald-400 font-extrabold shadow-sm'
                      : 'bg-neutral-900 text-neutral-400 border-white/5 hover:bg-neutral-800 hover:text-white'
                  }`}
                  aria-label={`Konuşma hızını ${preset.val} yap`}
                >
                  {preset.val.toFixed(1)}x
                </button>
              ))}
            </div>
          </div>

          {/* Voice Selector */}
          {voices.length > 0 && (
            <div className="space-y-2 p-4 bg-neutral-950/60 rounded-2xl border border-white/5">
              <label htmlFor="voice-select" className="font-bold text-sm text-neutral-200 block">
                Ses Seçimi (TTS Motoru)
              </label>
              <select
                id="voice-select"
                value={selectedVoice}
                onChange={(e) => handleVoiceChange(e.target.value)}
                className="w-full bg-neutral-900 border border-white/10 rounded-xl px-3 py-2.5 text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                aria-label="Ekran okuyucu sesini seçin"
              >
                <option value="">Otomatik / Varsayılan Türkçe Ses</option>
                {turkishVoices.length > 0 && (
                  <optgroup label="Türkçe Sesler">
                    {turkishVoices.map((v, idx) => (
                      <option key={`tr-${v.voiceURI || v.name}-${idx}`} value={v.voiceURI || v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </optgroup>
                )}
                {otherVoices.length > 0 && (
                  <optgroup label="Diğer Sistem Sesleri">
                    {otherVoices.map((v, idx) => (
                      <option key={`other-${v.voiceURI || v.name}-${idx}`} value={v.voiceURI || v.name}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
          )}

          {/* Chat Messages TTS Toggle */}
          <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="font-bold text-sm text-white flex items-center gap-2">
                <MessageSquare size={16} className="text-emerald-400" />
                Sohbet Mesajlarını Seslendir
              </span>
              <span className="text-xs text-neutral-400 block">
                Masa sohbetine yeni mesaj geldiğinde okuyucu otomatik olarak seslendirir.
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleChatToggle(!chatEnabled)}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors focus:ring-2 focus:ring-emerald-400 ${
                chatEnabled ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-neutral-800 text-neutral-400'
              }`}
              aria-pressed={chatEnabled}
              aria-label={`Sohbet mesajlarını seslendirme: ${chatEnabled ? 'Açık' : 'Kapalı'}`}
            >
              {chatEnabled ? 'AÇIK' : 'KAPALI'}
            </button>
          </div>

          {/* Action buttons: Test Speech and Reset */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleTestSpeech}
              className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 transition-all focus:ring-2 focus:ring-white"
              aria-label="Sesi Test Et"
            >
              {savedFeedback ? <Check size={18} /> : <Sparkles size={18} />}
              <span>{savedFeedback ? 'Seslendiriliyor...' : 'Sesi Test Et'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="py-3 px-4 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border border-white/10"
              aria-label="Varsayılan Ayarlara Dön"
            >
              <RefreshCw size={14} />
              <span>Sıfırla</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
export default AccessibilitySettingsModal;
