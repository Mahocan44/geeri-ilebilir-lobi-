import { KingdomCard } from '../types';

// Starter deck definition (Each player starts with 10 cards: 7 Gold Coins, 2 Royal Recruits, 1 Herbal Salve)
export function createStartingDeck(): KingdomCard[] {
  const cards: KingdomCard[] = [
    // 7x Gold Coin (+1 Gold)
    ...Array.from({ length: 7 }).map((_, i) => ({
      id: `starter-coin-${i}-${Math.random().toString(36).substring(7)}`,
      name: 'Altın Sikke',
      faction: 'tarafsiz' as const,
      kind: 'birlik' as const,
      cost: 0,
      gold: 1,
      attack: 0,
      heal: 0,
      description: '+1 Altın sağlar.'
    })),
    // 2x Royal Recruit (+1 Attack)
    ...Array.from({ length: 2 }).map((_, i) => ({
      id: `starter-recruit-${i}-${Math.random().toString(36).substring(7)}`,
      name: 'Acemi Asker',
      faction: 'kraliyet' as const,
      kind: 'birlik' as const,
      cost: 0,
      gold: 0,
      attack: 1,
      heal: 0,
      description: '+1 Saldırı gücü verir.'
    })),
    // 1x Herbal Salve (+2 Heal)
    {
      id: `starter-salve-${Math.random().toString(36).substring(7)}`,
      name: 'Şifalı Merhem',
      faction: 'tarafsiz' as const,
      kind: 'buyu' as const,
      cost: 0,
      gold: 0,
      attack: 0,
      heal: 2,
      description: '+2 Can yeniler.'
    }
  ];

  return shuffleCards(cards);
}

export function shuffleCards<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Master Market Card Catalog
export const KINGDOM_MARKET_CATALOG: Omit<KingdomCard, 'id'>[] = [
  // Kraliyet (Royal) - Yüksek saldırı, kalkan ve şövalyeler
  {
    name: 'Kraliyet Muhafızı',
    faction: 'kraliyet',
    kind: 'birlik',
    cost: 2,
    gold: 0,
    attack: 3,
    heal: 1,
    description: '+3 Saldırı ve +1 Can kazandırır.',
    flavorText: 'Kralın sancağı altında asla geri adım atmaz.'
  },
  {
    name: 'Gözetleme Kulesi',
    faction: 'kraliyet',
    kind: 'yapi',
    cost: 3,
    gold: 1,
    attack: 0,
    heal: 0,
    defense: 4,
    isOutpost: true,
    description: 'Muhafız Kalesi (4 Can). Her tur +1 Altın verir. Rakipler önce bu kuleyi yıkmalıdır.',
    flavorText: 'Surların üzerindeki keskin gözler.'
  },
  {
    name: 'Ağır Süvari',
    faction: 'kraliyet',
    kind: 'birlik',
    cost: 5,
    gold: 0,
    attack: 6,
    heal: 2,
    description: '+6 Saldırı ve +2 Can kazandırır.',
    flavorText: 'Düşman saflarını yaran zırhlı atlılar.'
  },
  {
    name: 'Kraliyet Kalesi',
    faction: 'kraliyet',
    kind: 'yapi',
    cost: 6,
    gold: 2,
    attack: 2,
    heal: 2,
    defense: 6,
    isOutpost: true,
    description: 'Büyük Kale (6 Can). Her tur +2 Altın, +2 Saldırı ve +2 Can verir. Muhafız görevi görür.',
    flavorText: 'Aşılamaz taş duvarlar ve kralın tahtı.'
  },

  // Büyücüler (Mages) - Kart çekme, ekstra güç ve büyü hasarı
  {
    name: 'Çırak Büyücü',
    faction: 'buyuculer',
    kind: 'birlik',
    cost: 2,
    gold: 1,
    attack: 1,
    heal: 0,
    drawCards: 1,
    description: '+1 Altın, +1 Saldırı ve desteden 1 kart çek.',
    flavorText: 'Parşömenlerde gizli kadim güç.'
  },
  {
    name: 'Ateş Topu Büyüsü',
    faction: 'buyuculer',
    kind: 'buyu',
    cost: 3,
    gold: 0,
    attack: 4,
    heal: 0,
    description: '+4 Büyülü Saldırı gücü sağlar. Yüksek alev patlamasıyla kuleleri eritir.',
    flavorText: 'Gökyüzünden inen alev yağmuru.'
  },
  {
    name: 'Büyücü Kulesi',
    faction: 'buyuculer',
    kind: 'yapi',
    cost: 4,
    gold: 1,
    attack: 0,
    heal: 0,
    defense: 4,
    drawCards: 1,
    isOutpost: true,
    description: 'Büyülü Yapı (4 Can). Her tur +1 Altın ve desteden 1 ekstra kart çektirir. Muhafız Kulesidir.',
    flavorText: 'Yıldızları ve geleceği okuyan kule.'
  },
  {
    name: 'Kadim Başbüyücü',
    faction: 'buyuculer',
    kind: 'birlik',
    cost: 6,
    gold: 2,
    attack: 5,
    heal: 3,
    drawCards: 2,
    description: '+2 Altın, +5 Saldırı, +3 Can ve desteden 2 kart çek.',
    flavorText: 'Zamanı ve elementleri büken usta büyücü.'
  },
  {
    name: 'Simyacı Kazanı',
    faction: 'buyuculer',
    kind: 'birlik',
    cost: 2,
    gold: 2,
    attack: 0,
    heal: 2,
    description: '+2 Altın ve +2 Can yeniler.',
    flavorText: 'Madenleri altına ve şifaya dönüştürür.'
  },

  // Haydutlar (Rogues) - Yüksek altın üretimi, hırsızlık ve hızlı saldırılar
  {
    name: 'Gölge Hırsızı',
    faction: 'haydutlar',
    kind: 'birlik',
    cost: 1,
    gold: 2,
    attack: 1,
    heal: 0,
    description: '+2 Altın ve +1 Saldırı sağlar.',
    flavorText: 'Karanlıkta fısıldayan hançer.'
  },
  {
    name: 'Tüccar Kervanı',
    faction: 'haydutlar',
    kind: 'birlik',
    cost: 3,
    gold: 3,
    attack: 1,
    heal: 1,
    description: '+3 Altın, +1 Saldırı ve +1 Can verir.',
    flavorText: 'İpek yolundan gelen zengin ganimetler.'
  },
  {
    name: 'Haydut İni',
    faction: 'haydutlar',
    kind: 'yapi',
    cost: 4,
    gold: 2,
    attack: 2,
    heal: 0,
    defense: 4,
    isOutpost: true,
    description: 'Gizli Sığınak (4 Can). Her tur +2 Altın ve +2 Saldırı üretir. Muhafız Kulesidir.',
    flavorText: 'Ormanın derinliklerindeki çete karargahı.'
  },
  {
    name: 'Suikastçı Birliği',
    faction: 'haydutlar',
    kind: 'birlik',
    cost: 5,
    gold: 1,
    attack: 6,
    heal: 0,
    description: '+1 Altın ve +6 Keskin Saldırı gücü sağlar. Yüksek hasarıyla düşman savunmasını çökertir.',
    flavorText: 'Hedefini asla ıskalamayan gölge savaşçıları.'
  },

  // Canavarlar & Ejderhalar (Monsters) - Devasa hasar ve can çalma
  {
    name: 'Orman Kurtları',
    faction: 'canavarlar',
    kind: 'birlik',
    cost: 2,
    gold: 0,
    attack: 3,
    heal: 0,
    description: '+3 Yırtıcı Saldırı sağlar.',
    flavorText: 'Dolunayda avlanan yırtıcı sürü.'
  },
  {
    name: 'Dağ Trolü',
    faction: 'canavarlar',
    kind: 'birlik',
    cost: 4,
    gold: 0,
    attack: 5,
    heal: 2,
    description: '+5 Saldırı ve derisini yenileyerek +2 Can sağlar.',
    flavorText: 'Taşlaşmış derisiyle devasa bir güç.'
  },
  {
    name: 'Ejderha Sığınağı',
    faction: 'canavarlar',
    kind: 'yapi',
    cost: 5,
    gold: 0,
    attack: 3,
    heal: 1,
    defense: 5,
    isOutpost: true,
    description: 'Ejderha Yuvası (5 Can). Her tur +3 Saldırı ve +1 Can verir. Muhafız Kulesidir.',
    flavorText: 'Volkanik kayalara oyulmuş alev yuvası.'
  },
  {
    name: 'Kızıl Ejderha',
    faction: 'canavarlar',
    kind: 'birlik',
    cost: 7,
    gold: 0,
    attack: 8,
    heal: 4,
    drawCards: 1,
    description: '+8 Yıkıcı Saldırı, +4 Can ve 1 ekstra kart çek.',
    flavorText: 'Kanatlarıyla gökyüzünü karartan efsanevi alev.'
  }
];

export function createMarketDeck(copiesMultiplier: number = 3): KingdomCard[] {
  const deck: KingdomCard[] = [];
  KINGDOM_MARKET_CATALOG.forEach(item => {
    const baseCopies = item.cost <= 3 ? 3 : item.cost <= 5 ? 2 : 1;
    const copies = baseCopies * copiesMultiplier;
    for (let c = 0; c < copies; c++) {
      deck.push({
        ...item,
        id: `market-${item.name.toLowerCase().replace(/[\s()]/g, '-')}-${c}-${Math.random().toString(36).substring(7)}`
      });
    }
  });

  return shuffleCards(deck);
}
