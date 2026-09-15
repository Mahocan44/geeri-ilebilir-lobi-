// Client-side Bot AI Service: Handles fast AI comments, chat responses, and voice speech

import { getBotPersonality } from './botPersonalities';
import { getTtsEnabled, getSpeechVolume } from './announcer';

export interface BotCommentRequest {
  botName: string;
  gameType: string;
  situation: string; // e.g., "Kendi sıramda hız kartı oynadım", "Oyuncu pişti yaptı", "21'de patladım"
  userMessage?: string;
  actorName?: string; // Who performed this action
  actorType?: 'bot_itself' | 'human_player' | 'other_player';
  humanPlayerName?: string; // The human player in the room / chat
  activePlayerName?: string; // Backwards compatibility
  gameContext?: Record<string, any>;
}

// Global speaking state to trigger voice UI wave animations
type BotSpeakingListener = (botName: string, isSpeaking: boolean) => void;
const botSpeakingListeners: Set<BotSpeakingListener> = new Set();

export const subscribeBotSpeaking = (listener: BotSpeakingListener) => {
  botSpeakingListeners.add(listener);
  return () => {
    botSpeakingListeners.delete(listener);
  };
};

export const notifyBotSpeaking = (botName: string, isSpeaking: boolean) => {
  botSpeakingListeners.forEach(fn => {
    try { fn(botName, isSpeaking); } catch (e) { console.error(e); }
  });
};

// Global typing state to trigger in-game typing bubbles
type BotTypingListener = (botName: string, isTyping: boolean) => void;
const botTypingListeners: Set<BotTypingListener> = new Set();

export const subscribeBotTyping = (listener: BotTypingListener) => {
  botTypingListeners.add(listener);
  return () => {
    botTypingListeners.delete(listener);
  };
};

export const notifyBotTyping = (botName: string, isTyping: boolean) => {
  botTypingListeners.forEach(fn => {
    try { fn(botName, isTyping); } catch (e) { console.error(e); }
  });
};

// Rate limiting and anti-spam cache
const lastCommentTimeMap: Record<string, number> = {};

export async function requestBotAIComment(req: BotCommentRequest): Promise<string | null> {
  const personality = getBotPersonality(req.botName);
  const now = Date.now();

  // Rate limit check: Don't trigger same bot more than once per 3.5 seconds unless it's a direct user message
  const isDirectMessage = Boolean(req.userMessage);
  const lastTime = lastCommentTimeMap[req.botName] || 0;
  if (!isDirectMessage && now - lastTime < 3500) {
    return null;
  }
  lastCommentTimeMap[req.botName] = now;

  if (isDirectMessage) {
    notifyBotTyping(personality.name, true);
  }

  try {
    const response = await fetch('/api/bot-comment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        botName: personality.name,
        archetype: personality.archetype,
        systemPrompt: personality.systemPrompt,
        gameType: req.gameType,
        situation: req.situation,
        userMessage: req.userMessage,
        actorName: req.actorName || (req.actorType === 'bot_itself' ? personality.name : req.humanPlayerName),
        actorType: req.actorType || (req.userMessage ? 'human_player' : 'bot_itself'),
        humanPlayerName: req.humanPlayerName || req.activePlayerName || 'Oyuncu',
        activePlayerName: req.activePlayerName || req.humanPlayerName || 'Oyuncu',
        gameContext: req.gameContext
      })
    });

    if (!response.ok) {
      console.warn('Bot AI API call returned non-OK status:', response.status);
      return null;
    }

    const data = await response.json();
    if (data && data.comment) {
      return data.comment;
    }
  } catch (error) {
    console.warn('Bot AI request failed:', error);
  } finally {
    if (isDirectMessage) {
      notifyBotTyping(personality.name, false);
    }
  }

  return null;
}

// Speak as a specific bot character using custom pitch and rate with Native Android TTS & Web Speech API support
export function speakAsBot(botName: string, text: string) {
  if (!text || !text.trim() || typeof window === 'undefined') return;
  if (!getTtsEnabled()) return;

  const personality = getBotPersonality(botName);
  // Strip emojis, dice, robot and symbol chars for clean screen reader & TTS pronunciation
  const cleanText = text
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    .replace(/🤖|🎲|🔥|💬|👑|🎙️|⭐|✨|⚔️|🏰/g, '')
    .trim();

  if (!cleanText) return;

  // 1. Android Native TTS Bridge (if running inside Android APK)
  if (window.AndroidTTS && typeof window.AndroidTTS.speak === 'function') {
    try {
      notifyBotSpeaking(botName, true);
      window.AndroidTTS.speak(cleanText, personality.rate, personality.pitch, false);
      const estDurationMs = Math.max(1200, cleanText.length * 65);
      setTimeout(() => {
        notifyBotSpeaking(botName, false);
      }, estDurationMs);
      return;
    } catch (e) {
      console.warn('Android Native TTS in speakAsBot failed, falling back to Web Speech:', e);
    }
  }

  // 2. Web Speech API (Browser & WebView fallback)
  if (!('speechSynthesis' in window)) return;

  try {
    // Unpause if suspended in mobile browsers
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = personality.rate;
    utterance.pitch = personality.pitch;
    utterance.volume = getSpeechVolume();
    utterance.lang = 'tr-TR';

    const voices = window.speechSynthesis.getVoices();
    const trVoice = voices.find(v => v.lang.startsWith('tr') || v.lang.includes('TR'));
    if (trVoice) {
      utterance.voice = trVoice;
    }

    utterance.onstart = () => {
      notifyBotSpeaking(botName, true);
    };

    utterance.onend = () => {
      notifyBotSpeaking(botName, false);
    };

    utterance.onerror = () => {
      notifyBotSpeaking(botName, false);
    };

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('Error speaking as bot:', err);
    notifyBotSpeaking(botName, false);
  }
}
