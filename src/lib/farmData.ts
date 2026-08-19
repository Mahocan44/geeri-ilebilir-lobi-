import { FarmSeason, FarmWeather, CropType, FarmCropInfo, MarketPrices, FarmPlot } from '../types';

export const CROPS_CATALOG: Record<CropType, FarmCropInfo> = {
  bugday: {
    type: 'bugday',
    name: 'Buğday',
    seedCost: 8,
    baseSellPrice: 18,
    growthTurns: 1, // Ekildikten sonra tur bitiminde olgunlaşır (1 tur büyüme)
    bestSeason: 'sonbahar',
    soundName: 'wheat'
  },
  misir: {
    type: 'misir',
    name: 'Mısır',
    seedCost: 15,
    baseSellPrice: 35,
    growthTurns: 2, // 2 tur boyunca sulanıp büyütülmesi gerekir
    bestSeason: 'yaz',
    soundName: 'corn'
  },
  cilek: {
    type: 'cilek',
    name: 'Çilek',
    seedCost: 22,
    baseSellPrice: 55,
    growthTurns: 2, // 2 tur boyunca sulanıp büyütülmesi gerekir
    bestSeason: 'ilkbahar',
    soundName: 'strawberry'
  },
  balkabagi: {
    type: 'balkabagi',
    name: 'Balkabağı',
    seedCost: 35,
    baseSellPrice: 90,
    growthTurns: 3, // 3 tur boyunca sulanıp büyütülmesi gerekir
    bestSeason: 'sonbahar',
    soundName: 'pumpkin'
  }
};

export const ANIMAL_INFO = {
  tavuk: {
    name: 'Tavuk',
    cost: 40,
    produceItem: 'yumurta' as const,
    produceName: 'Taze Yumurta',
    baseSellPrice: 12,
    description: 'Her tur 1 adet taze yumurta üretir.'
  },
  koyun: {
    name: 'Koyun',
    cost: 80,
    produceItem: 'yun' as const,
    produceName: 'Koyun Yünü',
    baseSellPrice: 28,
    description: 'Her tur 1 balya kaliteli yün üretir.'
  },
  inek: {
    name: 'Süt İneği',
    cost: 130,
    produceItem: 'sut' as const,
    produceName: 'Kovayla Süt',
    baseSellPrice: 48,
    description: 'Her tur 1 kova taze süt üretir.'
  }
};

export const UPGRADES_INFO = {
  dog: {
    name: 'Sadık Çoban Köpeği',
    cost: 55,
    description: 'Gece gelen kurt ve tilki saldırılarını %100 engeller, hayvanlarını korur.'
  },
  scarecrow: {
    name: 'Korkuluk',
    cost: 35,
    description: 'Kargaların ve haşerelerin tarladaki ekinleri yemesini önler.'
  },
  fertilizer: {
    name: 'Organik Gübre Torbası',
    cost: 10,
    description: 'Tarlaya atıldığında ekinin büyüme hızını 1 tur hızlandırır ve verimi artırır.'
  }
};

export function getSeasonName(season: FarmSeason): string {
  switch (season) {
    case 'ilkbahar': return 'İlkbahar (Yeşerme)';
    case 'yaz': return 'Yaz (Güneş & Hasat)';
    case 'sonbahar': return 'Sonbahar (Bereket)';
    case 'kis': return 'Kış (Zorlu Şartlar)';
  }
}

export function getWeatherName(weather: FarmWeather): string {
  switch (weather) {
    case 'gunesli': return 'Güneşli ve Açık';
    case 'yagmurlu': return 'Ilık Yağmurlu (Tarlalar otomatik sulanır!)';
    case 'kuraklik': return 'Aşırı Kuraklık (Ekstra sulama gerekir)';
    case 'firtina': return 'Fırtına (Korumasız tarlalara dikkat)';
    case 'bereket': return 'Bereketli Toprak Havası (Çift Ürün Verimi!)';
  }
}

export function calculateBaseMarketPrices(season: FarmSeason): MarketPrices {
  // Mevsimlere göre pazar dalgalanması
  let bugdayMul = 1.0;
  let misirMul = 1.0;
  let cilekMul = 1.0;
  let kabakMul = 1.0;
  let sutMul = 1.0;
  let yunMul = 1.0;
  let yumurtaMul = 1.0;

  if (season === 'ilkbahar') {
    cilekMul = 1.35; // İlkbaharda çilek değerli
    yumurtaMul = 1.25;
  } else if (season === 'yaz') {
    misirMul = 1.3;
    bugdayMul = 1.15;
  } else if (season === 'sonbahar') {
    kabakMul = 1.4;
    bugdayMul = 1.25;
  } else if (season === 'kis') {
    sutMul = 1.45; // Kışın süt ve yün aşırı pahalı
    yunMul = 1.5;
    cilekMul = 1.5;
  }

  // Hafif rastgele ±%10 oynama
  const rnd = (val: number, mul: number) => Math.round(val * mul * (0.9 + Math.random() * 0.2));

  return {
    bugday: Math.max(10, rnd(CROPS_CATALOG.bugday.baseSellPrice, bugdayMul)),
    misir: Math.max(18, rnd(CROPS_CATALOG.misir.baseSellPrice, misirMul)),
    cilek: Math.max(30, rnd(CROPS_CATALOG.cilek.baseSellPrice, cilekMul)),
    balkabagi: Math.max(50, rnd(CROPS_CATALOG.balkabagi.baseSellPrice, kabakMul)),
    yumurta: Math.max(8, rnd(ANIMAL_INFO.tavuk.baseSellPrice, yumurtaMul)),
    yun: Math.max(18, rnd(ANIMAL_INFO.koyun.baseSellPrice, yunMul)),
    sut: Math.max(30, rnd(ANIMAL_INFO.inek.baseSellPrice, sutMul))
  };
}

export function createInitialFarmPlots(): FarmPlot[] {
  return [
    { id: 'plot-1', crop: null, stage: 0, isWatered: false, isFertilized: false, isHarvestReady: false, plantedTurn: 0 },
    { id: 'plot-2', crop: null, stage: 0, isWatered: false, isFertilized: false, isHarvestReady: false, plantedTurn: 0 },
    { id: 'plot-3', crop: null, stage: 0, isWatered: false, isFertilized: false, isHarvestReady: false, plantedTurn: 0 },
    { id: 'plot-4', crop: null, stage: 0, isWatered: false, isFertilized: false, isHarvestReady: false, plantedTurn: 0 }
  ];
}
