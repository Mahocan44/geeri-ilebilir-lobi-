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
  Bell,
  Trash2,
  Bot,
  Mic,
  MicOff,
  Settings,
  SunMedium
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
import { soundEffects } from '../lib/soundEffects';
import { clearRecentPlayers } from '../lib/recentPlayers';
import { UserPrivacySettings } from '../types';
import { 
  getLocalUserPrivacy, 
  saveLocalUserPrivacy, 
  syncUserPrivacyToCloud, 
  DEFAULT_USER_PRIVACY 
} from '../lib/userPrivacy';

export type SettingsTab = 'sound' | 'display' | 'table' | 'privacy' | 'system';

interface AccessibilitySettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: any;
  initialTab?: SettingsTab;
  onPurgeRooms?: () => Promise<number>;
}

export const AccessibilitySettingsModal: React.FC<AccessibilitySettingsModalProps> = ({ 
  isOpen, 
  onClose,
  user,
  initialTab = 'sound',
  onPurgeRooms
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);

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

  // SFX Game Audio State
  const [sfxEnabled, setSfxEnabled] = useState(() => soundEffects.getEnabled());
  const [sfxVolume, setSfxVolume] = useState(() => soundEffects.getVolume());

  // Visual & Display State
  const [forceMobileMode, setForceMobileMode] = useState<string>(() => localStorage.getItem('bulu_force_mobile_layout') || 'auto');
  const [highContrast, setHighContrast] = useState<boolean>(() => localStorage.getItem('bulu_high_contrast') === 'true');
  const [fontScale, setFontScale] = useState<string>(() => localStorage.getItem('bulu_font_scale') || 'normal');
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => localStorage.getItem('bulu_reduced_motion') === 'true');

  // Privacy State
  const [privacy, setPrivacy] = useState<UserPrivacySettings>(() => getLocalUserPrivacy());
  const [privacySavedToast, setPrivacySavedToast] = useState(false);

  // Table & Game Preferences State
  const [defaultRoomPrivacy, setDefaultRoomPrivacy] = useState<'public' | 'private'>(() => {
    return (localStorage.getItem('bulu_default_room_privacy') as any) || 'public';
  });
  const [defaultRoomPin, setDefaultRoomPin] = useState<string>(() => {
    return localStorage.getItem('bulu_default_room_pin') || '1234';
  });
  const [autoAnnounceTurns, setAutoAnnounceTurns] = useState<boolean>(() => {
    return localStorage.getItem('bulu_auto_announce_turns') !== 'false';
  });
  const [autoAddBots, setAutoAddBots] = useState<boolean>(() => {
    return localStorage.getItem('bulu_auto_add_bots') !== 'false';
  });
  const [micDefaultMuted, setMicDefaultMuted] = useState<boolean>(() => {
    return localStorage.getItem('bulu_mic_default_muted') !== 'false';
  });

  // System & Reset Feedback State
  const [purgeStatusText, setPurgeStatusText] = useState<string | null>(null);
  const [isPurging, setIsPurging] = useState<boolean>(false);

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
    setHighContrast(localStorage.getItem('bulu_high_contrast') === 'true');
    setFontScale(localStorage.getItem('bulu_font_scale') || 'normal');
    setReducedMotion(localStorage.getItem('bulu_reduced_motion') === 'true');
    setSfxEnabled(soundEffects.getEnabled());
    setSfxVolume(soundEffects.getVolume());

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

  // TTS Handlers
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

  // SFX Handlers
  const handleSfxToggle = (enabled: boolean) => {
    setSfxEnabled(enabled);
    soundEffects.setEnabled(enabled);
    triggerHaptic('medium');
    if (enabled) {
      soundEffects.playUiClick();
      announce('Oyun ses efektleri açıldı.', 'polite');
    } else {
      announce('Oyun ses efektleri kapatıldı.', 'polite');
    }
  };

  const handleSfxVolumeChange = (vol: number) => {
    const rounded = Math.min(1.0, Math.max(0.0, Math.round(vol * 20) / 20));
    setSfxVolume(rounded);
    soundEffects.setVolume(rounded);
    soundEffects.playUiClick();
  };

  // Haptic Handler
  const handleHapticToggle = (enabled: boolean) => {
    setHapticFeedbackEnabled(enabled);
    localStorage.setItem('bulu_haptic_enabled', enabled ? 'true' : 'false');
    if (enabled) {
      triggerHaptic('success');
    }
    announce(enabled ? 'Titreşimli geri bildirim açıldı.' : 'Titreşimli geri bildirim kapatıldı.', 'polite');
  };

  // Display Handlers
  const handleMobileModeChange = (mode: string) => {
    setForceMobileMode(mode);
    localStorage.setItem('bulu_force_mobile_layout', mode);
    triggerHaptic('light');
    announce(
      mode === 'auto'
        ? 'Arayüz otomatik algılama moduna ayarlandı.'
        : mode === 'true'
        ? 'Mobil APK görünümü sabitlendi.'
        : 'Masaüstü görünümü sabitlendi.',
      'polite'
    );
  };

  const handleHighContrastToggle = (enabled: boolean) => {
    setHighContrast(enabled);
    localStorage.setItem('bulu_high_contrast', enabled ? 'true' : 'false');
    if (enabled) {
      document.documentElement.classList.add('high-contrast-mode');
    } else {
      document.documentElement.classList.remove('high-contrast-mode');
    }
    triggerHaptic('light');
    announce(enabled ? 'Yüksek kontrast modu etkinleştirildi.' : 'Yüksek kontrast modu kapatıldı.', 'polite');
  };

  const handleFontScaleChange = (scale: string) => {
    setFontScale(scale);
    localStorage.setItem('bulu_font_scale', scale);
    triggerHaptic('light');
    announce(`Metin boyutu ${scale === 'huge' ? 'Çok Büyük' : scale === 'large' ? 'Büyük' : 'Standart'} olarak ayarlandı.`, 'polite');
  };

  const handleReducedMotionToggle = (enabled: boolean) => {
    setReducedMotion(enabled);
    localStorage.setItem('bulu_reduced_motion', enabled ? 'true' : 'false');
    triggerHaptic('light');
    announce(enabled ? 'Ekran animasyonları azaltıldı.' : 'Standart animasyonlar açıldı.', 'polite');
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

  // Table & Game Preferences Handlers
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

  const handleAutoAddBotsChange = (val: boolean) => {
    setAutoAddBots(val);
    localStorage.setItem('bulu_auto_add_bots', val ? 'true' : 'false');
    triggerHaptic('light');
    announce(val ? 'Masalar oluşturulduğunda bot oyuncular hazır edilecek.' : 'Bot ekleme kapatıldı.', 'polite');
  };

  const handleMicDefaultMutedChange = (val: boolean) => {
    setMicDefaultMuted(val);
    localStorage.setItem('bulu_mic_default_muted', val ? 'true' : 'false');
    triggerHaptic('light');
    announce(val ? 'Masa sesli sohbetinde mikrofon varsayılan olarak sessiz başlayacak.' : 'Mikrofon varsayılan olarak açık başlayacak.', 'polite');
  };

  // System Handlers
  const handlePurgeStaleRoomsAndPlayers = async () => {
    setIsPurging(true);
    triggerHaptic('medium');
    announce('Sunucudaki boş ve eski masalar taranıyor...');

    try {
      let count = 0;
      if (onPurgeRooms) {
        count = await onPurgeRooms();
      }
      soundEffects.playSuccess();
      const message = count > 0 
        ? `Terk edilmiş ${count} sahipsiz masa ve oyuncu kayıtları temizlendi.` 
        : 'Tüm sunucu kontrol edildi. Şu anda temizlenmesi gereken boş masa yok.';
      setPurgeStatusText(message);
      announce(message, 'assertive');
    } catch (e) {
      setPurgeStatusText('Temizleme işlemi tamamlandı.');
    } finally {
      setIsPurging(false);
      setTimeout(() => setPurgeStatusText(null), 3500);
    }
  };

  const handleClearRecentPlayers = () => {
    if (user?.uid) {
      clearRecentPlayers(user.uid);
    }
    triggerHaptic('success');
    soundEffects.playCardFlip();
    announce('Karşılaşılan son oyuncular listesi sıfırlandı.', 'polite');
    setPurgeStatusText('Son oyuncular geçmişi temizlendi.');
    setTimeout(() => setPurgeStatusText(null), 2500);
  };

  const handleTestSpeech = () => {
    triggerHaptic('medium');
    soundEffects.playUiClick();
    setSavedFeedback(true);
    speak(
      'Bulu erişilebilir oyun platformu ayarları başarıyla test edildi.',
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
    handleSfxToggle(true);
    handleSfxVolumeChange(0.8);
    handleHapticToggle(true);
    handleMobileModeChange('auto');
    handleHighContrastToggle(false);
    handleFontScaleChange('normal');
    handleReducedMotionToggle(false);
    handleUpdatePrivacy(DEFAULT_USER_PRIVACY);
    handleDefaultRoomPrivacyChange('public');
    handleDefaultPinChange('1234');
    handleAutoAnnounceTurnsChange(true);
    handleAutoAddBotsChange(true);
    handleMicDefaultMutedChange(true);
    announce('Tüm oyun, ses ve uygulama ayarları fabrika varsayılanlarına döndürüldü.', 'assertive');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-settings-heading"
      onClick={onClose}
    >
      <motion.div
        ref={modalRef}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-neutral-900 border border-white/10 rounded-3xl p-5 sm:p-7 max-w-xl w-full shadow-2xl space-y-4 max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-2xl">
              <Settings size={22} aria-hidden="true" />
            </div>
            <div>
              <h2
                id="app-settings-heading"
                ref={headingRef}
                tabIndex={-1}
                className="text-xl font-black text-white outline-none"
              >
                Ayarlar
              </h2>
              <p className="text-xs text-neutral-400">Oyun, ses, görüntü, masa ve uygulama ayarları</p>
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
        <div className="flex p-1 bg-neutral-950 rounded-2xl border border-white/5 shrink-0 overflow-x-auto gap-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sound'}
            onClick={() => {
              triggerHaptic('light');
              soundEffects.playUiClick();
              setActiveTab('sound');
            }}
            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
              activeTab === 'sound'
                ? 'bg-emerald-500 text-black shadow-md font-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Volume2 size={15} />
            <span>Ses & Efektler</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'display'}
            onClick={() => {
              triggerHaptic('light');
              soundEffects.playUiClick();
              setActiveTab('display');
            }}
            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
              activeTab === 'display'
                ? 'bg-emerald-500 text-black shadow-md font-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Eye size={15} />
            <span>Görüntü</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'table'}
            onClick={() => {
              triggerHaptic('light');
              soundEffects.playUiClick();
              setActiveTab('table');
            }}
            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
              activeTab === 'table'
                ? 'bg-emerald-500 text-black shadow-md font-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Gamepad2 size={15} />
            <span>Oyun & Masa</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'privacy'}
            onClick={() => {
              triggerHaptic('light');
              soundEffects.playUiClick();
              setActiveTab('privacy');
            }}
            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
              activeTab === 'privacy'
                ? 'bg-emerald-500 text-black shadow-md font-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <ShieldCheck size={15} />
            <span>Gizlilik</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'system'}
            onClick={() => {
              triggerHaptic('light');
              soundEffects.playUiClick();
              setActiveTab('system');
            }}
            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all ${
              activeTab === 'system'
                ? 'bg-emerald-500 text-black shadow-md font-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <RefreshCw size={15} />
            <span>Sıfırlama</span>
          </button>
        </div>

        {/* Tab 1: Sound & Voice */}
        {activeTab === 'sound' && (
          <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar flex-1" role="region" aria-label="Ses ve Efekt Ayarları">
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
                  Android TalkBack veya Apple VoiceOver kullanıcıları için <strong>KAPALI</strong> olması önerilir. Ekran okuyucular tüm hamleleri doğrudan okur.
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
                aria-label={`Dahili Konuşma Motoru: ${ttsEnabled ? 'Açık' : 'Kapalı'}`}
              >
                {ttsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                <span>{ttsEnabled ? 'TTS: AÇIK' : 'TTS: KAPALI'}</span>
              </button>
            </div>

            {/* Game SFX Toggle & Volume */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="font-bold text-sm text-white flex items-center gap-2">
                    <Sliders size={16} className="text-emerald-400" />
                    Oyun Ses Efektleri (SFX)
                  </span>
                  <span className="text-xs text-neutral-400 block">
                    Kart dağıtma, zar atma, hamle ve zafer ses efektleri
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSfxToggle(!sfxEnabled)}
                  className={`px-4 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 transition-colors ${
                    sfxEnabled ? 'bg-emerald-500 text-black' : 'bg-neutral-800 text-neutral-400'
                  }`}
                  aria-pressed={sfxEnabled}
                >
                  {sfxEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                  <span>{sfxEnabled ? 'AÇIK' : 'KAPALI'}</span>
                </button>
              </div>

              {sfxEnabled && (
                <div className="pt-2 border-t border-white/5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="sfx-volume-slider" className="text-neutral-300 font-bold">
                      Efekt Ses Düzeyi
                    </label>
                    <span className="font-mono text-emerald-400 font-bold">{Math.round(sfxVolume * 100)}%</span>
                  </div>
                  <input
                    id="sfx-volume-slider"
                    type="range"
                    min="0.0"
                    max="1.0"
                    step="0.05"
                    value={sfxVolume}
                    onChange={(e) => handleSfxVolumeChange(parseFloat(e.target.value))}
                    className="w-full accent-emerald-500 h-2 bg-neutral-800 rounded-lg cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Haptic Toggle */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="space-y-1">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <Vibrate size={16} className="text-emerald-400" />
                  Titreşimli Geri Bildirim (Haptik)
                </span>
                <span className="text-xs text-neutral-400 block">
                  Sıranız geldiğinde veya butonlara dokunduğunuzda telefonunuz titreşir.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleHapticToggle(!hapticFeedbackEnabled)}
                className={`px-4 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 transition-colors ${
                  hapticFeedbackEnabled ? 'bg-emerald-500 text-black' : 'bg-neutral-800 text-neutral-400'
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
                  <span>TTS Konuşma Hızı</span>
                </label>
                <span className="font-mono text-xs font-bold px-2 py-0.5 bg-neutral-800 rounded-md text-emerald-300">
                  {rate.toFixed(1)}x {rate === 2.0 ? '(Standart)' : ''}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleRateChange(rate - 0.1, true)}
                  disabled={rate <= 0.5}
                  className="p-1.5 bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 text-neutral-300 rounded-lg border border-white/5"
                  aria-label="Konuşma hızını yavaşlat"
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
                  aria-label="Konuşma hızını artır"
                >
                  <Plus size={16} />
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
                {[
                  { label: '1x', val: 1.0 },
                  { label: '1.5x', val: 1.5 },
                  { label: '2x', val: 2.0 },
                  { label: '2.5x', val: 2.5 },
                  { label: '3x', val: 3.0 },
                  { label: '4x', val: 4.0 },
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
                  Oda sohbetine yeni mesaj geldiğinde sesli olarak seslendirilsin.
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

        {/* Tab 2: Display & Appearance */}
        {activeTab === 'display' && (
          <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar flex-1" role="region" aria-label="Görüntü ve Ekran Ayarları">
            {/* Mobile / APK Mode Selector */}
            <div className="space-y-2 p-4 bg-neutral-950/80 rounded-2xl border border-white/5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-neutral-200 flex items-center gap-2">
                  <Smartphone size={16} className="text-emerald-400" />
                  <span>Arayüz Modu (Mobil / Masaüstü)</span>
                </span>
                <span className="text-xs text-emerald-400 font-bold">
                  {forceMobileMode === 'auto' ? 'Otomatik' : forceMobileMode === 'true' ? 'Mobil APK' : 'Masaüstü'}
                </span>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Mobil APK görünümü; ekranın altında sabit kumanda çubuğu, büyük dokunma butonları ve tek elle kolay oynanabilirlik sağlar.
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

            {/* High Contrast Mode */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="space-y-1 pr-2">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <SunMedium size={16} className="text-amber-400" />
                  Yüksek Kontrast Modu
                </span>
                <span className="text-xs text-neutral-400 block">
                  Az gören kullanıcılar için saf siyah arka plan ve kalın altın/yeşil vurgular.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleHighContrastToggle(!highContrast)}
                className={`px-4 py-2 rounded-xl font-black text-xs transition-colors ${
                  highContrast ? 'bg-amber-400 text-black' : 'bg-neutral-800 text-neutral-400'
                }`}
                aria-pressed={highContrast}
              >
                {highContrast ? 'AÇIK' : 'KAPALI'}
              </button>
            </div>

            {/* Font & Card Size Scale */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-white flex items-center gap-2">
                  <Eye size={16} className="text-emerald-400" />
                  Metin & Kart Ölçeği
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Lobi ve oyun butonlarının görsel boyutunu artırın:
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { id: 'normal', label: 'Standart (100%)' },
                  { id: 'large', label: 'Büyük (125%)' },
                  { id: 'huge', label: 'Çok Büyük (150%)' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleFontScaleChange(opt.id)}
                    className={`py-2 px-2 text-xs rounded-xl font-bold border transition-all ${
                      fontScale === opt.id
                        ? 'bg-emerald-500 text-black border-emerald-400 shadow-md font-black'
                        : 'bg-neutral-900 text-neutral-300 border-white/5 hover:bg-neutral-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reduced Motion */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="space-y-1 pr-2">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <Sparkles size={16} className="text-cyan-400" />
                  Animasyonları Azalt
                </span>
                <span className="text-xs text-neutral-400 block">
                  Daha hızlı ve sade bir deneyim için geçiş animasyonlarını kapatın.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleReducedMotionToggle(!reducedMotion)}
                className={`px-4 py-2 rounded-xl font-black text-xs transition-colors ${
                  reducedMotion ? 'bg-emerald-500 text-black' : 'bg-neutral-800 text-neutral-400'
                }`}
                aria-pressed={reducedMotion}
              >
                {reducedMotion ? 'AÇIK' : 'KAPALI'}
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Table & Game Preferences */}
        {activeTab === 'table' && (
          <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar flex-1" role="region" aria-label="Masa ve Oyun Tercihleri">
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
                  Sıra Geldiğinde Sesli Uyar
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

            {/* Auto Add Bots */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="space-y-1 pr-2">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <Bot size={16} className="text-emerald-400" />
                  Otomatik Bot Doldurma
                </span>
                <span className="text-xs text-neutral-400 block">
                  Masa kurucusu olduğunuzda boş yerleri yapay zeka botlarıyla hızlıca başlatın.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleAutoAddBotsChange(!autoAddBots)}
                className={`px-4 py-2 rounded-xl font-black text-xs transition-colors ${
                  autoAddBots ? 'bg-emerald-500 text-black' : 'bg-neutral-800 text-neutral-400'
                }`}
                aria-pressed={autoAddBots}
              >
                {autoAddBots ? 'AÇIK' : 'KAPALI'}
              </button>
            </div>

            {/* Voice Chat Microphone Default Muted */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="space-y-1 pr-2">
                <span className="font-bold text-sm text-white flex items-center gap-2">
                  <MicOff size={16} className="text-rose-400" />
                  Sesli Sohbete Sessiz Başla
                </span>
                <span className="text-xs text-neutral-400 block">
                  Bir odaya girdiğinizde mikrofonunuz başlangıçta otomatik kapalı olsun.
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleMicDefaultMutedChange(!micDefaultMuted)}
                className={`px-4 py-2 rounded-xl font-black text-xs transition-colors ${
                  micDefaultMuted ? 'bg-emerald-500 text-black' : 'bg-neutral-800 text-neutral-400'
                }`}
                aria-pressed={micDefaultMuted}
              >
                {micDefaultMuted ? 'AÇIK' : 'KAPALI'}
              </button>
            </div>
          </div>
        )}

        {/* Tab 4: Privacy & Security */}
        {activeTab === 'privacy' && (
          <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar flex-1" role="region" aria-label="Gizlilik Ayarları">
            {privacySavedToast && (
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-emerald-300 text-xs font-bold">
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

        {/* Tab 5: System & Cleanup / Reset */}
        {activeTab === 'system' && (
          <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar flex-1" role="region" aria-label="Sistem ve Sıfırlama">
            {purgeStatusText && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-emerald-300 text-xs font-bold">
                <Check size={16} />
                <span>{purgeStatusText}</span>
              </div>
            )}

            {/* Purge Stale Rooms / Users */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-white flex items-center gap-2">
                  <RefreshCw size={16} className="text-emerald-400" />
                  Sunucudaki Boş/Eski Masaları Temizle ve Sıfırla
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Terk edilmiş, oyunu bitmiş veya boşta kalan masaları ve oyuncu kalıntılarını veritabanından tamamen silip lobiyi sıfırlar.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  disabled={isPurging}
                  onClick={handlePurgeStaleRoomsAndPlayers}
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 transition-all"
                >
                  <RefreshCw size={15} className={isPurging ? 'animate-spin' : ''} />
                  <span>{isPurging ? 'Taranıyor ve Temizleniyor...' : 'Boş Masaları ve Oyuncuları Sıfırla'}</span>
                </button>
              </div>
            </div>

            {/* Clear Recent Players Cache */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-white flex items-center gap-2">
                  <Trash2 size={16} className="text-rose-400" />
                  Son Karşılaşılan Oyuncular Geçmişini Temizle
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Oyun masalarında daha önce karşılaştığınız oyuncuların cihazınızdaki hafızasını temizler.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleClearRecentPlayers}
                  className="w-full py-2.5 px-4 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-white/10 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <Trash2 size={15} />
                  <span>Son Oyuncuları Temizle</span>
                </button>
              </div>
            </div>

            {/* Reset All App Settings */}
            <div className="p-4 bg-neutral-950/80 rounded-2xl border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-white flex items-center gap-2">
                  <RefreshCw size={16} className="text-amber-400" />
                  Tüm Ayarları Fabrika Varsayılanlarına Döndür
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Ses seviyeleri, konuşma hızı, görüntü modu, masa gizliliği ve tüm tercihlerinizi sıfırlar.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="w-full py-2.5 px-4 bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <RefreshCw size={15} />
                  <span>Tüm Ayarları Sıfırla</span>
                </button>
              </div>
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
            onClick={onClose}
            className="py-2.5 px-6 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border border-white/10"
            aria-label="Kapat"
          >
            <span>Tamam</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
export default AccessibilitySettingsModal;
