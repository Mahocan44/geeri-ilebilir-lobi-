// Client-side Bot AI Service: Handles fast AI comments, chat responses, and voice speech

import { getBotPersonality } from './botPersonalities';
import { getTtsEnabled, getSpeechVolume } from './announcer';

export interface BotCommentRequest {
  botName: string;
  gameType: string;
  situation: string; // e.g., "Sıra bende, hız kartı oynuyorum", "Oyuncu pişti yaptı", "21'de patladı", "Chat mesajı: Selam botlar"
  userMessage?: string;
  activePlayerName?: string;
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

const notifyBotSpeaking = (botName: string, isSpeaking: boolean) => {
  botSpeakingListeners.forEach(fn => {
    try { fn(botName, isSpeaking); } catch (e) { console.error(e); }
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
        activePlayerName: req.activePlayerName,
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
  }

  return null;
}

// Speak as a specific bot character using custom pitch and rate
export function speakAsBot(botName: string, text: string) {
  if (!text || !text.trim()) return;
  if (!getTtsEnabled() || !('speechSynthesis' in window)) return;

  const personality = getBotPersonality(botName);

  try {
    const utterance = new SpeechSynthesisUtterance(text);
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
