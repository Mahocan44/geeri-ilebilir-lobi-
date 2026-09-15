import { MemoryCard, MemoryTheme, MemoryGridSize, SequenceSoundPalette } from '../types';

export interface CardTemplate {
  pairId: string;
  name: string;
  category: MemoryTheme;
  iconName: string;
  soundType: string;
  soundPitch: number;
  description: string;
}

export const MEMORY_THEMES: Record<MemoryTheme, {
  name: string;
  description: string;
  badge: string;
  color: string;
  accentBg: string;
  borderColor: string;
  iconName: string;
  cards: CardTemplate[];
}> = {
  music: {
    name: 'Müzik & Enstrümanlar',
    description: 'Piyano, gitar, davul ve keman gibi enstrümanların melodik sesleriyle eşleştirme.',
    badge: 'Melodik',
    color: 'text-amber-400',
    accentBg: 'bg-amber-950/40',
    borderColor: 'border-amber-500/30',
    iconName: 'Music',
    cards: [
      { pairId: 'piano', name: 'Piyano', category: 'music', iconName: 'Piano', soundType: 'piano', soundPitch: 523.25, description: 'Klasik piyano akoru' },
      { pairId: 'guitar', name: 'Akustik Gitar', category: 'music', iconName: 'Guitar', soundType: 'guitar', soundPitch: 329.63, description: 'Gitar teli titreşimi' },
      { pairId: 'drums', name: 'Davul & Trampet', category: 'music', iconName: 'Drum', soundType: 'drums', soundPitch: 120, description: 'Güçlü davul vuruşu' },
      { pairId: 'violin', name: 'Keman', category: 'music', iconName: 'Music', soundType: 'violin', soundPitch: 659.25, description: 'İpeksi keman tınısı' },
      { pairId: 'flute', name: 'Flüt', category: 'music', iconName: 'Wind', soundType: 'flute', soundPitch: 783.99, description: 'Hafif nefesli flüt nağmesi' },
      { pairId: 'trumpet', name: 'Trompet', category: 'music', iconName: 'Volume2', soundType: 'trumpet', soundPitch: 440, description: 'Canlı pirinç trompet sesi' },
      { pairId: 'bell', name: 'Altın Çan', category: 'music', iconName: 'Bell', soundType: 'bell', soundPitch: 1046.50, description: 'Kristal çan çınlaması' },
      { pairId: 'sax', name: 'Saksafon', category: 'music', iconName: 'Volume1', soundType: 'sax', soundPitch: 392.00, description: 'Caz saksafon tınısı' },
      { pairId: 'harp', name: 'Arp', category: 'music', iconName: 'Sparkles', soundType: 'harp', soundPitch: 880.00, description: 'Büyülü arp teli arpeji' },
      { pairId: 'xylophone', name: 'Ksilofon', category: 'music', iconName: 'Grid', soundType: 'xylophone', soundPitch: 987.77, description: 'Canlı ksilofon tıkırtısı' },
      { pairId: 'accordion', name: 'Akordeon', category: 'music', iconName: 'Radio', soundType: 'accordion', soundPitch: 493.88, description: 'Nostaljik akordeon sesi' },
      { pairId: 'synth', name: 'Elektronik Org', category: 'music', iconName: 'Cpu', soundType: 'synth', soundPitch: 587.33, description: 'Fütüristik sentezleyici dalgası' }
    ]
  },
  animals: {
    name: 'Hayvanlar Alemi',
    description: 'Aslan, kurt, kuş, yunus ve kedilerin karakteristik ses efektleriyle hafıza testi.',
    badge: 'Doğal Sesler',
    color: 'text-emerald-400',
    accentBg: 'bg-emerald-950/40',
    borderColor: 'border-emerald-500/30',
    iconName: 'PawPrint',
    cards: [
      { pairId: 'lion', name: 'Aslan', category: 'animals', iconName: 'Flame', soundType: 'lion', soundPitch: 110, description: 'Görkemli aslan kükremesi' },
      { pairId: 'bird', name: 'Kuş', category: 'animals', iconName: 'Feather', soundType: 'bird', soundPitch: 1200, description: 'Neşeli kuş cıvıltısı' },
      { pairId: 'cat', name: 'Kedi', category: 'animals', iconName: 'Heart', soundType: 'cat', soundPitch: 600, description: 'Sevimli miyavlama' },
      { pairId: 'dog', name: 'Sadık Köpek', category: 'animals', iconName: 'Shield', soundType: 'dog', soundPitch: 280, description: 'Enerjik havlama' },
      { pairId: 'wolf', name: 'Bozkurt', category: 'animals', iconName: 'Moon', soundType: 'wolf', soundPitch: 350, description: 'Gece kurt uluması' },
      { pairId: 'elephant', name: 'Fil', category: 'animals', iconName: 'Anchor', soundType: 'elephant', soundPitch: 160, description: 'Dev fil borazanı' },
      { pairId: 'cow', name: 'İnek', category: 'animals', iconName: 'Coffee', soundType: 'cow', soundPitch: 180, description: 'Çiftlik mölemesi' },
      { pairId: 'frog', name: 'Kurbağa', category: 'animals', iconName: 'Droplet', soundType: 'frog', soundPitch: 220, description: 'Gölet vıraklaması' },
      { pairId: 'monkey', name: 'Maymun', category: 'animals', iconName: 'Smile', soundType: 'monkey', soundPitch: 750, description: 'Neşeli maymun kahkahası' },
      { pairId: 'horse', name: 'Yılkı Atı', category: 'animals', iconName: 'Zap', soundType: 'horse', soundPitch: 420, description: 'Nal sesleri ve kişneme' },
      { pairId: 'dolphin', name: 'Yunus', category: 'animals', iconName: 'Waves', soundType: 'dolphin', soundPitch: 1400, description: 'Deniz sonarı ve cıvıltı' },
      { pairId: 'owl', name: 'Bilge Baykuş', category: 'animals', iconName: 'Eye', soundType: 'owl', soundPitch: 310, description: 'Gece ötüşü' }
    ]
  },
  vehicles: {
    name: 'Taşıtlar & Uzay',
    description: 'Roket, tren, gemi, helikopter ve hızlı arabaların motor ve korna sesleri.',
    badge: 'Aksiyon & Hız',
    color: 'text-cyan-400',
    accentBg: 'bg-cyan-950/40',
    borderColor: 'border-cyan-500/30',
    iconName: 'Rocket',
    cards: [
      { pairId: 'rocket', name: 'Uzay Roketi', category: 'vehicles', iconName: 'Rocket', soundType: 'rocket', soundPitch: 90, description: 'Geri sayım ve ateşleme' },
      { pairId: 'ship', name: 'Büyük Vapur', category: 'vehicles', iconName: 'Ship', soundType: 'ship', soundPitch: 140, description: 'Derin vapur sireni' },
      { pairId: 'train', name: 'Hızlı Tren', category: 'vehicles', iconName: 'TrainTrack', soundType: 'train', soundPitch: 460, description: 'Ray sesi ve tren düdüğü' },
      { pairId: 'helicopter', name: 'Helikopter', category: 'vehicles', iconName: 'Wind', soundType: 'helicopter', soundPitch: 180, description: 'Pervane uğultusu' },
      { pairId: 'car', name: 'Yarış Arabası', category: 'vehicles', iconName: 'Car', soundType: 'car', soundPitch: 500, description: 'Patinaj ve korna' },
      { pairId: 'plane', name: 'Yolcu Uçağı', category: 'vehicles', iconName: 'Send', soundType: 'plane', soundPitch: 300, description: 'Jet motoru kalkışı' },
      { pairId: 'bike', name: 'Bisiklet', category: 'vehicles', iconName: 'Activity', soundType: 'bike', soundPitch: 950, description: 'Bisiklet zili' },
      { pairId: 'submarine', name: 'Denizaltı', category: 'vehicles', iconName: 'Compass', soundType: 'submarine', soundPitch: 700, description: 'Derin deniz sonarı' },
      { pairId: 'motorcycle', name: 'Motosiklet', category: 'vehicles', iconName: 'Zap', soundType: 'motorcycle', soundPitch: 260, description: 'Motor gazlama' },
      { pairId: 'ambulance', name: 'Ambulans', category: 'vehicles', iconName: 'ShieldAlert', soundType: 'ambulance', soundPitch: 800, description: 'Acil durum sireni' },
      { pairId: 'robot', name: 'Akıllı Robot', category: 'vehicles', iconName: 'Bot', soundType: 'robot', soundPitch: 1100, description: 'Robotik biplemeler' },
      { pairId: 'satellite', name: 'Uzay Uydusu', category: 'vehicles', iconName: 'Radio', soundType: 'satellite', soundPitch: 1350, description: 'Uzay telemetri sinyali' }
    ]
  },
  nature: {
    name: 'Doğa & Büyü',
    description: 'Yıldırım, gök gürültüsü, kristaller, ateş ve sihirli elementler.',
    badge: 'Gizemli',
    color: 'text-purple-400',
    accentBg: 'bg-purple-950/40',
    borderColor: 'border-purple-500/30',
    iconName: 'Sparkles',
    cards: [
      { pairId: 'lightning', name: 'Şimşek', category: 'nature', iconName: 'Zap', soundType: 'lightning', soundPitch: 150, description: 'Gök gürültüsü ve şimşek' },
      { pairId: 'sun', name: 'Parlak Güneş', category: 'nature', iconName: 'Sun', soundType: 'sun', soundPitch: 850, description: 'Sıcak parlama tınısı' },
      { pairId: 'moon', name: 'Hilal Ay', category: 'nature', iconName: 'Moon', soundType: 'moon', soundPitch: 400, description: 'Huzurlu gece tınısı' },
      { pairId: 'crystal', name: 'Sihirli Kristal', category: 'nature', iconName: 'Gem', soundType: 'crystal', soundPitch: 1250, description: 'Kristal rezonansı' },
      { pairId: 'fire', name: 'Ateş Topu', category: 'nature', iconName: 'Flame', soundType: 'fire', soundPitch: 220, description: 'Alev çıtırtısı' },
      { pairId: 'water', name: 'Saf Su Damlası', category: 'nature', iconName: 'Droplet', soundType: 'water', soundPitch: 680, description: 'Su damlaması' },
      { pairId: 'star', name: 'Kutup Yıldızı', category: 'nature', iconName: 'Star', soundType: 'star', soundPitch: 1080, description: 'Kayan yıldız parıltısı' },
      { pairId: 'wand', name: 'Sihirli Asa', category: 'nature', iconName: 'Wand2', soundType: 'wand', soundPitch: 920, description: 'Büyü kıvılcımı' },
      { pairId: 'wind', name: 'Fırtına Rüzgarı', category: 'nature', iconName: 'Wind', soundType: 'wind', soundPitch: 320, description: 'Rüzgar uğultusu' },
      { pairId: 'rainbow', name: 'Gökkuşağı', category: 'nature', iconName: 'Palette', soundType: 'rainbow', soundPitch: 740, description: 'Uyumlu renk akoru' },
      { pairId: 'volcano', name: 'Yanardağ', category: 'nature', iconName: 'AlertTriangle', soundType: 'volcano', soundPitch: 130, description: 'Lav püskürmesi' },
      { pairId: 'tree', name: 'Hayat Ağacı', category: 'nature', iconName: 'Trees', soundType: 'tree', soundPitch: 510, description: 'Hışırdayan yapraklar' }
    ]
  }
};

/**
 * Helper to generate a shuffled deck of paired memory cards
 */
export function generateMemoryDeck(
  theme: MemoryTheme = 'music',
  gridSize: MemoryGridSize = '4x4',
  includeSpecialCards: boolean = true
): MemoryCard[] {
  const themeData = MEMORY_THEMES[theme] || MEMORY_THEMES.music;
  
  let totalCards = 16;
  let rows = 4;
  let cols = 4;
  if (gridSize === '4x3') {
    totalCards = 12;
    rows = 3;
    cols = 4;
  } else if (gridSize === '6x4') {
    totalCards = 24;
    rows = 4;
    cols = 6;
  }

  const pairCount = totalCards / 2;
  const shuffledTemplates = [...themeData.cards].sort(() => Math.random() - 0.5).slice(0, pairCount);

  // Duplicate to make pairs
  const deckList: Omit<MemoryCard, 'row' | 'col' | 'index'>[] = [];
  shuffledTemplates.forEach((tmpl, pIdx) => {
    // Determine if this pair carries a special bonus effect
    let specialEffect: MemoryCard['specialEffect'] = null;
    if (includeSpecialCards && pIdx === 0) {
      specialEffect = 'double_points'; // +200 Double Points
    } else if (includeSpecialCards && pIdx === 1 && totalCards >= 16) {
      specialEffect = 'extra_turn'; // Free Extra Turn!
    }

    deckList.push({
      id: `${tmpl.pairId}_a_${Math.random().toString(36).substring(2, 6)}`,
      pairId: tmpl.pairId,
      name: tmpl.name,
      category: tmpl.category,
      iconName: tmpl.iconName,
      soundType: tmpl.soundType,
      soundPitch: tmpl.soundPitch || 440,
      isFlipped: false,
      isMatched: false,
      matchedBy: null,
      specialEffect: specialEffect || null
    });

    deckList.push({
      id: `${tmpl.pairId}_b_${Math.random().toString(36).substring(2, 6)}`,
      pairId: tmpl.pairId,
      name: tmpl.name,
      category: tmpl.category,
      iconName: tmpl.iconName,
      soundType: tmpl.soundType,
      soundPitch: tmpl.soundPitch || 440,
      isFlipped: false,
      isMatched: false,
      matchedBy: null,
      specialEffect: specialEffect || null
    });
  });

  // Shuffle the complete deck thoroughly
  const shuffledDeck = deckList.sort(() => Math.random() - 0.5);

  // Assign matrix coordinates
  return shuffledDeck.map((card, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    return {
      ...card,
      row,
      col,
      index
    };
  });
}

/**
 * Strips all undefined properties recursively so Firestore updateDoc never fails
 */
export function sanitizeFirestoreObject<T>(data: T): T {
  if (data === null || data === undefined) {
    return null as unknown as T;
  }
  if (Array.isArray(data)) {
    return data.map(item => sanitizeFirestoreObject(item)) as unknown as T;
  }
  if (typeof data === 'object') {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(data as Record<string, any>)) {
      if (value !== undefined) {
        cleaned[key] = sanitizeFirestoreObject(value);
      } else {
        cleaned[key] = null;
      }
    }
    return cleaned as T;
  }
  return data;
}

// Sound Palettes configuration for Sequence Mode
export interface SequencePaletteInfo {
  id: SequenceSoundPalette;
  name: string;
  badge: string;
  description: string;
  iconName: 'music' | 'drum' | 'gamepad' | 'sparkles';
  accentBg: string;
  borderColor: string;
}

export const SEQUENCE_PALETTES: Record<SequenceSoundPalette, SequencePaletteInfo> = {
  piano: {
    id: 'piano',
    name: 'Piyano & Melodi',
    badge: 'Klasik',
    description: 'Do, Mi, Sol, Tiz Do gibi saf ve armonik piyano notaları.',
    iconName: 'music',
    accentBg: 'bg-purple-950/40',
    borderColor: 'border-purple-500/40'
  },
  drums: {
    id: 'drums',
    name: 'Bateri & Ritim Kiti',
    badge: 'Perküzyon',
    description: 'Kick (Bas), Trampet (Snare), Hi-Hat (Zil), Tom ve Alkış sesleri.',
    iconName: 'drum',
    accentBg: 'bg-rose-950/40',
    borderColor: 'border-rose-500/40'
  },
  retro_arcade: {
    id: 'retro_arcade',
    name: '8-Bit Retro Atari',
    badge: 'Nostaljik',
    description: 'Lazer, Zıplama, Altın Çıngırtısı ve Güç Alma efektleri.',
    iconName: 'gamepad',
    accentBg: 'bg-cyan-950/40',
    borderColor: 'border-cyan-500/40'
  },
  nature_chimes: {
    id: 'nature_chimes',
    name: 'Doğa & Kristal Çan',
    badge: 'Ortam',
    description: 'Su damlası, rüzgar çanı, kristal kadeh ve kuş cıvıltısı.',
    iconName: 'sparkles',
    accentBg: 'bg-emerald-950/40',
    borderColor: 'border-emerald-500/40'
  }
};

export interface SequencePad {
  id: number;
  name: string;
  key: string;
  note: string;
  color: string;
  activeColor: string;
  border: string;
  soundLabel: string;
}

// Sequence pads definitions by palette and pad count (4 or 6)
export const SEQUENCE_PAD_SETS: Record<SequenceSoundPalette, { 4: SequencePad[]; 6: SequencePad[] }> = {
  piano: {
    4: [
      { id: 0, name: '1. Ped (Sol): Do (C4)', key: '1', note: 'Do', color: 'bg-rose-500', activeColor: 'bg-rose-300 ring-4 ring-rose-300 shadow-rose-500/80 shadow-2xl scale-105', border: 'border-rose-400', soundLabel: 'Do Notası' },
      { id: 1, name: '2. Ped (Orta-Sol): Mi (E4)', key: '2', note: 'Mi', color: 'bg-blue-500', activeColor: 'bg-blue-300 ring-4 ring-blue-300 shadow-blue-500/80 shadow-2xl scale-105', border: 'border-blue-400', soundLabel: 'Mi Notası' },
      { id: 2, name: '3. Ped (Orta-Sağ): Sol (G4)', key: '3', note: 'Sol', color: 'bg-emerald-500', activeColor: 'bg-emerald-300 ring-4 ring-emerald-300 shadow-emerald-500/80 shadow-2xl scale-105', border: 'border-emerald-400', soundLabel: 'Sol Notası' },
      { id: 3, name: '4. Ped (Sağ): Tiz Do (C5)', key: '4', note: 'Tiz Do', color: 'bg-amber-400', activeColor: 'bg-amber-200 ring-4 ring-amber-200 shadow-amber-400/80 shadow-2xl scale-105', border: 'border-amber-300', soundLabel: 'Tiz Do Notası' }
    ],
    6: [
      { id: 0, name: '1. Ped: Kalın Do', key: '1', note: 'Do', color: 'bg-rose-500', activeColor: 'bg-rose-300 ring-4 ring-rose-300 scale-105', border: 'border-rose-400', soundLabel: 'Do' },
      { id: 1, name: '2. Ped: Re', key: '2', note: 'Re', color: 'bg-orange-500', activeColor: 'bg-orange-300 ring-4 ring-orange-300 scale-105', border: 'border-orange-400', soundLabel: 'Re' },
      { id: 2, name: '3. Ped: Mi', key: '3', note: 'Mi', color: 'bg-amber-400', activeColor: 'bg-amber-200 ring-4 ring-amber-200 scale-105', border: 'border-amber-300', soundLabel: 'Mi' },
      { id: 3, name: '4. Ped: Fa', key: '4', note: 'Fa', color: 'bg-emerald-500', activeColor: 'bg-emerald-300 ring-4 ring-emerald-300 scale-105', border: 'border-emerald-400', soundLabel: 'Fa' },
      { id: 4, name: '5. Ped: Sol', key: '5', note: 'Sol', color: 'bg-blue-500', activeColor: 'bg-blue-300 ring-4 ring-blue-300 scale-105', border: 'border-blue-400', soundLabel: 'Sol' },
      { id: 5, name: '6. Ped: Tiz Do', key: '6', note: 'Tiz Do', color: 'bg-purple-500', activeColor: 'bg-purple-300 ring-4 ring-purple-300 scale-105', border: 'border-purple-400', soundLabel: 'Tiz Do' }
    ]
  },
  drums: {
    4: [
      { id: 0, name: '1. Ped (Sol): Kick (Bas Davul)', key: '1', note: 'Kick', color: 'bg-rose-600', activeColor: 'bg-rose-300 ring-4 ring-rose-300 scale-105', border: 'border-rose-400', soundLabel: 'Kick Bas Davul' },
      { id: 1, name: '2. Ped (Orta-Sol): Snare (Trampet)', key: '2', note: 'Snare', color: 'bg-amber-500', activeColor: 'bg-amber-200 ring-4 ring-amber-200 scale-105', border: 'border-amber-400', soundLabel: 'Snare Trampet' },
      { id: 2, name: '3. Ped (Orta-Sağ): Hi-Hat (Zil)', key: '3', note: 'Hi-Hat', color: 'bg-cyan-500', activeColor: 'bg-cyan-300 ring-4 ring-cyan-300 scale-105', border: 'border-cyan-400', soundLabel: 'Hi-Hat Zil' },
      { id: 3, name: '4. Ped (Sağ): Tom Davul', key: '4', note: 'Tom', color: 'bg-indigo-500', activeColor: 'bg-indigo-300 ring-4 ring-indigo-300 scale-105', border: 'border-indigo-400', soundLabel: 'Tom Davul' }
    ],
    6: [
      { id: 0, name: '1. Ped: Kick (Bas)', key: '1', note: 'Kick', color: 'bg-rose-600', activeColor: 'bg-rose-300 ring-4 scale-105', border: 'border-rose-400', soundLabel: 'Kick' },
      { id: 1, name: '2. Ped: Snare (Trampet)', key: '2', note: 'Snare', color: 'bg-amber-500', activeColor: 'bg-amber-200 ring-4 scale-105', border: 'border-amber-400', soundLabel: 'Snare' },
      { id: 2, name: '3. Ped: Hi-Hat (Zil)', key: '3', note: 'Hi-Hat', color: 'bg-cyan-500', activeColor: 'bg-cyan-300 ring-4 scale-105', border: 'border-cyan-400', soundLabel: 'Hi-Hat' },
      { id: 3, name: '4. Ped: Tom Davul', key: '4', note: 'Tom', color: 'bg-indigo-500', activeColor: 'bg-indigo-300 ring-4 scale-105', border: 'border-indigo-400', soundLabel: 'Tom' },
      { id: 4, name: '5. Ped: Alkış (Clap)', key: '5', note: 'Clap', color: 'bg-fuchsia-500', activeColor: 'bg-fuchsia-300 ring-4 scale-105', border: 'border-fuchsia-400', soundLabel: 'Alkış' },
      { id: 5, name: '6. Ped: Zil Patlaması (Crash)', key: '6', note: 'Crash', color: 'bg-emerald-500', activeColor: 'bg-emerald-300 ring-4 scale-105', border: 'border-emerald-400', soundLabel: 'Crash' }
    ]
  },
  retro_arcade: {
    4: [
      { id: 0, name: '1. Ped (Sol): 8-Bit Zıplama', key: '1', note: 'Jump', color: 'bg-emerald-500', activeColor: 'bg-emerald-300 ring-4 ring-emerald-300 scale-105', border: 'border-emerald-400', soundLabel: 'Zıplama Sesi' },
      { id: 1, name: '2. Ped (Orta-Sol): Lazer Bip', key: '2', note: 'Laser', color: 'bg-rose-500', activeColor: 'bg-rose-300 ring-4 ring-rose-300 scale-105', border: 'border-rose-400', soundLabel: 'Lazer Sesi' },
      { id: 2, name: '3. Ped (Orta-Sağ): Altın / Coin', key: '3', note: 'Coin', color: 'bg-amber-400', activeColor: 'bg-amber-200 ring-4 ring-amber-200 scale-105', border: 'border-amber-300', soundLabel: 'Altın Sesi' },
      { id: 3, name: '4. Ped (Sağ): Güç Alma (Power-Up)', key: '4', note: 'Power', color: 'bg-purple-500', activeColor: 'bg-purple-300 ring-4 ring-purple-300 scale-105', border: 'border-purple-400', soundLabel: 'Güç Alma Sesi' }
    ],
    6: [
      { id: 0, name: '1. Ped: Zıplama', key: '1', note: 'Jump', color: 'bg-emerald-500', activeColor: 'bg-emerald-300 ring-4 scale-105', border: 'border-emerald-400', soundLabel: 'Zıplama' },
      { id: 1, name: '2. Ped: Lazer', key: '2', note: 'Laser', color: 'bg-rose-500', activeColor: 'bg-rose-300 ring-4 scale-105', border: 'border-rose-400', soundLabel: 'Lazer' },
      { id: 2, name: '3. Ped: Coin', key: '3', note: 'Coin', color: 'bg-amber-400', activeColor: 'bg-amber-200 ring-4 scale-105', border: 'border-amber-300', soundLabel: 'Coin' },
      { id: 3, name: '4. Ped: Power-Up', key: '4', note: 'Power', color: 'bg-purple-500', activeColor: 'bg-purple-300 ring-4 scale-105', border: 'border-purple-400', soundLabel: 'Power-Up' },
      { id: 4, name: '5. Ped: Warp Işınlanma', key: '5', note: 'Warp', color: 'bg-blue-500', activeColor: 'bg-blue-300 ring-4 scale-105', border: 'border-blue-400', soundLabel: 'Warp' },
      { id: 5, name: '6. Ped: 1-Up Ekstra Can', key: '6', note: '1-Up', color: 'bg-lime-400', activeColor: 'bg-lime-200 ring-4 scale-105', border: 'border-lime-300', soundLabel: '1-Up' }
    ]
  },
  nature_chimes: {
    4: [
      { id: 0, name: '1. Ped (Sol): Su Damlası', key: '1', note: 'Damla', color: 'bg-sky-500', activeColor: 'bg-sky-300 ring-4 ring-sky-300 scale-105', border: 'border-sky-400', soundLabel: 'Su Damlası' },
      { id: 1, name: '2. Ped (Orta-Sol): Rüzgar Çanı', key: '2', note: 'Çan', color: 'bg-teal-500', activeColor: 'bg-teal-300 ring-4 ring-teal-300 scale-105', border: 'border-teal-400', soundLabel: 'Rüzgar Çanı' },
      { id: 2, name: '3. Ped (Orta-Sağ): Kristal Kadeh', key: '3', note: 'Kristal', color: 'bg-violet-500', activeColor: 'bg-violet-300 ring-4 ring-violet-300 scale-105', border: 'border-violet-400', soundLabel: 'Kristal Çınlama' },
      { id: 3, name: '4. Ped (Sağ): Ahşap Blok', key: '4', note: 'Ahşap', color: 'bg-amber-600', activeColor: 'bg-amber-300 ring-4 ring-amber-300 scale-105', border: 'border-amber-500', soundLabel: 'Ahşap Tokmak' }
    ],
    6: [
      { id: 0, name: '1. Ped: Su Damlası', key: '1', note: 'Damla', color: 'bg-sky-500', activeColor: 'bg-sky-300 ring-4 scale-105', border: 'border-sky-400', soundLabel: 'Su Damlası' },
      { id: 1, name: '2. Ped: Rüzgar Çanı', key: '2', note: 'Çan', color: 'bg-teal-500', activeColor: 'bg-teal-300 ring-4 scale-105', border: 'border-teal-400', soundLabel: 'Rüzgar Çanı' },
      { id: 2, name: '3. Ped: Kristal', key: '3', note: 'Kristal', color: 'bg-violet-500', activeColor: 'bg-violet-300 ring-4 scale-105', border: 'border-violet-400', soundLabel: 'Kristal' },
      { id: 3, name: '4. Ped: Ahşap Blok', key: '4', note: 'Ahşap', color: 'bg-amber-600', activeColor: 'bg-amber-300 ring-4 scale-105', border: 'border-amber-500', soundLabel: 'Ahşap' },
      { id: 4, name: '5. Ped: Kuş Cıvıltısı', key: '5', note: 'Kuş', color: 'bg-lime-500', activeColor: 'bg-lime-300 ring-4 scale-105', border: 'border-lime-400', soundLabel: 'Kuş' },
      { id: 5, name: '6. Ped: Gök Gürültüsü', key: '6', note: 'Gök', color: 'bg-indigo-600', activeColor: 'bg-indigo-300 ring-4 scale-105', border: 'border-indigo-400', soundLabel: 'Gök Gürültüsü' }
    ]
  }
};

// Fallback legacy sequence pads
export const SEQUENCE_PADS = SEQUENCE_PAD_SETS.piano[4];
