import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  Volume2, 
  VolumeX, 
  Gauge, 
  Sliders, 
  MessageSquare, 
  Sparkles, 
  RefreshCw, 
  Check, 
  Plus, 
  Minus, 
  Smartphone, 
  Vibrate,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  UserCheck,
  Gamepad2,
  Bell
} from 'lucide-react';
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
import { UserPrivacySettings, UserProfile } from '../types';
import { 
  getLocalUserPrivacy, 
  saveLocalUserPrivacy, 
  syncUserPrivacyToCloud, 
  DEFAULT_USER_PRIVACY 
} from '../lib/userPrivacy';

interface AccessibilitySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: any;
  initialTab?: 'sound' | 'privacy' | 'table';
}

export const AccessibilitySettingsModal: React.FC<AccessibilitySettingsModalProps> = ({ 
  isOpen, 
  onClose,
  user,
  initialTab = 'sound'
}) => {
  const [activeTab, setActiveTab] = useState<'sound' | 'privacy' | 'table'>(initialTab);

  // Sound & Speech State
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

  // Privacy State
  const [privacy, setPrivacy] = useState<UserPrivacySettings>(() => getLocalUserPrivacy());
  const [privacySavedToast, setPrivacySavedToast] = useState(false);

  // Table Preferences State
  const [defaultRoomPrivacy, setDefaultRoomPrivacy] = useState<'public' | 'private'>(() => {
    return (localStorage.getItem('bulu_default_room_privacy') as any) || 'public';
  });
  const [defaultRoomPin, setDefaultRoomPin] = useState<string>(() => {
    return localStorage.getItem('bulu_default_room_pin') || '1234';
  });
  const [autoAnnounceTurns, setAutoAnnounceTurns] = useState<boolean>(() => {
    return localStorage.getItem('bulu_auto_announce_turns') !== 'false';
  });

  const headingRef = useRef<HTMLHeadingElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    setActiveTab(initialTab);
    setLocalTtsEnabled(getTtsEnabled());
    setLocalRate(getSpeechRate());
    setLocalVolume(getSpeechVolume());
    setLocalPitch(getSpeechPitch());
    setLocalChatEnabled(getChatTtsEnabled());
    setLocalSelectedVoice(getSelectedVoiceURI());
    setHapticFeedbackEnabled(localStorage.getItem('bulu_haptic_enabled') !== 'false');
    setForceMobileMode(localStorage.getItem('bulu_force_mobile_layout') || 'auto');

    // Load privacy
    if (user?.privacy) {
      setPrivacy({ ...DEFAULT_USER_PRIVACY, ...user.privacy });
    } else {
      setPrivacy(getLocalUserPrivacy());
    }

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
  }, [isOpen, onClose, user, initialTab]);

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
      announce(`Konuşma hızı ${rounded.toFixed(1)} katı yapıldı.`, 'polite');
    }
  };

  const handleVolumeChange = (newVol: number) => {
    const rounded = Math.min(1.0, Math.max(0.0, Math.round(newVol * 20) / 20));
    setLocalVolume(rounded);
    setSpeechVolume(rounded);
  };

  const handlePitchChange = (newPitch: number) => {
    const rounded = Math.min(2.0, Math.max(0.5, Math.round(newPitch * 10) / 10));
    setLocalPitch(rounded);
    setSpeechPitch(rounded);
    triggerHaptic('light');
  };

  const handleChatToggle = (enabled: boolean) => {
    setLocalChatEnabled(enabled);
    setChatTtsEnabled(enabled);
    triggerHaptic('medium');
    announce(
      enabled
        ? 'Oda sohbet mesajlarını sesli okuma açıldı.'
        : 'Oda sohbet mesajlarını sesli okuma kapatıldı.',
      'polite'
    );
  };

  const handleVoiceChange = (uri: string) => {
    setLocalSelectedVoice(uri);
    setSelectedVoiceURI(uri);
    triggerHaptic('light');
    announce('Yeni seslendirme sesi seçildi.', 'polite');
  };

  const handleHapticToggle = (enabled: boolean) => {
    setHapticFeedbackEnabled(enabled);
    localStorage.setItem('bulu_haptic_enabled', enabled ? 'true' : 'false');
    if (enabled) {
      triggerHaptic('success');
    }
    announce(enabled ? 'Titreşimli geri bildirim açıldı.' : 'Titreşimli geri bildirim kapatıldı.', 'polite');
  };

  const handleMobileModeChange = (mode: string) => {
    setForceMobileMode(mode);
    localStorage.setItem('bulu_force_mobile_layout', mode);
    triggerHaptic('light');
    announce(
      mode === 'auto'
        ? 'Arayüz otomatik moda ayarlandı.'
        : mode === 'true'
        ? 'Mobil APK görünümü sabitlendi.'
        : 'Masaüstü görünümü sabitlendi.',
      'polite'
    );
  };

  // Privacy Handlers
  const handleUpdatePrivacy = async (updated: Partial<UserPrivacySettings>) => {
    const newPrivacy: UserPrivacySettings = { ...privacy, ...updated };
    setPrivacy(newPrivacy);
    saveLocalUserPrivacy(newPrivacy);
    triggerHaptic('light');

    if (user?.uid) {
      await syncUserPrivacyToCloud(user.uid, newPrivacy);
    }

    setPrivacySavedToast(true);
    setTimeout(() => setPrivacySavedToast(false), 2000);
    announce('Gizlilik ayarlarınız güncellendi.', 'polite');
  };

  // Table Preferences Handlers
  const handleDefaultRoomPrivacyChange = (mode: 'public' | 'private') => {
    setDefaultRoomPrivacy(mode);
    localStorage.setItem('bulu_default_room_privacy', mode);
    triggerHaptic('light');
    announce(`Varsayılan yeni masa türü: ${mode === 'public' ? 'Herkese Açık' : 'Özel (PIN Korumalı)'} yapıldı.`, 'polite');
  };

  const handleDefaultPinChange = (pin: string) => {
    setDefaultRoomPin(pin);
    localStorage.setItem('bulu_default_room_pin', pin);
  };

  const handleAutoAnnounceTurnsChange = (val: boolean) => {
    setAutoAnnounceTurns(val);
    localStorage.setItem('bulu_auto_announce_turns', val ? 'true' : 'false');
    triggerHaptic('light');
    announce(val ? 'Sıra bildirimleri otomatik seslendirilecek.' : 'Sıra bildirimleri sessize alındı.', 'polite');
  };

  const handleTestSpeech = () => {
    triggerHaptic('medium');
    setSavedFeedback(true);
    speak(
      'Bulu oyun platformuna hoş geldiniz! Ekran okuyucu, ses ve gizlilik ayarlarınız başarıyla yapılandırıldı.',
      true
    );
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  const handleResetDefaults = () => {
    triggerHaptic('warning');
    handleTtsToggle(false);
    handleRateChange(2.0);
    handleVolumeChange(1.0);
    handlePitchChange(1.0);
    handleChatToggle(true);
    handleVoiceChange('');
    handleHapticToggle(true);
    handleMobileModeChange('auto');
    handleUpdatePrivacy(DEFAULT_USER_PRIVACY);
    handleDefaultRoomPrivacyChange('public');
    announce('Tüm ayarlar ve tercihler fabrika varsayılanlarına döndürüldü.', 'assertive');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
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
        className="bg-neutral-900 border border-white/10 rounded-3xl p-5 sm:p-7 max-w-xl w-full shadow-2xl space-y-5 max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-2xl">
              <Sliders size={22} aria-hidden="true" />
            </div>
            <div>
              <h2
                id="accessibility-settings-heading"
                ref={headingRef}
                tabIndex={-1}
                className="text-xl font-black text-white outline-none"
              >
                Ayarlar & Gizlilik Tercihleri
              </h2>
              <p className="text-xs text-neutral-400">Ses motoru, gizlilik ve masa denetimleri</p>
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

        {/* Tab Selector */}
        <div className="flex p-1 bg-neutral-950 rounded-2xl border border-white/5 shrink-0" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sound'}
            onClick={() => {
              triggerHaptic('light');
              setActiveTab('sound');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'sound'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Volume2 size={15} />
            <span>Ses & Anlatıcı</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'privacy'}
            onClick={() => {
              triggerHaptic('light');
              setActiveTab('privacy');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'privacy'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <ShieldCheck size={15} />
            <span>Gizlilik</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'table'}
            onClick={() => {
              triggerHaptic('light');
              setActiveTab('table');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'table'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Gamepad2 size={15} />
            <span>Masa & Oyun</span>
          </button>
        </div>

        {/* Tab 1: Sound & Voice */}
        {activeTab === 'sound' && (
          <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar flex-1">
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
                  Android TalkBack ve Apple VoiceOver kullanıcıları için <strong>KAPALI</strong> olması önerilir. Ekran okuyucular tüm hamleleri doğrudan okur.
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
                <span>{ttsEnabled ? 'TTS: AÇIK' : 'TTS: KAPALI'}</span>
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
                Mobil APK arayüzü; ekranın altında sabit kumanda çubuğu, büyük dokunma butonları ve tek elle kolay oynanabilirlik sağlar.
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {['auto', 'true', 'false'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleMobileModeChange(m)}
                    className={`py-2 px-2 text-xs rounded-xl font-bold border transition-all ${
                      forceMobileMode === m
                        ? 'bg-emerald-500 text-black border-emerald-400 font-black'
                        : 'bg-neutral-900 text-neutral-300 border-white/5 hover:bg-neutral-800'
                    }`}
                  >
                    {m === 'auto' ? 'Otomatik' : m === 'true' ? 'Mobil APK' : 'Masaüstü'}
                  </button>
                ))}
              </div>
            </div>

            {/* Haptic Toggle */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="space-y-1">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <Vibrate size={16} className="text-emerald-400" />
                  Titreşimli Geri Bildirim (Haptik)
                </span>
                <span className="text-xs text-neutral-400 block">
                  Sıranız geldiğinde, butonlara dokunduğunuzda telefonunuz titreşir.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleHapticToggle(!hapticFeedbackEnabled)}
                className={`px-4 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 transition-colors focus:ring-2 focus:ring-emerald-400 ${
                  hapticFeedbackEnabled ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-900/40' : 'bg-neutral-800 text-neutral-400'
                }`}
                aria-pressed={hapticFeedbackEnabled}
              >
                <Vibrate size={16} />
                <span>{hapticFeedbackEnabled ? 'AÇIK' : 'KAPALI'}</span>
              </button>
            </div>

            {/* Speech Rate Control */}
            <div className="space-y-3 p-4 bg-neutral-950/60 rounded-2xl border border-white/5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="rate-slider" className="font-bold text-neutral-200 flex items-center gap-2">
                  <Gauge size={16} className="text-emerald-400" />
                  <span>Konuşma Hızı</span>
                </label>
                <span className="font-mono text-xs font-bold px-2 py-0.5 bg-neutral-800 rounded-md text-emerald-300">
                  {rate.toFixed(1)}x {rate === 2.0 ? '(Standart 2x)' : ''}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleRateChange(rate - 0.1, true)}
                  disabled={rate <= 0.5}
                  className="p-1.5 bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 text-neutral-300 rounded-lg border border-white/5"
                  aria-label="Konuşma hızını 0.1 yavaşlat"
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
                />
                <button
                  type="button"
                  onClick={() => handleRateChange(rate + 0.1, true)}
                  disabled={rate >= 4.0}
                  className="p-1.5 bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 text-neutral-300 rounded-lg border border-white/5"
                  aria-label="Konuşma hızını 0.1 hızlandır"
                >
                  <Plus size={16} />
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
                {[
                  { label: 'Normal (1x)', val: 1.0 },
                  { label: '1.5x', val: 1.5 },
                  { label: 'Standart (2x)', val: 2.0 },
                  { label: '2.5x', val: 2.5 },
                  { label: '3.0x', val: 3.0 },
                  { label: '4.0x', val: 4.0 },
                ].map(preset => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => handleRateChange(preset.val, true)}
                    className={`py-1 px-1.5 text-[11px] rounded-lg border font-bold ${
                      rate === preset.val 
                        ? 'bg-emerald-500 text-black border-emerald-400 font-black' 
                        : 'bg-neutral-900 text-neutral-300 border-white/5 hover:bg-neutral-800'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Messages Readout Toggle */}
            <div className="p-4 bg-neutral-950/60 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="space-y-1">
                <span className="font-bold text-sm text-neutral-200 flex items-center gap-2">
                  <MessageSquare size={16} className="text-emerald-400" />
                  Sohbet Mesajlarını Sesli Oku
                </span>
                <span className="text-xs text-neutral-400 block">
                  Oda sohbetine yeni mesaj geldiğinde sesli bildirim yapılsın.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleChatToggle(!chatEnabled)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors ${
                  chatEnabled ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-neutral-800 text-neutral-400'
                }`}
                aria-pressed={chatEnabled}
              >
                {chatEnabled ? 'AÇIK' : 'KAPALI'}
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Privacy & Security */}
        {activeTab === 'privacy' && (
          <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar flex-1" role="region" aria-label="Gizlilik Ayarları">
            {privacySavedToast && (
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-emerald-300 text-xs font-bold animate-in fade-in">
                <Check size={14} />
                <span>Gizlilik ayarlarınız başarıyla kaydedildi.</span>
              </div>
            )}

            {/* Online Visibility */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-white flex items-center gap-2">
                  <Eye size={16} className="text-emerald-400" />
                  Çevrimiçi Durum Görünürlüğü
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Diğer oyuncular lobide veya arkadaş listesinde sizin çevrimiçi olduğunuzu görebilsin mi?
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { id: 'everyone', label: 'Herkese Açık', icon: <Eye size={14} /> },
                  { id: 'friends_only', label: 'Yalnız Arkadaşlar', icon: <UserCheck size={14} /> },
                  { id: 'offline', label: 'Gizli / Çevrimdışı', icon: <EyeOff size={14} /> },
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleUpdatePrivacy({ onlineStatus: opt.id as any })}
                    className={`py-2 px-2 text-xs rounded-xl font-bold border flex flex-col items-center gap-1 transition-all ${
                      privacy.onlineStatus === opt.id
                        ? 'bg-emerald-500 text-black border-emerald-400 shadow-md'
                        : 'bg-neutral-900 text-neutral-300 border-white/5 hover:bg-neutral-800'
                    }`}
                  >
                    {opt.icon}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Allow Room Invites */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-white flex items-center gap-2">
                  <Bell size={16} className="text-amber-400" />
                  Masaya Davet Gönderebilenler
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Kimlerin size oyun masası daveti göndermesine izin veriyorsunuz?
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { id: 'everyone', label: 'Herkes' },
                  { id: 'friends_only', label: 'Sadece Arkadaşlarım' },
                  { id: 'nobody', label: 'Hiç Kimse (Kapalı)' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleUpdatePrivacy({ allowInvitesFrom: opt.id as any })}
                    className={`py-2 px-2 text-xs rounded-xl font-bold border transition-all ${
                      privacy.allowInvitesFrom === opt.id
                        ? 'bg-emerald-500 text-black border-emerald-400 shadow-md'
                        : 'bg-neutral-900 text-neutral-300 border-white/5 hover:bg-neutral-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Allow Direct Messages */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-white flex items-center gap-2">
                  <MessageSquare size={16} className="text-cyan-400" />
                  Özel Mesaj (DM) İzni
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Kimlerin size özel mesaj göndermesine izin veriyorsunuz?
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { id: 'everyone', label: 'Herkes' },
                  { id: 'friends_only', label: 'Sadece Arkadaşlar' },
                  { id: 'nobody', label: 'Hiç Kimse' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleUpdatePrivacy({ allowDirectMessages: opt.id as any })}
                    className={`py-2 px-2 text-xs rounded-xl font-bold border transition-all ${
                      privacy.allowDirectMessages === opt.id
                        ? 'bg-emerald-500 text-black border-emerald-400 shadow-md'
                        : 'bg-neutral-900 text-neutral-300 border-white/5 hover:bg-neutral-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Show Stats in Profile */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="space-y-1 pr-2">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <ShieldCheck size={16} className="text-emerald-400" />
                  Profilde Oyun İstatistikleri
                </span>
                <span className="text-xs text-neutral-400 block">
                  Kazanma ve oynama istatistikleriniz diğer oyuncular tarafından görüntülensin.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleUpdatePrivacy({ showStatsInProfile: !privacy.showStatsInProfile })}
                className={`px-4 py-2 rounded-xl font-black text-xs transition-colors ${
                  privacy.showStatsInProfile ? 'bg-emerald-500 text-black' : 'bg-neutral-800 text-neutral-400'
                }`}
                aria-pressed={privacy.showStatsInProfile}
              >
                {privacy.showStatsInProfile ? 'GÖSTER' : 'GİZLİ'}
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Table & Game Preferences */}
        {activeTab === 'table' && (
          <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar flex-1" role="region" aria-label="Masa Tercihleri">
            {/* Default Table Privacy */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-white flex items-center gap-2">
                  <Lock size={16} className="text-amber-400" />
                  Varsayılan Yeni Masa Gizliliği
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Oda kurarken masanız varsayılan olarak herkese açık mı yoksa şifreli özel masa mı olsun?
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleDefaultRoomPrivacyChange('public')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    defaultRoomPrivacy === 'public'
                      ? 'bg-emerald-500 text-black border-emerald-400 shadow-md font-black'
                      : 'bg-neutral-900 text-neutral-300 border-white/5 hover:bg-neutral-800'
                  }`}
                >
                  🌐 Herkese Açık Masa
                </button>
                <button
                  type="button"
                  onClick={() => handleDefaultRoomPrivacyChange('private')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    defaultRoomPrivacy === 'private'
                      ? 'bg-amber-500 text-black border-amber-400 shadow-md font-black'
                      : 'bg-neutral-900 text-neutral-300 border-white/5 hover:bg-neutral-800'
                  }`}
                >
                  🔒 Özel Masa (PIN Korumalı)
                </button>
              </div>
            </div>

            {/* Default Room PIN */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 space-y-2">
              <label htmlFor="pref-room-pin" className="block font-bold text-sm text-white">
                Varsayılan Özel Masa PIN Şifreniz
              </label>
              <p className="text-xs text-neutral-400">
                Özel masa açtığınızda otomatik olarak atanacak 4 haneli PIN şifresi:
              </p>
              <input
                id="pref-room-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={defaultRoomPin}
                onChange={(e) => handleDefaultPinChange(e.target.value)}
                className="w-36 bg-neutral-900 border border-white/10 focus:border-amber-400 rounded-xl px-3 py-2 text-sm font-mono text-center text-white"
              />
            </div>

            {/* Auto Announce Turns */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="space-y-1 pr-2">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <Volume2 size={16} className="text-emerald-400" />
                  Sıra Geldiğinde Otomatik Sesli Uyar
                </span>
                <span className="text-xs text-neutral-400 block">
                  Oyunlarda hamle sırası size geçtiğinde konuşarak hatırlatır.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleAutoAnnounceTurnsChange(!autoAnnounceTurns)}
                className={`px-4 py-2 rounded-xl font-black text-xs transition-colors ${
                  autoAnnounceTurns ? 'bg-emerald-500 text-black' : 'bg-neutral-800 text-neutral-400'
                }`}
                aria-pressed={autoAnnounceTurns}
              >
                {autoAnnounceTurns ? 'AÇIK' : 'KAPALI'}
              </button>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap gap-2.5 pt-2 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={handleTestSpeech}
            className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 transition-all"
            aria-label="Sesi Test Et"
          >
            {savedFeedback ? <Check size={16} /> : <Sparkles size={16} />}
            <span>{savedFeedback ? 'Seslendiriliyor...' : 'Sesi Test Et'}</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="py-2.5 px-4 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border border-white/10"
            aria-label="Varsayılan Ayarlara Dön"
          >
            <RefreshCw size={14} />
            <span>Sıfırla</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
export default AccessibilitySettingsModal;
