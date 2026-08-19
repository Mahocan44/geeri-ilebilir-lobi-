import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { X, Volume2, VolumeX, Gauge, Sliders, MessageSquare, Sparkles, RefreshCw, Check, Plus, Minus } from 'lucide-react';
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

    // Load voices
    const updateVoices = () => {
      const v = getAvailableVoices();
      setVoices(v);
    };

    updateVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }

    headingRef.current?.focus();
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
    announce(enabled ? 'Sesli anlatım ve ekran okuyucu açıldı.' : 'Sesli anlatım kapatıldı.', 'assertive');
  };

  const handleRateChange = (newRate: number, announceChange: boolean = false) => {
    const rounded = Math.min(4.0, Math.max(0.5, Math.round(newRate * 10) / 10));
    setLocalRate(rounded);
    setSpeechRate(rounded);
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
    announce(enabled ? 'Sohbet mesajlarının seslendirilmesi açıldı.' : 'Sohbet mesajlarının seslendirilmesi kapatıldı.', 'polite');
  };

  const handleVoiceChange = (uri: string) => {
    setLocalSelectedVoice(uri);
    setSelectedVoiceURI(uri);
    const chosen = voices.find(v => (v.voiceURI && v.voiceURI === uri) || v.name === uri);
    announce(`Ses değiştirildi: ${chosen?.name || 'Varsayılan'}`, 'assertive');
  };

  const handleTestSpeech = () => {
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
    handleVoiceChange('');
    announce('Ses ve erişilebilirlik ayarları varsayılana (2x hız) döndürüldü ve kaydedildi.', 'assertive');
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
        className="bg-neutral-900 border border-white/10 p-6 rounded-3xl max-w-lg w-full shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-white/10 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30">
              <Sliders size={22} aria-hidden="true" />
            </div>
            <div>
              <h2
                ref={headingRef}
                tabIndex={-1}
                id="accessibility-settings-heading"
                className="text-xl font-bold text-white focus:outline-none"
              >
                Ses & Erişilebilirlik Ayarları
              </h2>
              <p className="text-xs text-neutral-400">Ekran okuyucu, ses tonu ve hız tercihleri</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-full hover:bg-white/10 focus:ring-2 focus:ring-emerald-500 outline-none"
            aria-label="Ayarları Kapat"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6">
          {/* Main TTS Switch */}
          <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="font-bold text-sm text-white block">Sesli Anlatım & Ekran Okuyucu</span>
              <span className="text-xs text-neutral-400 block">
                Oyun içi olayları, çekilen sayıları ve hamleleri seslendirir.
              </span>
            </div>
            <button
              onClick={() => handleTtsToggle(!ttsEnabled)}
              className={`px-4 py-2 rounded-xl font-black text-xs flex items-center gap-2 transition-colors focus:ring-2 focus:ring-emerald-400 ${
                ttsEnabled ? 'bg-emerald-500 text-neutral-950 shadow-md shadow-emerald-500/20' : 'bg-neutral-800 text-neutral-400 hover:text-white'
              }`}
              aria-pressed={ttsEnabled}
              aria-label={`Sesli Anlatım: ${ttsEnabled ? 'Açık' : 'Kapalı'}`}
            >
              {ttsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              <span>{ttsEnabled ? 'AÇIK' : 'KAPALI'}</span>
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
            <div className="flex justify-between gap-2 pt-1">
              {[0.25, 0.5, 0.75, 1.0].map((v) => (
                <button
                  key={v}
                  onClick={() => handleVolumeChange(v)}
                  className={`flex-1 py-1 text-xs rounded-lg font-bold border transition-colors ${
                    Math.abs(volume - v) < 0.05
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                      : 'bg-neutral-900 text-neutral-400 border-white/5 hover:bg-neutral-800'
                  }`}
                  aria-label={`Ses seviyesini yüzde ${Math.round(v * 100)} yap`}
                >
                  %{Math.round(v * 100)}
                </button>
              ))}
            </div>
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
                { label: '0.8x Yavaş', val: 0.8 },
                { label: '1.0x Normal', val: 1.0 },
                { label: '1.5x Akıcı', val: 1.5 },
                { label: '2.0x Varsayılan', val: 2.0 },
                { label: '2.5x Hızlı', val: 2.5 },
                { label: '3.0x Çok Hızlı', val: 3.0 },
              ].map((item) => (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => handleRateChange(item.val, true)}
                  className={`py-1.5 px-1 text-[11px] rounded-lg font-bold border transition-colors ${
                    Math.abs(rate - item.val) < 0.05
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-sm shadow-emerald-500/10'
                      : 'bg-neutral-900 text-neutral-400 border-white/5 hover:bg-neutral-800 hover:text-white'
                  }`}
                  aria-label={`Hızı ${item.label} (${item.val}x) yap`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-neutral-400 pt-0.5">
              💡 Hız ayarı otomatik olarak kaydedilir ve sonraki oyunlarda kalıcı olarak korunur.
            </p>
          </div>

          {/* Voice Selector */}
          {voices.length > 0 && (
            <div className="space-y-2 p-4 bg-neutral-950/60 rounded-2xl border border-white/5">
              <label htmlFor="voice-select" className="font-bold text-sm text-neutral-200 block">
                Ses Seçimi (Cihaz Sesleri)
              </label>
              <select
                id="voice-select"
                value={selectedVoice}
                onChange={(e) => handleVoiceChange(e.target.value)}
                className="w-full bg-neutral-900 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                aria-label="Okuyucu sesini seçin"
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

          {/* Voice Chat Information Card */}
          <div className="p-4 bg-indigo-950/40 rounded-2xl border border-indigo-500/30 space-y-2">
            <span className="font-bold text-sm text-indigo-300 flex items-center gap-2">
              <Sparkles size={16} className="text-indigo-400" />
              Canlı Sesli Sohbet & Klavye Kısayolları
            </span>
            <ul className="text-xs text-slate-300 space-y-1">
              <li><strong className="text-indigo-200">M Tuşu:</strong> Mikrofonu Hızlı Aç / Kapat (Mute/Unmute)</li>
              <li><strong className="text-indigo-200">D Tuşu:</strong> Kulaklığı Sağırlaştır / Aç (Deafen)</li>
              <li><strong className="text-indigo-200">T veya Boşluk:</strong> Bas-Konuş modunda basılı tutarak konuşma</li>
              <li>Masada her oyuncunun ses düzeyini ayrı ayrı %0 - %200 arasında ayarlayabilirsiniz.</li>
            </ul>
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
