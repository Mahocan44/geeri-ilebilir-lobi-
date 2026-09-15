import { CaseScenario } from '../../types/karanlikMasaTypes';

export const CASE_21_MASLAK_OTOMOTIV: CaseScenario = {
  id: 'vaka_21_maslak_otomotiv',
  caseNumber: 21,
  title: 'Vaka 21: Maslak Otomotiv Fuarında Prototip Cinayeti',
  subtitle: 'Elektrikli Süper Araba Garajında Batarya Sabotajı',
  difficulty: 'hard',
  category: 'cyber_crime',
  estimatedMinutes: 25,
  briefing: 'Maslak Fuar Merkezi\'nin kapalı test garajında, yerli elektrikli süper spor otomobil prototipinin baş batarya tasarımcısı Mühendis Arda Yurtsever aracın lityum batarya hücresinden çıkan yüksek voltajlı ark patlaması sonucu kömürleşmiş halde bulundu. Bataryanın BMS (Yönetim Sistemi) yazılımının kasten aşırı voltaj yüklemesiyle patlatıldığı anlaşıldı. 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Gece, 03:00',
  incidentLocation: 'Maslak Expo Center Yeraltı Özel Test Pisti, Sarıyer / İstanbul',
  victim: {
    name: 'Arda Yurtsever',
    age: 36,
    occupation: 'Baş Elektrik-Elektronik Mühendisi & Batarya Tasarımcısı',
    causeOfDeath: '800V yüksek gerilim elektrik arkı ve termal patlama şoku',
    foundCondition: 'Prototip aracın açık motor kaputu önünde yerde, elinde erimiş multimetre cihazıyla bulundu.',
    background: 'Devrim niteliğindeki 1200 km menzilli katı hal batarya patentini yabancı otomotiv devine satmayı reddetmişti.'
  },
  locations: [
    {
      id: 'loc_maslak_expo_garage',
      name: 'Prototip Araç Test Pisti ve Garaj',
      description: 'Karbon fiber gövdeli süper araç, yanmış batarya hücresi, erimiş test kabloları.',
      clueIds: ['clue_manipulated_bms_chip', 'clue_melted_multimeter']
    },
    {
      id: 'loc_maslak_telemetry_office',
      name: 'Telemetri ve Yazılım Kontrol Odası',
      description: 'Dizüstü bilgisayarlar, CAN-Bus analiz cihazları ve çöp kutusundaki harici flash bellek.',
      clueIds: ['clue_canbus_overclock_script', 'clue_foreign_bribe_contract']
    },
    {
      id: 'loc_maslak_security_turnstile',
      name: 'Garaj VIP Personel Turnikesi',
      description: 'Kart okuyuculu manyetik turnike ve otopark bariyer logları.',
      clueIds: ['clue_turnstile_rfid_log']
    }
  ],
  clues: [
    {
      id: 'clue_manipulated_bms_chip',
      name: 'Yazılımı Hacklenmiş BMS Batarya Çipi',
      shortDescription: 'Bataryanın aşırı ısınma korumasını devre dışı bırakan manipüle edilmiş mikroçip.',
      detailedDescription: '800 voltajı doğrudan açık hatta vererek patlamaya neden olan kötü amaçlı kod içeren çip.',
      locationId: 'loc_maslak_expo_garage',
      searchActionName: 'Çipi devreden lehim sökücüyle çıkar',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Firmware Hex Kodu ve Yükleyici İmza Taraması.',
          actionLabel: 'Siber Tersine Mühendislik'
        }
      ],
      labAnalysisReport: 'SİBER ŞUBE: Kötü amaçlı yazılım Baş Yazılım Mühendisi Serkan Acar\'ın GitHub lisanslı özel anahtarıyla imzalanmış.',
      unlocksDialogueIds: ['dial_serkan_bms']
    },
    {
      id: 'clue_melted_multimeter',
      name: 'Erimiş Dijital Multimetre',
      shortDescription: 'Kurbanın elinde tuttuğu, ark patlamasıyla metal gövdesi erimiş cihaz.',
      detailedDescription: 'Cihazın problarında şüphelinin ters bağladığı kısa devre köprüsü tespit edildi.',
      locationId: 'loc_maslak_expo_garage',
      searchActionName: 'Multimetreyi delil poşetine koy',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kısa Devre ve Kablo İncelemesi.',
          actionLabel: 'Kriminal Kablo Analizi'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Problara takılan kısa devre köprüsü Serkan Acar\'ın masasında bulunan tel ile birebir eşleşti.',
      unlocksDialogueIds: ['dial_serkan_multimeter']
    },
    {
      id: 'clue_canbus_overclock_script',
      name: 'CAN-Bus Aşırı Voltaj Komut Dosyası',
      shortDescription: 'Kontrol odasındaki dizüstü bilgisayardan silinmeye çalışılan Python saldırı scripti.',
      detailedDescription: 'Gece 02:58\'de bataryaya tetikleme komutu gönderen yazılım.',
      locationId: 'loc_maslak_telemetry_office',
      searchActionName: 'Silinen dosyaları siber adli araçla kurtar',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Veri Tabanı Log Kurtarma.',
          actionLabel: 'Veri Kurtarma'
        }
      ],
      labAnalysisReport: 'DİJİTAL BULGU: Komut dosyası Serkan Acar\'ın kullanıcı adıyla sisteme yüklenmiştir.',
      unlocksDialogueIds: ['dial_serkan_script']
    },
    {
      id: 'clue_foreign_bribe_contract',
      name: '5 Milyon Euroluk Gizli Transfer Anlaşması',
      shortDescription: 'Çöp kutusuna atılmış yabancı rakip firmayla imzalanan gizli patent transfer sözleşmesi.',
      detailedDescription: 'Arda ölürse batarya patentinin Serkan Acar üzerinden yabancı şirkete devrini içeren belge.',
      locationId: 'loc_maslak_telemetry_office',
      searchActionName: 'Belgeyi incele',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'İmza ve Şirket Kaydı Doğrulaması.',
          actionLabel: 'Grafoloji İncelemesi'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Sözleşmedeki ıslak imza Serkan Acar\'a aittir.',
      unlocksDialogueIds: ['dial_serkan_bribe']
    },
    {
      id: 'clue_turnstile_rfid_log',
      name: 'Gece 02:50 Turnike Giriş Kaydı',
      shortDescription: 'Maslak garaj kapısındaki RFID kart okuma logları.',
      detailedDescription: 'Serkan Acar\'ın cinayetten 10 dakika önce garaja girdiğini belgeleyen turnike kaydı.',
      locationId: 'loc_maslak_security_turnstile',
      searchActionName: 'RFID loglarını indir',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Zaman ve Kart ID Eşleme.',
          actionLabel: 'Kart Log Analizi'
        }
      ],
      labAnalysisReport: 'DİJİTAL RAPOR: Serkan Acar 02:50\'de garaja girmiş ve 03:05\'te hızla çıkmıştır.',
      unlocksDialogueIds: ['dial_serkan_turnstile']
    }
  ],
  suspects: [
    {
      id: 'suspect_serkan',
      name: 'Serkan Acar',
      title: 'Yazılım ve Telemetri Başmühendisi',
      age: 35,
      relationToVictim: 'Arda\'nın patent ortağı ve yazılım şefi.',
      bio: 'Yabancı otomotiv devinden aldığı 5 milyon euro rüşvetle batarya patentini satmak isteyen, Arda\'yı yazılımla öldüren hırslı bir mühendis.',
      initialAlibi: 'Gece Maslak\'taki evimde uyuyordum.',
      psychologicalTraits: 'Soğukkanlı, siber kanıtların iz bırakmayacağını düşünen ama imza ve GitHub kodu çıkınca teslim olan biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Arda inat etti! 5 milyon euroluk teklifi reddetti, patentin milli kalacağını söyledi. O ölmeseydi satamazdım! BMS yazılımını değiştirdim, kaputu açtığında 800V ark patladı! İtiraf ediyorum!',
      dialogueOptions: [
        {
          id: 'dial_serkan_turnstile',
          label: 'Turnike loglarında cinayet anında garaja giriş yaptığınız kayıtlı.',
          tone: 'factual',
          stressDelta: 15,
          requiresClueId: 'clue_turnstile_rfid_log',
          response: 'Unuttuğum flash belleği almak için uğramıştım!'
        },
        {
          id: 'dial_serkan_bms',
          label: 'Patlamayı tetikleyen BMS kodu sizin özel GitHub anahtarınızla imzalanmış.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_manipulated_bms_chip',
          response: 'Anahtarımı birisi çalmış olabilir!'
        },
        {
          id: 'dial_serkan_bribe',
          label: 'Yabancı firmayla yaptığınız 5 milyon euroluk patent devir sözleşmesindeki ıslak imzanız çıktı!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_foreign_bribe_contract',
          response: 'Yeter! Hayatımın fırsatıydı o para! İtiraf ediyorum!'
        }
      ]
    },
    {
      id: 'suspect_derya_bms',
      name: 'Derya Sarp',
      title: 'Batarya Donanım ve Mekanik Tasarım Şefi',
      age: 32,
      relationToVictim: 'Arda Yurtsever\'in yardımcısı ve batarya hücre mühendisi.',
      bio: 'Bataryanın fiziksel montajını yapan, termal aşırı yükleme arızasını ilk fark eden uzman.',
      initialAlibi: 'Tasarım ofisinde aerodinamik simülasyonları çalıştırıyordu.',
      psychologicalTraits: 'Titiz, meslektaşı Arda\'nın ölümüne derinden üzülen donanımcı.',
      initialStress: 20,
      breakingPoint: 85,
      confessionText: 'Arda Bey bataryada bir yazılım tuhaflığı olduğunu söyledi ve Serkan\'ın kodlarını incelemeye gitti!',
      dialogueOptions: [
        {
          id: 'dial_derya_hardware',
          label: 'Batarya hücresinde önceden bir arıza var mıydı?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Fiziksel hücreler kusursuzdu, patlama tamamen yazılımsal aşırı voltaj yüklemesi yüzünden oldu.'
        }
      ]
    },
    {
      id: 'suspect_kemal_garaj',
      name: 'Kemal Usta',
      title: 'Prototip Garajı Baş Teknisyeni',
      age: 51,
      relationToVictim: 'Test araçlarının mekanik bakımını yapan atölye şefi.',
      bio: 'Gece garajdaki elektrik ark patlamasını ve dumanı ilk görüp yangın tüpüyle koşan personel.',
      initialAlibi: 'Garajın yedek parça deposunda envanter sayımı yapıyordu.',
      psychologicalTraits: 'Dobra, tecrübeli, Serkan\'ın gece garaja gizlice girdiğini gören görgü tanığı.',
      initialStress: 25,
      breakingPoint: 80,
      confessionText: 'Serkan Bey 02:50\'de telaşla girdi, kaputa bir kablo bağlayıp kontrol odasına koştu!',
      dialogueOptions: [
        {
          id: 'dial_kemal_saw_serkan',
          label: 'Patlamadan hemen önce garajda kimi gördünüz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Serkan Bey\'i gördüm. Elinde laptop vardı ve koşarak çıktı.'
        }
      ]
    },
    {
      id: 'suspect_hans_alman',
      name: 'Hans Becker',
      title: 'Yabancı Otomotiv Grubu Yatırım Direktörü',
      age: 48,
      relationToVictim: 'Batarya patentini satın almak için Türkiye\'ye gelen heyet başkanı.',
      bio: '5 milyon euroluk teklifi sunan ancak Arda\'dan sert ret cevabı alan Alman otomotiv yöneticisi.',
      initialAlibi: 'Maslak\'taki 5 yıldızlı otelinde uyuyordu.',
      psychologicalTraits: 'Resmi, kurumsal konuşan, rüşvet sözleşmesi sorulunca avukatını çağıran biri.',
      initialStress: 30,
      breakingPoint: 90,
      confessionText: 'Biz patentin lisansını almak istedik. Serkan Acar bize patentin tek yetkilisinin kendisi olacağını söyledi!',
      dialogueOptions: [
        {
          id: 'dial_hans_contract',
          label: 'Serkan Acar ile imzaladığınız gizli sözleşmenin amacı neydi?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Ticari bir ön protokoldü, cinayetle hiçbir alakamız yoktur.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_maslak_patent',
      category: 'patent_enstitusu',
      categoryLabel: 'Türk Patent ve Marka Kurumu Kaydı',
      title: 'Katı Hal Batarya Patenti Ortaklık Kaydı',
      searchKeywords: ['maslak', 'arda yurtsever', 'serkan acar', 'batarya'],
      summary: 'Patent hakları Arda Yurtsever ve Serkan Acar adına yarı yarıya tescillidir.',
      content: 'PATENT ENSTİTÜSÜ:\nOrtaklardan birinin ölümü halinde tüm ticari devir yetkisi hayatta kalan ortağa geçmektedir.',
      clueConnectionIds: ['clue_foreign_bribe_contract']
    }
  ],
  motives: [
    {
      id: 'motive_patent_bribe_greed',
      label: '5 Milyon Euroluk Batarya Patentini Yabancı Şirkete Satmak İçin Ortağı Öldürmek',
      isCorrect: true,
      description: 'Serkan Acar\'ın milli batarya patentini yabancı devlete satıp zengin olmak için Arda\'yı öldürmesi.'
    },
    {
      id: 'motive_test_accident',
      label: 'Laboratuvar Test Kazası',
      isCorrect: false,
      description: 'Kaza süsü verilmiş siber cinayettir.'
    }
  ],
  weapons: [
    {
      id: 'weapon_bms_electric_arc',
      label: 'Yazılımla Hacklenmiş 800V BMS Lityum Ark Patlaması',
      isCorrect: true,
      description: 'BMS çipine uzaktan gönderilen komutla yüksek voltajın kaputa verilerek kurbanın elektriğe çarpılması.'
    },
    {
      id: 'weapon_fire_extinguisher',
      label: 'Yangın Tüpü ile Başa Darbe',
      isCorrect: false,
      description: 'Yangın tüpü darbesi saptanmamıştır.'
    }
  ],
  variations: [
    {
      variantId: 'v21_var_ev_sabotage',
      variantLabel: 'Gerçek 1: Yazılımcının Batarya Tuzağı (Klasik)',
      culpritId: 'suspect_serkan',
      weaponId: 'weapon_bms_electric_arc',
      motiveId: 'motive_patent_bribe_greed',
      keyEvidenceClueIds: ['clue_manipulated_bms_chip', 'clue_foreign_bribe_contract', 'clue_turnstile_rfid_log'],
      keyLabResultIds: ['clue_manipulated_bms_chip', 'clue_canbus_overclock_script'],
      keyArchiveIds: ['rec_maslak_patent'],
      conclusionSuccess: 'TEBRİKLER! Maslak Otomotiv Fuarı cinayeti çözüldü! Hacklenen BMS çipindeki dijital imza ve 5 milyon euroluk sözleşmeyle Başmühendis Serkan Acar yakalandı!',
      conclusionPartial: 'Katil bulundu ancak deliller eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_serkan',
  correctWeaponId: 'weapon_bms_electric_arc',
  correctMotiveId: 'motive_patent_bribe_greed',
  conclusionSuccess: 'TEBRİKLER! Maslak Otomotiv Fuarı cinayeti çözüldü! Hacklenen BMS çipindeki dijital imza ve 5 milyon euroluk sözleşmeyle Başmühendis Serkan Acar yakalandı!',
  conclusionPartial: 'Katil bulundu ancak deliller eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_22_FENER_PATRIKHANE: CaseScenario = {
  id: 'vaka_22_fener_patrikhane',
  caseNumber: 22,
  title: 'Vaka 22: Fener Patrikhanesi Sokağında Antika İncil Cinayeti',
  subtitle: 'Tarihi Kütüphanede Parşömen Tozu ve Zehirli Kitap Sayfası',
  difficulty: 'hard',
  category: 'poison',
  estimatedMinutes: 24,
  briefing: 'Fener Rum Patrikhanesi\'nin hemen arkasındaki tarihi ahşap kütüphanede, el yazması uzmanı ve paleograf Dr. Kostas Manolis masasında yüzüstü yığılmış halde bulundu. Önünde duran 10. yüzyıla ait altın varaklı Yunanca el yazması İncil\'in sayfalarının kenarlarına temasla zehirleyen ölümcül baldıran otu (koniin) tozu sürüldüğü tespit edildi. 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Akşam, 19:30',
  incidentLocation: 'Fener Kütüphane ve Arşiv Konağı, Fatih / İstanbul',
  victim: {
    name: 'Dr. Kostas Manolis',
    age: 63,
    occupation: 'Paleograf & Antik El Yazması Restoratörü',
    causeOfDeath: 'Koniin (baldıran otu alkoloidi) zehirlenmesine bağlı solunum felci',
    foundCondition: 'Kütüphane okuma masasında, parmakları sararmış ve büyüteci yere düşmüş vaziyette bulundu.',
    background: 'Patrikhane arşivinden çalınan ve gizli bir tapınak hazinesinin yerini anlatan el yazmasının orijinalliğini inceliyordu.'
  },
  locations: [
    {
      id: 'loc_patriarchate_library',
      name: 'Tarihi Arşiv ve El Yazması Odası',
      description: 'Eski meşe kitaplıklar, deri cilt kokusu, açık duran zehirli İncil ve kırık büyüteç.',
      clueIds: ['clue_poisoned_bible_pages', 'clue_magnifying_glass_fingerprint']
    },
    {
      id: 'loc_restoration_lab',
      name: 'Kitap Ciltleme ve Restorasyon Atölyesi',
      description: 'Kemik tutkalı kapları, parşömen presi ve gizli bölmedeki zehir şişesi.',
      clueIds: ['clue_coniine_powder_vial', 'clue_parchment_knife']
    },
    {
      id: 'loc_fener_slopes_street',
      name: 'Fener Kırmızı Mektep Yokuşu',
      description: 'Tarihi Arnavut kaldırımı sokak. Yağmur oluğuna atılmış altın varaklı yaprak.',
      clueIds: ['clue_torn_gold_leaf_page']
    }
  ],
  clues: [
    {
      id: 'clue_poisoned_bible_pages',
      name: 'Zehirli Parşömen Sayfa Uçları',
      shortDescription: 'Sayfa çevrilirken parmak ıslatıldığında kana karışan Koniin zehri tozu.',
      detailedDescription: 'Sayfa kenarlarına özel bir reçineyle sürülmüş ölümcül baldıran otu ekstresi.',
      locationId: 'loc_patriarchate_library',
      searchActionName: 'Sayfa kenarından mikroskobik toz örneği al',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Alkaloid Spektrometrisi.',
          actionLabel: 'Toksikolojik Kromatografi'
        }
      ],
      labAnalysisReport: 'TOKSİKOLOJİ RAPORU: Sayfalarda yüksek yoğunlukta saf Koniin saptandı. Zehir restoratör Yorgo Petridis\'in laboratuvarında hazırlanmış.',
      unlocksDialogueIds: ['dial_yorgo_poison']
    },
    {
      id: 'clue_coniine_powder_vial',
      name: 'Baldıran Otu Ekstresi Cam Şişesi',
      shortDescription: 'Restorasyon odasındaki presin altında gizlenmiş damlalıklı şişe.',
      detailedDescription: 'Şişenin gövdesinde Yorgo Petridis\'in parmak izi ve kurbanın kan grubu örneği var.',
      locationId: 'loc_restoration_lab',
      searchActionName: 'Şişeyi dikkatle alıp parmak izi tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Cam Yüzey Parmak İzi Analizi.',
          actionLabel: 'AFIS Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Şişede Yorgo Petridis\'in sağ el baş ve işaret parmak izleri tespit edildi.',
      unlocksDialogueIds: ['dial_yorgo_bottle']
    },
    {
      id: 'clue_torn_gold_leaf_page',
      name: 'Yırtılmış Hazine Koordinat Sayfası',
      shortDescription: 'Yokuştaki yağmur oluğunda bulunan altın varaklı Yunanca el yazması sayfa.',
      detailedDescription: 'İncil\'den yırtılan ve Ayasofya altındaki gizli mahzenin haritasını içeren sayfa.',
      locationId: 'loc_fener_slopes_street',
      searchActionName: 'Sayfayı topla ve incele',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Parşömen ve Mürekkep Tarihlendirme.',
          actionLabel: 'Paleografi Analizi'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Sayfadaki yırtılma izi Yorgo\'nun cımbızıyla uyuşuyor ve üzerinde Yorgo\'nun DNA\'sı bulundu.',
      unlocksDialogueIds: ['dial_yorgo_page']
    },
    {
      id: 'clue_magnifying_glass_fingerprint',
      name: 'Kurbanın Kırık Büyüteci',
      shortDescription: 'Masanın altına düşmüş pirinç saplı büyüteç.',
      detailedDescription: 'Sapında kurbanın ve katilin el izleri katmanı bulunan büyüteç.',
      locationId: 'loc_patriarchate_library',
      searchActionName: 'Büyüteci incele',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Pirinç Yüzey Parmak İzi Kaldırma.',
          actionLabel: 'Parmak İzi Taraması'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Büyüteçte Yorgo Petridis\'in izi bulundu.',
      unlocksDialogueIds: ['dial_yorgo_glass']
    },
    {
      id: 'clue_parchment_knife',
      name: 'Fildişi Saplı Parşömen Bıçağı',
      shortDescription: 'Sayfaları kesmekte kullanılan ince restorasyon neşteri.',
      detailedDescription: 'Üzerinde Koniin zehir tozu ve parşömen lifleri kalıntısı var.',
      locationId: 'loc_restoration_lab',
      searchActionName: 'Bıçağı adli emanete al',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Doku ve Zehir Taraması.',
          actionLabel: 'DNA ve Zehir Analizi'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Bıçak sapındaki ter DNA\'sı Yorgo Petridis ile eşleşmektedir.',
      unlocksDialogueIds: ['dial_yorgo_knife']
    }
  ],
  suspects: [
    {
      id: 'suspect_yorgo',
      name: 'Yorgo Petridis',
      title: 'Kıdemli Kitap Restoratörü & Antikacı',
      age: 49,
      relationToVictim: 'Kostas Hoca\'nın İncil\'i teslim ettiği kütüphane restoratörü.',
      bio: 'El yazması İncil\'deki paha biçilmez haritayı Atina\'daki kaçakçılara satmak isteyen, Kostas hocayı zehirleyen hırslı bir uzman.',
      initialAlibi: 'O saatte Balat sahilinde kilise korosundaydım.',
      psychologicalTraits: 'Kurnaz, antikacı bilgisine güvenen ama zehir şişesindeki parmak izi ve yırtık sayfadaki DNA çıkınca çöken biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Kostas sayfayı müzeye teslim edecekti! O harita 10 milyon euro ediyordu! Sayfaların kenarına baldıran zehri sürdüm. Kostas parmağını ıslatıp sayfayı çevirdiğinde zehirlendi! Haritayı alıp kaçtım!',
      dialogueOptions: [
        {
          id: 'dial_yorgo_poison',
          label: 'Kitap sayfalarındaki Koniin zehri restorasyon atölyenizdeki şişeyle aynı çıktı.',
          tone: 'factual',
          stressDelta: 20,
          requiresClueId: 'clue_poisoned_bible_pages',
          response: 'O kimyasalları eski kitap böceklerini öldürmek için kullanıyorum!'
        },
        {
          id: 'dial_yorgo_bottle',
          label: 'Zehir şişesinde parmak iziniz tespit edildi.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_coniine_powder_vial',
          response: 'Şişe benim evet ama kitaba ben sürmedim!'
        },
        {
          id: 'dial_yorgo_page',
          label: 'Yağmur oluğuna düşürdüğünüz altın varaklı harita sayfasında DNA\'nız bulundu!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_torn_gold_leaf_page',
          response: 'Tamam yeter! O harita bir servetti... Şeytana uydum!'
        }
      ]
    },
    {
      id: 'suspect_eleni_arsiv',
      name: 'Eleni Vafiadis',
      title: 'Patrikhane Arşiv ve Kütüphane Sorumlusu',
      age: 42,
      relationToVictim: 'Kostas Hoca\'nın araştırma asistanı ve kütüphane anahtar sorumlusu.',
      bio: 'Eski eserlerin korunması konusunda son derece titiz olan ancak kütüphaneye izinsiz girenleri polise bildiren görevli.',
      initialAlibi: 'Patrikhane idari ofisinde kataloglama yapıyordu.',
      psychologicalTraits: 'Dindar, sakin, hocasının zehirlenmesine derin üzüntü duyan bir araştırmacı.',
      initialStress: 20,
      breakingPoint: 85,
      confessionText: 'Yorgo\'nun dün akşam laboratuvarda gizlice şişelerle uğraştığını ve İncil\'e dokunduğunu görmüştüm!',
      dialogueOptions: [
        {
          id: 'dial_eleni_yorgo',
          label: 'İncil\'e en son kim dokunmuştu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Yorgo restorasyon bahanesiyle eseri saat 18:00\'de atölyesine götürmüştü.'
        }
      ]
    },
    {
      id: 'suspect_nikos_sahaf',
      name: 'Nikos Maniatis',
      title: 'Balat Antika ve Eski Kitap Eksperi',
      age: 56,
      relationToVictim: 'Kostas Hoca ile Bizans metinleri üzerine ortak makaleler yazan sahaf.',
      bio: 'Fener ve Balat\'ta antika kitap dükkanı olan, İncil\'in değerini ilk tespit eden uzmanlardan biri.',
      initialAlibi: 'Balat\'taki dükkanında müşteri ağırlıyordu.',
      psychologicalTraits: 'Bilge, konuşkan, cinayetle ilgisi olmayan kadim bir sahaf.',
      initialStress: 25,
      breakingPoint: 80,
      confessionText: 'Kostas bana eserdeki gizli haritadan bahsetmişti. Birilerinin bu harita için kan dökeceğinden korkuyordu!',
      dialogueOptions: [
        {
          id: 'dial_nikos_map',
          label: 'Haritanın değerinden kimler haberdardı?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Sadece Kostas Hoca, ben ve restorasyonu yapan Yorgo biliyorduk.'
        }
      ]
    },
    {
      id: 'suspect_dimitris_koleksiyon',
      name: 'Dimitris Kalfas',
      title: 'Uluslararası Tarihi Eser Müzayedecisi',
      age: 50,
      relationToVictim: 'Yorgo ile irtibat kurup el yazmasını satın almak isteyen aracı.',
      bio: 'Yunanistan ve İtalya\'daki zengin koleksiyonculara kaçak Bizans eseri temin eden şüpheli aracı.',
      initialAlibi: 'Karaköy\'deki butik otelinde konaklıyordu.',
      psychologicalTraits: 'Soğuk, diplomatik pasaportunu öne süren ama para transferi sorulunca tedirgin olan biri.',
      initialStress: 30,
      breakingPoint: 90,
      confessionText: 'Yorgo bana eşsiz bir harita bulduğunu söyledi. Ben sadece aracıyım, kimseyi zehirlemedim!',
      dialogueOptions: [
        {
          id: 'dial_dimitris_money',
          label: 'Yorgo Petridis ile yaptığınız telefon görüşmelerinin konusu neydi?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Eski bir haritanın satış fiyatını konuşuyorduk, cinayetten haberim yoktu.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_fener_manuscript',
      category: 'adli_tarih',
      categoryLabel: 'Vakıf El Yazması Arşiv Kaydı',
      title: '10. Yüzyıl Kodeks Bizans İncili Dosyası',
      searchKeywords: ['fener', 'kostas manolis', 'yorgo petridis', 'incil'],
      summary: 'Kayıp İncil\'in paha biçilemez tarihi değeri ve içindeki gizli şifreler kayıt altındadır.',
      content: 'KÜLTÜR VARLIKLARI RAPORU:\nEserde yer alan haritanın tarihi eser kaçakçıları tarafından arandığı bildirilmiştir.',
      clueConnectionIds: ['clue_torn_gold_leaf_page']
    }
  ],
  motives: [
    {
      id: 'motive_ancient_map_theft',
      label: 'İncil\'deki 10 Milyon Euroluk Tarihi Hazine Haritasını Çalmak',
      isCorrect: true,
      description: 'Yorgo Petridis\'in İncil\'deki harita sayfasını çalıp yurt dışı müzayedecilere satmak istemesi.'
    },
    {
      id: 'motive_theological_dispute',
      label: 'Teolojik ve Dini İhtilaf',
      isCorrect: false,
      description: 'Dini ihtilaf yoktur.'
    }
  ],
  weapons: [
    {
      id: 'weapon_coniine_book_poison',
      label: 'Kitap Sayfalarına Sürülen Koniin (Baldıran Otu Zehri)',
      isCorrect: true,
      description: 'Sayfa çevrilirken ağız ve deri yoluyla alınan Koniin zehriyle kurbanın solunum felcine uğratılması.'
    },
    {
      id: 'weapon_strangle_ribbon',
      label: 'İpek Kitap Ayracı ile Boğma',
      isCorrect: false,
      description: 'Boğulma izi yoktur.'
    }
  ],
  variations: [
    {
      variantId: 'v22_var_poisoned_manuscript',
      variantLabel: 'Gerçek 1: Restoratörün Zehirli Kitabı (Klasik)',
      culpritId: 'suspect_yorgo',
      weaponId: 'weapon_coniine_book_poison',
      motiveId: 'motive_ancient_map_theft',
      keyEvidenceClueIds: ['clue_poisoned_bible_pages', 'clue_coniine_powder_vial', 'clue_torn_gold_leaf_page'],
      keyLabResultIds: ['clue_poisoned_bible_pages', 'clue_coniine_powder_vial'],
      keyArchiveIds: ['rec_fener_manuscript'],
      conclusionSuccess: 'TEBRİKLER! Fener Patrikhanesi kütüphane cinayeti çözüldü! Zehir şişesindeki parmak izi ve harita sayfasındaki DNA ile restoratör Yorgo Petridis yakalandı!',
      conclusionPartial: 'Katil bulundu ancak deliller eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_yorgo',
  correctWeaponId: 'weapon_coniine_book_poison',
  correctMotiveId: 'motive_ancient_map_theft',
  conclusionSuccess: 'TEBRİKLER! Fener Patrikhanesi kütüphane cinayeti çözüldü! Zehir şişesindeki parmak izi ve harita sayfasındaki DNA ile restoratör Yorgo Petridis yakalandı!',
  conclusionPartial: 'Katil bulundu ancak deliller eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_23_POLONEZKOY_OTEL: CaseScenario = {
  id: 'vaka_23_polonezkoy_otel',
  caseNumber: 23,
  title: 'Vaka 23: Polonezköy Butik Otelinde Kar Fırtınası Gizemi',
  subtitle: 'Yolları Kapanan Dağ Otelinde Zehirli Sıcak Şarap',
  difficulty: 'hard',
  category: 'poison',
  estimatedMinutes: 24,
  briefing: 'Şiddetli kar fırtınası nedeniyle şehirden tamamen izole olan Polonezköy\'deki tarihi ahşap butik otelde, zengin miras avukatı Teoman Sayar şöminenin karşısında içtiği sıcak şaraba karıştırılan Striknin zehriyle kasılmalar içinde hayatını kaybetti. Otelin telefon ve elektrik hatları kesilmiş, kurbanın çantasındaki vasiyetname ortadan kaybolmuştur. 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Gece, 23:15',
  incidentLocation: 'Polonezköy Koru Butik Oteli Şömineli VIP Salonu, Beykoz / İstanbul',
  victim: {
    name: 'Teoman Sayar',
    age: 56,
    occupation: 'Miras ve Aile Hukuku Kıdemli Avukatı',
    causeOfDeath: 'Striknin alkaloidi zehirlenmesine bağlı tetanik kasılma ve solunum asfiksisi',
    foundCondition: 'Şömine önündeki deri berjer koltukta sırtüstü gerilmiş kaslarla, elinden düşmüş bakır kadeh ve ağzında köpükle bulundu.',
    background: '100 milyon dolarlık sanayi imparatorluğunun mirasçıları arasındaki vasiyeti onaylamak için otelde toplanmıştı.'
  },
  locations: [
    {
      id: 'loc_fireplace_lounge',
      name: 'Şömineli VIP Salon ve Bar',
      description: 'Yanan dev şömine, bakır sıcak şarap güğümü, devrilmiş kadeh ve şömine külü içindeki yanık kağıt.',
      clueIds: ['clue_strychnine_copper_goblet', 'clue_burnt_will_ashes']
    },
    {
      id: 'loc_hotel_kitchen_pantry',
      name: 'Otel Mutfağı ve Kiler',
      description: 'Baharat kavanozları, tarçın çubukları ve dolaba gizlenmiş Striknin fare zehiri kutusu.',
      clueIds: ['clue_strychnine_pest_can', 'clue_cut_phone_wire']
    },
    {
      id: 'loc_hotel_snowy_porch',
      name: 'Karlı Otel Verandası ve Araba Parkı',
      description: '1 metre karla kaplı bahçe. Kar üzerinde kurbanın evrak çantasının kilit tokası.',
      clueIds: ['clue_briefcase_buckle_snow']
    }
  ],
  clues: [
    {
      id: 'clue_strychnine_copper_goblet',
      name: 'Zehirli Bakır Sıcak Şarap Kadehi',
      shortDescription: 'Dibinde acı baharat ve Striknin tozu kalıntısı olan bakır kadeh.',
      detailedDescription: 'Kadehin sapında içkiyi hazırlayan kişinin parmak izleri.',
      locationId: 'loc_fireplace_lounge',
      searchActionName: 'Kadehteki sıvıyı tüpe al',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Toksikoloji Spektrometrisi: Sıvıdaki kimyasal zehri tara.',
          actionLabel: 'Toksin Analizini Yap'
        }
      ],
      labAnalysisReport: 'TOKSİKOLOJİ: Kadehte saf Striknin tespit edildi. Zehir otel müdürü ve mirasçı ortağı Erhan Ertekin\'in hazırladığı şaraba karıştırılmış.',
      unlocksDialogueIds: ['dial_erhan_wine']
    },
    {
      id: 'clue_strychnine_pest_can',
      name: 'Striknin İçeren Eski Haşere İlacı Kutusu',
      shortDescription: 'Mutfak kilerinde un çuvalının arkasına saklanmış metal kutu.',
      detailedDescription: 'Üzerinde Erhan Ertekin\'in sağ el ayası izi bulunan zehir kutusu.',
      locationId: 'loc_hotel_kitchen_pantry',
      searchActionName: 'Kutuyu topla ve parmak izi tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Metal Kutudan Parmak İzi Geliştirme.',
          actionLabel: 'AFIS Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Zehir kutusunda Erhan Ertekin\'in parmak izi tespit edildi.',
      unlocksDialogueIds: ['dial_erhan_can']
    },
    {
      id: 'clue_burnt_will_ashes',
      name: 'Şöminede Kısmen Yanmış Vasiyetname',
      shortDescription: 'Şömine külleri arasından kurtarılan mühürlü vasiyet parçası.',
      detailedDescription: 'Erhan Ertekin\'in tüm mirastan men edildiğini belirten resmi vasiyet maddesi.',
      locationId: 'loc_fireplace_lounge',
      searchActionName: 'Külleri dikkatle topla ve lamine et',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kızılötesi Belge Deşifresi.',
          actionLabel: 'Belge Kurtarma'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Vasiyette Teoman Bey\'in onaylayacağı yeni maddeyle Erhan Ertekin miras dışı bırakılıyordu.',
      unlocksDialogueIds: ['dial_erhan_will']
    },
    {
      id: 'clue_briefcase_buckle_snow',
      name: 'Karlara Gömülmüş Evrak Çantası Parçası',
      shortDescription: 'Verandada karlar altında parçalanmış deri çanta kilidi.',
      detailedDescription: 'Üzerinde Erhan Ertekin\'in eldiven lifleri ve kurbanın kanı var.',
      locationId: 'loc_hotel_snowy_porch',
      searchActionName: 'Kilidi topla',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'DNA ve Kumaş Lif Taraması.',
          actionLabel: 'Kriminal Eşleştirme'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Kilit üzerindeki ter DNA\'sı Erhan Ertekin ile eşleşti.',
      unlocksDialogueIds: ['dial_erhan_buckle']
    },
    {
      id: 'clue_cut_phone_wire',
      name: 'Kerpetenle Kesilmiş Otel Telefon Hattı',
      shortDescription: 'Kilerin arkasından geçen ana telekom kablosunun kesik uçları.',
      detailedDescription: 'Dış dünyayla irtibatı ve acil yardımı kesmek için yapılan sabotaj.',
      locationId: 'loc_hotel_kitchen_pantry',
      searchActionName: 'Kabloyu incele',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Takım İzi İncelemesi.',
          actionLabel: 'Kerpeten İzi Analizi'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Kablo Erhan Ertekin\'in masasında bulunan kerpetenle kesilmiştir.',
      unlocksDialogueIds: ['dial_erhan_wire']
    }
  ],
  suspects: [
    {
      id: 'suspect_erhan',
      name: 'Erhan Ertekin',
      title: 'Butik Otel Sahibi & Mirasçı Adayı',
      age: 44,
      relationToVictim: 'Teoman Bey\'in miras dışı bıraktığını tebliğ etmeye geldiği üvey evlat.',
      bio: '100 milyon dolarlık mirastan men edildiğini öğrenince kar fırtınasını fırsat bilip avukatı zehirleyen ve vasiyetnameyi yakan açgözlü bir otelci.',
      initialAlibi: 'Gece kardan dolayı otelin kazan dairesini tamir ediyordum.',
      psychologicalTraits: 'Soğuk, fırtınanın polisin gelmesini engelleyeceğini sanan ama yanık vasiyet ve zehir kutusu çıkınca teslim olan biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Avukat bana mirastan tek kuruş alamayacağımı söyledi! Bütün hayatımı o şirkete vermiştim! Şarabına kilerdeki fare zehrini koydum. Can çekerken çantasındaki vasiyeti alıp şömineye attım! Beni affedin!',
      dialogueOptions: [
        {
          id: 'dial_erhan_will',
          label: 'Şömineden kurtarılan yanık vasiyetnamede mirastan çıkarıldığınız açıkça yazıyor.',
          tone: 'factual',
          stressDelta: 20,
          requiresClueId: 'clue_burnt_will_ashes',
          response: 'O vasiyeti ilk defa duyuyorum!'
        },
        {
          id: 'dial_erhan_can',
          label: 'Mutfaktaki Striknin kutusunda el ayası iziniz bulundu.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_strychnine_pest_can',
          response: 'Otelde fareler vardı, ilacı o yüzden almıştım!'
        },
        {
          id: 'dial_erhan_buckle',
          label: 'Karlar arasına gömdüğünüz evrak çantası kilidinde DNA\'nız tespit edildi!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_briefcase_buckle_snow',
          response: 'Yeter... 100 milyon dolarlık miras elimden gidiyordu! Evet ben yaptım!'
        }
      ]
    },
    {
      id: 'suspect_nilgun_ertekin',
      name: 'Nilgün Ertekin',
      title: 'Holding Hissedarı & Erhan\'ın Kız Kardeşi',
      age: 40,
      relationToVictim: 'Teoman Bey\'in vasiyet görüşmesi için otele çağırdığı asıl varis.',
      bio: 'Abisi Erhan ile yıllardır holding kontrolü için kavga eden, babasının mirasını tek başına alacağını düşünen iş kadını.',
      initialAlibi: 'Otel odasında telefon sinyali arayarak kızıyla konuşmaya çalışıyordu.',
      psychologicalTraits: 'Mesafeli, abisinin fevri hareketlerinden şüphelenen zengin bir mirasçı.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Erhan vasiyetin okunacağını duyunca çıldırdı. Teoman Bey\'e şarabı kendi elleriyle götürdü!',
      dialogueOptions: [
        {
          id: 'dial_nilgun_wine',
          label: 'Sıcak şarabı Teoman Bey\'e kim ikram etti?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Erhan bizzat mutfakta hazırladı ve kadehi Teoman Bey\'e uzattı.'
        }
      ]
    },
    {
      id: 'suspect_cemal_asci',
      name: 'Cemal Usta',
      title: 'Otel Baş Aşçısı',
      age: 53,
      relationToVictim: 'Şömine başındaki sıcak şarabın baharatlarını hazırlayan aşçı.',
      bio: 'Otel mutfağını yöneten, kilerdeki zehir kutusunu Erhan Bey\'in sakladığını gören çalışan.',
      initialAlibi: 'Mutfakta fırtına nedeniyle kapanan baca borularını temizliyordu.',
      psychologicalTraits: 'Korkmuş, zehirlenmenin mutfaktan çıkmasından dolayı paniğe kapılmış bir aşçı.',
      initialStress: 30,
      breakingPoint: 75,
      confessionText: 'Erhan Bey kilerdeki eski haşere kutusunu aldı, bana da şarabı yalnız hazırlayacağını söyleyip mutfaktan kovdu!',
      dialogueOptions: [
        {
          id: 'dial_cemal_kitchen',
          label: 'Mutfakta şarap hazırlanırken neredeydiniz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Erhan Bey beni dışarı çıkarttı, şaraba özel bir likör katacağını söyledi.'
        }
      ]
    },
    {
      id: 'suspect_selim_stajyer',
      name: 'Selim Koç',
      title: 'Maktulün Katibi & Hukuk Stajyeri',
      age: 26,
      relationToVictim: 'Avukat Teoman Bey\'in evrak çantasını taşıyan yardımcısı.',
      bio: 'Teoman Bey ile birlikte fırtınada otele gelen, vasiyetnamenin orijinal kopyalarını bilen genç avukat.',
      initialAlibi: 'Otel lobisindeki kütüphane köşesinde dava dosyalarını okuyordu.',
      psychologicalTraits: 'Genç, olaydan dehşete düşmüş, patronunun katilinin bulunmasını isteyen bir stajyer.',
      initialStress: 20,
      breakingPoint: 90,
      confessionText: 'Teoman Bey çantasında Erhan Bey\'i mirastan tamamen çıkaran imzalı vasiyeti taşıyordu!',
      dialogueOptions: [
        {
          id: 'dial_selim_briefcase',
          label: 'Avukatın çantasındaki vasiyetnamede ne yazıyordu?',
          tone: 'factual',
          stressDelta: 5,
          response: 'Erhan Bey\'in tüm payı holding vakfına devrediliyordu, bunu duyunca çok öfkelenmişti.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_polonez_will',
      category: 'noter_kayit',
      categoryLabel: 'Beykoz 4. Noterliği Vasiyetname Kaydı',
      title: 'Ertekin Holding Miras Taksimat Dosyası',
      searchKeywords: ['polonezkoy', 'teoman sayar', 'erhan ertekin', 'vasiyet'],
      summary: 'Erhan Ertekin\'in dolandırıcılık nedeniyle mirastan çıkarıldığı noter kaydında mevcuttur.',
      content: 'NOTER ARŞİV RAPORU:\nAvukat Teoman Sayar vasiyetname asıllarını onaylatmak için otele bizzat gitmiştir.',
      clueConnectionIds: ['clue_burnt_will_ashes']
    }
  ],
  motives: [
    {
      id: 'motive_inheritance_destruction',
      label: '100 Milyon Dolarlık Mirastan Men Edilmemek ve Vasiyeti Yok Etmek',
      isCorrect: true,
      description: 'Erhan Ertekin\'in kendisini miras dışı bırakan avukatı zehirleyip vasiyetnameyi şöminede yakması.'
    },
    {
      id: 'motive_hotel_bill_fight',
      label: 'Otel Faturası Tartışması',
      isCorrect: false,
      description: 'Basit fatura tartışması değildir.'
    }
  ],
  weapons: [
    {
      id: 'weapon_strychnine_mulled_wine',
      label: 'Sıcak Şaraba Karıştırılan Striknin Zehri',
      isCorrect: true,
      description: 'Kilerdeki fare zehrinden elde edilen saf Striknin ile kurbanın kasılarak öldürülmesi.'
    },
    {
      id: 'weapon_fireplace_poker',
      label: 'Şömine Maşası ile Vurma',
      isCorrect: false,
      description: 'Maşa darbesi saptanmamıştır.'
    }
  ],
  variations: [
    {
      variantId: 'v23_var_snowbound_poison',
      variantLabel: 'Gerçek 1: Otelcinin Miras Zehri (Klasik)',
      culpritId: 'suspect_erhan',
      weaponId: 'weapon_strychnine_mulled_wine',
      motiveId: 'motive_inheritance_destruction',
      keyEvidenceClueIds: ['clue_strychnine_copper_goblet', 'clue_strychnine_pest_can', 'clue_burnt_will_ashes'],
      keyLabResultIds: ['clue_strychnine_copper_goblet', 'clue_strychnine_pest_can'],
      keyArchiveIds: ['rec_polonez_will'],
      conclusionSuccess: 'TEBRİKLER! Polonezköy Oteli cinayeti aydınlatıldı! Zehir kutusundaki parmak izi ve şömineden kurtarılan vasiyetle Erhan Ertekin suçüstü yakalandı!',
      conclusionPartial: 'Katil bulundu ancak deliller eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_erhan',
  correctWeaponId: 'weapon_strychnine_mulled_wine',
  correctMotiveId: 'motive_inheritance_destruction',
  conclusionSuccess: 'TEBRİKLER! Polonezköy Oteli cinayeti aydınlatıldı! Zehir kutusundaki parmak izi ve şömineden kurtarılan vasiyetle Erhan Ertekin suçüstü yakalandı!',
  conclusionPartial: 'Katil bulundu ancak deliller eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_24_KIZ_KULESI: CaseScenario = {
  id: 'vaka_24_kiz_kulesi',
  caseNumber: 24,
  title: 'Vaka 24: Üsküdar Kız Kulesi Restorasyonunda Kayıp Taş Ustası',
  subtitle: 'Tarihi Fener Odasında Antika Mermer Blok Cinayeti',
  difficulty: 'hard',
  category: 'murder',
  estimatedMinutes: 24,
  briefing: 'Üsküdar açıklarındaki tarihi Kız Kulesi\'nin üst fener kubbesi restorasyonunda çalışan baş taş oyma ustası Harun Usta (Harun Demir), kulenin zeminindeki tarihi Bizans sarnıcı içinde kafatası mermer balyozuyla parçalanmış halde bulundu. Kulenin duvarından çıkarılan 12. yüzyıla ait altın kakmalı mermer kitabe kayıptır. 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Gece, 02:10',
  incidentLocation: 'Kız Kulesi Üst Fener Odası ve Zemin Sarnıcı, Üsküdar / İstanbul',
  victim: {
    name: 'Harun Demir (Harun Usta)',
    age: 58,
    occupation: 'Baş Taş Restorasyon Ustası & Heykeltıraş',
    causeOfDeath: 'Ağır çelik taşçı balyozuyla kafatasına çoklu darbe ve masif beyin kanaması',
    foundCondition: 'Kulenin sarnıç tabanındaki sığ deniz suyu içinde sırtüstü, başında derin ezilme yaralarıyla bulundu.',
    background: 'Restorasyon sırasında duvardan çıkan paha biçilmez Bizans kraliyet kitabesini yetkililere teslim etmek istiyordu.'
  },
  locations: [
    {
      id: 'loc_maiden_tower_lantern',
      name: 'Kız Kulesi En Üst Fener Odası',
      description: '360 derece Boğaz manzarası, duvardan sökülmüş mermer oyuğu, kan sıçramış iskele demiri.',
      clueIds: ['clue_stone_mason_hammer', 'clue_dislodged_marble_socket']
    },
    {
      id: 'loc_maiden_tower_cistern',
      name: 'Zemin Kat Tarihi Taş Sarnıç',
      description: 'Nemli tonozlar, sığ deniz suyu ve kurbanın düşürüldüğü taş basamaklar.',
      clueIds: ['clue_bloodstained_stone_steps', 'clue_diving_boot_tracks']
    },
    {
      id: 'loc_salacak_boat_dock',
      name: 'Salacak İskelesi Servis Teknesi',
      description: 'Kuleye malzeme taşıyan motorlu tekne. Ambarında brandaya sarılmış ağır mermer kitabe.',
      clueIds: ['clue_stolen_byzantine_marble']
    }
  ],
  clues: [
    {
      id: 'clue_stone_mason_hammer',
      name: 'Kanlı Çelik Taşçı Balyozu',
      shortDescription: 'Cinayet aleti olan, 5 kg ağırlığında ahşap saplı taş yontma balyozu.',
      detailedDescription: 'Kurbanın kafatasına vurulan darbeyi oluşturan ve sapında şüphelinin parmak izi olan balyoz.',
      locationId: 'loc_maiden_tower_lantern',
      searchActionName: 'Balyozu steril poşete al ve parmak izi ara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Ahşap Saptan Parmak İzi Geliştirme.',
          actionLabel: 'Ninhidrin Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Balyoz sapında Şantiye Kalfası Rıza Tan\'ın sağ el ayası izi saptandı.',
      unlocksDialogueIds: ['dial_riza_hammer']
    },
    {
      id: 'clue_stolen_byzantine_marble',
      name: 'Brandaya Sarılmış Bizans Mermer Kitabesi',
      shortDescription: 'Servis teknesi ambarına saklanmış altın kakmalı 12. yüzyıl mermer kitabe.',
      detailedDescription: 'Üzerinde Rıza Tan\'ın parmak izi ve kurbanın kan damlası bulunan tarihi eser.',
      locationId: 'loc_salacak_boat_dock',
      searchActionName: 'Kitabeyi incele',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Mermer Yüzey Parmak İzi Analizi.',
          actionLabel: 'AFIS Taraması'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Kitabe üzerindeki kan kurbana, parmak izi ise Rıza Tan\'a aittir.',
      unlocksDialogueIds: ['dial_riza_marble']
    },
    {
      id: 'clue_diving_boot_tracks',
      name: 'Sarnıç Basamağındaki Islak Çizme İzi',
      shortDescription: 'Deniz suyundan çıkan 43 numara kauçuk iş çizmesi taban deseni.',
      detailedDescription: 'Cesedi sarnıca atan katilin basamakta bıraktığı çamurlu iz.',
      locationId: 'loc_maiden_tower_cistern',
      searchActionName: 'İzin 3D kalıbını al',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'footstep_wood',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Taban Deseni Eşleştirmesi.',
          actionLabel: '3D Taban Analizi'
        }
      ],
      labAnalysisReport: 'ADLİ RAPOR: Taban deseni Rıza Tan\'ın ayağındaki çizmeyle birebir eşleşti.',
      unlocksDialogueIds: ['dial_riza_boots']
    },
    {
      id: 'clue_dislodged_marble_socket',
      name: 'Duvardaki Kırık Harç ve Murç İzi',
      shortDescription: 'Kitabenin söküldüğü duvarda bırakılan çelik murç izleri.',
      detailedDescription: 'Rıza Tan\'ın alet çantasındaki murç ucuyla eşleşen oyuk.',
      locationId: 'loc_maiden_tower_lantern',
      searchActionName: 'Harç örneğini analiz et',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Takım İzi Spektroskopisi.',
          actionLabel: 'Murç İzi Eşleme'
        }
      ],
      labAnalysisReport: 'KRİMİNAL BULGU: Duvardaki murç izleri Rıza Tan\'ın aletiyle %100 uyuşmaktadır.',
      unlocksDialogueIds: ['dial_riza_socket']
    },
    {
      id: 'clue_bloodstained_stone_steps',
      name: 'Sarnıç Merdivenlerindeki Kan İzi',
      shortDescription: 'Cesedin sürüklendiğini gösteren spiral merdivendeki kan damlaları.',
      detailedDescription: 'Kurbanın fener odasından sarnıca kadar taşındığını kanıtlayan biyolojik iz.',
      locationId: 'loc_maiden_tower_cistern',
      searchActionName: 'Kan örneğini topla',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kan DNA Taraması.',
          actionLabel: 'DNA PCR Testi'
        }
      ],
      labAnalysisReport: 'DNA RAPORU: Merdivendeki kan Harun Usta\'ya aittir.',
      unlocksDialogueIds: ['dial_riza_blood']
    }
  ],
  suspects: [
    {
      id: 'suspect_riza',
      name: 'Rıza Tan',
      title: 'Restorasyon Şantiye Kalfası',
      age: 39,
      relationToVictim: 'Harun Usta\'nın yanında çalışan şantiye kalfası.',
      bio: 'Duvardan çıkan Bizans kitabesini kaçakçılara 3 milyon liraya satmak isteyen, Harun Usta\'yı balyozla öldürüp sarnıca atan açgözlü bir işçi.',
      initialAlibi: 'Gece Salacak sahilinde servis teknesinde nöbetteydim.',
      psychologicalTraits: 'Sert, balyozdaki parmak izi ve teknedeki kitabe bulununca suçunu itiraf eden biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Harun Usta kitabeyi müzeye verecekti! Ben alıcıyı bulmuştum bile, 3 milyon lira vereceklerdi! Tartıştık, balyozla kafasına vurdum, sonra sarnıca attım cesedi! İtiraf ediyorum!',
      dialogueOptions: [
        {
          id: 'dial_riza_hammer',
          label: 'Balyozun sapında sizin el ayası iziniz tespit edildi.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_stone_mason_hammer',
          response: 'O balyoz şantiyenin ortak aleti!'
        },
        {
          id: 'dial_riza_marble',
          label: 'Servis teknesinde brandaya sarılı çalıntı Bizans kitabesi bulundu!',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_stolen_byzantine_marble',
          response: 'O mermeri oraya kim koydu bilmiyorum!'
        },
        {
          id: 'dial_riza_boots',
          label: 'Sarnıç basamağındaki çizme izi ayağınızdaki çizmeyle birebir eşleşti!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_diving_boot_tracks',
          response: 'Tamam teslim oluyorum! Şeytana uydum, para için yaptım!'
        }
      ]
    },
    {
      id: 'suspect_aylin_mimar',
      name: 'Aylin Gökmen',
      title: 'Restorasyon Saha Mimarı',
      age: 34,
      relationToVictim: 'Kız Kulesi restorasyon projesinin denetim mimarı.',
      bio: 'Kulenin mimari çizimlerini yapan ve duvardaki tarihi mermer oyuğunu ilk fark eden uzman.',
      initialAlibi: 'Üsküdar şantiye ofisinde proje çizimlerini revize ediyordu.',
      psychologicalTraits: 'Profesyonel, anıtların korunmasına kendini adamış dürüst bir mimar.',
      initialStress: 20,
      breakingPoint: 85,
      confessionText: 'Harun Usta bana duvarda Bizans kitabesi bulduğunu söyledi, sabah Anıtlar Kurulu\'na bildirecektik!',
      dialogueOptions: [
        {
          id: 'dial_aylin_socket',
          label: 'Duvardaki kitabenin söküldüğünü ne zaman fark ettiniz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Sabah kuleye çıktığımda fener odasındaki oyuk boştu ve yerde kan lekeleri vardı.'
        }
      ]
    },
    {
      id: 'suspect_kadir_kaptan',
      name: 'Kadir Reis',
      title: 'Kule Servis Motoru Kaptanı',
      age: 52,
      relationToVictim: 'Salacak ve Kız Kulesi arasında malzeme ve işçi taşıyan denizci.',
      bio: 'Gece servis teknesine Rıza\'nın ağır bir yük yüklediğini gören kaptan.',
      initialAlibi: 'Salacak rıhtımındaki kahvehanede çay içiyordu.',
      psychologicalTraits: 'Dobra, açık sözlü, teknede saklanan mermeri polise gösteren tanık.',
      initialStress: 25,
      breakingPoint: 80,
      confessionText: 'Rıza gece yarısı tekneye brandalı bir şey taşıdı, "İskele parçası" dedi. Meğer kitabiymiş!',
      dialogueOptions: [
        {
          id: 'dial_kadir_boat',
          label: 'Gece tekneye malzeme yükleyen kimdi?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Kalfa Rıza yükledi, nefes nefeseydi ve ellerinde toz vardı.'
        }
      ]
    },
    {
      id: 'suspect_vedat_kacakci',
      name: 'Vedat Çakıroğlu',
      title: 'Tarihi Eser Koleksiyoncusu & Alıcı',
      age: 47,
      relationToVictim: 'Rıza\'nın Bizans kitabesini satmak için anlaştığı yasa dışı koleksiyoncu.',
      bio: 'Tarihi mermerleri yurt dışındaki müzayedelere kaçıran karanlık bir antika tüccarı.',
      initialAlibi: 'Bağdat Caddesi\'ndeki galerisinde oturuyordu.',
      psychologicalTraits: 'Kurnaz, zengin, cinayetle doğrudan ilişkisi olmadığını savunan bir aracı.',
      initialStress: 30,
      breakingPoint: 90,
      confessionText: 'Rıza bana Kız Kulesi\'nden kraliyet kitabesi getireceğini söyledi, parasını hazırlamıştım ama adam öldürmesini istemedim!',
      dialogueOptions: [
        {
          id: 'dial_vedat_deal',
          label: 'Rıza Tan ile yaptığınız 3 milyon liralık anlaşmanın ayrıntıları nedir?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Kitabeyi bana teslim edecekti, cinayeti o kendi başına işlemiş!'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_maiden_tower_marble',
      category: 'adli_envanter',
      categoryLabel: 'Anıtlar Kurulu Restorasyon Raporu',
      title: 'Kız Kulesi Bizans Kitabesi Keşif Tutanağı',
      searchKeywords: ['kiz kulesi', 'harun demir', 'riza tan', 'kitabe'],
      summary: 'Duvardan çıkan kitabeyi Harun Demir tutanakla tescil ettirmek üzere kayıt altına almıştır.',
      content: 'KÜLTÜR BAKANLIĞI RAPORU:\nKitabenin paha biçilemez bir Bizans imparatorluk mührü taşıdığı saptanmıştır.',
      clueConnectionIds: ['clue_stolen_byzantine_marble']
    }
  ],
  motives: [
    {
      id: 'motive_ancient_marble_theft',
      label: 'Milyon Liralık Tarihi Bizans Mermer Kitabesini Gasp Edip Kaçırmak',
      isCorrect: true,
      description: 'Rıza Tan\'ın tarihi eseri satmak için Harun Usta\'yı öldürüp cesedini sarnıca atması.'
    },
    {
      id: 'motive_scaffolding_accident',
      label: 'İskeleden Düşme Kazası',
      isCorrect: false,
      description: 'Kaza değildir, taammüden cinayettir.'
    }
  ],
  weapons: [
    {
      id: 'weapon_stone_mason_hammer',
      label: '5 kg Çelik Taşçı Balyozu ile Başa Darbe',
      isCorrect: true,
      description: 'Taş yontma balyozu ile kafatasına arkadan vurularak parçalanması.'
    },
    {
      id: 'weapon_drowning_cistern',
      label: 'Sarnıç Suyunda Boğulma',
      isCorrect: false,
      description: 'Kurban sarnıca atılmadan önce balyozla öldürülmüştür.'
    }
  ],
  variations: [
    {
      variantId: 'v24_var_tower_mason_hammer',
      variantLabel: 'Gerçek 1: Kalfanın Kanlı Balyozu (Klasik)',
      culpritId: 'suspect_riza',
      weaponId: 'weapon_stone_mason_hammer',
      motiveId: 'motive_ancient_marble_theft',
      keyEvidenceClueIds: ['clue_stone_mason_hammer', 'clue_stolen_byzantine_marble', 'clue_diving_boot_tracks'],
      keyLabResultIds: ['clue_stone_mason_hammer', 'clue_stolen_byzantine_marble'],
      keyArchiveIds: ['rec_maiden_tower_marble'],
      conclusionSuccess: 'TEBRİKLER! Kız Kulesi cinayeti aydınlatıldı! Balyozdaki el izi ve teknede ele geçirilen Bizans kitabesiyle Kalfa Rıza Tan suçüstü yakalandı!',
      conclusionPartial: 'Katil bulundu ancak deliller eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_riza',
  correctWeaponId: 'weapon_stone_mason_hammer',
  correctMotiveId: 'motive_ancient_marble_theft',
  conclusionSuccess: 'TEBRİKLER! Kız Kulesi cinayeti aydınlatıldı! Balyozdaki el izi ve teknede ele geçirilen Bizans kitabesiyle Kalfa Rıza Tan suçüstü yakalandı!',
  conclusionPartial: 'Katil bulundu ancak deliller eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_25_CIHANGIR_SANAT: CaseScenario = {
  id: 'vaka_25_cihangir_sanat',
  caseNumber: 25,
  title: 'Vaka 25: Cihangir Sanat Galerisinde Sahte Tablo Skandalı',
  subtitle: 'Atölyede Tiner Yangını ve Zehirli Pigment Buharı',
  difficulty: 'hard',
  category: 'murder',
  estimatedMinutes: 24,
  briefing: 'Cihangir\'deki ünlü bir çağdaş sanat galerisinin bodrum katındaki resim restorasyon atölyesinde, tanınmış sanat eksperi ve tablo restoratörü Nazan Erbil boğazı fırça sapıyla delinmiş halde bulundu. Atölyedeki Osman Hamdi Bey replikası tablonun arkasındaki şantaj mektubu ve pigment tinerinde kurşun zehri saptandı. 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Gece, 22:00',
  incidentLocation: 'Sıraselviler Caddesi Sanat Galerisi Atölyesi, Cihangir / Beyoğlu',
  victim: {
    name: 'Nazan Erbil',
    age: 48,
    occupation: 'Baş Sanat Eksperi & Tablo Restoratörü',
    causeOfDeath: 'Sivri metal saplı yağlı boya spatulası ile karotis arter kesisi ve kan kaybı',
    foundCondition: 'Şövale önündeki boya lekeli ahşap zeminde yüzüstü, elinde yırtılmış ekspertiz sertifikasıyla bulundu.',
    background: 'Galerinin müzayedede 20 milyon liraya satmaya hazırlandığı tablonun sahte olduğunu ve galerici tarafından çizildiğini ortaya çıkarmıştı.'
  },
  locations: [
    {
      id: 'loc_art_studio_easel',
      name: 'Restorasyon Atölyesi ve Şövale Alanı',
      description: 'Boya kokusu, devrilmiş tiner kovası, şövaledeki sahte tablo ve kanlı metal spatula.',
      clueIds: ['clue_bloody_painting_spatula', 'clue_forged_certificate']
    },
    {
      id: 'loc_gallery_owners_office',
      name: 'Galeri Sahibinin VIP Ofisi',
      description: 'Antika masalar, kasa ve çöp kutusunda atılmış sahte pigment tüpleri.',
      clueIds: ['clue_fake_pigment_tubes', 'clue_blackmail_letter']
    },
    {
      id: 'loc_cihangir_back_street',
      name: 'Cihangir Merdivenli Arka Çıkış',
      description: 'Karaköy\'e inen merdivenler. Merdiven korkuluğunda kanlı tiner bezi.',
      clueIds: ['clue_bloody_thinner_rag']
    }
  ],
  clues: [
    {
      id: 'clue_bloody_painting_spatula',
      name: 'Kanlı Çelik Yağlı Boya Spatulası',
      shortDescription: 'Cinayet aleti olan, sapında şüphelinin parmak izi bulunan sivri uçlu spatula.',
      detailedDescription: 'Kurbanın boynuna saplanan spatuladaki parmak izi ve kan katmanı.',
      locationId: 'loc_art_studio_easel',
      searchActionName: 'Spatulayı delil poşetine al ve parmak izi tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Çelik Yüzeyden Parmak İzi Kaldırma.',
          actionLabel: 'Siyanoakrilat Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Spatula sapında Galeri Sahibi Berke Karahan\'ın sağ el izleri bulundu.',
      unlocksDialogueIds: ['dial_berke_spatula']
    },
    {
      id: 'clue_bloody_thinner_rag',
      name: 'Kan ve Tiner Lekeli Temizlik Bezi',
      shortDescription: 'Cihangir merdivenlerine atılmış keten bez parçası.',
      detailedDescription: 'Üzerinde Berke Karahan\'ın ter DNA\'sı ve kurbanın kanı olan bez.',
      locationId: 'loc_cihangir_back_street',
      searchActionName: 'Bezi topla',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'plastic_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'DNA PCR Taraması.',
          actionLabel: 'DNA Analizi'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Bez üzerindeki ter Berke Karahan ile tam eşleşti.',
      unlocksDialogueIds: ['dial_berke_rag']
    },
    {
      id: 'clue_forged_certificate',
      name: 'Yırtılmış Sahte Orijinallik Sertifikası',
      shortDescription: 'Kurbanın elinde tuttuğu sahte tablo ekspertiz raporu.',
      detailedDescription: 'Nazan Hanım\'ın "Bu tablo sahtedir!" yazarak imzalamayı reddettiği resmi belge.',
      locationId: 'loc_art_studio_easel',
      searchActionName: 'Belgeyi incele',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Grafoloji İncelemesi.',
          actionLabel: 'Belge Taraması'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Sertifikayı zorla imzalatmak isteyen kişi Berke Karahan\'dır.',
      unlocksDialogueIds: ['dial_berke_cert']
    },
    {
      id: 'clue_fake_pigment_tubes',
      name: 'Modern Sentetik Akrilik Pigment Tüpleri',
      shortDescription: '19. yüzyıl tablosunu taklit etmek için kullanılan çağdaş pigmentler.',
      detailedDescription: 'Üzerinde Berke Karahan\'ın parmak izi olan sahte boya tüpleri.',
      locationId: 'loc_gallery_owners_office',
      searchActionName: 'Boya tüplerini incele',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Pigment Spektroskopisi.',
          actionLabel: 'Spektrometre Analizi'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Boyalar 2024 üretimi akrilik olup tablodaki boyalarla birebir aynıdır.',
      unlocksDialogueIds: ['dial_berke_paint']
    },
    {
      id: 'clue_blackmail_letter',
      name: 'Müzayede Şantaj Mektubu',
      shortDescription: 'Ofis kasasında bulunan 20 milyon liralık müzayede dolandırıcılığı planı.',
      detailedDescription: 'Sahte tabloyu müzayedeye sokarak koleksiyoncuları dolandırma planının detayları.',
      locationId: 'loc_gallery_owners_office',
      searchActionName: 'Mektubu adli emanete al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'El Yazısı Doğrulaması.',
          actionLabel: 'Yazı Analizi'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Mektuptaki el yazısı Berke Karahan\'a aittir.',
      unlocksDialogueIds: ['dial_berke_letter']
    }
  ],
  suspects: [
    {
      id: 'suspect_berke',
      name: 'Berke Karahan',
      title: 'Galeri Sahibi & Sanat Taciri',
      age: 43,
      relationToVictim: 'Nazan Hanım\'ın sahte tablosunu onaylamayı reddettiği galeri sahibi.',
      bio: 'Büyük borçları olan, sahte tabloyu 20 milyon liraya müzayedede satmak için Nazan Hanım\'ı zorlayan ve reddedilince spatulayla öldüren acımasız bir tacir.',
      initialAlibi: 'Gece Cihangir\'deki bir barda küratörlerle toplantıdaydım.',
      psychologicalTraits: 'Kibirli, sanat dünyasındaki nüfuzuna güvenen ama spatuladaki parmak izi çıkınca çöken biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Nazan sertifikayı imzalamadı! "Yarın polise gideceğim, seni sahtecilikten hapse attıracağım" dedi! İtibarım, galerim, her şeyim bitecekti! Masadaki spatulayı boynuna sapladım! Çok pişmanım!',
      dialogueOptions: [
        {
          id: 'dial_berke_spatula',
          label: 'Cinayet aleti spatulada parmak iziniz tespit edildi.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_bloody_painting_spatula',
          response: 'O spatula atölyedeki herkesin kullandığı alettir!'
        },
        {
          id: 'dial_berke_rag',
          label: 'Kaçarken attığınız kanlı tiner bezinde DNA\'nız bulundu!',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_bloody_thinner_rag',
          response: 'Resim yaparken üzerime boya sıçramıştı sadece!'
        },
        {
          id: 'dial_berke_cert',
          label: 'Yırtılan sertifikada Nazan Hanım\'ın tablonun sahte olduğunu yazdığı açıkça görülüyor.',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_forged_certificate',
          response: 'Tamam durun! Beni batırmak istedi... Kendimi kaybettim!'
        }
      ]
    },
    {
      id: 'suspect_mine_kurator',
      name: 'Mine Soral',
      title: 'Galeri Baş Küratörü',
      age: 38,
      relationToVictim: 'Nazan Erbil ile sergi ekspertizlerini koordine eden meslektaşı.',
      bio: 'Tablonun sahte olduğunu hisseden ve Berke\'nin baskılarından rahatsız olan küratör.',
      initialAlibi: 'Galerinin üst kat ofisinde sergi kataloğu metinlerini hazırlıyordu.',
      psychologicalTraits: 'Sanat ahlakına önem veren, galeride dönen sahtecilikten şüphelenen bir uzman.',
      initialStress: 20,
      breakingPoint: 85,
      confessionText: 'Berke akşam Nazan\'ın odasına öfkeyle girdi. Sertifikayı zorla imzalatmak için bağırıyordu!',
      dialogueOptions: [
        {
          id: 'dial_mine_shouting',
          label: 'Cinayet akşamı atölyeden gelen sesleri duydunuz mu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, Berke\'nin "Bu tabloyu onaylayacaksın, yoksa seni mahvederim!" diye bağırdığını duydum.'
        }
      ]
    },
    {
      id: 'suspect_tayfun_ressam',
      name: 'Tayfun Alkan',
      title: 'Genç Ressam & Atölye Asistanı',
      age: 28,
      relationToVictim: 'Atölyede boya ve tuval hazırlayan asistan ressam.',
      bio: 'Berke Karahan\'ın talimatıyla tablonun replikasını çizen ancak cinayetten habersiz olan genç sanatçı.',
      initialAlibi: 'Cihangir çay bahçesinde arkadaşlarıyla oturuyordu.',
      psychologicalTraits: 'Korkak, yetenekli, sahtecilik suçuna alet edildiğini anlayınca dehşete düşen biri.',
      initialStress: 30,
      breakingPoint: 75,
      confessionText: 'Berke Bey bana "Müze için eğitim replikası yapıyoruz" dedi! Tabloyu ben kopyaladım ama sahtecilik ve cinayet olduğunu bilmiyordum!',
      dialogueOptions: [
        {
          id: 'dial_tayfun_copy',
          label: 'Tabloyu kimin talimatıyla çizdiniz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Berke Karahan sipariş etti ve modern pigment tüplerini bizzat kendisi getirdi.'
        }
      ]
    },
    {
      id: 'suspect_halit_koleksiyoner',
      name: 'Halit Berk',
      title: 'Sanayici & Sanat Koleksiyoncusu',
      age: 55,
      relationToVictim: 'Tabloyu müzayededen önce 20 milyon liraya almak için kaparo veren alıcı.',
      bio: 'Osman Hamdi Bey tablosunu satın almak isteyen zengin sanayici.',
      initialAlibi: 'Boğaz\'daki yalısında akşam yemeğindeydi.',
      psychologicalTraits: 'Prestij sahibi, dolandırılmaktan kıl payı kurtulan varlıklı bir koleksiyoncu.',
      initialStress: 25,
      breakingPoint: 90,
      confessionText: 'Nazan Hanım beni arayıp tablonun sahte olduğunu söyledi. Berke beni 20 milyon lira dolandıracaktı!',
      dialogueOptions: [
        {
          id: 'dial_halit_call',
          label: 'Nazan Erbil cinayet günü sizi aradı mı?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, saat 21:00\'de aradı ve "Sakın o parayı yatırmayın, tablo sahte!" dedi.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_cihangir_art',
      category: 'adli_ekspertiz',
      categoryLabel: 'Mimar Sinan Sanat Tarihi Raporu',
      title: 'Osman Hamdi Bey Tablosu Sahtecilik Dosyası',
      searchKeywords: ['cihangir', 'nazan erbil', 'berke karahan', 'tablo'],
      summary: 'Müzayedeye çıkarılmak istenen tablonun replika olduğu ve Berke Karahan tarafından sipariş edildiği belgelenmiştir.',
      content: 'SANAT TARİHİ EKSPERTİZİ:\nTablonun 2024 yapımı sentetik boyalarla hazırlandığı teyit edilmiştir.',
      clueConnectionIds: ['clue_forged_certificate']
    }
  ],
  motives: [
    {
      id: 'motive_art_forgery_fraud',
      label: '20 Milyon Liralık Sahte Tablo Dolandırıcılığının Ortaya Çıkmasını Engellemek',
      isCorrect: true,
      description: 'Berke Karahan\'ın sahtecilik suçunu ihbar etmek isteyen eksperi öldürmesi.'
    },
    {
      id: 'motive_artistic_envy',
      label: 'Sanat Eleştirisi Kavgası',
      isCorrect: false,
      description: 'Eleştiri kavgası değildir.'
    }
  ],
  weapons: [
    {
      id: 'weapon_painting_spatula',
      label: 'Sivri Uçlu Çelik Yağlı Boya Spatulası',
      isCorrect: true,
      description: 'Boyun damarına saplanarak derin kesi ve ölümcül kan kaybına yol açan çelik spatula.'
    },
    {
      id: 'weapon_thinner_poison',
      label: 'Tiner Buharı ile Zehirleme',
      isCorrect: false,
      description: 'Zehirlenme yoktur, ölüm sebebi kesici alet yaralanmasıdır.'
    }
  ],
  variations: [
    {
      variantId: 'v25_var_gallery_forgery_murder',
      variantLabel: 'Gerçek 1: Galerici ve Sahte Tablo Cinayeti (Klasik)',
      culpritId: 'suspect_berke',
      weaponId: 'weapon_painting_spatula',
      motiveId: 'motive_art_forgery_fraud',
      keyEvidenceClueIds: ['clue_bloody_painting_spatula', 'clue_bloody_thinner_rag', 'clue_forged_certificate'],
      keyLabResultIds: ['clue_bloody_painting_spatula', 'clue_bloody_thinner_rag'],
      keyArchiveIds: ['rec_cihangir_art'],
      conclusionSuccess: 'TEBRİKLER! Cihangir Sanat Galerisi cinayeti aydınlatıldı! Spatula sapındaki parmak izi ve kanlı bezdeki DNA ile Galeri Sahibi Berke Karahan yakalandı!',
      conclusionPartial: 'Katil bulundu ancak deliller eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_berke',
  correctWeaponId: 'weapon_painting_spatula',
  correctMotiveId: 'motive_art_forgery_fraud',
  conclusionSuccess: 'TEBRİKLER! Cihangir Sanat Galerisi cinayeti aydınlatıldı! Spatula sapındaki parmak izi ve kanlı bezdeki DNA ile Galeri Sahibi Berke Karahan yakalandı!',
  conclusionPartial: 'Katil bulundu ancak deliller eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};
