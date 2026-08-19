import { TriviaQuestion, TriviaCategory } from './types';
import { GENEL_KULTUR_QUESTIONS } from './genelKultur';
import { TARIH_QUESTIONS } from './tarih';
import { COGRAFYA_QUESTIONS } from './cografya';
import { BILIM_DOGA_QUESTIONS } from './bilimDoga';
import { SANAT_EDABIYAT_QUESTIONS } from './sanatEdebiyat';
import { SPOR_QUESTIONS } from './spor';
import { MUZIK_SINEMA_QUESTIONS } from './muzikSinema';
import { TEKNOLOJI_YAZILIM_QUESTIONS } from './teknolojiYazilim';
import { MITOLOJI_FELSEFE_QUESTIONS } from './mitolojiFelsefe';
import { GOZ_ERISILEBILIRLIK_QUESTIONS } from './gozErisilebilirlik';

export * from './types';
export { GENEL_KULTUR_QUESTIONS } from './genelKultur';
export { TARIH_QUESTIONS } from './tarih';
export { COGRAFYA_QUESTIONS } from './cografya';
export { BILIM_DOGA_QUESTIONS } from './bilimDoga';
export { SANAT_EDABIYAT_QUESTIONS } from './sanatEdebiyat';
export { SPOR_QUESTIONS } from './spor';
export { MUZIK_SINEMA_QUESTIONS } from './muzikSinema';
export { TEKNOLOJI_YAZILIM_QUESTIONS } from './teknolojiYazilim';
export { MITOLOJI_FELSEFE_QUESTIONS } from './mitolojiFelsefe';
export { GOZ_ERISILEBILIRLIK_QUESTIONS } from './gozErisilebilirlik';

export const TRIVIA_CATEGORIES: TriviaCategory[] = [
  'Genel Kültür',
  'Tarih',
  'Coğrafya',
  'Bilim & Doğa',
  'Sanat & Edebiyat',
  'Spor',
  'Müzik & Sinema',
  'Teknoloji & Yazılım',
  'Mitoloji & Felsefe',
  'Göz & Erişilebilirlik'
];

export const ALL_TRIVIA_QUESTIONS: TriviaQuestion[] = [
  ...GENEL_KULTUR_QUESTIONS,
  ...TARIH_QUESTIONS,
  ...COGRAFYA_QUESTIONS,
  ...BILIM_DOGA_QUESTIONS,
  ...SANAT_EDABIYAT_QUESTIONS,
  ...SPOR_QUESTIONS,
  ...MUZIK_SINEMA_QUESTIONS,
  ...TEKNOLOJI_YAZILIM_QUESTIONS,
  ...MITOLOJI_FELSEFE_QUESTIONS,
  ...GOZ_ERISILEBILIRLIK_QUESTIONS
];

export function getRandomQuestions(count: number = 10, category?: TriviaCategory): TriviaQuestion[] {
  const pool = category 
    ? ALL_TRIVIA_QUESTIONS.filter(q => q.category === category)
    : ALL_TRIVIA_QUESTIONS;

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export function getCategoryBadgeColor(category: TriviaCategory): string {
  switch (category) {
    case 'Genel Kültür': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    case 'Tarih': return 'bg-red-500/20 text-red-300 border-red-500/30';
    case 'Coğrafya': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    case 'Bilim & Doğa': return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
    case 'Sanat & Edebiyat': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
    case 'Spor': return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
    case 'Müzik & Sinema': return 'bg-pink-500/20 text-pink-300 border-pink-500/30';
    case 'Teknoloji & Yazılım': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    case 'Mitoloji & Felsefe': return 'bg-violet-500/20 text-violet-300 border-violet-500/30';
    case 'Göz & Erişilebilirlik': return 'bg-teal-500/20 text-teal-300 border-teal-500/30';
    default: return 'bg-neutral-500/20 text-neutral-300 border-neutral-500/30';
  }
}
