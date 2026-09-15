import { CaseScenario } from '../../types/karanlikMasaTypes';

export const CASE_16_KARAKOY_LIMAN: CaseScenario = {
  id: 'vaka_16_karakoy_liman',
  caseNumber: 16,
  title: 'Vaka 16: Karaköy Limanı Kaçak Konteyner Cinayeti',
  subtitle: 'Gümrük Ambarında Forklift Altında Kalan Müfettiş',
  difficulty: 'hard',
  category: 'murder',
  estimatedMinutes: 25,
  briefing: 'Karaköy Gümrük Limanı 3 Nolu kapalı ambarında, uluslararası kaçakçılık şebekelerini soruşturan Kıdemli Gümrük Başmüfettişi Cihan Erdem ağır yük forklifti tarafından ezilmiş halde bulundu. Olay iş kazası gibi gösterilmeye çalışılsa da forkliftin gaz pedalına takoz yerleştirildiği ve kurbanın başına daha önce levyeyle vurulduğu tespit edildi. 4 şüpheli çapraz sorguya alınmalıdır.',
  incidentTime: 'Dün Gece, 02:40',
  incidentLocation: 'Karaköy Gümrük Limanı 3 Nolu İthalat Ambarı, Beyoğlu / İstanbul',
  victim: {
    name: 'Cihan Erdem',
    age: 51,
    occupation: 'Kıdemli Gümrük Başmüfettişi',
    causeOfDeath: 'Kafatasında künt cisim travması ve göğüs kafesinde ağır forklift ezilmesi',
    foundCondition: 'Konteyner paletlerinin arasında forkliftin çatalı altında ezilmiş, elinde yırtılmış konşimento belgesiyle bulundu.',
    background: 'Uzakdoğu\'dan gelen sahte mikroçip ve lüks saat sevkiyatlarını onaylayan rüşvetçi gümrük memurlarını deşifre ediyordu.'
  },
  locations: [
    {
      id: 'loc_customs_warehouse',
      name: '3 Nolu Gümrük İthalat Ambarı',
      description: 'Yüksek metal raflar, dev konteynerler, kan lekeli ağır dizel forklift ve yerde kanlı çelik levye.',
      clueIds: ['clue_heavy_crowbar', 'clue_torn_shipping_manifest']
    },
    {
      id: 'loc_forklift_cockpit',
      name: 'Katil Forkliftin Kabini ve Pedalları',
      description: 'Dizel motor kokusu, pedala sıkıştırılmış ahşap takoz ve direksiyondaki ter lekeleri.',
      clueIds: ['clue_wooden_pedal_wedge', 'clue_steering_wheel_dna']
    },
    {
      id: 'loc_customs_office',
      name: 'Liman Saha Şefliği Ofisi',
      description: 'Gümrük mühürleri, güvenlik kamera monitörleri ve açık çelik kasa.',
      clueIds: ['clue_fake_customs_seal']
    }
  ],
  clues: [
    {
      id: 'clue_heavy_crowbar',
      name: 'Kanlı Çelik İnşaat Levyesi',
      shortDescription: 'Forkliftin arkasındaki paletlerin arasına atılmış 80 cm çelik levye.',
      detailedDescription: 'Kurbanın kafatasına arkadan vurulduğunu kanıtlayan kan ve doku bulaşmış levye.',
      locationId: 'loc_customs_warehouse',
      searchActionName: 'Levyeyi steril kılıfa al ve parmak izi tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Çelik Yüzeyden Gizli Parmak İzi Kaldırma.',
          actionLabel: 'Siyanoakrilat Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ RAPORU: Levyenin sapında Liman Vardiya Şefi Levent Barut\'un sağ el ayası izi saptandı.',
      unlocksDialogueIds: ['dial_levent_crowbar']
    },
    {
      id: 'clue_steering_wheel_dna',
      name: 'Forklift Direksiyonundaki Ter Örneği',
      shortDescription: 'Forkliftin deri kaplı direksiyonundaki taze ter ve deri döküntüsü.',
      detailedDescription: 'Aracı kurbanın üzerine süren katilin direksiyonda bıraktığı DNA.',
      locationId: 'loc_forklift_cockpit',
      searchActionName: 'Direksiyondan pamuklu çubukla swap örneği al',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'plastic_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'DNA PCR Taraması ve Eşleştirmesi.',
          actionLabel: 'DNA PCR Analizi'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Direksiyondaki DNA Levent Barut ile tam (%100) eşleşmektedir.',
      unlocksDialogueIds: ['dial_levent_dna']
    },
    {
      id: 'clue_wooden_pedal_wedge',
      name: 'Gaz Pedalına Takılan Ahşap Takoz',
      shortDescription: 'Forkliftin gazını açık tutmak için pedala sıkıştırılmış özel takoz.',
      detailedDescription: 'Üzerinde kurbanın kanı ve katilin parmak izi bulunan marangoz takozu.',
      locationId: 'loc_forklift_cockpit',
      searchActionName: 'Takozu incele',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'footstep_wood',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Ahşap Yüzey Ninhidrin Taraması.',
          actionLabel: 'Ninhidrin Testi'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Takozda Levent Barut\'un başparmak izi bulundu.',
      unlocksDialogueIds: ['dial_levent_wedge']
    },
    {
      id: 'clue_torn_shipping_manifest',
      name: 'Yırtılmış Sahte Konşimento Evrakı',
      shortDescription: 'Kurbanın elinde sıkıca tuttuğu yırtık gümrük belgesi.',
      detailedDescription: 'İçinde 10 milyon dolarlık kaçak mikroçip yüklü konteynerin sahte onay mührü.',
      locationId: 'loc_customs_warehouse',
      searchActionName: 'Evrakı birleştir ve incele',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Mühür ve İmza Sahtecilik Analizi.',
          actionLabel: 'Grafoloji ve Mühür Analizi'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Sahte mührü basan ve onaylayan kişi Levent Barut\'tur.',
      unlocksDialogueIds: ['dial_levent_seal']
    },
    {
      id: 'clue_fake_customs_seal',
      name: 'Liman Kasasındaki Sahte Gümrük Mührü',
      shortDescription: 'Saha şefliği kasasında bulunan gizli kopyalanmış pirinç gümrük mührü.',
      detailedDescription: 'Kaçak konteynerleri ülkeye sokmak için kullanılan sahte mühür.',
      locationId: 'loc_customs_office',
      searchActionName: 'Mührü adli emanete al',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Pirinç Yüzey Parmak İzi Analizi.',
          actionLabel: 'Parmak İzi Taraması'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Mühür üzerinde Levent Barut\'un parmak izi saptandı.',
      unlocksDialogueIds: ['dial_levent_confess']
    }
  ],
  suspects: [
    {
      id: 'suspect_levent',
      name: 'Levent Barut',
      title: 'Karaköy Liman Saha ve Vardiya Şefi',
      age: 47,
      relationToVictim: 'Cihan Erdem\'in rüşvet ve sahte mühür yolsuzluğunu denetlediği saha şefi.',
      bio: 'Kaçakçılık mafyasından ayda yüz binlerce dolar rüşvet alan, Cihan Bey\'in raporunu yok etmek için cinayeti tasarlayan acımasız bir gümrükçü.',
      initialAlibi: 'Gece Karaköy sahilinde nöbetçi kulübesinde evrak dolduruyordum.',
      psychologicalTraits: 'Agresif, gümrük kurallarını bahane eden ama levye ve takozdaki parmak izi çıkınca çöken biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Müfettiş konteyneri açtı ve mikroçipleri gördü! Beni hapse attıracağını, meslekten men ettireceğini söyledi. Arkasından levyeyle vurdum, sonra kaza gibi görünsün diye forklifti üzerine sürdüm!',
      dialogueOptions: [
        {
          id: 'dial_levent_general',
          label: 'Müfettiş Cihan Erdem gece ambarda ne arıyordu?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Rutin gece denetimi yapacağını söyledi, ben anahtarı verip kulübeme döndüm.'
        },
        {
          id: 'dial_levent_crowbar',
          label: 'Levyenin sapında sizin el ayası izinize rastlandı.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_heavy_crowbar',
          response: 'O levye ambarın ortak aletidir, herkes dokunuyor!'
        },
        {
          id: 'dial_levent_dna',
          label: 'Forkliftin direksiyonundaki taze ter DNA\'sı sizinle eşleşti.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_steering_wheel_dna',
          response: 'Gündüz forklifti kullanmıştım!'
        },
        {
          id: 'dial_levent_wedge',
          label: 'Pedala sıkıştırılan takozda başparmak iziniz ve kurbanın kanı bulundu!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_wooden_pedal_wedge',
          response: 'Tamam durun! Kazaydı diyorum! Ben bilerek yapmadım... İtiraf ediyorum!'
        }
      ]
    },
    {
      id: 'suspect_hasan_forklift',
      name: 'Hasan Usta',
      title: 'Kıdemli Forklift ve Vinç Operatörü',
      age: 54,
      relationToVictim: 'Olaydaki forkliftin zimmetli olduğu kıdemli operatör.',
      bio: 'Limanın 20 yıllık operatörü. Gece vardiyasında ambar anahtarını Levent Şef\'e teslim ettiğini belirten tanık.',
      initialAlibi: 'Gece yemekhanede diğer vardiya işçileriyle çorba içiyordum.',
      psychologicalTraits: 'Dürüst, emektar, forkliftinin bir cinayette kullanılmış olmasından dehşete düşmüş bir işçi.',
      initialStress: 30,
      breakingPoint: 80,
      confessionText: 'Ben forkliftimi 01:30\'da park edip anahtarı Levent Şef\'e bıraktım! Cinayetle alakam yok!',
      dialogueOptions: [
        {
          id: 'dial_hasan_forklift_key',
          label: 'Forkliftin anahtarı cinayet saatinde kimdeydi?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Levent Şef bizzat istedi, özel bir konteyneri taşıyacağını söyledi.'
        }
      ]
    },
    {
      id: 'suspect_derya_gumrukcu',
      name: 'Derya Akın',
      title: 'Gümrük Muayene Memuru',
      age: 33,
      relationToVictim: 'Cihan Müfettiş ile birlikte yolsuzluk dosyasını hazırlayan dürüst memur.',
      bio: 'Levent Şef\'in baskılarına direnen, kaçak konteynerlerin gümrükten geçirilmesine onay vermeyen uzman.',
      initialAlibi: 'Gümrük ana binasında evrak arşiv taraması yapıyordum.',
      psychologicalTraits: 'Cesur, adalete inanan, Cihan Bey\'in intikamının alınmasını isteyen bir memur.',
      initialStress: 20,
      breakingPoint: 90,
      confessionText: 'Cihan Bey bana Levent\'in liman mafyasıyla anlaştığını ve bu gece 3 Nolu ambarı basacağını söylemişti!',
      dialogueOptions: [
        {
          id: 'dial_derya_report',
          label: 'Müfettiş Cihan Bey hangi konteyneri açacaktı?',
          tone: 'factual',
          stressDelta: 5,
          response: 'Uzakdoğu\'dan çelik boru adı altında gelen ama içi sahte mikroçip dolu konteyneri denetleyecekti.'
        }
      ]
    },
    {
      id: 'suspect_rasim_armator',
      name: 'Rasim Çelik',
      title: 'Kaçak Konteynerin Sahibi & İthalatçı',
      age: 48,
      relationToVictim: 'Cihan Erdem\'in hakkında yakalama kararı çıkarttığı kaçakçı şirket sahibi.',
      bio: 'Karaköy limanında dönen kayıt dışı sevkiyatların finansörü ve Levent Şef\'e rüşvet veren karanlık iş insanı.',
      initialAlibi: 'Bebek\'teki lüks villasında uyuduğunu iddia ediyor.',
      psychologicalTraits: 'Küstah, avukatları arkasına alan, paranın gücüne güvenen zengin bir kaçakçı.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Ben malları getirtirim, cinayetle uğraşmam! Levent kendi paçasını kurtarmak için müfettişi ezdi!',
      dialogueOptions: [
        {
          id: 'dial_rasim_bribe',
          label: 'Levent Barut\'a son bir ayda 500 bin TL rüşvet aktardığınız tespit edildi.',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Liman hizmet bedeliydi o! Cinayetle hiçbir ilgim yok!'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_customs_inspection',
      category: 'adli_denetim',
      categoryLabel: 'Ticaret Bakanlığı Gümrük Denetim Raporu',
      title: 'Karaköy Limanı 3 Nolu Ambar Kaçakçılık Soruşturması',
      searchKeywords: ['karakoy', 'gumruk', 'cihan erdem', 'levent barut'],
      summary: 'Başmüfettiş Cihan Erdem\'in Levent Barut hakkında hazırladığı 50 sayfalık yolsuzluk dosyası.',
      content: 'GÜMRÜK MUHAFAZA RAPORU:\nLevent Barut\'un organize kaçakçılık şebekesiyle iş birliği yaptığı ve sahte mühür kullandığı kesinleşmiştir.',
      clueConnectionIds: ['clue_torn_shipping_manifest']
    }
  ],
  motives: [
    {
      id: 'motive_customs_fraud_coverup',
      label: 'Milyon Dolarlık Kaçakçılık ve Rüşvet Çetesinin Çökmesini Engellemek',
      isCorrect: true,
      description: 'Levent Barut\'un hapse girmemek ve rüşvet gelirini korumak için müfettişi öldürmesi.'
    },
    {
      id: 'motive_workplace_accident',
      label: 'Dikkatsizlik Sonucu İş Kazası',
      isCorrect: false,
      description: 'Kaza süsü verilmiş taammüden cinayettir.'
    },
    {
      id: 'motive_gang_rivalry',
      label: 'Liman Çeteleri Arasında Bölge Kavgası',
      isCorrect: false,
      description: 'Çete çatışması doğrulanmamıştır.'
    }
  ],
  weapons: [
    {
      id: 'weapon_crowbar_forklift',
      label: 'Çelik Levye Darbesi ve Forklift ile Ezme',
      isCorrect: true,
      description: 'Kurbanın başına levyeyle vurulup ardından forkliftin gazı takozla kilitlenerek ezilmesi.'
    },
    {
      id: 'weapon_container_drop',
      label: 'Vinç ile Konteyner Düşürme',
      isCorrect: false,
      description: 'Vinç müdahalesi saptanmamıştır.'
    },
    {
      id: 'weapon_gas_leak',
      label: 'Zehirli Kimyasal Gaz Kaçağı',
      isCorrect: false,
      description: 'Gaz zehirlenmesi saptanmamıştır.'
    }
  ],
  variations: [
    {
      variantId: 'v16_var_customs_murder',
      variantLabel: 'Gerçek 1: Liman Şefinin Kanlı Tuzağı (Klasik)',
      culpritId: 'suspect_levent',
      weaponId: 'weapon_crowbar_forklift',
      motiveId: 'motive_customs_fraud_coverup',
      keyEvidenceClueIds: ['clue_heavy_crowbar', 'clue_steering_wheel_dna', 'clue_wooden_pedal_wedge'],
      keyLabResultIds: ['clue_heavy_crowbar', 'clue_steering_wheel_dna'],
      keyArchiveIds: ['rec_customs_inspection'],
      conclusionSuccess: 'TEBRİKLER! Karaköy Limanı cinayeti çözüldü! Levyedeki el ayası izi ve takozdaki parmak iziyle katil Vardiya Şefi Levent Barut yakalandı!',
      conclusionPartial: 'Katil bulundu ancak delil zinciri eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_levent',
  correctWeaponId: 'weapon_crowbar_forklift',
  correctMotiveId: 'motive_customs_fraud_coverup',
  conclusionSuccess: 'TEBRİKLER! Karaköy Limanı cinayeti çözüldü! Levyedeki el ayası izi ve takozdaki parmak iziyle katil Vardiya Şefi Levent Barut yakalandı!',
  conclusionPartial: 'Katil bulundu ancak delil zinciri eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_17_BEBEK_YAT_KULUBU: CaseScenario = {
  id: 'vaka_17_bebek_yat_kulubu',
  caseNumber: 17,
  title: 'Vaka 17: Bebek Koyu Yat Kulübünde Gece Vurgunu',
  subtitle: 'Lüks Katamaranda Kesik Çelik Halat ve Kayıp Pırlanta Kolyeler',
  difficulty: 'hard',
  category: 'theft',
  estimatedMinutes: 24,
  briefing: 'Bebek Koyu\'nda demirli 28 metrelik süper lüks "Sirena" katamaranında, ünlü armatör ve elmas koleksiyoncusu Ender Soydan kamarada elleri bağlı ve kafatası kırılmış halde bulundu. Teknede bulunan 5 milyon dolarlık siyah pırlanta gerdanlık çalınmış, teknenin palamar çelik halatı sabote edilerek katamaranın Boğaz akıntısına sürüklenmesi sağlanmıştır. 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Gece, 03:15',
  incidentLocation: 'Bebek Koyu Açıkları, "Sirena" Lüks Katamaranı, Beşiktaş / İstanbul',
  victim: {
    name: 'Ender Soydan',
    age: 59,
    occupation: 'Armatör & Değerli Taş Koleksiyoncusu',
    causeOfDeath: 'Ağır pirinç gemici feneriyle kafatasına çoklu darbe ve beyin kanaması',
    foundCondition: 'Ana kamaradaki king-size yatağın kenarında elleri plastik kelepçeyle bağlı, başından kan sızar halde bulundu.',
    background: 'Uluslararası müzayedelerden aldığı elmasları katamaranındaki gizli biyometrik kasada saklıyordu.'
  },
  locations: [
    {
      id: 'loc_yacht_master_cabin',
      name: 'Katamaran Ana Kamara (Master Cabin)',
      description: 'Tik ağacı zemin, açık ve boşaltılmış çelik kasa, devrilmiş şampanya kovası ve kanlı pirinç fener.',
      clueIds: ['clue_brass_ship_lantern', 'clue_cut_plastic_zip_tie']
    },
    {
      id: 'loc_yacht_deck_helm',
      name: 'Üst Güverte ve Kaptan Köşkü',
      description: 'Lüks dümen konsolu, kesilmiş çelik palamar halatı ve güvertede düşürülmüş pırlanta küpe.',
      clueIds: ['clue_cut_steel_cable', 'clue_dropped_diamond_earring']
    },
    {
      id: 'loc_bebek_marina_dock',
      name: 'Bebek Yat Kulübü Özel İskelesi',
      description: 'Özel güvenlik turnikeleri, zodyak bot bağlama yeri ve çöp bidonundaki kanlı dalış eldiveni.',
      clueIds: ['clue_bloody_dive_glove']
    }
  ],
  clues: [
    {
      id: 'clue_brass_ship_lantern',
      name: 'Kanlı Antika Pirinç Gemici Feneri',
      shortDescription: 'Cinayet aleti olan, tabanı kurbanın kanı ve saçıyla kaplı 4 kg ağırlığında pirinç fener.',
      detailedDescription: 'Kurbanın kafatasına vurulan darbeyi oluşturan fenerin tutma sapındaki parmak izleri.',
      locationId: 'loc_yacht_master_cabin',
      searchActionName: 'Feneri koruma kabına al ve parmak izi tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Pirinç Metalden Parmak İzi Geliştirme.',
          actionLabel: 'Siyanoakrilat Buharlama'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Fenerin sapında teknenin özel kaptanı Hakan Vural\'ın sağ el izleri bulundu.',
      unlocksDialogueIds: ['dial_hakan_lantern']
    },
    {
      id: 'clue_cut_steel_cable',
      name: 'Hidrolik Makasla Kesilmiş Çelik Halat',
      shortDescription: 'Tekneyi akıntıya bırakıp kaza süsü vermek için kesilen 22mm çelik palamar halatı.',
      detailedDescription: 'Halatın kesilmesinde kullanılan hidrolik kesici ucu izleri.',
      locationId: 'loc_yacht_deck_helm',
      searchActionName: 'Halat ucundan metal talaşı örneği al',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Takım İzi ve Metal Sertlik Analizi.',
          actionLabel: 'Takım İzi İncelemesi'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Halat Hakan Vural\'ın makine dairesindeki hidrolik kablo makasıyla kesilmiştir.',
      unlocksDialogueIds: ['dial_hakan_cable']
    },
    {
      id: 'clue_dropped_diamond_earring',
      name: 'Düşürülmüş Nadir Siyah Pırlanta Küpe',
      shortDescription: 'Güverte tik tahtaları arasına sıkışmış 4 karat siyah pırlanta küpe.',
      detailedDescription: 'Çalınan koleksiyonun parçası olan ve kaçarken güverteye düşen mücevher.',
      locationId: 'loc_yacht_deck_helm',
      searchActionName: 'Küpeyi cımbızla al',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Mücevher Klipsinden Epitelyal Doku DNA Taraması.',
          actionLabel: 'DNA PCR Testi'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Klipsteki DNA Hakan Vural ile eşleşti. Mücevherleri o taşımıştı!',
      unlocksDialogueIds: ['dial_hakan_diamond']
    },
    {
      id: 'clue_bloody_dive_glove',
      name: 'Kan Lekeli Neopren Dalış Eldiveni',
      shortDescription: 'İskeledeki çöp bidonuna atılmış su geçirmez dalgıç eldiveni.',
      detailedDescription: 'İç astarında Hakan Vural\'ın ter DNA\'sı, dışında kurbanın kanı bulunan eldiven.',
      locationId: 'loc_bebek_marina_dock',
      searchActionName: 'Eldiveni topla',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'plastic_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Dahili Ter DNA Analizi.',
          actionLabel: 'DNA Taraması'
        }
      ],
      labAnalysisReport: 'DNA EŞLEŞTİRME: Eldivenin içindeki ter Hakan Vural\'a aittir.',
      unlocksDialogueIds: ['dial_hakan_glove']
    },
    {
      id: 'clue_cut_plastic_zip_tie',
      name: 'Kesilmiş Ağır Hizmet Plastik Kelepçe',
      shortDescription: 'Kurbanın ellerini bağlamakta kullanılan siyah plastik kelepçe.',
      detailedDescription: 'Kelepçenin kilit mekanizmasında katilin parmak izi katmanı var.',
      locationId: 'loc_yacht_master_cabin',
      searchActionName: 'Kelepçeyi delil torbasına yerleştir',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'plastic_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Plastik Şerit Parmak İzi Analizi.',
          actionLabel: 'AFIS Parmak İzi Tara'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Kelepçede Hakan Vural\'ın sağ işaret parmak izi saptandı.',
      unlocksDialogueIds: ['dial_hakan_ziptie']
    }
  ],
  suspects: [
    {
      id: 'suspect_hakan',
      name: 'Hakan Vural',
      title: 'Özel Yat Kaptanı & Dalgıç',
      age: 38,
      relationToVictim: 'Ender Soydan\'ın 5 yıldır özel yatını yöneten baş kaptanı.',
      bio: 'Kumar borçları yüzünden tefecilerin eline düşen, kasanın şifresini öğrenip pırlantaları çalarak zodyak botla kaçan kaptan.',
      initialAlibi: 'Gece Bebek sahilinde bir restoranda arkadaşlarımla balık yiyordum.',
      psychologicalTraits: 'Soğuk, denizci gururuna sahip ama fenerdeki parmak izi ve pırlantadakı DNA çıkınca itiraf eden biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Kasada 5 milyon dolarlık taş vardı! Ender Bey beni fark etti, bağırınca kafasına fenerle vurdum! Halatı kesip tekneyi akıntıya bıraktım ki kaza sansınlar! Çok pişmanım!',
      dialogueOptions: [
        {
          id: 'dial_hakan_general',
          label: 'Ender Bey ile gece herhangi bir anlaşmazlık yaşadınız mı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Hayır, tekneyi sabaha hazırlamamı istemişti sadece.'
        },
        {
          id: 'dial_hakan_lantern',
          label: 'Cinayet aleti pirinç fenerin sapında parmak iziniz çıktı.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_brass_ship_lantern',
          response: 'O feneri her gün temizliyorum, izimin olması normal!'
        },
        {
          id: 'dial_hakan_diamond',
          label: 'Güvertede düşürdüğünüz siyah pırlanta küpede sizin DNA\'nız tespit edildi.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_dropped_diamond_earring',
          response: 'O taşları ben taşımadım!'
        },
        {
          id: 'dial_hakan_glove',
          label: 'İskeledeki çöpte bulunan kanlı dalış eldiveninde sizin ter DNA\'nız çıktı!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_bloody_dive_glove',
          response: 'Kahretsin... Borçlarım vardı, beni öldüreceklerdi! Mecbur kaldım!'
        }
      ]
    },
    {
      id: 'suspect_yasemin_soydan',
      name: 'Yasemin Soydan',
      title: 'Ender Soydan\'ın Eşi & Mücevher Tasarımcısı',
      age: 34,
      relationToVictim: 'Ender Soydan ile evli olan ikinci eşi.',
      bio: 'Siyah pırlantaları kendi defilesinde kullanmak isteyen ancak eşiyle miras ve boşanma davası eşiğinde olan kadın.',
      initialAlibi: 'Yat kulübünün barında arkadaşlarıyla kokteylde olduğunu söylüyor.',
      psychologicalTraits: 'Zarif, mesafeli, pırlantaların çalındığını duyunca panikleyen bir sosyetik.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Ender ile boşanıyorduk ama onu öldürmedim! Kaptan Hakan\'ın son günlerde tefecilerle gizlice fısıldaştığını duymuştum!',
      dialogueOptions: [
        {
          id: 'dial_yasemin_hakan',
          label: 'Kaptan Hakan\'ın şüpheli hareketleri var mıydı?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, kasanın yerini sürekli gözetliyordu ve gece gizlice tekneye dalış kıyafetiyle gelmişti.'
        }
      ]
    },
    {
      id: 'suspect_burak_marina',
      name: 'Burak Demir',
      title: 'Bebek Marina Güvenlik Şefi',
      age: 44,
      relationToVictim: 'Yat kulübü iskelesinin gece güvenliğinden sorumlu şef.',
      bio: 'Zodyak botların gece izinsiz çıkışına göz yumduğu iddia edilen liman görevlisi.',
      initialAlibi: 'Marina güvenlik kulübesinde radar kayıtlarını kontrol ediyordu.',
      psychologicalTraits: 'Sert, kuralcı görünmeye çalışan ama rüşvet aldığı ortaya çıkınca telaşlanan biri.',
      initialStress: 30,
      breakingPoint: 80,
      confessionText: 'Kaptan Hakan zodyak botla gece açıldı, bana motor testi yapacağını söyledi. Cinayetten haberim yoktu!',
      dialogueOptions: [
        {
          id: 'dial_burak_boat',
          label: 'Gece 03:20\'de marinadan ayrılan zodyak bot kime aitti?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Kaptan Hakan sürüyordu, sırtında siyah bir su geçirmez çanta vardı.'
        }
      ]
    },
    {
      id: 'suspect_vedat_koleksiyoner',
      name: 'Vedat Çetiner',
      title: 'Değerli Taş Müzayedecisi & Rakip',
      age: 52,
      relationToVictim: 'Ender Soydan\'ın siyah pırlantalarını satın almak için 4 milyon euro teklif eden rakip koleksiyoncu.',
      bio: 'Pırlantaları ele geçirmek için her yolu deneyen, Ender Soydan\'ı tehdit ettiği bilinen zengin antikacı.',
      initialAlibi: 'Yat kulübü restoranında iş ortaklarıyla akşam yemeğindeydi.',
      psychologicalTraits: 'Kurnaz, zenginliğine güvenen, polise bilgi vermekten kaçınmayan bir iş insanı.',
      initialStress: 20,
      breakingPoint: 90,
      confessionText: 'O pırlantalar benim olacaktı ama ben kan dökmem, satın alırım! Hakan o taşları satmak için beni aradı!',
      dialogueOptions: [
        {
          id: 'dial_vedat_offer',
          label: 'Ender Soydan\'ın pırlantalarını yasa dışı yoldan almaya çalıştınız mı?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Teklif verdim ama reddetti. Cinayetle bir ilgim yok.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_bebek_jewels',
      category: 'adli_envanter',
      categoryLabel: 'Sigorta ve Mücevher Ekspertiz Raporu',
      title: 'Soydan Siyah Pırlanta Koleksiyonu Sigorta Poliçesi',
      searchKeywords: ['bebek', 'soydan', 'pirlanta', 'hakan vural'],
      summary: 'Koleksiyonun değeri 5.2 milyon euro olup sadece Ender Soydan ve Kaptan Hakan\'ın bildiği kasada saklanıyordu.',
      content: 'LİOYD SİGORTA RAPORU:\nKasanın şifresinin sadece kaptana teslim edilen acil durum anahtarıyla açıldığı teyit edilmiştir.',
      clueConnectionIds: ['clue_dropped_diamond_earring']
    }
  ],
  motives: [
    {
      id: 'motive_diamond_theft_debt',
      label: '5 Milyon Dolarlık Siyah Pırlanta Koleksiyonunu Çalarak Kumar Borçlarını Kapatmak',
      isCorrect: true,
      description: 'Kaptan Hakan Vural\'ın kasadaki mücevherleri gasp edip tekneyi akıntıya bırakarak kaçması.'
    },
    {
      id: 'motive_crew_mutiny',
      label: 'Gemi Mürettebatı İsyanı',
      isCorrect: false,
      description: 'İsyan vakası yoktur.'
    },
    {
      id: 'motive_insurance_fraud',
      label: 'Sigorta Tazminatı Dolandırıcılığı',
      isCorrect: false,
      description: 'Sigorta dolandırıcılığı motifi doğrulanmamıştır.'
    }
  ],
  weapons: [
    {
      id: 'weapon_brass_lantern',
      label: '4 kg Ağır Antika Pirinç Gemici Feneri',
      isCorrect: true,
      description: 'Kafanın tepe ve şakak bölgesine çoklu kuvvetle vurularak kafatasının parçalanması.'
    },
    {
      id: 'weapon_harpoon_gun',
      label: 'Zıpkın Tabancası ile Vurma',
      isCorrect: false,
      description: 'Zıpkın yaralanması yoktur.'
    },
    {
      id: 'weapon_anchor_chain',
      label: 'Çıpa Zinciriyle Boğma',
      isCorrect: false,
      description: 'Zincirle boğulma bulgusu yoktur.'
    }
  ],
  variations: [
    {
      variantId: 'v17_var_captain_diamonds',
      variantLabel: 'Gerçek 1: Kaptanın Gece Vurgunu (Klasik)',
      culpritId: 'suspect_hakan',
      weaponId: 'weapon_brass_lantern',
      motiveId: 'motive_diamond_theft_debt',
      keyEvidenceClueIds: ['clue_brass_ship_lantern', 'clue_dropped_diamond_earring', 'clue_bloody_dive_glove'],
      keyLabResultIds: ['clue_brass_ship_lantern', 'clue_dropped_diamond_earring'],
      keyArchiveIds: ['rec_bebek_jewels'],
      conclusionSuccess: 'TEBRİKLER! Bebek Yat Kulübü cinayeti aydınlatıldı! Pirinç fenerdeki parmak izi ve düşürülen pırlantadaki DNA ile Kaptan Hakan Vural yakalandı!',
      conclusionPartial: 'Katil bulundu ancak deliller eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_hakan',
  correctWeaponId: 'weapon_brass_lantern',
  correctMotiveId: 'motive_diamond_theft_debt',
  conclusionSuccess: 'TEBRİKLER! Bebek Yat Kulübü cinayeti aydınlatıldı! Pirinç fenerdeki parmak izi ve düşürülen pırlantadaki DNA ile Kaptan Hakan Vural yakalandı!',
  conclusionPartial: 'Katil bulundu ancak deliller eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_18_CAMLICA_KULESI: CaseScenario = {
  id: 'vaka_18_camlica_kulesi',
  caseNumber: 18,
  title: 'Vaka 18: Çamlıca Radyo ve TV Kulesinde Sabotaj',
  subtitle: 'Verici Katında Yüksek Frekans ve Kesilmiş Güvenlik Halatı',
  difficulty: 'hard',
  category: 'cyber_crime',
  estimatedMinutes: 24,
  briefing: 'Küçük Çamlıca Televizyon Kulesi\'nin 220 metre yükseklikteki ana radyo verici katında, baş mühendis ve frekans uzmanı Selim Akça verici anten bakım platformundan düşerek asansör boşluğunda ölü bulundu. Güvenlik halatının asitle eritilerek inceltildiği ve kule acil durum sinyal jeneratörünün sabote edildiği saptandı. 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Gece, 01:10',
  incidentLocation: 'Çamlıca TV ve Radyo Kulesi 42. Kat Verici Odası, Üsküdar / İstanbul',
  victim: {
    name: 'Selim Akça',
    age: 46,
    occupation: 'Baş Radyo Frekans Mühendisi & Kule Teknik Koordinatörü',
    causeOfDeath: '220 metreden asansör boşluğuna düşme sonucu çoklu iç organ parçalanması',
    foundCondition: 'Asansör kuyu zeminindeki beton bloklar üzerinde, kopmuş güvenlik kemeri ve kırık telsiziyle bulundu.',
    background: 'Ulusal yayın frekanslarını hedef alan korsan yayın şebekesini ve kule içine yerleştirilen casus aktarıcıyı tespit etmişti.'
  },
  locations: [
    {
      id: 'loc_transmitter_room',
      name: '42. Kat Ana Verici ve Anten Odası',
      description: 'Yüksek voltaj uyarı levhaları, vızıldayan trafolar, asitle eritilmiş tırmanış halatı.',
      clueIds: ['clue_acid_corroded_rope', 'clue_rogue_rf_transmitter']
    },
    {
      id: 'loc_emergency_generator',
      name: 'Kule Bodrum Katı Jeneratör Odası',
      description: 'Dev dizel jeneratörler, kesilmiş kontrol kablosu ve yerde sülfürik asit damlaları.',
      clueIds: ['clue_sulfuric_acid_vial', 'clue_cut_generator_cable']
    },
    {
      id: 'loc_camlica_roof_observation',
      name: 'Kule Dış Seyir ve Bakım Sepeti',
      description: 'Rüzgarlı dış bakım iskelesi. İskele korkuluğuna sıkışmış şüpheli yaka kartı.',
      clueIds: ['clue_suspect_badge_clip']
    }
  ],
  clues: [
    {
      id: 'clue_acid_corroded_rope',
      name: 'Sülfürik Asitle Aşındırılmış Güvenlik Halatı',
      shortDescription: 'Kurbanın ağırlığını taşıyamayıp kopan karbon takviyeli tırmanış ipi.',
      detailedDescription: 'Lifleri konsantre sülfürik asitle kimyasal olarak eritilmiş emniyet kemeri ipi.',
      locationId: 'loc_transmitter_room',
      searchActionName: 'İp liflerinden kimyasal numune al',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kimyasal Asit Kromatografisi.',
          actionLabel: 'Asit Bileşen Analizi'
        }
      ],
      labAnalysisReport: 'TOKSİKOLOJİ: İpte %98 saflıkta endüstriyel sülfürik asit saptandı. Asit kule teknisyeni Ozan Meriç\'in akü bakım dolabından alınmış.',
      unlocksDialogueIds: ['dial_ozan_acid']
    },
    {
      id: 'clue_rogue_rf_transmitter',
      name: 'Casus Radyo Aktarıcı Cihazı (SDR Modülü)',
      shortDescription: 'Ana verici panosuna gizlice lehimlenmiş casus frekans donanımı.',
      detailedDescription: 'Finansal piyasaların verilerini milisaniyeler önce Londra\'ya ileten korsan aktarıcı.',
      locationId: 'loc_transmitter_room',
      searchActionName: 'Cihazı lehim yerinden sök ve incele',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Firmware ve IP Bağlantı Analizi.',
          actionLabel: 'Siber Bilişim Deşifre'
        }
      ],
      labAnalysisReport: 'SİBER ŞUBE: Cihazın kontrol yazılımı teknisyen Ozan Meriç\'in adına lisanslıdır.',
      unlocksDialogueIds: ['dial_ozan_sdr']
    },
    {
      id: 'clue_sulfuric_acid_vial',
      name: 'Damlalıklı Cam Asit Şişesi',
      shortDescription: 'Jeneratör odasında boruların arasına saklanmış asit şişesi.',
      detailedDescription: 'Şişenin gövdesinde katilin asit dökerken bıraktığı parmak izleri.',
      locationId: 'loc_emergency_generator',
      searchActionName: 'Şişeyi dikkatle alıp parmak izi tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Cam Yüzey Parmak İzi Taraması.',
          actionLabel: 'AFIS Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Şişede Ozan Meriç\'in sağ el işaret ve orta parmak izleri tespit edildi.',
      unlocksDialogueIds: ['dial_ozan_bottle']
    },
    {
      id: 'clue_suspect_badge_clip',
      name: 'Korkuluğa Takılı Kalmış Personel Kartı Klipsi',
      shortDescription: 'Dış bakım sepetinde kopup kalan metal yaka kartı klipsi.',
      detailedDescription: 'Üzerinde Ozan Meriç\'in ismi ve DNA\'sı bulunan klips.',
      locationId: 'loc_camlica_roof_observation',
      searchActionName: 'Klipsi topla',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Epitelyal Doku DNA Taraması.',
          actionLabel: 'DNA PCR Testi'
        }
      ],
      labAnalysisReport: 'DNA EŞLEŞTİRME: Klipsteki DNA Ozan Meriç ile birebir uyuşmaktadır.',
      unlocksDialogueIds: ['dial_ozan_badge']
    },
    {
      id: 'clue_cut_generator_cable',
      name: 'Kesilmiş Acil Durum Jeneratör Kablosu',
      shortDescription: 'Kule asansörlerinin acil fren sistemini felç eden kesik güç kablosu.',
      detailedDescription: 'Kurban düşerken asansörün otomatik acil fren yapmasını engelleyen sabotaj.',
      locationId: 'loc_emergency_generator',
      searchActionName: 'Kabloyu incele',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Pense Kesim İzi Analizi.',
          actionLabel: 'Alet İzi Karşılaştırması'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Kablo Ozan Meriç\'in takım çantasındaki izole yan keskiyle kesilmiştir.',
      unlocksDialogueIds: ['dial_ozan_cable']
    }
  ],
  suspects: [
    {
      id: 'suspect_ozan',
      name: 'Ozan Meriç',
      title: 'Kule Kıdemli Verici Teknisyeni',
      age: 32,
      relationToVictim: 'Selim Bey\'in korsan vericiyi tespit ettiği ast teknisyeni.',
      bio: 'Yasa dışı borsa sinyal şebekesinden milyonlar kazanan, kuleye gizlice yerleştirdiği cihaz ortaya çıkınca amirini sabote eden bir mühendis.',
      initialAlibi: 'Gece kule kontrol odasında kameraları izliyordum.',
      psychologicalTraits: 'Soğuk, teknik detaylara hakim ama asit şişesindeki parmak izi çıkınca kaçacak yeri kalmayan biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Selim Hoca modülü buldu! Sabah Savcılığa vereceğini söyledi. Hayatım mahvolacaktı! İpini asitle erittim, platforma çıktığında ip koptu ve boşluğa düştü! İtiraf ediyorum!',
      dialogueOptions: [
        {
          id: 'dial_ozan_general',
          label: 'Selim Bey bakım platformuna neden çıktı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Anten frekansında bir parazit olduğunu söyleyip kontrol etmek istedi.'
        },
        {
          id: 'dial_ozan_acid',
          label: 'İpteki sülfürik asit sizin akü bakım dolabınızdaki asitle aynı parti serisine sahip.',
          tone: 'factual',
          stressDelta: 20,
          requiresClueId: 'clue_acid_corroded_rope',
          response: 'Akü bakımı için asit kullanmak görevim!'
        },
        {
          id: 'dial_ozan_bottle',
          label: 'Asit şişesinde parmak izleriniz tespit edildi.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_sulfuric_acid_vial',
          response: 'Şişeyi ben doldurmuştum ama ipe dökmedim!'
        },
        {
          id: 'dial_ozan_badge',
          label: 'Dış sepet korkuluğunda kopan yaka kartı klipsiniz ve DNA\'nız bulundu!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_suspect_badge_clip',
          response: 'Tamam teslim oluyorum! Cihazı sökmesini engellemek istedim!'
        }
      ]
    },
    {
      id: 'suspect_gamze_muhendis',
      name: 'Dr. Gamze Kaya',
      title: 'Yedek Anten Sistemleri Proje Lideri',
      age: 39,
      relationToVictim: 'Selim Akça\'nın kule koordinatörlüğü görevini devralmaya hazırlanan rakip mühendis.',
      bio: 'Frekans optimizasyonu konusunda kurbanla sürekli tartışan akademisyen kökenli bir uzman.',
      initialAlibi: 'Alt kattaki telekom laboratuvarında ölçüm yapıyordu.',
      psychologicalTraits: 'Titiz, analitik düşünen, kuleden izinsiz veri akışını fark eden ilk kişi.',
      initialStress: 20,
      breakingPoint: 85,
      confessionText: 'Selim ile tartışırdık ama o bir dahiydi. Ozan\'ın panoya gizlice cihaz taktığını ben de görmüştüm!',
      dialogueOptions: [
        {
          id: 'dial_gamze_sdr',
          label: 'Kuledeki korsan SDR cihazı hakkında ne biliyorsunuz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Ozan\'ın gece nöbetlerinde gizli lehimleme yaptığını Selim Hoca\'ya ben ihbar etmiştim.'
        }
      ]
    },
    {
      id: 'suspect_tarik_guvenlik',
      name: 'Tarık Yıldız',
      title: 'Kule Güvenlik ve Asansör Şefi',
      age: 46,
      relationToVictim: 'Verici katına giriş çıkış yetkisini kontrol eden güvenlik sorumlusu.',
      bio: 'Kule asansörlerinin acil fren sisteminin kesildiğini fark eden ilk nöbetçi amiri.',
      initialAlibi: 'Giriş turnikelerinde nöbetçi memurları denetliyordu.',
      psychologicalTraits: 'Sorumluluk sahibi, kuledeki teknik arızalardan çekinen bir güvenlikçi.',
      initialStress: 25,
      breakingPoint: 80,
      confessionText: 'Ozan gece acil durum jeneratör odasına elinde takımlarla girdi, jeneratör kontrolü yapacağını söyledi!',
      dialogueOptions: [
        {
          id: 'dial_tarik_generator',
          label: 'Jeneratör odasına cinayet saatinde kim girdi?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Ozan Meriç girdi. Elinde sarı renkli yan keski ve akü çantası vardı.'
        }
      ]
    },
    {
      id: 'suspect_koray_broker',
      name: 'Koray Sönmez',
      title: 'Algoritmik Borsa Fonu Temsilcisi',
      age: 35,
      relationToVictim: 'Korsan aktarıcı üzerinden milisaniyelik borsa verilerini satın alan aracı.',
      bio: 'Londra merkezli yüksek frekanslı ticaret (HFT) fonlarına Çamlıca\'dan veri satan simsar.',
      initialAlibi: 'Ataşehir Finans Merkezi\'ndeki ofisinde işlem yapıyordu.',
      psychologicalTraits: 'Kibirli, sadece parayı düşünen, cinayetle bağlantısını reddeden bir borsacı.',
      initialStress: 30,
      breakingPoint: 90,
      confessionText: 'Ben sadece veriyi satın alırım. Ozan\'a cihazı kurması için para verdim ama kimseyi öldürmesini istemedim!',
      dialogueOptions: [
        {
          id: 'dial_koray_money',
          label: 'Ozan Meriç\'in hesabına aktarılan 2 milyon liranın kaynağı nedir?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Yazılım danışmanlık ücretiydi o, cinayetle alakam yok!'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_camlica_rf',
      category: 'siber_guvenlik',
      categoryLabel: 'BTK Frekans Denetim Raporu',
      title: 'Çamlıca Kulesi Korsan SDR Yayını Raporu',
      searchKeywords: ['camlica', 'btk', 'ozan meric', 'selim akca'],
      summary: 'Kule üzerinden yurt dışına izinsiz borsa verisi aktaran korsan sinyal tespit edilmiştir.',
      content: 'BİLGİ TEKNOLOJİLERİ VE İLETİŞİM KURUMU:\nKorsan frekans aktarımının Ozan Meriç\'in nöbet saatlerinde yapıldığı teyit edilmiştir.',
      clueConnectionIds: ['clue_rogue_rf_transmitter']
    }
  ],
  motives: [
    {
      id: 'motive_espionage_rf_coverup',
      label: 'Yasa Dışı Borsa Casusluk Cihazını ve Milyon Dolarlık Sinyal Şebekesini Korumak',
      isCorrect: true,
      description: 'Ozan Meriç\'in kuleye yerleştirdiği yasa dışı aktarıcıyı deşifre eden başmühendisi ortadan kaldırması.'
    },
    {
      id: 'motive_personal_grudge',
      label: 'Kişisel Terfi Anlaşmazlığı',
      isCorrect: false,
      description: 'Terfi anlaşmazlığı değildir.'
    },
    {
      id: 'motive_terror_sabotage',
      label: 'Ulusal Yayını Kesme Sabotajı',
      isCorrect: false,
      description: 'Terör motifi doğrulanmamıştır.'
    }
  ],
  weapons: [
    {
      id: 'weapon_acid_rope_fall',
      label: 'Sülfürik Asitle Aşındırılmış Güvenlik Halatı ve 220 Metreden Düşürme',
      isCorrect: true,
      description: 'Halatın asitle eritilip inceltilmesi sonucu kurbanın ağırlığıyla koparak boşluğa düşmesi.'
    },
    {
      id: 'weapon_electric_shock',
      label: 'Verici Anteninde Elektrik Çarpması',
      isCorrect: false,
      description: 'Elektrik çarpması bulgusu yoktur.'
    },
    {
      id: 'weapon_wrench_blow',
      label: 'Ağır İngiliz Anahtarıyla Darbe',
      isCorrect: false,
      description: 'Kafatasında künt travma izi yoktur.'
    }
  ],
  variations: [
    {
      variantId: 'v18_var_tower_sabotage',
      variantLabel: 'Gerçek 1: Teknisyenin Asit Sabotajı (Klasik)',
      culpritId: 'suspect_ozan',
      weaponId: 'weapon_acid_rope_fall',
      motiveId: 'motive_espionage_rf_coverup',
      keyEvidenceClueIds: ['clue_acid_corroded_rope', 'clue_sulfuric_acid_vial', 'clue_suspect_badge_clip'],
      keyLabResultIds: ['clue_acid_corroded_rope', 'clue_sulfuric_acid_vial'],
      keyArchiveIds: ['rec_camlica_rf'],
      conclusionSuccess: 'TEBRİKLER! Çamlıca Kulesi sabotaj cinayeti çözüldü! Asit şişesindeki parmak izi ve sepetteki DNA ile teknisyen Ozan Meriç yakalandı!',
      conclusionPartial: 'Katil bulundu ancak deliller eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_ozan',
  correctWeaponId: 'weapon_acid_rope_fall',
  correctMotiveId: 'motive_espionage_rf_coverup',
  conclusionSuccess: 'TEBRİKLER! Çamlıca Kulesi sabotaj cinayeti çözüldü! Asit şişesindeki parmak izi ve sepetteki DNA ile teknisyen Ozan Meriç yakalandı!',
  conclusionPartial: 'Katil bulundu ancak deliller eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_19_EMINONU_BALIKCILARI: CaseScenario = {
  id: 'vaka_19_eminonu_balikcilari',
  caseNumber: 19,
  title: 'Vaka 19: Eminönü Balıkçılarında Gece Yarısı Hesaplaşması',
  subtitle: 'Haliç Kıyısında Misina Teliyle Boğulma ve Gizli Kasa Anahtarı',
  difficulty: 'hard',
  category: 'murder',
  estimatedMinutes: 24,
  briefing: 'Eminönü Tarihi Galata Köprüsü altındaki kapalı balıkçı tezgahları arkasında, Tarihi Balıkçılar Kooperatifi Başkanı Şevket Reis (Şevket Yılmaz) ağır kevlar balık misinasıyla boğulmuş halde bulundu. Kurbanın boynundaki altın zincir ve ceketindeki tarihi Eminönü soğuk hava deposunun çelik kasa anahtarı zorla alınmıştır. 4 şüpheli çapraz sorguya alınmalıdır.',
  incidentTime: 'Dün Gece, 01:45',
  incidentLocation: 'Tarihi Balıkçılar Rıhtımı ve Soğuk Hava Deposu, Eminönü / Fatih',
  victim: {
    name: 'Şevket Yılmaz (Şevket Reis)',
    age: 64,
    occupation: 'Tarihi Balıkçılar Kooperatifi Başkanı & Toptancı',
    causeOfDeath: 'Kevlar takviyeli örgülü misina ile mekanik boğulma (Asfiksi)',
    foundCondition: 'Balık kasalarının arasında tahta palet üzerinde sırtüstü, boynunda derin misina kesiği ve ellerinde boğuşma izleriyle bulundu.',
    background: 'Haliç balık borsasında dönen kara para aklama ve tefeci çetesinin kayıtlarını kooperatif kasasında tutuyordu.'
  },
  locations: [
    {
      id: 'loc_fish_market_dock',
      name: 'Eminönü Balıkçılar Rıhtımı ve Tezgah Arkası',
      description: 'Islak taş zemin, tahta balık kasaları, kırık olta kamışı ve kanlı misina makarası.',
      clueIds: ['clue_kevlar_fishing_line', 'clue_broken_rod']
    },
    {
      id: 'loc_cold_storage_safe',
      name: 'Kooperatif Soğuk Hava Deposu ve Kasa Odası',
      description: 'Buzlu metal duvarlar, açık bırakılmış boş çelik kasa ve yerdeki tuz çuvalı izleri.',
      clueIds: ['clue_opened_coop_safe', 'clue_bloody_salt_sack']
    },
    {
      id: 'loc_galata_bridge_lower',
      name: 'Galata Köprüsü Altı Kafeler Önü',
      description: 'Ahşap yürüyüş yolu. Köprü korkuluklarına asılmış balıkçı montu.',
      clueIds: ['clue_fisherman_jacket_dna']
    }
  ],
  clues: [
    {
      id: 'clue_kevlar_fishing_line',
      name: '0.80mm Örgülü Kevlar Balık Misinası',
      shortDescription: 'Cinayet aleti olan ve ahşap mantar saplara sarılmış kopmaz misina teli.',
      detailedDescription: 'Kurbanın boynundaki boğma iziyle birebir uyuşan, sapında şüphelinin parmak izi olan misina.',
      locationId: 'loc_fish_market_dock',
      searchActionName: 'Misinayı cımbızla al ve laboratuvara sevk et',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Mantar Saptan Parmak İzi Geliştirme.',
          actionLabel: 'Ninhidrin Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Ahşap mantar sapta Balıkçı Kooperatifi Muhasebecisi Kenan Alptekin\'in sağ el izleri bulundu.',
      unlocksDialogueIds: ['dial_kenan_line']
    },
    {
      id: 'clue_fisherman_jacket_dna',
      name: 'Kan Lekeli Sarı Balıkçı Yağmurluğu',
      shortDescription: 'Galata Köprüsü altına atılmış sarı su geçirmez mont.',
      detailedDescription: 'İç astarında Kenan Alptekin\'in ter DNA\'sı, kolunda Şevket Reis\'in kanı bulunan yağmurluk.',
      locationId: 'loc_galata_bridge_lower',
      searchActionName: 'Yağmurluğu delil torbasına yerleştir',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'plastic_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Ter ve Kan DNA Eşleştirmesi.',
          actionLabel: 'DNA PCR Testi'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Yağmurluğun içindeki DNA Kenan Alptekin ile %100 eşleşmektedir.',
      unlocksDialogueIds: ['dial_kenan_jacket']
    },
    {
      id: 'clue_opened_coop_safe',
      name: 'Kasadan Çalınan Kara Para Defteri',
      shortDescription: 'Soğuk hava deposundaki kasada yırtılmış ve çalınmış 40 milyon liralık defter sayfası.',
      detailedDescription: 'Kenan\'ın kooperatiften zimmetine geçirdiği paraların resmi kayıtlarını içeren belge.',
      locationId: 'loc_cold_storage_safe',
      searchActionName: 'Kasa kapağını parmak izi için tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kasa Kolu Parmak İzi Analizi.',
          actionLabel: 'Parmak İzi Taraması'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Kasa kolunda Kenan Alptekin\'in parmak izi saptandı.',
      unlocksDialogueIds: ['dial_kenan_safe']
    },
    {
      id: 'clue_broken_rod',
      name: 'Kırık Karbon Olta Kamışı',
      shortDescription: 'Boğuşma esnasında kırılan özel Japon yapımı karbon olta.',
      detailedDescription: 'Üzerinde kurbanın ve katilin tırnak dokusu örnekleri bulunan kamış parçası.',
      locationId: 'loc_fish_market_dock',
      searchActionName: 'Kamışı incele',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'footstep_wood',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Doku DNA Taraması.',
          actionLabel: 'Doku Analizi'
        }
      ],
      labAnalysisReport: 'DNA RAPORU: Kurbandaki savunma tırnak izleri Kenan Alptekin\'in kollarındaki çiziklerle eşleşti.',
      unlocksDialogueIds: ['dial_kenan_scratches']
    },
    {
      id: 'clue_bloody_salt_sack',
      name: 'Kan Damlalı Balık Tuzu Çuvalı',
      shortDescription: 'Soğuk hava deposunda üzerine kan damlamış iri kaya tuzu çuvalı.',
      detailedDescription: 'Katilin kasayı açarken yaralanan elinden damlayan taze kan.',
      locationId: 'loc_cold_storage_safe',
      searchActionName: 'Kan örneğini topla',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kan DNA Profili Çıkarma.',
          actionLabel: 'DNA PCR Analizi'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Tuz çuvalındaki kan Kenan Alptekin\'e aittir.',
      unlocksDialogueIds: ['dial_kenan_blood']
    }
  ],
  suspects: [
    {
      id: 'suspect_kenan',
      name: 'Kenan Alptekin',
      title: 'Kooperatif Baş Muhasebecisi',
      age: 41,
      relationToVictim: 'Şevket Reis\'in zimmetine para geçirdiğini fark edip denetim başlattığı muhasebeci.',
      bio: 'Kooperatifin 40 milyon lirasını sanal kumarda kaybeden, Şevket Reis kasadaki defteri polise teslim etmesin diye cinayeti işleyen bir suçlu.',
      initialAlibi: 'Gece Unkapanı\'ndaki evimde uyuyordum.',
      psychologicalTraits: 'Korkak, kollarındaki tırnak çiziklerini saklamaya çalışan, DNA çıkınca hemen çöken biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Şevket Reis sabah Savcılığa gidecekti! Kasadaki defterde bütün zimmet kayıtlarım vardı! Arkasından misinayla boğdum, anahtarı alıp kasayı boşalttım! Beni affedin!',
      dialogueOptions: [
        {
          id: 'dial_kenan_general',
          label: 'Şevket Reis ile aranızdaki hesap anlaşmazlığı ne boyuttaydı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Küçük bir hesap hatası vardı sadece, büyütecek bir şey yoktu.'
        },
        {
          id: 'dial_kenan_line',
          label: 'Cinayet aleti kevlar misinanın sapında parmak iziniz çıktı.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_kevlar_fishing_line',
          response: 'O misinayı ben satın almıştım kooperatife!'
        },
        {
          id: 'dial_kenan_scratches',
          label: 'Kurbanın tırnakları arasındaki doku kollarınızdaki tırnak çizikleriyle eşleşti!',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_broken_rod',
          response: 'Kedim tırmalamıştı!'
        },
        {
          id: 'dial_kenan_blood',
          label: 'Soğuk hava deposundaki tuz çuvalında kanınız tespit edildi!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_bloody_salt_sack',
          response: 'Yeter... Hapse girmek istemedim! Her şeyi itiraf ediyorum!'
        }
      ]
    },
    {
      id: 'suspect_ahmet_reis',
      name: 'Ahmet Kaptan',
      title: 'Kooperatif 2. Başkanı & Tekne Sahibi',
      age: 58,
      relationToVictim: 'Şevket Reis\'in 30 yıllık rakibi ve kooperatif başkan adayı.',
      bio: 'Haliç balık kotası dağıtımında Şevket Reis ile sert tartışmalar yaşayan tecrübeli balıkçı.',
      initialAlibi: 'Teknesinde balık ağlarını onarıyordu.',
      psychologicalTraits: 'Sert mizaçlı, dobracı, Haliç\'in eski geleneklerine bağlı bir kaptan.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Şevket ile kavga ederdik ama onu arkadan telle boğacak kadar alçalmadım! Kenan\'ın kasadan para aşırdığını herkes biliyordu!',
      dialogueOptions: [
        {
          id: 'dial_ahmet_dispute',
          label: 'Şevket Reis ile son toplantıda neden yumruklaştınız?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Kooperatifin kasasını tek başına yönetiyordu, hesap sorunca kavga çıktı.'
        }
      ]
    },
    {
      id: 'suspect_kemal_toptanci',
      name: 'Kemal Balıkçı',
      title: 'Haliç Balık Hali Toptancısı',
      age: 49,
      relationToVictim: 'Şevket Reis\'ten 5 milyon lira alacağı olan toptancı tüccar.',
      bio: 'Senetlerini tahsil etmek için gece rıhtıma gelen, Şevket Reis\'i arayan alacaklı.',
      initialAlibi: 'Balık halinde kamyon yüklemesini kontrol ediyordu.',
      psychologicalTraits: 'Öfkeli, parasının peşinde koşan ancak cinayetle ilgisi olmayan bir tüccar.',
      initialStress: 30,
      breakingPoint: 80,
      confessionText: 'Paramı istedim sadece! Şevket bana "Muhasebeci Kenan kasayı açsın, paranı ödeyeceğim" demişti!',
      dialogueOptions: [
        {
          id: 'dial_kemal_debt',
          label: 'Gece rıhtımda Şevket Reis\'i gördünüz mü?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Saat 01:00\'de konuştuk, beni soğuk hava deposuna yönlendirdi.'
        }
      ]
    },
    {
      id: 'suspect_selim_gecebekcisi',
      name: 'Selim Usta',
      title: 'Soğuk Hava Deposu Gece Bekçisi',
      age: 52,
      relationToVictim: 'Soğuk hava deposunun gece giriş çıkışlarını tutan bekçi.',
      bio: 'Cinayet saatinde kulübede uyuyakaldığını iddia eden emektar çalışan.',
      initialAlibi: 'Depo girişindeki güvenlik kulübesindeydi.',
      psychologicalTraits: 'Korkak, ihmalinden dolayı suçlanmaktan çekinen biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Kenan Bey gece telaşla geldi, kasanın anahtarını istedi. Ben uyurken depoya girmiş!',
      dialogueOptions: [
        {
          id: 'dial_selim_entry',
          label: 'Soğuk hava deposuna gece kimler girdi?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Muhasebeci Kenan girdi, elinde sarı bir mont vardı ve nefes nefeseydi.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_eminonu_audit',
      category: 'adli_muhasebe',
      categoryLabel: 'Maliye ve Kooperatif Denetim Raporu',
      title: 'Eminönü Balıkçılar Kooperatifi Zimmet Dosyası',
      searchKeywords: ['eminonu', 'sevket yilmaz', 'kenan alptekin', 'zimmet'],
      summary: 'Kenan Alptekin\'in kooperatif hesabından 40 milyon TL aktardığı tespit edilmiştir.',
      content: 'MALİ ŞUBE RAPORU:\nŞevket Yılmaz\'ın teftiş raporu cinayetten 1 gün önce tamamlanmıştı.',
      clueConnectionIds: ['clue_opened_coop_safe']
    }
  ],
  motives: [
    {
      id: 'motive_embezzlement_coverup',
      label: '40 Milyon TL\'lik Zimmet ve Yolsuzluk Belgelerini Kasadan Çalıp Yok Etmek',
      isCorrect: true,
      description: 'Kenan Alptekin\'in kumar borçları yüzünden yaptığı hırsızlığı gizlemek için Şevket Reis\'i öldürmesi.'
    },
    {
      id: 'motive_fish_quota_fight',
      label: 'Balık Kotası Paylaşım Kavgası',
      isCorrect: false,
      description: 'Kota kavgası değildir.'
    },
    {
      id: 'motive_theft_gold_chain',
      label: 'Boyundaki Altın Zinciri Çalma Soygunu',
      isCorrect: false,
      description: 'Basit soygun motifi ana cinayet sebebi değildir.'
    }
  ],
  weapons: [
    {
      id: 'weapon_kevlar_line',
      label: '0.80mm Örgülü Kevlar Balık Misinası Garrot',
      isCorrect: true,
      description: 'Arkadan boyna dolanıp çekilen kopmaz kevlar misina ile boğma.'
    },
    {
      id: 'weapon_fish_cleaver',
      label: 'Balık Satırı ile Kesme',
      isCorrect: false,
      description: 'Kesici satır yarası yoktur.'
    },
    {
      id: 'weapon_harpoon_strike',
      label: 'Zıpkın Ucu ile Kalbe Darbe',
      isCorrect: false,
      description: 'Zıpkın yarası bulunmamaktadır.'
    }
  ],
  variations: [
    {
      variantId: 'v19_var_accountant_strangle',
      variantLabel: 'Gerçek 1: Muhasebecinin Zimmet Cinayeti (Klasik)',
      culpritId: 'suspect_kenan',
      weaponId: 'weapon_kevlar_line',
      motiveId: 'motive_embezzlement_coverup',
      keyEvidenceClueIds: ['clue_kevlar_fishing_line', 'clue_fisherman_jacket_dna', 'clue_bloody_salt_sack'],
      keyLabResultIds: ['clue_kevlar_fishing_line', 'clue_fisherman_jacket_dna'],
      keyArchiveIds: ['rec_eminonu_audit'],
      conclusionSuccess: 'TEBRİKLER! Eminönü Balıkçıları cinayeti aydınlatıldı! Misinadaki parmak izi ve tuz çuvalındaki kan DNA\'sıyla muhasebeci Kenan Alptekin yakalandı!',
      conclusionPartial: 'Katil bulundu ancak deliller eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_kenan',
  correctWeaponId: 'weapon_kevlar_line',
  correctMotiveId: 'motive_embezzlement_coverup',
  conclusionSuccess: 'TEBRİKLER! Eminönü Balıkçıları cinayeti aydınlatıldı! Misinadaki parmak izi ve tuz çuvalındaki kan DNA\'sıyla muhasebeci Kenan Alptekin yakalandı!',
  conclusionPartial: 'Katil bulundu ancak deliller eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_20_ORTAKOY_KUMPIRCILER: CaseScenario = {
  id: 'vaka_20_ortakoy_kumpirciler',
  caseNumber: 20,
  title: 'Vaka 20: Ortaköy Kumpirciler Çıkmazında Esrarengiz Çanta',
  subtitle: 'Tarihi Camii Arkasında Sahte Elmas ve Karbonmonoksit Tuzağı',
  difficulty: 'hard',
  category: 'poison',
  estimatedMinutes: 24,
  briefing: 'Ortaköy Meydanı Büyük Mecidiye Camii arkasındaki tarihi çıkmaz sokakta kiralık bir fırın deposunda, uluslararası mücevher kuryesi Vural Çakır depodaki endüstriyel fırın gazının açık bırakılmasıyla karbonmonoksit zehirlenmesinden ölü bulundu. Kurbanın yanındaki diplomat çantasındaki 2 milyon dolarlık pırlantaların yerine cam imitasyonlar yerleştirilmiştir. 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Gece, 02:20',
  incidentLocation: 'Mecidiye Camii Yanı Tarihi Taş Depo, Ortaköy / Beşiktaş',
  victim: {
    name: 'Vural Çakır',
    age: 37,
    occupation: 'Uluslararası Zırhlı Mücevher Kuryesi',
    causeOfDeath: 'Kapalı alanda akut karbonmonoksit (CO) zehirlenmesine bağlı asfiksi',
    foundCondition: 'Taş deponun ahşap sandalyesinde oturur vaziyette, elinde açık diplomat çantası ve sahte elmaslarla bulundu.',
    background: 'Cenevre ve Kapalıçarşı arasında yüksek değerli elmas transferi yapıyordu.'
  },
  locations: [
    {
      id: 'loc_ortakoy_bakery_store',
      name: 'Ortaköy Taş Fırın Deposu İçi',
      description: 'Gaz vanası açık bırakılmış endüstriyel kumpir fırını, diplomat çantası ve cam sahte pırlantalar.',
      clueIds: ['clue_manipulated_gas_valve', 'clue_fake_diamond_bag']
    },
    {
      id: 'loc_ortakoy_pier_alley',
      name: 'Büyük Mecidiye Camii Rıhtım Çıkmazı',
      description: 'Boğaza bakan tarihi sokak. Yağmur mazgalına düşmüş gerçek elmas kesesi.',
      clueIds: ['clue_real_diamond_pouch', 'clue_torn_swiss_passport']
    },
    {
      id: 'loc_ortakoy_square_cafe',
      name: 'Ortaköy Meydan Nöbetçi Çay Ocağı',
      description: 'Gece açık çay ocağı güvenlik kameraları ve taksi durağı logları.',
      clueIds: ['clue_taxi_receipt_ortakoy']
    }
  ],
  clues: [
    {
      id: 'clue_manipulated_gas_valve',
      name: 'Açık Bırakılmış Doğalgaz Vanası ve Pense İzi',
      shortDescription: 'Güvenlik emniyet mandalı kırılmış endüstriyel fırın gaz vanası.',
      detailedDescription: 'Katilin vanayı kasten açık bırakmak için kullandığı aletin çene izleri.',
      locationId: 'loc_ortakoy_bakery_store',
      searchActionName: 'Vana kolunu topla ve parmak izi tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Metal Vana Kolundan Parmak İzi Kaldırma.',
          actionLabel: 'Siyanoakrilat Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Vana kolunda kurbanın iş ortağı ve kuyumcu Tarık Güven\'in sağ el izleri bulundu.',
      unlocksDialogueIds: ['dial_tarik_valve']
    },
    {
      id: 'clue_real_diamond_pouch',
      name: 'Mazgala Saklanmış Gerçek Elmas Kesesi',
      shortDescription: 'Cami yanındaki mazgala kaçarken gizlenen 2 milyon dolarlık gerçek pırlanta kesesi.',
      detailedDescription: 'Üzerinde Tarık Güven\'in deri döküntüsü ve kurbanın parmak izi olan kadife kese.',
      locationId: 'loc_ortakoy_pier_alley',
      searchActionName: 'Keseyi mazgaldan çıkar',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kumaş Keseden DNA Profili Çıkarma.',
          actionLabel: 'DNA PCR Testi'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Kese üzerindeki ter ve DNA Tarık Güven ile tam eşleşmektedir.',
      unlocksDialogueIds: ['dial_tarik_diamonds']
    },
    {
      id: 'clue_fake_diamond_bag',
      name: 'Diplomat Çantasındaki Cam Sahte Taşlar',
      shortDescription: 'Çantadaki gerçek taşlarla değiştirilen yüksek kaliteli zirkonyum taklitler.',
      detailedDescription: 'Tarık Güven\'in Kapalıçarşı atölyesinde kesilen sahte taş serisi.',
      locationId: 'loc_ortakoy_bakery_store',
      searchActionName: 'Sahte taşları spektrometreye koy',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Lazer Gravür ve Seri No İncelemesi.',
          actionLabel: 'Spektrometre Analizi'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Sahte taşlar Tarık Güven\'in atölyesindeki lazer kesim cihazıyla işaretlenmiştir.',
      unlocksDialogueIds: ['dial_tarik_fakes']
    },
    {
      id: 'clue_torn_swiss_passport',
      name: 'Yırtılmış İsviçre Kurye Pasaportu',
      shortDescription: 'Kurbanın ceketinden alınıp yırtılan diplomatik kurye belgesi.',
      detailedDescription: 'Üzerinde katilin kanlı başparmak izi bulunan kimlik parçası.',
      locationId: 'loc_ortakoy_pier_alley',
      searchActionName: 'Pasaport parçalarını topla',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Ninhidrin Parmak İzi Geliştirme.',
          actionLabel: 'Ninhidrin Testi'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Pasaportta Tarık Güven\'in kanlı parmak izi tespit edildi.',
      unlocksDialogueIds: ['dial_tarik_passport']
    },
    {
      id: 'clue_taxi_receipt_ortakoy',
      name: 'Ortaköy Meydanı Taksi Fişi',
      shortDescription: 'Gece 02:35\'te Ortaköy\'den Havalimanı yönüne binen yolcunun fişi.',
      detailedDescription: 'Tarık Güven\'in kredi kartıyla ödediği kaçış taksi fişi.',
      locationId: 'loc_ortakoy_square_cafe',
      searchActionName: 'Fişi ve plaka kamerasını eşleştir',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Siber Kart ve Taksi Kamera Eşlemesi.',
          actionLabel: 'Siber Takip'
        }
      ],
      labAnalysisReport: 'SİBER ŞUBE: Tarık Güven cinayetten hemen sonra taksiyle kaçarken kameraya yakalanmıştır.',
      unlocksDialogueIds: ['dial_tarik_taxi']
    }
  ],
  suspects: [
    {
      id: 'suspect_tarik',
      name: 'Tarık Güven',
      title: 'Kapalıçarşı Mücevheratçı & Ortak',
      age: 45,
      relationToVictim: 'Vural\'ın elmasları teslim edeceği Kapalıçarşı toptancısı.',
      bio: 'Büyük borçları olan, gerçek elmasları sahteleriyle değiştirip kuryeyi depoda zehirleyerek yurt dışına kaçmayı planlayan acımasız bir kuyumcu.',
      initialAlibi: 'Gece Nuruosmaniye\'deki dükkanımda kasa sayımı yapıyordum.',
      psychologicalTraits: 'Kibirli, sahte taşların anlaşılamayacağını sanan ama vanadaki parmak izi ve mazgaldaki elmaslar çıkınca itiraf eden biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Vural bana güveniyordu. Depoda buluştuk, kahvesine uyku ilacı koydum. Sonra gerçek elmasları alıp sahteleri koydum ve gaz vanasını açıp kapıyı kilitledim! Bütün borçlarımı silecekti o elmaslar!',
      dialogueOptions: [
        {
          id: 'dial_tarik_general',
          label: 'Vural Çakır ile gece buluşma planınız var mıydı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Sabah Kapalıçarşı\'da buluşacaktık, gece Ortaköy\'e gittiğinden haberim yoktu.'
        },
        {
          id: 'dial_tarik_valve',
          label: 'Kırılan gaz vanası kolunda parmak iziniz çıktı.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_manipulated_gas_valve',
          response: 'O depoyu zaman zaman kiralıyoruz, eski izimdir!'
        },
        {
          id: 'dial_tarik_diamonds',
          label: 'Mazgala sakladığınız gerçek elmas kesesinde DNA\'nız tespit edildi.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_real_diamond_pouch',
          response: 'O keseyi ben oraya koymadım!'
        },
        {
          id: 'dial_tarik_passport',
          label: 'Kurbanın yırtılan pasaportunda kanlı parmak iziniz bulundu!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_torn_swiss_passport',
          response: 'Kahretsin... İtiraf ediyorum! Beni batmaktan kurtaracak tek şey o taşlardı!'
        }
      ]
    },
    {
      id: 'suspect_berk_kurye',
      name: 'Berk Sancak',
      title: 'Zırhlı Kurye Şirketi Bölge Müdürü',
      age: 39,
      relationToVictim: 'Vural Çakır\'ın bağlı olduğu uluslararası güvenlik şirketinin şefi.',
      bio: 'Kurye rotasını bilen, kurbanın Ortaköy\'deki gizli depoya gideceğinden haberdar olan yönetici.',
      initialAlibi: 'Levent\'teki şirket operasyon merkezinde nöbetteydi.',
      psychologicalTraits: 'Disiplinli, güvenlik protokollerine bağlı, kuryenin öldürülmesine çok öfkelenen bir eski asker.',
      initialStress: 20,
      breakingPoint: 85,
      confessionText: 'Vural bizim en güvenilir kuryemizdi. Tarık Güven ona güven vermeseydi o depoya asla gitmezdi!',
      dialogueOptions: [
        {
          id: 'dial_berk_route',
          label: 'Vural\'ın teslimat rotasını kimler biliyordu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Sadece ben, Vural ve taşları teslim alacak olan Tarık Güven biliyordu.'
        }
      ]
    },
    {
      id: 'suspect_melahat_firinci',
      name: 'Melahat Taş',
      title: 'Ortaköy Tarihi Taş Fırın Deposu Sahibi',
      age: 58,
      relationToVictim: 'Depoyu Tarık Güven\'e kiralayan mülk sahibi.',
      bio: 'Ortaköy\'de fırın işleten, kiralık depoda gaz kaçağı olduğunu ilk fark eden mahalle sakini.',
      initialAlibi: 'Meydandaki kumpir fırınında gece vardiyasını denetliyordu.',
      psychologicalTraits: 'Konuşkan, mahalledeki her şeyi bilen ancak olaydan ötürü şoka girmiş bir esnaf.',
      initialStress: 30,
      breakingPoint: 75,
      confessionText: 'Tarık Bey anahtarı benden akşam aldı, "Kapalıçarşı\'dan gelen birkaç emaneti koyacağım" dedi. Gazı kasten açacağını nereden bileyim!',
      dialogueOptions: [
        {
          id: 'dial_melahat_rent',
          label: 'Depo anahtarını gece kime teslim ettiniz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Tarık Güven\'e verdim. Aceleyle girdi ve içeriden kapıyı kilitledi.'
        }
      ]
    },
    {
      id: 'suspect_canan_koleksiyoner',
      name: 'Canan Ertekin',
      title: 'Değerli Taş Koleksiyoncusu & Müşteri',
      age: 46,
      relationToVictim: 'Cenevre\'den gelen 2 milyon dolarlık pırlantaların asıl alıcısı.',
      bio: 'İsviçre müzayedesinden pırlantaları satın alan ve teslimat için Ortaköy\'de bekleyen iş insanı.',
      initialAlibi: 'Çırağan Sarayı\'ndaki süitinde teslimat telefonunu bekliyordu.',
      psychologicalTraits: 'Zarif, yüksek statülü, sahte taşları görünce dolandırıldığını anlayan bir koleksiyoncu.',
      initialStress: 25,
      breakingPoint: 90,
      confessionText: 'Pırlantaların bedelini İsviçre bankasına peşin ödedim! Tarık bana sahte taş vermeye kalktı!',
      dialogueOptions: [
        {
          id: 'dial_canan_payment',
          label: 'Teslimat için Tarık Güven ile nasıl anlaştınız?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Gece yarısı Ortaköy\'de teslim edecekti ama bana ulaşamadı.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_ortakoy_diamonds',
      category: 'adli_envanter',
      categoryLabel: 'İsviçre Gümrük ve Sigorta Raporu',
      title: 'Cenevre-İstanbul Elmas Sevkiyat Kaydı',
      searchKeywords: ['ortakoy', 'vural cakir', 'tarik guven', 'elmas'],
      summary: '2 milyon dolar değerindeki elmasların teslimat sorumlusu Tarık Güven olarak bildirilmiştir.',
      content: 'GÜMRÜK KAÇAKÇILIK RAPORU:\nTarık Güven\'in son 6 aydır yüksek miktarda borç baskısı altında olduğu belgelenmiştir.',
      clueConnectionIds: ['clue_real_diamond_pouch']
    }
  ],
  motives: [
    {
      id: 'motive_diamond_heist_swap',
      label: '2 Milyon Dolarlık Elmasları Sahteleriyle Değiştirip Gasp Etmek',
      isCorrect: true,
      description: 'Tarık Güven\'in kuryeyi karbonmonoksit ile zehirleyip pırlantaları çalarak kaçma planı.'
    },
    {
      id: 'motive_accidental_gas_leak',
      label: 'Fırın Gazı Kaçağı Kazası',
      isCorrect: false,
      description: 'Kaza süsü verilmiş taammüden cinayettir.'
    },
    {
      id: 'motive_kumpir_turf_feud',
      label: 'Meydan Tezgah Paylaşım Kavgası',
      isCorrect: false,
      description: 'Esnaf kavgası motifi doğrulanmamıştır.'
    }
  ],
  weapons: [
    {
      id: 'weapon_carbon_monoxide_valve',
      label: 'Müdahale Edilmiş Fırın Vanası ve Karbonmonoksit Gazı Zehirlenmesi',
      isCorrect: true,
      description: 'Kapalı depoda gaz vanasının kasıtlı açılarak kurbanın karbonmonoksit ile boğulması.'
    },
    {
      id: 'weapon_poison_coffee',
      label: 'Zehirli Kahve ile Kalp Krizi',
      isCorrect: false,
      description: 'Kahvede sadece hafif uyku ilacı vardı, ölüm sebebi karbonmonoksittir.'
    },
    {
      id: 'weapon_stabbing_chisel',
      label: 'Mücevher Keski Bıçağı ile Yaralama',
      isCorrect: false,
      description: 'Kesici delici alet yarası yoktur.'
    }
  ],
  variations: [
    {
      variantId: 'v20_var_diamond_swap_gas',
      variantLabel: 'Gerçek 1: Kuyumcunun Gaz Tuzağı ve Elmas Soygunu (Klasik)',
      culpritId: 'suspect_tarik',
      weaponId: 'weapon_carbon_monoxide_valve',
      motiveId: 'motive_diamond_heist_swap',
      keyEvidenceClueIds: ['clue_manipulated_gas_valve', 'clue_real_diamond_pouch', 'clue_torn_swiss_passport'],
      keyLabResultIds: ['clue_manipulated_gas_valve', 'clue_real_diamond_pouch'],
      keyArchiveIds: ['rec_ortakoy_diamonds'],
      conclusionSuccess: 'TEBRİKLER! Ortaköy Kumpirciler Çıkmazı cinayeti çözüldü! Gaz vanasındaki parmak izi ve saklanan elmaslardaki DNA ile kuyumcu Tarık Güven yakalandı!',
      conclusionPartial: 'Katil bulundu ancak deliller eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_tarik',
  correctWeaponId: 'weapon_carbon_monoxide_valve',
  correctMotiveId: 'motive_diamond_heist_swap',
  conclusionSuccess: 'TEBRİKLER! Ortaköy Kumpirciler Çıkmazı cinayeti çözüldü! Gaz vanasındaki parmak izi ve saklanan elmaslardaki DNA ile kuyumcu Tarık Güven yakalandı!',
  conclusionPartial: 'Katil bulundu ancak deliller eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};
