// Accessibility Announcer with ARIA Live Regions and Web Speech API TTS

let isTtsEnabled = localStorage.getItem('tts_enabled') !== 'false';
let speechRate = parseFloat(localStorage.getItem('tts_rate') || '2.0');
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
  if (!enabled && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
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
  if (!('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
};

// Speech synthesis speak helper
export const speak = (text: string, interrupt: boolean = true) => {
  if (!isTtsEnabled || !('speechSynthesis' in window)) return;

  try {
    if (interrupt) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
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

    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.warn('Speech synthesis error:', e);
  }
};

export const announce = (
  message: string,
  assertiveness: 'polite' | 'assertive' = 'assertive',
  enableTts: boolean = true
) => {
  if (!message || !message.trim()) return;

  // 1. Update persistent DOM ARIA-live regions for Screen Readers (NVDA, JAWS, VoiceOver, TalkBack)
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

    const politeDiv = document.createElement('div');
    politeDiv.id = 'a11y-live-polite';
    politeDiv.setAttribute('role', 'status');
    politeDiv.setAttribute('aria-live', 'polite');
    politeDiv.setAttribute('aria-atomic', 'true');

    const assertiveDiv = document.createElement('div');
    assertiveDiv.id = 'a11y-live-assertive';
    assertiveDiv.setAttribute('role', 'alert');
    assertiveDiv.setAttribute('aria-live', 'assertive');
    assertiveDiv.setAttribute('aria-atomic', 'true');

    container.appendChild(politeDiv);
    container.appendChild(assertiveDiv);
    document.body.appendChild(container);
  }

  const targetElId = assertiveness === 'assertive' ? 'a11y-live-assertive' : 'a11y-live-polite';
  const targetEl = document.getElementById(targetElId);

  if (targetEl) {
    // Slight toggle to ensure identical consecutive messages are re-announced
    targetEl.textContent = '';
    setTimeout(() => {
      if (targetEl) {
        targetEl.textContent = message;
      }
    }, 20);
  }

  // 2. Also voice through Web Speech API if requested
  if (enableTts) {
    speak(message, assertiveness === 'assertive');
  }
};
