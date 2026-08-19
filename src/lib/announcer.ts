// Accessibility Announcer with ARIA Live Regions, Native Android TTS Bridge, and Web Speech API

// Declare window AndroidTTS bridge type
declare global {
  interface Window {
    AndroidTTS?: {
      speak: (text: string, rate: number, pitch: number, interrupt: boolean) => void;
      stop: () => void;
      isAvailable: () => boolean;
    };
  }
}

let isTtsEnabled = localStorage.getItem('tts_enabled') !== 'false';
let speechRate = parseFloat(localStorage.getItem('tts_rate') || '1.1');
let speechVolume = parseFloat(localStorage.getItem('tts_volume') || '1.0');
let speechPitch = parseFloat(localStorage.getItem('tts_pitch') || '1.0');
let selectedVoiceURI = localStorage.getItem('tts_voice_uri') || '';
let chatTtsEnabled = localStorage.getItem('tts_chat_enabled') !== 'false';

type SettingsChangeListener = () => void;
const listeners: Set<SettingsChangeListener> = new Set();

const notifyListeners = () => {
  listeners.forEach(fn => {
    try { fn(); } catch (e) { console.error(e); }
  });
};

export const subscribeTtsSettings = (listener: SettingsChangeListener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const setTtsEnabled = (enabled: boolean) => {
  isTtsEnabled = enabled;
  localStorage.setItem('tts_enabled', enabled ? 'true' : 'false');
  if (!enabled) {
    stopSpeech();
  }
  notifyListeners();
};

export const getTtsEnabled = () => isTtsEnabled;

export const setSpeechRate = (rate: number) => {
  speechRate = Math.min(4.0, Math.max(0.5, rate));
  localStorage.setItem('tts_rate', speechRate.toString());
  notifyListeners();
};

export const getSpeechRate = () => speechRate;

export const setSpeechVolume = (volume: number) => {
  speechVolume = Math.min(1.0, Math.max(0.0, volume));
  localStorage.setItem('tts_volume', speechVolume.toString());
  notifyListeners();
};

export const getSpeechVolume = () => speechVolume;

export const setSpeechPitch = (pitch: number) => {
  speechPitch = Math.min(1.5, Math.max(0.5, pitch));
  localStorage.setItem('tts_pitch', speechPitch.toString());
  notifyListeners();
};

export const getSpeechPitch = () => speechPitch;

export const setSelectedVoiceURI = (voiceUri: string) => {
  selectedVoiceURI = voiceUri;
  localStorage.setItem('tts_voice_uri', voiceUri);
  notifyListeners();
};

export const getSelectedVoiceURI = () => selectedVoiceURI;

export const setChatTtsEnabled = (enabled: boolean) => {
  chatTtsEnabled = enabled;
  localStorage.setItem('tts_chat_enabled', enabled ? 'true' : 'false');
  notifyListeners();
};

export const getChatTtsEnabled = () => chatTtsEnabled;

export const getAvailableVoices = (): SpeechSynthesisVoice[] => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
};

// Global memory set to prevent Android Chromium garbage-collecting active utterance before it finishes speaking
const activeUtterances = new Set<SpeechSynthesisUtterance>();

// Stop all speech playback across Native Bridge and Web Speech
export const stopSpeech = () => {
  if (typeof window === 'undefined') return;

  // 1. Android Native TTS
  if (window.AndroidTTS && typeof window.AndroidTTS.stop === 'function') {
    try {
      window.AndroidTTS.stop();
    } catch (e) {}
  }

  // 2. Web Speech API
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      activeUtterances.clear();
    } catch (e) {}
  }
};

// Speech synthesis speak helper with Android Native Bridge fallback & Garbage Collection prevention
export const speak = (text: string, interrupt: boolean = true) => {
  if (!isTtsEnabled || !text || !text.trim() || typeof window === 'undefined') return;

  const cleanText = text.trim();

  // Strategy 1: If Android Native TTS Bridge is available (Android APK), use it directly with highest fidelity
  if (window.AndroidTTS && typeof window.AndroidTTS.speak === 'function') {
    try {
      window.AndroidTTS.speak(cleanText, speechRate, speechPitch, interrupt);
      return;
    } catch (err) {
      console.warn('Android Native TTS call failed, falling back to Web Speech:', err);
    }
  }

  // Strategy 2: Web Speech API (Browser, PWA & WebView fallback)
  if (!('speechSynthesis' in window)) return;

  try {
    if (interrupt) {
      window.speechSynthesis.cancel();
      activeUtterances.clear();
    }

    // Android WebView audio unlock check
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = speechRate;
    utterance.volume = speechVolume;
    utterance.pitch = speechPitch;
    utterance.lang = 'tr-TR';

    const voices = window.speechSynthesis.getVoices();
    if (selectedVoiceURI) {
      const chosenVoice = voices.find(v => (v.voiceURI && v.voiceURI === selectedVoiceURI) || v.name === selectedVoiceURI);
      if (chosenVoice) {
        utterance.voice = chosenVoice;
      }
    } else {
      // Default to Turkish voice if available
      const trVoice = voices.find(v => v.lang.startsWith('tr') || v.lang.includes('TR'));
      if (trVoice) {
        utterance.voice = trVoice;
      }
    }

    // Prevent GC from killing the utterance during playback
    activeUtterances.add(utterance);
    utterance.onend = () => {
      activeUtterances.delete(utterance);
    };
    utterance.onerror = () => {
      activeUtterances.delete(utterance);
    };

    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.warn('Speech synthesis error:', e);
  }
};

let announcementSeq = 0;

export const announce = (
  message: string,
  assertiveness: 'polite' | 'assertive' = 'assertive',
  enableTts: boolean = true
) => {
  if (!message || !message.trim() || typeof document === 'undefined') return;

  const trimmed = message.trim();

  // 1. Update persistent DOM ARIA-live regions for Screen Readers (NVDA, JAWS, VoiceOver, TalkBack)
  let politeDiv = document.getElementById('a11y-live-polite');
  let assertiveDiv = document.getElementById('a11y-live-assertive');
  
  if (!politeDiv || !assertiveDiv) {
    const containerId = 'a11y-announcer-container';
    let container = document.getElementById(containerId);
    if (!container) {
      container = document.createElement('div');
      container.id = containerId;
      container.setAttribute('aria-hidden', 'false');
      Object.assign(container.style, {
        position: 'absolute',
        width: '1px',
        height: '1px',
        padding: '0',
        margin: '-1px',
        overflow: 'hidden',
        clip: 'rect(0, 0, 0, 0)',
        whiteSpace: 'nowrap',
        border: '0',
      });
      document.body.appendChild(container);
    }

    if (!politeDiv) {
      politeDiv = document.createElement('div');
      politeDiv.id = 'a11y-live-polite';
      politeDiv.setAttribute('role', 'status');
      politeDiv.setAttribute('aria-live', 'polite');
      politeDiv.setAttribute('aria-atomic', 'true');
      container.appendChild(politeDiv);
    }

    if (!assertiveDiv) {
      assertiveDiv = document.createElement('div');
      assertiveDiv.id = 'a11y-live-assertive';
      assertiveDiv.setAttribute('role', 'alert');
      assertiveDiv.setAttribute('aria-live', 'assertive');
      assertiveDiv.setAttribute('aria-atomic', 'true');
      container.appendChild(assertiveDiv);
    }
  }

  const targetEl = assertiveness === 'assertive' ? assertiveDiv : politeDiv;

  if (targetEl) {
    announcementSeq++;
    // Use invisible non-breaking space variation or fast refresh to force Screen Reader event
    const payload = `${trimmed}`;
    targetEl.textContent = '';
    setTimeout(() => {
      if (targetEl) {
        targetEl.textContent = payload;
      }
    }, 15);
  }

  // 2. Also voice through Native Android TTS or Web Speech API if requested
  if (enableTts) {
    speak(trimmed, assertiveness === 'assertive');
  }
};

