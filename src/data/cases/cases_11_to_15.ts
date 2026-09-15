import { CaseScenario } from '../../types/karanlikMasaTypes';

export const CASE_11_NISANTASI_MODA: CaseScenario = {
  id: 'vaka_11_nisantasi_moda',
  caseNumber: 11,
  title: 'Vaka 11: Nişantaşı Moda Haftası Kulisinde Sabotaj',
  subtitle: 'Haute Couture Defilesinde Ölümcül Kürk Astarı',
  difficulty: 'medium',
  category: 'poison',
  estimatedMinutes: 24,
  briefing: 'İstanbul Moda Haftası\'nın Nişantaşı\'ndaki tarihi konakta düzenlenen kapanış defilesinde, dünyaca ünlü başmanken Leyla Karaca podyuma çıkmadan 10 dakika önce kuliste fenalaşarak hayatını kaybetmiştir. Giydiği milyon dolarlık özel dikim ipek elbisenin astarına öldürücü dozda Dimetil Cıva nörotoksini emdirildiği belirlenmiştir. Kulis çevresindeki 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Gece, 21:15',
  incidentLocation: 'Abdi İpekçi Caddesi, Tarihi Konak Kulis Alanı, Nişantaşı / Şişli',
  victim: {
    name: 'Leyla Karaca',
    age: 27,
    occupation: 'Uluslararası Baş Manken & Moda İkonu',
    causeOfDeath: 'Deri yoluyla emilen Dimetil Cıva nörotoksinine bağlı solunum yetmezliği',
    foundCondition: 'Makyaj masasının önünde yerde, üzerinde yırtılmış zümrüt yeşili ipek defile elbisesiyle bulundu.',
    background: 'Paris ve Milano moda haftalarında fırtına gibi esen, baş tasarımcının yeni koleksiyonunun tek yüzüydü.'
  },
  locations: [
    {
      id: 'loc_fashion_backstage',
      name: 'Nişantaşı Konak VIP Kulis Odası',
      description: 'Işıklı makyaj aynaları, askıda duran tasarım elbiseler ve yerdeki kırık parfüm şişesi.',
      clueIds: ['clue_silk_dress_toxin', 'clue_broken_perfume_bottle']
    },
    {
      id: 'loc_sewing_workshop',
      name: 'Kulis Arkası Terzi ve Dikiş Atölyesi',
      description: 'Dikiş makineleri, kumaş topları, terzi makası ve çöp kutusunda atılmış kimyasal damlalık.',
      clueIds: ['clue_chemical_dropper', 'clue_tailor_scissors']
    },
    {
      id: 'loc_runway_catwalk',
      name: 'Ana Podyum ve VIP Protokol Locası',
      description: 'Spot ışıkları altındaki mermer podyum. VIP masasında unutulmuş özel not defteri.',
      clueIds: ['clue_fashion_diary']
    }
  ],
  clues: [
    {
      id: 'clue_silk_dress_toxin',
      name: 'Zehirli İpek Elbise Yakalığı',
      shortDescription: 'Mankenin boynuna ve omuzlarına temas eden ipek elbise astarı.',
      detailedDescription: 'Deriyle temas ettiğinde dakikalar içinde kana karışan Dimetil Cıva emdirilmiş astar.',
      locationId: 'loc_fashion_backstage',
      searchActionName: 'Kumaş astarından steril kesit al ve kromatografiye gönder',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kumaş Toksisite Analizi: Kumaş liflerindeki zehir bileşenini ayrıştır.',
          actionLabel: 'Toksisite Kromatografisi'
        }
      ],
      labAnalysisReport: 'TOKSİKOLOJİ: Kumaşta saf Dimetil Cıva saptandı. Bu madde rakip tasarımcı Melis Vural\'ın laboratuvarında sipariş edilmişti.',
      unlocksDialogueIds: ['dial_melis_toxin']
    },
    {
      id: 'clue_chemical_dropper',
      name: 'Cam Kimyasal Damlalık ve Pipet',
      shortDescription: 'Dikiş odası çöpünde beze sarılı bulunan 5ml cam damlalık.',
      detailedDescription: 'Zehri elbise astarına damlatmak için kullanılan aparattaki parmak izleri.',
      locationId: 'loc_sewing_workshop',
      searchActionName: 'Damlalığı cımbızla alıp fırınla',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Parmak İzi Geliştirme: Cam yüzeydeki izleri şüphelilerle eşleştir.',
          actionLabel: 'AFIS Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Damlalık üzerinde baş tasarımcı asistanı Melis Vural\'ın sağ işaret parmak izi saptandı.',
      unlocksDialogueIds: ['dial_melis_dropper']
    },
    {
      id: 'clue_fashion_diary',
      name: 'Kurbanın Gizli Günlüğü ve Tehdit Mesajları',
      shortDescription: 'VIP locasındaki çantada bulunan kurbanın kilitli günlüğü.',
      detailedDescription: 'Melis Vural\'ın Leyla\'yı "Bu podyuma çıkarsan sonun olur" diye tehdit ettiği el yazısı notlar.',
      locationId: 'loc_runway_catwalk',
      searchActionName: 'Günlüğü aç ve son sayfaları oku',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Grafoloji ve Mürekkep Tarihlendirme.',
          actionLabel: 'Yazı İncelemesi'
        }
      ],
      labAnalysisReport: 'GRAFOLOJİ RAPORU: Tehdit notlarındaki el yazısı Melis Vural ile %100 uyuşmaktadır.',
      unlocksDialogueIds: ['dial_melis_threat']
    },
    {
      id: 'clue_broken_perfume_bottle',
      name: 'Kırık Özel Parfüm Şişesi',
      shortDescription: 'Makyaj masasında zehir kokusunu bastırmak için kırılmış ağır gül esansı şişesi.',
      detailedDescription: 'Olay yerindeki kimyasal kokuyu kamufle etmek için kasıtlı parçalanmış şişe.',
      locationId: 'loc_fashion_backstage',
      searchActionName: 'Cam kırıklarını topla',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Cam Kenarındaki Kan/Doku DNA Taraması.',
          actionLabel: 'DNA PCR Testi'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Şişeyi kırarken elini kesen Melis Vural\'ın kan damlaları cam üzerinde bulundu.',
      unlocksDialogueIds: ['dial_melis_cut']
    },
    {
      id: 'clue_tailor_scissors',
      name: 'Titanyum Terzi Makası',
      shortDescription: 'Elbisenin astarını kesip zehirli kumaşı monte etmekte kullanılan makas.',
      detailedDescription: 'Üzerinde zehirli kumaş iplik lifleri kalıntısı var.',
      locationId: 'loc_sewing_workshop',
      searchActionName: 'Makası delil torbasına al',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kumaş Lif Mikroskopisi.',
          actionLabel: 'Lif Analizi'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Makastaki lifler zehirli elbise astarıyla aynı mikroskobik dokuya sahiptir.',
      unlocksDialogueIds: ['dial_melis_scissors']
    }
  ],
  suspects: [
    {
      id: 'suspect_melis',
      name: 'Melis Vural',
      title: 'Kıdemli Tasarımcı & İkinci Manken',
      age: 28,
      relationToVictim: 'Leyla\'nın gölgesinde kalan ve baş mankenliği elinden alınan rakibi.',
      bio: 'Yıllardır podyumun bir numarası olmak isteyen, Leyla\'nın tüm uluslararası sözleşmelerini kıskanan hırslı bir modacı.',
      initialAlibi: 'O saatte mankenlerin saç tasarımını kontrol ediyordum.',
      psychologicalTraits: 'Narsist, kibirli, kusursuz olduğunu düşünen ama elindeki kesik ve DNA çıkınca histeri krizine giren biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'O kız hiçbir şeyi hak etmiyordu! Bütün tasarımları ben çizdim ama o çıkıp alkışları topluyordu! O elbiseyi sadece benim giymem gerekiyordu! Zehri ben sürdüm astarına!',
      dialogueOptions: [
        {
          id: 'dial_melis_general',
          label: 'Defile öncesinde Leyla Hanım ile aranızda ne yaşandı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Son derece heyecanlıydı. Ben ona yardımcı olmak için elbisesini giydirdim sadece.'
        },
        {
          id: 'dial_melis_threat',
          label: 'Kurbanın günlüğündeki tehdit mesajlarında sizin el yazınız çıktı.',
          tone: 'factual',
          stressDelta: 15,
          requiresClueId: 'clue_fashion_diary',
          response: 'Aramızda mesleki bir tartışma olmuştu sadece!'
        },
        {
          id: 'dial_melis_cut',
          label: 'Kulis masasında kırılan parfüm şişesinde sizin kanınız bulundu, elinizdeki yara bandı bunu kanıtlıyor!',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_broken_perfume_bottle',
          response: 'Makyaj yaparken aynam kırılmıştı, onunla alakası yok!'
        },
        {
          id: 'dial_melis_dropper',
          label: 'Dikiş odasında bulunan zehirli damlalıkta sağ işaret parmak iziniz saptandı!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_chemical_dropper',
          response: 'Susun! Yeter! Bütün hayatımı çaldı benden! Evet ben yaptım!'
        }
      ]
    },
    {
      id: 'suspect_cihan_soylu',
      name: 'Cihan Soylu',
      title: 'Moda Evi Sahibi & Baş Finansör',
      age: 52,
      relationToVictim: 'Leyla\'nın 10 milyon dolarlık Paris transferini engellemeye çalışan patronu.',
      bio: 'Moda evinin batmasını engellemek için Leyla\'yı sözleşmeyle bağlamaya çalışan otoriter iş insanı.',
      initialAlibi: 'Defile öncesi protokol salonunda yabancı alıcılarla kokteylde kadeh kaldırıyordum.',
      psychologicalTraits: 'Soğukkanlı, ticari çıkarlarını savunan, skandaldan korkan bir yönetici.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Leyla giderse şirketim batardı ama onu öldürmedim! Melis\'in kuliste gizlice elbiseyle uğraştığını ben de gördüm!',
      dialogueOptions: [
        {
          id: 'dial_cihan_contract',
          label: 'Leyla Karaca\'nın şirketten ayrılmak istediği doğru mu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, Paris\'ten büyük bir teklif almıştı ama biz sözleşmesini uzatmak üzereydik.'
        },
        {
          id: 'dial_cihan_melis',
          label: 'Melis Vural\'ın elbiseye müdahale ettiğini gördünüz mü?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Dikiş odasında terzi makasıyla bir şeyler kesiyordu, telaşlıydı.'
        }
      ]
    },
    {
      id: 'suspect_ece_stilist',
      name: 'Ece Stilist',
      title: 'Kulis Baş Stilisti & Makyöz',
      age: 26,
      relationToVictim: 'Leyla\'nın 3 yıldır kişisel makyaj ve giyim asistanı.',
      bio: 'Leyla\'nın son anlarına tanıklık eden, kurbanın boynundaki yanıkları ilk fark eden kişi.',
      initialAlibi: 'Olay anında mankenlerin ayakkabılarını düzenliyordum.',
      psychologicalTraits: 'Şok içinde, ağlayan, Leyla\'nın fenalaşmasını anlatırken sesi titreyen genç bir çalışan.',
      initialStress: 40,
      breakingPoint: 80,
      confessionText: 'Leyla elbiseyi giyer giymez "Boynum yanıyor, nefes alamıyorum" dedi ve yere yığıldı! Melis Hanım hemen parfüm şişesini kırıp ortalığı kokuttu!',
      dialogueOptions: [
        {
          id: 'dial_ece_perfume',
          label: 'Kırılan parfüm şişesi hakkında ne biliyorsunuz?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Melis Hanım koşarak geldi ve masadaki şişeyi bilerek yere fırlattı, keskin koku zehir kokusunu bastırdı!'
        }
      ]
    },
    {
      id: 'suspect_arda_karaca',
      name: 'Arda Karaca',
      title: 'Kurbanın Kardeşi & Eski Menajeri',
      age: 30,
      relationToVictim: 'Leyla\'nın finansal işlerini yöneten kardeşi.',
      bio: 'Ablasıyla komisyon anlaşmazlığı yüzünden davalık olan ama son günlerde barışmaya çalışan menajer.',
      initialAlibi: 'Konak girişinde basın mensuplarını karşılıyordum.',
      psychologicalTraits: 'Öfkeli, basına ateş püsküren, ablasının katilinin bir an önce bulunmasını isteyen bir kardeş.',
      initialStress: 30,
      breakingPoint: 90,
      confessionText: 'Ablam bana Melis\'in kendisine kin beslediğini, elbiselerini gizlice kestiğini söylemişti!',
      dialogueOptions: [
        {
          id: 'dial_arda_threat',
          label: 'Ablanızın tehdit aldığını biliyor muydunuz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, Melis ona "O podyum benim, sana bırakmam" diye mesajlar atıyordu.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_fashion_autopsy',
      category: 'adli_toksikoloji',
      categoryLabel: 'Adli Tıp Toksikoloji Raporu',
      title: 'Leyla Karaca Otopsi Raporu',
      searchKeywords: ['leyla karaca', 'dimetil civa', 'nisantasi', 'zehir'],
      summary: 'Ölüm sebebi deri temasıyla saniyeler içinde kan dolaşımına geçen organik cıva zehirlenmesidir.',
      content: 'ADLİ TIP RAPORU:\nKurbanın boyun ve omuz derisinde yüksek yoğunlukta Dimetil Cıva emilimi ve lokal nekroz tespit edilmiştir.',
      clueConnectionIds: ['clue_silk_dress_toxin']
    }
  ],
  motives: [
    {
      id: 'motive_fashion_jealousy',
      label: 'Mesleki Kıskançlık ve Baş Mankenlik Sözleşmesini Ele Geçirmek',
      isCorrect: true,
      description: 'Melis Vural\'ın Leyla\'yı ortadan kaldırarak hem defilenin baş mankeni olmak hem de 5 milyon dolarlık Paris sözleşmesini kapmak istemesi.'
    },
    {
      id: 'motive_clothing_theft',
      label: 'Tasarım Elbise Hırsızlığı',
      isCorrect: false,
      description: 'Hırsızlık motifi bulunmamaktadır.'
    },
    {
      id: 'motive_insurance_fraud',
      label: 'Sigorta Dolandırıcılığı',
      isCorrect: false,
      description: 'Sigorta tazminatı motifi doğrulanmamıştır.'
    }
  ],
  weapons: [
    {
      id: 'weapon_mercury_dress',
      label: 'Elbise Astarına Emdirilmiş Dimetil Cıva Nörotoksini',
      isCorrect: true,
      description: 'İpek elbisenin astarına damlatılan ölümcül nörotoksin ile ciltten zehirleme.'
    },
    {
      id: 'weapon_strangulation_scarf',
      label: 'İpek Fular ile Boğma',
      isCorrect: false,
      description: 'Mekanik boğulma izi yoktur.'
    },
    {
      id: 'weapon_poison_champagne',
      label: 'Zehirli Şampanya Kadehi',
      isCorrect: false,
      description: 'Midede toksik maddeye rastlanmamıştır.'
    }
  ],
  variations: [
    {
      variantId: 'v11_var_runway_poison',
      variantLabel: 'Gerçek 1: Kıskanç Tasarımcının Zehirli Elbisesi (Klasik)',
      culpritId: 'suspect_melis',
      weaponId: 'weapon_mercury_dress',
      motiveId: 'motive_fashion_jealousy',
      keyEvidenceClueIds: ['clue_silk_dress_toxin', 'clue_chemical_dropper', 'clue_broken_perfume_bottle'],
      keyLabResultIds: ['clue_silk_dress_toxin', 'clue_chemical_dropper'],
      keyArchiveIds: ['rec_fashion_autopsy'],
      conclusionSuccess: 'TEBRİKLER! Nişantaşı Moda Haftası cinayeti aydınlatıldı! Damlalıktaki parmak izi ve kırık şişedeki kan DNA\'sıyla Melis Vural yakalandı!',
      conclusionPartial: 'Katil bulundu ancak delil zinciri eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_melis',
  correctWeaponId: 'weapon_mercury_dress',
  correctMotiveId: 'motive_fashion_jealousy',
  conclusionSuccess: 'TEBRİKLER! Nişantaşı Moda Haftası cinayeti aydınlatıldı! Damlalıktaki parmak izi ve kırık şişedeki kan DNA\'sıyla Melis Vural yakalandı!',
  conclusionPartial: 'Katil bulundu ancak delil zinciri eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_12_RUMELI_HISARI: CaseScenario = {
  id: 'vaka_12_rumeli_hisari',
  caseNumber: 12,
  title: 'Vaka 12: Rumeli Hisarı Kazamatlarında Kripto Cinayet',
  subtitle: 'Tarihi Surlarda Define Arayışı ve Antik Hançer',
  difficulty: 'medium',
  category: 'murder',
  estimatedMinutes: 22,
  briefing: 'Boğaz kıyısındaki Rumeli Hisarı\'nın halka kapalı Zağanos Paşa Kulesi altındaki gizli kazamatlarda (yeraltı cephaneliği) kaçak kazı yapan amatör defineci Murat Akın sırtından antik bir Osmanlı hançeriyle bıçaklanmış halde bulundu. Kazamat duvarında taze kırılmış bir taş oyuğu ve yanında şifreli bir blokzincir donanım diski yer almaktadır. 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Gece, 03:20',
  incidentLocation: 'Zağanos Paşa Kulesi Yeraltı Kazamatı, Rumeli Hisarı / Sarıyer',
  victim: {
    name: 'Murat Akın',
    age: 39,
    occupation: 'Yazılım Mühendisi & Amatör Define Avcısı',
    causeOfDeath: 'Sol skapula altından kalbe saplanan hançer yaralanmasına bağlı iç kanama',
    foundCondition: 'Kazamatın nemli taş zemininde yüzüstü, yanında yanan bir madenci kafa feneri ve kazma kürek ile bulundu.',
    background: '15. yüzyıl Fatih dönemi altın hazinelerinin haritasını Dark Web\'den satın almıştı.'
  },
  locations: [
    {
      id: 'loc_hisar_casemate',
      name: 'Zağanos Paşa Kazamatı ve Gizli Mahzen',
      description: 'Nemli tonozlu tavan, kırık taş duvar oyuğu ve yerde kanlı antik hançer.',
      clueIds: ['clue_ottoman_dagger', 'clue_crypto_cold_disk']
    },
    {
      id: 'loc_hisar_walls',
      name: 'Hisar Dış Duvarı ve Kaçış İskelesi',
      description: 'Boğaza bakan sur duvarları, sarkıtılmış dağcı tırmanış ipi ve karabina.',
      clueIds: ['clue_climbing_rope_carabiner', 'clue_metal_detector']
    },
    {
      id: 'loc_bosphorus_shore',
      name: 'Hisaraltı Balıkçı Barınağı',
      description: 'Bağlı ahşap sandallar ve ıslak dalgıç kıyafeti.',
      clueIds: ['clue_wet_wetsuit']
    }
  ],
  clues: [
    {
      id: 'clue_ottoman_dagger',
      name: 'Gümüş Kakmalı Antik Osmanlı Hançeri',
      shortDescription: 'Kurbanın sırtına saplanan 18. yüzyıl fil dişi kabzalı hançer.',
      detailedDescription: 'Kabzasında kurbanın ve katilin kan ile parmak izi karışımı bulunan tarihi hançer.',
      locationId: 'loc_hisar_casemate',
      searchActionName: 'Hançeri adli poşete al ve kabza izlerini tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kabzadaki Kanlı Parmak İzi Taraması.',
          actionLabel: 'Luminol ve AFIS Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Kabzada define ortağı ve antikacı Cengiz Varol\'un sağ el izleri bulundu.',
      unlocksDialogueIds: ['dial_cengiz_dagger']
    },
    {
      id: 'clue_crypto_cold_disk',
      name: 'Şifreli Kripto Madencilik SSD Diski',
      shortDescription: 'Duvar oyuğunda bulunan ve 500 Bitcoin cüzdan anahtarını barındıran disk.',
      detailedDescription: 'Tarihi sikkelerin satışından elde edilen kripto serveti saklayan şifreli donanım.',
      locationId: 'loc_hisar_casemate',
      searchActionName: 'Diski siber adli bilişim cihazına bağla',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Hash Kırma ve Transfer Kayıtları.',
          actionLabel: 'Siber Adli Deşifre'
        }
      ],
      labAnalysisReport: 'SİBER ŞUBE: Diskin son sahibi Cengiz Varol olarak kaydedilmiş ve cüzdan transfer şifresi kurbanın telefonuyla eşleşmiştir.',
      unlocksDialogueIds: ['dial_cengiz_crypto']
    },
    {
      id: 'clue_climbing_rope_carabiner',
      name: 'Surlara Bağlı Tırmanış İpi ve Karabina',
      shortDescription: 'Surlardan kaçarken kullanılan dağcılık ekipmanı.',
      detailedDescription: 'Karabina üzerindeki seri numarası Kadıköy\'deki bir dağcılık mağazasına kayıtlı.',
      locationId: 'loc_hisar_walls',
      searchActionName: 'Karabinayı incele ve parmak izi ara',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'footstep_wood',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'İp Liflerindeki Ter DNA Taraması.',
          actionLabel: 'DNA PCR Testi'
        }
      ],
      labAnalysisReport: 'DNA RAPORU: İp üzerindeki ter kalıntısı Cengiz Varol ile %99.9 eşleşti.',
      unlocksDialogueIds: ['dial_cengiz_rope']
    },
    {
      id: 'clue_metal_detector',
      name: 'Yeraltı 3D Jeoradar Dedektörü',
      shortDescription: 'Kazamat girişine bırakılmış profesyonel define arama radarı.',
      detailedDescription: 'Cihazın hafızasında sur altındaki altın oyuğunun koordinatları kayıtlı.',
      locationId: 'loc_hisar_walls',
      searchActionName: 'Dedektör loglarını aktar',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'GPS ve Tarama Loglarını İncele.',
          actionLabel: 'Radar Log Analizi'
        }
      ],
      labAnalysisReport: 'BİLİŞİM RAPORU: Cihaz gece 02:45\'te defineyi tespit etmiş, cinayet tam bu keşiften sonra gerçekleşmiştir.',
      unlocksDialogueIds: ['dial_cengiz_radar']
    },
    {
      id: 'clue_wet_wetsuit',
      name: 'Islak Neopren Dalgıç Kıyafeti',
      shortDescription: 'Barınaktaki sandala gizlenmiş deniz kaçış kıyafeti.',
      detailedDescription: 'Hisar altından deniz yoluyla kaçmak için hazırlanmış dalgıç teçhizatı.',
      locationId: 'loc_bosphorus_shore',
      searchActionName: 'Kıyafeti incele',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'plastic_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'İç Doku DNA Analizi.',
          actionLabel: 'Doku Taraması'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Dalgıç kıyafeti Cengiz Varol\'un vücut ölçüleri ve DNA profiliyle tam uyuşmaktadır.',
      unlocksDialogueIds: ['dial_cengiz_boat']
    }
  ],
  suspects: [
    {
      id: 'suspect_cengiz',
      name: 'Cengiz Varol',
      title: 'Antika Kaçakçısı & Define Ortağı',
      age: 43,
      relationToVictim: 'Murat ile ortak kaçak kazı yapan Kapalıçarşı antikacısı.',
      bio: 'Tarihi eserleri yurt dışına kaçıran, borçları yüzünden define payını tek başına almak isteyen acımasız bir kaçakçı.',
      initialAlibi: 'Gece Sarıyer\'deki evimde uyuyordum.',
      psychologicalTraits: 'Soğuk, kurnaz, hançerdeki parmak izi gösterilince kaçmaya çalışan bir suçlu.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Duvarı delip altın sandığı ve diski çıkardığımızda Murat "Bunu polise ve müzeye teslim edelim" dedi! 50 milyon dolarlık defineyi devlete veremezdim! Sırtından hançerledim!',
      dialogueOptions: [
        {
          id: 'dial_cengiz_general',
          label: 'Murat Akın ile define arayışına girdiğiniz doğru mu?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Eski haritalara meraklıydık ama surlara hiç gitmedim.'
        },
        {
          id: 'dial_cengiz_dagger',
          label: 'Hançerin gümüş kabzasında parmak iziniz ve kurbanın kanı bulundu.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_ottoman_dagger',
          response: 'O hançer benim koleksiyonumdandı, Murat benden çalmıştı!'
        },
        {
          id: 'dial_cengiz_rope',
          label: 'Surlardan sarkan tırmanış ipinde sizin ter DNA\'nız tespit edildi.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_climbing_rope_carabiner',
          response: 'Oraya gündüz tırmanmıştım!'
        },
        {
          id: 'dial_cengiz_crypto',
          label: 'Kazamat duvarındaki kripto cüzdan diski sizin adınıza kayıtlı!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_crypto_cold_disk',
          response: 'Lanet olsun... Evet, defineyi kimseye bırakamazdım!'
        }
      ]
    },
    {
      id: 'suspect_kemal_sarp',
      name: 'Kemal Sarp',
      title: 'Rumeli Hisarı Gece Güvenlik Görevlisi',
      age: 50,
      relationToVictim: 'Kazamat kapısını rüşvetle açan nöbetçi.',
      bio: 'Kaçak kazı yapanlardan pay almak için gece hisarın arka kapısını açık bırakan bekçi.',
      initialAlibi: 'Gece nöbet kulübesinde güvenlik kameralarını izliyordum.',
      psychologicalTraits: 'Korkak, emekliliği yanmasın diye her şeyi itiraf etmeye meyilli biri.',
      initialStress: 40,
      breakingPoint: 80,
      confessionText: 'Ben cinayet işlemedim! Cengiz bana 20 bin lira verdi, kapıyı aralık bıraktım. Hançer çektiğini bilseydim izin vermezdim!',
      dialogueOptions: [
        {
          id: 'dial_kemal_gate',
          label: 'Zağanos Paşa Kulesi kapısı gece içeriden mi dışarıdan mı açıldı?',
          tone: 'factual',
          stressDelta: 15,
          response: 'Anahtar sadece bende vardı... Cengiz beni tehdit etti, anahtarı verdim.'
        }
      ]
    },
    {
      id: 'suspect_sevda_arkeolog',
      name: 'Dr. Sevda Arkeolog',
      title: 'Boğaziçi Tarih Enstitüsü Araştırmacısı',
      age: 36,
      relationToVictim: 'Murat\'a Fatih dönemi sur mimarisi planlarını sağlayan akademisyen.',
      bio: 'Hisardaki gizli geçitler üzerine doktora tezi yazan, Murat\'ın kaçak kazı yaptığını sonradan öğrenen araştırmacı.',
      initialAlibi: 'Enstitü kütüphanesinde arşiv taraması yapıyordum.',
      psychologicalTraits: 'Ciddi, akademik unvanını korumaya çalışan, tarihi tahribata çok öfkelenen bir uzman.',
      initialStress: 20,
      breakingPoint: 85,
      confessionText: 'Ben sadece bilimsel makale için bilgi verdim! Cengiz adındaki o kaçakçı Murat\'ı kandırdı ve öldürdü!',
      dialogueOptions: [
        {
          id: 'dial_sevda_plan',
          label: 'Kazamat haritasını kurbana siz mi temin ettiniz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Yayınlanmış açık arşiv belgeleriydi. Ama define arayacaklarını tahmin etmemiştim.'
        }
      ]
    },
    {
      id: 'suspect_turgut_kazici',
      name: 'Turgut Kazıcı',
      title: 'Yeraltı Teçhizat ve Dedektör Kiralayıcısı',
      age: 46,
      relationToVictim: 'Jeoradar dedektörünü kiralayan Kapalıçarşı esnafı.',
      bio: 'Amatör definecilere yüksek ücretle radar ve kazı teçhizatı kiralayan simsar.',
      initialAlibi: 'Gece Aksaray\'daki depomda cihaz tamiri yapıyordum.',
      psychologicalTraits: 'Rahat, para odaklı, yasa dışı definecilik piyasasını çok iyi bilen bir esnaf.',
      initialStress: 25,
      breakingPoint: 90,
      confessionText: 'Ben cihaz kiralarım, adam öldürmem! Radarı Cengiz Varol kiraladı ve faturasını da ödedi!',
      dialogueOptions: [
        {
          id: 'dial_turgut_radar',
          label: 'Surlarda bulunan 3D jeoradar sizin envanterinize kayıtlı.',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Evet, Cengiz Varol 3 günlüğüne kiraladı. Suç aleti değil bu, sadece dedektör!'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_hisar_history',
      category: 'adli_tarih',
      categoryLabel: 'Vakıflar ve Müzeler Arşivi',
      title: 'Rumeli Hisarı Zağanos Paşa Kulesi Kazamat Kaydı',
      searchKeywords: ['rumeli hisari', 'zaganos pasa', 'murat akin', 'cengiz varol'],
      summary: 'Hisarın altındaki mahzenlerde Osmanlı dönemi gümüş ve altın sikke saklandığına dair tarihi kayıtlar mevcuttur.',
      content: 'ANITLAR KURULU RAPORU:\nKazamat bölgesinde izinsiz kazı yapıldığı ve sur taşlarının tahrip edildiği saptanmıştır.',
      clueConnectionIds: ['clue_ottoman_dagger']
    }
  ],
  motives: [
    {
      id: 'motive_treasure_greed',
      label: '50 Milyon Dolarlık Tarihi Define ve Kripto Cüzdanı Tek Başına Gasp Etmek',
      isCorrect: true,
      description: 'Cengiz Varol\'un bulunan paha biçilmez defineyi müzeye vermemek ve tamamını sahiplenmek için ortağını öldürmesi.'
    },
    {
      id: 'motive_simple_fight',
      label: 'Kazı Sırasında Rastgele Kavga',
      isCorrect: false,
      description: 'Basit kavga değildir.'
    },
    {
      id: 'motive_historical_feud',
      label: 'Akademik İntikam',
      isCorrect: false,
      description: 'Akademik husumet doğrulanmamıştır.'
    }
  ],
  weapons: [
    {
      id: 'weapon_ottoman_dagger',
      label: 'Gümüş Kakmalı Osmanlı Hançeri',
      isCorrect: true,
      description: 'Sırt bölgesinden kalbe saplanan 18. yüzyıl fil dişi kabzalı hançer.'
    },
    {
      id: 'weapon_pickaxe',
      label: 'Defineci Kazması ile Darbe',
      isCorrect: false,
      description: 'Kazma darbesi yoktur.'
    },
    {
      id: 'weapon_choking_rope',
      label: 'Tırmanış İpiyle Boğma',
      isCorrect: false,
      description: 'Mekanik boğulma bulgusu yoktur.'
    }
  ],
  variations: [
    {
      variantId: 'v12_var_treasure_dagger',
      variantLabel: 'Gerçek 1: Açgözlü Definecinin Hançeri (Klasik)',
      culpritId: 'suspect_cengiz',
      weaponId: 'weapon_ottoman_dagger',
      motiveId: 'motive_treasure_greed',
      keyEvidenceClueIds: ['clue_ottoman_dagger', 'clue_crypto_cold_disk', 'clue_climbing_rope_carabiner'],
      keyLabResultIds: ['clue_ottoman_dagger', 'clue_crypto_cold_disk'],
      keyArchiveIds: ['rec_hisar_history'],
      conclusionSuccess: 'TEBRİKLER! Rumeli Hisarı kazamat cinayeti çözüldü! Hançerdeki parmak izi ve tırmanış ipindeki DNA ile katil Cengiz Varol yakalandı!',
      conclusionPartial: 'Katil bulundu ancak deliller eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_cengiz',
  correctWeaponId: 'weapon_ottoman_dagger',
  correctMotiveId: 'motive_treasure_greed',
  conclusionSuccess: 'TEBRİKLER! Rumeli Hisarı kazamat cinayeti çözüldü! Hançerdeki parmak izi ve tırmanış ipindeki DNA ile katil Cengiz Varol yakalandı!',
  conclusionPartial: 'Katil bulundu ancak deliller eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_13_SISLI_REZIDANS: CaseScenario = {
  id: 'vaka_13_sisli_rezidans',
  caseNumber: 13,
  title: 'Vaka 13: Şişli Rezidansında Akıllı Ev Suikastı',
  subtitle: '45. Kattan Düşüş ve Hacklenen Cam Korkuluk',
  difficulty: 'medium',
  category: 'cyber_crime',
  estimatedMinutes: 24,
  briefing: 'Şişli\'deki lüks bir rezidansın 45. katındaki akıllı çatı katı dairesinde yaşayan yapay zeka yatırımcısı Bora Taner, gece saat 02:00\'de balkonundaki elektronik cam korkuluğun aniden açılması sonucu aşağı düşerek hayatını kaybetmiştir. Olay intihar veya kaza gibi görünse de akıllı ev sisteminin uzaktan hacklendiği ortaya çıkmıştır. 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Gece, 02:00',
  incidentLocation: 'Skyline Plaza Rezidans Kat: 45, Şişli / İstanbul',
  victim: {
    name: 'Bora Taner',
    age: 35,
    occupation: 'Yapay Zeka Girişimcisi & Fon Yöneticisi',
    causeOfDeath: '45. kattan beton zemine düşmeye bağlı travmatik parçalanma',
    foundCondition: 'Rezidansın iç avlusundaki süs havuzunun yanında parçalanmış halde bulundu.',
    background: 'Kendi geliştirdiği otomatik ticaret algoritmasını şirket ortaklarından gizleyerek satmaya hazırlanıyordu.'
  },
  locations: [
    {
      id: 'loc_penthouse_balcony',
      name: '45. Kat Akıllı Teras Balkonu',
      description: 'Motorlu cam korkuluk sistemi, şarap kadehleri ve balkondaki gömülü Wi-Fi alıcısı.',
      clueIds: ['clue_hacked_balcony_motor', 'clue_wine_glass_fingerprint']
    },
    {
      id: 'loc_smart_home_server',
      name: 'Daire İçi Akıllı Ev Sunucu Dolabı',
      description: 'KNX ve Zigbee otomasyon panosu, takılı bırakılmış harici Raspberry Pi saldırı modülü.',
      clueIds: ['clue_raspberry_pi_exploit', 'clue_backup_drive']
    },
    {
      id: 'loc_underground_garage',
      name: 'Rezidans Kapalı Otoparkı (Kat -3)',
      description: 'Lüks araçlar, güvenlik kamerası ve yere düşmüş otopark manyetik kumandası.',
      clueIds: ['clue_garage_remote']
    }
  ],
  clues: [
    {
      id: 'clue_hacked_balcony_motor',
      name: 'Hacklenmiş Motorlu Cam Korkuluk Devresi',
      shortDescription: 'Balkon camını kurban balkona çıktığında aniden aşağı indiren manipüle edilmiş motor.',
      detailedDescription: 'Yazılımındaki güvenlik kilidi iptal edilmiş ve uzaktan tetiklenmiş akıllı motor devresi.',
      locationId: 'loc_penthouse_balcony',
      searchActionName: 'Motor kontrol ünitesinin firmware dökümünü al',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Firmware Hex İncelemesi: Kötü amaçlı komutun gönderildiği MAC adresini çöz.',
          actionLabel: 'Siber Tersine Mühendislik'
        }
      ],
      labAnalysisReport: 'SİBER RAPOR: Kötü amaçlı komut şirket ortağı ve baş yazılımcı Kaan Soylu\'nun MacBook bilgisayarından gönderilmiştir.',
      unlocksDialogueIds: ['dial_kaan_hack']
    },
    {
      id: 'clue_raspberry_pi_exploit',
      name: 'Sunucu Panosuna Gizlenmiş Raspberry Pi',
      shortDescription: 'Rezidans sunucu dolabına gizlice takılmış uzaktan erişim mini bilgisayarı.',
      detailedDescription: 'Üzerinde Kaan Soylu\'nun parmak izi ve ev ağına sızma scriptleri bulunan donanım.',
      locationId: 'loc_smart_home_server',
      searchActionName: 'Cihazı sök ve parmak izi tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Plastik Kasa Parmak İzi Analizi.',
          actionLabel: 'AFIS Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Raspberry Pi gövdesinde Kaan Soylu\'nun sol başparmak izi tespit edildi.',
      unlocksDialogueIds: ['dial_kaan_pi']
    },
    {
      id: 'clue_wine_glass_fingerprint',
      name: 'Balkondaki Kristal Şarap Kadehi',
      shortDescription: 'Balkon sehpasındaki kadehte kurbanın ve şüphelinin ortak parmak izleri.',
      detailedDescription: 'Olaydan 1 saat önce evde bir misafir olduğunu kanıtlayan kadeh.',
      locationId: 'loc_penthouse_balcony',
      searchActionName: 'Kadehi dikkatlice topla',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kadeh Ağzından Tükürük DNA Taraması.',
          actionLabel: 'DNA PCR Testi'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Kadehteki DNA Kaan Soylu ile eşleşti. Kaan gece dairedeydi!',
      unlocksDialogueIds: ['dial_kaan_dna']
    },
    {
      id: 'clue_garage_remote',
      name: 'Kat -3 Otopark Plaka Kayıt Logları',
      shortDescription: 'Otopark bariyer sisteminin gece 01:45-02:15 giriş çıkış kayıtları.',
      detailedDescription: 'Kaan Soylu\'nun Porsche aracının cinayet anında rezidans garajında olduğunu gösteren kamera.',
      locationId: 'loc_underground_garage',
      searchActionName: 'Kamera ve plaka tanıma loglarını USB\'ye al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Plaka ve Zaman Doğrulaması.',
          actionLabel: 'Log Doğrulama'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Kaan\'ın aracı 01:42\'de girmiş, 02:08\'de hızla garajdan ayrılmıştır.',
      unlocksDialogueIds: ['dial_kaan_garage']
    },
    {
      id: 'clue_backup_drive',
      name: 'Şirket Hisse Devir Sözleşmesi Dosyası',
      shortDescription: 'Sunucudaki şifreli klasörden çıkan 20 milyon dolarlık hisse protokolü.',
      detailedDescription: 'Bora ölürse tüm şirket hisselerinin ve yapay zeka kodlarının Kaan\'a kalacağını gösteren belge.',
      locationId: 'loc_smart_home_server',
      searchActionName: 'Belgeleri incele',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Sözleşme Maddeleri İncelemesi.',
          actionLabel: 'Hukuki Belge Analizi'
        }
      ],
      labAnalysisReport: 'HUKUK RAPORU: Bora\'nın ölümü halinde şirket hisseleri tamamen Kaan Soylu\'ya devrolmaktadır.',
      unlocksDialogueIds: ['dial_kaan_motive']
    }
  ],
  suspects: [
    {
      id: 'suspect_kaan',
      name: 'Kaan Soylu',
      title: 'Yapay Zeka Şirketi Eş Kurucusu & CTO',
      age: 33,
      relationToVictim: 'Bora Taner\'in 7 yıllık iş ortağı ve baş yazılımcısı.',
      bio: 'Yapay zeka algoritmasının asıl beyni olan, Bora\'nın şirketi tek başına satacağını öğrenince kusursuz cinayet tasarlayan bir dahi.',
      initialAlibi: 'Gece Etiler\'deki evimde kod yazıyordum.',
      psychologicalTraits: 'Soğukkanlı, akıllı ev hackini kimsenin anlamayacağını sanan ama otopark kamerası ve DNA çıkınca yıkılan biri.',
      initialStress: 30,
      breakingPoint: 75,
      confessionText: 'Evet, akıllı ev sistemine cihazı ben bağladım! Balkona şarap içmeye çıktığında telefondan camı aşağı indirdim ve dengesini kaybedip düştü! Bütün algoritmamı çalacaktı!',
      dialogueOptions: [
        {
          id: 'dial_kaan_general',
          label: 'Bora Taner ile ortaklık ilişkileriniz son günlerde nasıldı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Çok iyiydi, yeni bir yatırım turuna hazırlanıyorduk.'
        },
        {
          id: 'dial_kaan_garage',
          label: 'Rezidans otoparkında aracınızın 01:42\'de giriş yaptığı kayıtlı.',
          tone: 'factual',
          stressDelta: 15,
          requiresClueId: 'clue_garage_remote',
          response: 'Arkadaşımı ziyarete gitmiştim, erken ayrıldım!'
        },
        {
          id: 'dial_kaan_dna',
          label: 'Balkondaki şarap kadehinde sizin DNA\'nız bulundu.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_wine_glass_fingerprint',
          response: 'Birlikte bir kadeh içtik, sonra ben evime döndüm!'
        },
        {
          id: 'dial_kaan_pi',
          label: 'Sunucu panosuna gizlenen Raspberry Pi üzerindeki parmak iziniz ve laptopunuzun MAC adresi eşleşti!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_raspberry_pi_exploit',
          response: 'Lanet olsun... Kusursuz bir kaza olacaktı! İtiraf ediyorum!'
        }
      ]
    },
    {
      id: 'suspect_selin_aksoy',
      name: 'Selin Aksoy',
      title: 'Rezidans Komşusu & Finans Danışmanı',
      age: 31,
      relationToVictim: 'Bora\'nın 44. kattaki alt komşusu ve eski kız arkadaşı.',
      bio: 'Bora\'nın kripto fonuna 1 milyon dolar yatırıp parasını kaybeden hırslı bir yatırımcı.',
      initialAlibi: 'Dairemde uyuyordum, gece gürültüye uyandım.',
      psychologicalTraits: 'Zarif, mesafeli, Bora\'nın ölümüne şaşırmamış gibi görünen bir finansçı.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Bora beni dolandırmıştı ama onu balkondan atacak kadar çıldırmadım! Kaan\'ın o gece asansörden indiğini gördüm!',
      dialogueOptions: [
        {
          id: 'dial_selin_witness',
          label: 'Gece Kaan Soylu\'yu rezidansta gördünüz mü?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, saat 01:45 sularında 45. kata çıkan VIP asansöründeydi.'
        }
      ]
    },
    {
      id: 'suspect_mert_aydin',
      name: 'Mert Aydın',
      title: 'Bora\'nın Özel Asistanı & Donanım Teknisyeni',
      age: 27,
      relationToVictim: 'Akıllı ev otomasyonunu kuran asistan.',
      bio: 'Bora\'nın sürekli hakaret ettiği, şirketteki hisse opsiyonu gasp edilen genç bir mühendis.',
      initialAlibi: 'Kadıköy\'deki evimde bilgisayar oyunu oynuyordum.',
      psychologicalTraits: 'Çekingen, patronundan çok korkan, teknik detayları hemen açıklayan biri.',
      initialStress: 35,
      breakingPoint: 80,
      confessionText: 'Ben sistemi güvenli kurmuştum! Kaan Bey benden sunucu şifrelerini zorla aldı, itiraz edemedim!',
      dialogueOptions: [
        {
          id: 'dial_mert_smart',
          label: 'Akıllı balkon motorunun güvenlik kodunu kim değiştirdi?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Kaan Bey sistemi güncelleyeceğini söyleyip ana panoya yeni bir cihaz bağladı.'
        }
      ]
    },
    {
      id: 'suspect_tayfun_investor',
      name: 'Tayfun Güçlü',
      title: 'Girişim Sermayesi Fon Yöneticisi',
      age: 48,
      relationToVictim: 'Bora\'nın şirketine 10 milyon dolar yatırım yapan ana fon temsilcisi.',
      bio: 'Şirketin satışını engelleyip patentleri Amerika\'ya taşımak isteyen agresif bir fon yöneticisi.',
      initialAlibi: 'Maslak\'taki ofisinde New York borsasını takip ediyordu.',
      psychologicalTraits: 'Kibirli, sadece sayılarla ilgilenen, polisin vaktini almasından rahatsız bir iş insanı.',
      initialStress: 20,
      breakingPoint: 90,
      confessionText: 'Bora ve Kaan arasındaki kavga şirketi batıracaktı. Ama katil arıyorsanız Kaan\'ın kodlarına bakın!',
      dialogueOptions: [
        {
          id: 'dial_tayfun_deal',
          label: 'Bora Taner algoritmayı sizden habersiz mi satıyordu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, gizlice Asyalı bir fona satacaktı. Kaan bunu öğrenince çıldırdı.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_skyline_autopsy',
      category: 'adli_tip',
      categoryLabel: 'Adli Tıp Olay Yeri Raporu',
      title: 'Bora Taner Yüksekten Düşme Raporu',
      searchKeywords: ['bora taner', 'skyline', 'dusus', 'kaan soylu'],
      summary: 'Düşüş açısı ve cam korkuluğun aniden çekilmesi kurbanın öne doğru dengesini kaybederek düştüğünü göstermektedir.',
      content: 'OLAY YERİ İNCELEME RAPORU:\nCam korkuluk açık konumda kilitlenmiş, mekanik motorun yazılımla manuel baypas edildiği tespit edilmiştir.',
      clueConnectionIds: ['clue_hacked_balcony_motor']
    }
  ],
  motives: [
    {
      id: 'motive_ai_shares_theft',
      label: '20 Milyon Dolarlık Yapay Zeka Şirketini ve Hisseleri Tek Başına Ele Geçirmek',
      isCorrect: true,
      description: 'Kaan Soylu\'nun ortaklık hisselerine tek başına sahip olmak ve Bora\'nın gizli satışını engellemek istemesi.'
    },
    {
      id: 'motive_accident_fall',
      label: 'Sarhoşluk Kaynaklı Kaza',
      isCorrect: false,
      description: 'Kaza değildir, siber sabotaj mevcuttur.'
    },
    {
      id: 'motive_burglary',
      label: 'Rezidans Soygunu',
      isCorrect: false,
      description: 'Evden eşya çalınmamıştır.'
    }
  ],
  weapons: [
    {
      id: 'weapon_hacked_balcony',
      label: 'Hacklenmiş Motorlu Cam Korkuluk ve 45. Kattan Düşürme',
      isCorrect: true,
      description: 'Akıllı ev sistemine sızılarak motorlu cam korkuluğun uzaktan açılmasıyla kurbanın boşluğa düşürülmesi.'
    },
    {
      id: 'weapon_poison_wine',
      label: 'Zehirli Şarap ile Felç',
      isCorrect: false,
      description: 'Şarapta zehir saptanmamıştır.'
    },
    {
      id: 'weapon_blunt_head_blow',
      label: 'Kafaya Vazo ile Darbe',
      isCorrect: false,
      description: 'Kafatasında darbe izi yoktur.'
    }
  ],
  variations: [
    {
      variantId: 'v13_var_smart_home_murder',
      variantLabel: 'Gerçek 1: Yazılımcının Akıllı Ev Tuzağı (Klasik)',
      culpritId: 'suspect_kaan',
      weaponId: 'weapon_hacked_balcony',
      motiveId: 'motive_ai_shares_theft',
      keyEvidenceClueIds: ['clue_hacked_balcony_motor', 'clue_raspberry_pi_exploit', 'clue_wine_glass_fingerprint'],
      keyLabResultIds: ['clue_hacked_balcony_motor', 'clue_raspberry_pi_exploit'],
      keyArchiveIds: ['rec_skyline_autopsy'],
      conclusionSuccess: 'TEBRİKLER! Şişli Rezidansındaki siber cinayet aydınlatıldı! Sunucuya takılan cihazdaki parmak izi ve kadehteki DNA ile Kaan Soylu yakalandı!',
      conclusionPartial: 'Katil bulundu ancak siber kanıtlar eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_kaan',
  correctWeaponId: 'weapon_hacked_balcony',
  correctMotiveId: 'motive_ai_shares_theft',
  conclusionSuccess: 'TEBRİKLER! Şişli Rezidansındaki siber cinayet aydınlatıldı! Sunucuya takılan cihazdaki parmak izi ve kadehteki DNA ile Kaan Soylu yakalandı!',
  conclusionPartial: 'Katil bulundu ancak siber kanıtlar eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_14_YEREBATAN_SARNICI: CaseScenario = {
  id: 'vaka_14_yerebatan_sarnici',
  caseNumber: 14,
  title: 'Vaka 14: Sultanahmet Yerebatan Sarnıcı Suikastı',
  subtitle: 'Medusa Başının Yanında Sessiz Kurşun',
  difficulty: 'medium',
  category: 'murder',
  estimatedMinutes: 22,
  briefing: 'Tarihi Yerebatan Sarnıcı\'nın loş ahşap yürüyüş yolunun en ucundaki ters Medusa başı sütununun yanında, ünlü Bizans nümizmatı ve müze denetçisi Prof. Dr. Harun Çetin göğsünden susturuculu tabancayla vurularak sarnıç sularına düşmüş halde bulundu. Kurbanın yanında içi boşaltılmış bir çelik kurye çantası bulundu. 4 şüpheli çapraz sorguya alınmalıdır.',
  incidentTime: 'Gece, 00:45',
  incidentLocation: 'Yerebatan Sarnıcı Medusa Başı Sütun Bölgesi, Sultanahmet / Fatih',
  victim: {
    name: 'Prof. Dr. Harun Çetin',
    age: 58,
    occupation: 'Bizans Arkeolojisi Profesörü & Kültür Varlıkları Denetçisi',
    causeOfDeath: '9mm susturuculu tabanca mermisi ile kalp ve aort rüptürü',
    foundCondition: 'Sarnıç suyunun içinde sırtüstü, göğsünde tek kurşun yarası ve yanında su altı feneri.',
    background: 'Müze deposundan çalınan 6. yüzyıl Justinianus altın mühürlerini ve sahte kopyaları denetliyordu.'
  },
  locations: [
    {
      id: 'loc_medusa_column',
      name: 'Ters Medusa Başı Sütunu ve Ahşap İskele',
      description: 'Yeşil loş ışıklar, su damlama sesleri, iskelede kan damlaları ve suda yüzen boş kurye çantası.',
      clueIds: ['clue_9mm_spent_casing', 'clue_empty_courier_bag']
    },
    {
      id: 'loc_cistern_tunnel',
      name: 'Tarihi Su Kemeri ve Bakım Tüneli',
      description: 'Sarnıcın dışarıya açılan eski bakım kapısı. Islak zemin üzerinde balıkçı çizmesi izleri.',
      clueIds: ['clue_silencer_adapter', 'clue_boot_mud_track']
    },
    {
      id: 'loc_sultanahmet_square',
      name: 'Ayasofya Meydanı Güvenlik Kulübesi',
      description: 'Meydan güvenlik kameraları ve gece giriş çıkış personeli kayıtları.',
      clueIds: ['clue_cctv_sultanahmet']
    }
  ],
  clues: [
    {
      id: 'clue_9mm_spent_casing',
      name: '9mm Luger Kovanı (Subsonic Mühimmat)',
      shortDescription: 'İskele tahtaları arasına sıkışmış özel susturucu uyumlu mermi kovanı.',
      detailedDescription: 'İğne izi ve yiv-set izleri kayıtlı susturuculu Walther PPK tabancayla eşleşiyor.',
      locationId: 'loc_medusa_column',
      searchActionName: 'Kovanı cımbızla al ve balistik incelemeye ver',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Balistik İğne İzi Karşılaştırması.',
          actionLabel: 'Balistik Karşılaştırma'
        }
      ],
      labAnalysisReport: 'BALİSTİK RAPORU: Mermi kovanı Müze Güvenlik Şefi Vedat Kaya\'nın ruhsatsız Walther PPK tabancasından ateşlenmiştir.',
      unlocksDialogueIds: ['dial_vedat_gun']
    },
    {
      id: 'clue_silencer_adapter',
      name: 'Islak Karbon Susturucu Parçası',
      shortDescription: 'Bakım tünelindeki su giderine atılmış namlu susturucusu.',
      detailedDescription: 'Susturucu üzerinde atış yapan kişinin el ter izleri ve barut gazı kalıntısı var.',
      locationId: 'loc_cistern_tunnel',
      searchActionName: 'Susturucuyu delil torbasına yerleştir',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Metalden Parmak İzi Geliştirme.',
          actionLabel: 'Siyanoakrilat Buharlama'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Susturucu üzerinde Vedat Kaya\'nın sağ başparmak izi tespit edildi.',
      unlocksDialogueIds: ['dial_vedat_silencer']
    },
    {
      id: 'clue_empty_courier_bag',
      name: 'İçi Boşaltılmış Çelik Mühür Çantası',
      shortDescription: 'Sarnıç suyundan çıkarılan kilitli kurye çantası.',
      detailedDescription: 'İçindeki 10 adet Justinianus altın mührünün çalındığı anlaşılan çanta.',
      locationId: 'loc_medusa_column',
      searchActionName: 'Çantayı incele',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kilit Mekanizması Doku ve Parmak İzi Taraması.',
          actionLabel: 'Parmak İzi Taraması'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Çanta şifresi zorlanmadan açılmış, üzerinde Vedat Kaya\'nın izleri saptanmıştır.',
      unlocksDialogueIds: ['dial_vedat_bag']
    },
    {
      id: 'clue_boot_mud_track',
      name: 'Çizme Taban İzi ve Sarnıç Kireci',
      shortDescription: 'Tünel zemininde 44 numara kauçuk çizme deseni.',
      detailedDescription: 'Tabanında sarnıç sularına özgü kalsiyum karbonat tortusu bulunan çizme izi.',
      locationId: 'loc_cistern_tunnel',
      searchActionName: 'İzin alçı kalıbını al',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'footstep_wood',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Taban Deseni Eşleştirmesi.',
          actionLabel: 'Taban Analizi'
        }
      ],
      labAnalysisReport: 'ADLİ RAPOR: Taban deseni Vedat Kaya\'nın güvenlik dolabındaki çizmeyle birebir eşleşti.',
      unlocksDialogueIds: ['dial_vedat_boots']
    },
    {
      id: 'clue_cctv_sultanahmet',
      name: 'Meydan Güvenlik Kamerası Kayıtları',
      shortDescription: 'Sultanahmet Meydanı gece kamera dökümü.',
      detailedDescription: 'Vedat Kaya\'nın sarnıç bakım kapısından sırtında ağır bir çantayla çıktığını gösteren görüntü.',
      locationId: 'loc_sultanahmet_square',
      searchActionName: 'Görüntüleri netleştir',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Yüz Tanıma ve Zaman Eşleme.',
          actionLabel: 'Kamera İncelemesi'
        }
      ],
      labAnalysisReport: 'DİJİTAL BULGU: Vedat Kaya 00:55\'te bakım kapısından çantayla ayrılırken net bir şekilde teşhis edilmiştir.',
      unlocksDialogueIds: ['dial_vedat_cctv']
    }
  ],
  suspects: [
    {
      id: 'suspect_vedat',
      name: 'Vedat Kaya',
      title: 'Yerebatan Sarnıcı Güvenlik Şefi',
      age: 49,
      relationToVictim: 'Harun Hoca\'nın teftiş ettiği müze güvenlik sorumlusu.',
      bio: 'Yıllardır sarnıçtaki tarihi eserleri sahteleriyle değiştirip koleksiyonculara satan yozlaşmış bir güvenlik müdürü.',
      initialAlibi: 'Gece Sultanahmet karakolunda arkadaşlarımla çay içiyordum.',
      psychologicalTraits: 'Sert, otoriter, balistik raporu ve kamera görüntüleri önüne konulunca susma hakkını kullanmak isteyen biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Hoca sahte mühürleri fark etti! Yarın savcılığa gideceğini söyledi. 10 yıldır kurduğum servet bir gecede yok olacaktı! Sarnıçta buluşup vurdum onu! Mühürleri aldım!',
      dialogueOptions: [
        {
          id: 'dial_vedat_general',
          label: 'Prof. Harun Çetin gece sarnıca neden geldi?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Bana sarnıç restorasyonunu denetleyeceğini söyledi, ben de kapıyı açıp karakola geçtim.'
        },
        {
          id: 'dial_vedat_cctv',
          label: 'Kamera kayıtlarında gece 00:55\'te sarnıçtan kurye çantasıyla çıktığınız görünüyor.',
          tone: 'factual',
          stressDelta: 20,
          requiresClueId: 'clue_cctv_sultanahmet',
          response: 'Devriye geziyordum, o çanta kendi alet çantamdı!'
        },
        {
          id: 'dial_vedat_gun',
          label: 'Olay yerindeki 9mm kovan silahınızla eşleşti!',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_9mm_spent_casing',
          response: 'Silahımı kulübede unuttum, birisi alıp kullanmış olmalı!'
        },
        {
          id: 'dial_vedat_silencer',
          label: 'Su giderine attığınız susturucuda parmak iziniz ve kurbanın kanı bulundu!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_silencer_adapter',
          response: 'Yeter! Hoca beni bitirecekti! Mecbur kaldım!'
        }
      ]
    },
    {
      id: 'suspect_yasemin_dogan',
      name: 'Yasemin Doğan',
      title: 'Sarnıç Restorasyon Baş Mimarı',
      age: 38,
      relationToVictim: 'Sarnıçtaki restorasyon projelerini Harun Hoca ile yürüten mimar.',
      bio: 'Sarnıç zeminindeki çatlaklar ve kayıp eserler yüzünden kurbanla tartışan bir proje yöneticisi.',
      initialAlibi: 'Cankurtaran\'daki ofisimde çizim yapıyordum.',
      psychologicalTraits: 'Titiz, profesyonel, sarnıçtaki tarihi dokunun zarar görmesinden endişe duyan biri.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Harun Hoca bana güvenlik şefi Vedat\'ın mühürleri çaldığını ve onu sarnıçta suçüstü yakalayacağını söylemişti!',
      dialogueOptions: [
        {
          id: 'dial_yasemin_warning',
          label: 'Harun Hoca\'nın sarnıca gideceğini biliyor muydunuz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, bana "Vedat ile Medusa sütununda buluşup sahte mühürleri teslim alacağım" dedi.'
        }
      ]
    },
    {
      id: 'suspect_kuzey_dalis',
      name: 'Kuzey Dalış',
      title: 'Sarnıç Su Altı Dalgıcı & Temizlik Görevlisi',
      age: 32,
      relationToVictim: 'Sarnıç sularındaki tarihi kalıntıları çıkaran dalgıç.',
      bio: 'Gece sarnıç sularında kaçak dalış yaptığı iddia edilen tecrübeli bir dalgıç.',
      initialAlibi: 'Kumkapı\'da balıkçı kahvesinde oturuyordum.',
      psychologicalTraits: 'Rahat, sarnıcın her gizli köşesini ezbere bilen bir su altı ustası.',
      initialStress: 30,
      breakingPoint: 85,
      confessionText: 'Ben cinayet işlemedim! Vedat Bey bana su altına düşen boş kurye çantasını çıkarmamı teklif etti, kabul etmedim!',
      dialogueOptions: [
        {
          id: 'dial_kuzey_water',
          label: 'Olay gecesi sarnıç sularına daldınız mı?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Hayır, su seviyesi çok yüksekti ve kapılar kilitliydi.'
        }
      ]
    },
    {
      id: 'suspect_metin_rehber',
      name: 'Metin Rehber',
      title: 'Tarihçi & VIP Turist Rehberi',
      age: 44,
      relationToVictim: 'Tarihi mühürleri satın almak isteyen yabancı koleksiyonculara aracılık eden rehber.',
      bio: 'Yabancı zenginlere gece özel sarnıç turları düzenleyen nüfuzlu bir turizmci.',
      initialAlibi: 'Sultanahmet\'te bir otelde yabancı bir heyetle yemekteydim.',
      psychologicalTraits: 'Kültürlü, akıcı konuşan, polis sorgusunda her kelimesini dikkatle seçen biri.',
      initialStress: 20,
      breakingPoint: 90,
      confessionText: 'Ben sadece tarih anlatırım. Vedat\'ın mühürleri satmaya çalıştığını duymuştum ama cinayetle alakam yok!',
      dialogueOptions: [
        {
          id: 'dial_metin_foreigners',
          label: 'Justinianus mühürlerine alıcı bulduğunuz doğru mu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Birkaç koleksiyoncu sormuştu ama yasa dışı olduğunu öğrenince vazgeçtim.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_yerebatan_seals',
      category: 'adli_envanter',
      categoryLabel: 'Kültür Bakanlığı Müze Envanteri',
      title: 'Kayıp Justinianus Altın Mühürleri Dosyası',
      searchKeywords: ['yerebatan', 'justinianus', 'harun cetin', 'vedat kaya'],
      summary: '10 adet paha biçilmez Bizans imparatorluk mührünün sahteleriyle değiştirildiği saptanmıştır.',
      content: 'TEFTİŞ KURULU RAPORU:\nProf. Dr. Harun Çetin\'in hazırladığı raporda güvenlik şefi Vedat Kaya baş şüpheli olarak yer almaktadır.',
      clueConnectionIds: ['clue_empty_courier_bag']
    }
  ],
  motives: [
    {
      id: 'motive_museum_theft_coverup',
      label: 'Milyon Dolarlık Tarihi Mühür Hırsızlığını Örtbas Etmek',
      isCorrect: true,
      description: 'Vedat Kaya\'nın yaptığı tarihi eser kaçakçılığını ortaya çıkaran profesörü susturması.'
    },
    {
      id: 'motive_religious_fanaticism',
      label: 'Tarihi Eserlere Karşı Fanatik Saldırı',
      isCorrect: false,
      description: 'Fanatizm motifi yoktur.'
    },
    {
      id: 'motive_personal_feud',
      label: 'Miras ve Aile İhtilafı',
      isCorrect: false,
      description: 'Aile ihtilafı bulunmamaktadır.'
    }
  ],
  weapons: [
    {
      id: 'weapon_silenced_walther',
      label: 'Susturuculu 9mm Walther PPK Tabanca',
      isCorrect: true,
      description: 'Sarnıç içinde ses çıkarmadan kalbe ateşlenen susturuculu 9mm tabanca.'
    },
    {
      id: 'weapon_drowning_cistern',
      label: 'Sarnıç Suyunda Boğma',
      isCorrect: false,
      description: 'Boğulma bulgusu yoktur, ölüm sebebi ateşli silahtır.'
    },
    {
      id: 'weapon_marble_column_fall',
      label: 'Mermer Sütun Parçası ile Darbe',
      isCorrect: false,
      description: 'Kafatasında travma izi saptanmamıştır.'
    }
  ],
  variations: [
    {
      variantId: 'v14_var_cistern_guard',
      variantLabel: 'Gerçek 1: Güvenlik Müdürünün Suikastı (Klasik)',
      culpritId: 'suspect_vedat',
      weaponId: 'weapon_silenced_walther',
      motiveId: 'motive_museum_theft_coverup',
      keyEvidenceClueIds: ['clue_9mm_spent_casing', 'clue_silencer_adapter', 'clue_cctv_sultanahmet'],
      keyLabResultIds: ['clue_9mm_spent_casing', 'clue_silencer_adapter'],
      keyArchiveIds: ['rec_yerebatan_seals'],
      conclusionSuccess: 'TEBRİKLER! Yerebatan Sarnıcı cinayeti çözüldü! Susturucudaki parmak izi ve balistik kovan eşleşmesiyle katil Güvenlik Şefi Vedat Kaya yakalandı!',
      conclusionPartial: 'Katil bulundu ancak delil zinciri eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_vedat',
  correctWeaponId: 'weapon_silenced_walther',
  correctMotiveId: 'motive_museum_theft_coverup',
  conclusionSuccess: 'TEBRİKLER! Yerebatan Sarnıcı cinayeti çözüldü! Susturucudaki parmak izi ve balistik kovan eşleşmesiyle katil Güvenlik Şefi Vedat Kaya yakalandı!',
  conclusionPartial: 'Katil bulundu ancak delil zinciri eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_15_BEYOGLU_SINEMA: CaseScenario = {
  id: 'vaka_15_beyoglu_sinema',
  caseNumber: 15,
  title: 'Vaka 15: Beyoğlu Sinema Müzesi Galasında Zehirli Kadeh',
  subtitle: 'Tarihi Atlas Pasajında Arsenikli Şampanya',
  difficulty: 'medium',
  category: 'poison',
  estimatedMinutes: 22,
  briefing: 'Beyoğlu İstiklal Caddesi\'ndeki Tarihi Atlas Pasajı İstanbul Sinema Müzesi\'nde düzenlenen Yeşilçam Onur Ödülleri galasında, efsanevi film yapımcısı Fikret Saygun sahneye ödülünü almak için çıkmadan hemen önce içtiği şampanya kadehi sonrası zehirlenerek yaşamını yitirdi. Kadehte yüksek yoğunlukta arsenik trioksit tespit edildi. 4 şüpheli sorgulanmalıdır.',
  incidentTime: 'Dün Gece, 22:30',
  incidentLocation: 'Atlas Pasajı Sinema Müzesi VIP Gala Salonu, Beyoğlu / İstanbul',
  victim: {
    name: 'Fikret Saygun',
    age: 72,
    occupation: 'Duayen Film Yapımcısı & Sinema Şirketi Sahibi',
    causeOfDeath: 'Akut arsenik trioksit zehirlenmesine bağlı çoklu organ yetmezliği',
    foundCondition: 'VIP fuaye alanındaki kadife koltukta, elinden düşmüş kırık kristal kadeh ve ağzında yanık izleriyle bulundu.',
    background: 'Yeşilçam döneminden kalan yüzlerce kült filmin dijital telif haklarını elinde tutuyor ve genç yönetmenlerin telif davalarını engelliyordu.'
  },
  locations: [
    {
      id: 'loc_cinema_vip_lounge',
      name: 'Sinema Müzesi VIP Fuaye Alanı',
      description: 'Kırmızı halılar, altın varaklı aynalar, devrilmiş şampanya kadehi ve kadife koltuklar.',
      clueIds: ['clue_arsenic_crystal_glass', 'clue_vintage_film_reel']
    },
    {
      id: 'loc_cinema_projection_room',
      name: 'Tarihi 35mm Projeksiyon Odası',
      description: 'Eski film makaraları, kimyasal film banyo solüsyonları ve çöp kutusundaki arsenik şişesi.',
      clueIds: ['clue_arsenic_bottle', 'clue_projectionist_log']
    },
    {
      id: 'loc_atlas_passage_exit',
      name: 'Atlas Pasajı Arka Sanatçılar Çıkışı',
      description: 'İstiklal Caddesi\'ne açılan dar demir kapı. Kapı kolunda kanlı bir mendil bulundu.',
      clueIds: ['clue_bloody_handkerchief']
    }
  ],
  clues: [
    {
      id: 'clue_arsenic_crystal_glass',
      name: 'Zehirli Kristal Şampanya Kadehi',
      shortDescription: 'Kurbanın elinden düşen, dibinde beyaz toz kalıntısı olan kadeh.',
      detailedDescription: 'İçinde 300 mg ölümcül arsenik trioksit eriyiği bulunan kristal kadeh.',
      locationId: 'loc_cinema_vip_lounge',
      searchActionName: 'Kadehteki sıvıyı pipetle al ve toksikolojiye gönder',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Toksikoloji Spektroskopisi: Sıvıdaki ağır metal zehrini ayrıştır.',
          actionLabel: 'Spektrometre Analizi'
        }
      ],
      labAnalysisReport: 'TOKSİKOLOJİ RAPORU: Kadehte yüksek saflıkta arsenik trioksit saptandı. Zehir projeksiyon odasındaki eski film koruyucu kimyasallarından elde edilmiş.',
      unlocksDialogueIds: ['dial_deniz_arsenic']
    },
    {
      id: 'clue_arsenic_bottle',
      name: 'Eski Kimyasal Film Koruyucu Şişesi',
      shortDescription: 'Projeksiyon odasında bulunan üzerinde "Arsenik - Zehirlidir" yazılı antika şişe.',
      detailedDescription: 'Kadehe zehri koymak için kullanılan şişedeki parmak izleri.',
      locationId: 'loc_cinema_projection_room',
      searchActionName: 'Şişeyi parmak izi korumasıyla topla',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Cam Şişeden Parmak İzi Kaldırma.',
          actionLabel: 'AFIS Taraması'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ: Şişe üzerinde yönetmen Deniz Korkut\'un sağ el izleri bulundu.',
      unlocksDialogueIds: ['dial_deniz_bottle']
    },
    {
      id: 'clue_vintage_film_reel',
      name: 'Yırtılmış Telif Sözleşmesi ve Film Şeridi',
      shortDescription: 'Kurbanın evrak çantasındaki 50 milyon liralık film telif davası dosyası.',
      detailedDescription: 'Deniz Korkut\'un babasının filmlerinin telifini geri almak için açtığı ve kaybettiği dava evrakı.',
      locationId: 'loc_cinema_vip_lounge',
      searchActionName: 'Dosyayı incele',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Hukuki İnceleme ve Şantaj Notu Taraması.',
          actionLabel: 'Belge İnceleme'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Fikret Saygun, Deniz Korkut\'un babasını dolandırarak tüm film haklarını elinden almıştı.',
      unlocksDialogueIds: ['dial_deniz_motive']
    },
    {
      id: 'clue_bloody_handkerchief',
      name: 'Monogramlı İpek Mendil',
      shortDescription: 'Arka çıkış kapısında bulunan üzerinde "D.K." yazılı mendil.',
      detailedDescription: 'Katilin kaçarken terini sildiği mendildeki DNA ve arsenik tozu.',
      locationId: 'loc_atlas_passage_exit',
      searchActionName: 'Mendili delil poşetine koy',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'plastic_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Ter ve Epitelyal DNA Profili Çıkarma.',
          actionLabel: 'DNA PCR Testi'
        }
      ],
      labAnalysisReport: 'DNA BULGUSU: Mendildeki DNA yönetmen Deniz Korkut ile tam eşleşti.',
      unlocksDialogueIds: ['dial_deniz_handkerchief']
    },
    {
      id: 'clue_projectionist_log',
      name: 'Projeksiyon Odası Giriş Kartı Logu',
      shortDescription: 'Gala gecesi projeksiyon odasına girenlerin elektronik kaydı.',
      detailedDescription: 'Deniz Korkut\'un misafir kartıyla gece 22:10\'da odaya girdiğini gösteren log.',
      locationId: 'loc_cinema_projection_room',
      searchActionName: 'Logları USB belleğe aktar',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Zaman ve Kart ID Eşleştirmesi.',
          actionLabel: 'Dijital Log Analizi'
        }
      ],
      labAnalysisReport: 'DİJİTAL RAPOR: Deniz Korkut cinayetten 20 dakika önce projeksiyon odasına girmiş ve zehri kadehe hazırlamıştır.',
      unlocksDialogueIds: ['dial_deniz_log']
    }
  ],
  suspects: [
    {
      id: 'suspect_deniz',
      name: 'Deniz Korkut',
      title: 'Genç Yönetmen & Mağdur Mirasçı',
      age: 31,
      relationToVictim: 'Babası Yeşilçam yönetmeni olan ve telif hakları gasp edilen genç sinemacı.',
      bio: 'Babasının filmlerinin telifini almak için yıllardır mahkemelerde sürünen, Fikret Saygun\'un onur ödülü almasını hazmedemeyen öfkeli bir yönetmen.',
      initialAlibi: 'Galada fuayede diğer yönetmenlerle sohbet ediyordum.',
      psychologicalTraits: 'Dramatik, intikam ateşiyle dolu, babasının hatırası söz konusu olunca suçunu itiraf eden biri.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'O adam babamın bütün hayatını, filmlerini çaldı! Babam parasızlıktan öldü, o ise babamın filmleriyle onur ödülü alıyordu! Kadehe arseniği ben koydum! Babamın intikamını aldım!',
      dialogueOptions: [
        {
          id: 'dial_deniz_general',
          label: 'Fikret Saygun ile galada hiç konuştunuz mu?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Yüzüne bile bakmadım. Babamın katili gibiydi o adam.'
        },
        {
          id: 'dial_deniz_log',
          label: 'Projeksiyon odasına cinayetten önce girdiğiniz kart loglarıyla kanıtlandı.',
          tone: 'factual',
          stressDelta: 15,
          requiresClueId: 'clue_projectionist_log',
          response: 'Eski film makinelerine bakmak için girmiştim!'
        },
        {
          id: 'dial_deniz_bottle',
          label: 'Arsenik şişesinde sağ el parmak iziniz tespit edildi.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_arsenic_bottle',
          response: 'Şişeyi orada görüp elime almıştım sadece!'
        },
        {
          id: 'dial_deniz_handkerchief',
          label: 'Kaçarken düşürdüğünüz mendilde sizin DNA\'nız ve arsenik tozu bulundu!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_bloody_handkerchief',
          response: 'Pişman değilim! O hırsız hak ettiği cezayı buldu!'
        }
      ]
    },
    {
      id: 'suspect_leman_saygun',
      name: 'Leman Saygun',
      title: 'Kurbanın İkinci Eşi & Vakıf Yöneticisi',
      age: 48,
      relationToVictim: 'Fikret Saygun ile 15 yıldır evli olan eşi.',
      bio: 'Eşinin tüm mal varlığını sinema vakfına bağışlayacağını öğrenip miras davası açmaya hazırlanan bir sosyetik.',
      initialAlibi: 'Galada VIP protokol locasında tebrikleri kabul ediyordum.',
      psychologicalTraits: 'Zarif, mesafeli, eşinin ölümünden sonra soğukkanlılığını koruyan bir kadın.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Fikret ile miras yüzünden tartışırdık ama onu öldürmedim! Deniz Korkut\'un gözlerindeki intikam ateşini herkes görüyordu!',
      dialogueOptions: [
        {
          id: 'dial_leman_will',
          label: 'Eşinizin vasiyetnamesi hakkında bilginiz var mıydı?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, bütün telif gelirlerini genç yönetmenler vakfına bırakmak istiyordu.'
        }
      ]
    },
    {
      id: 'suspect_haluk_makinist',
      name: 'Haluk Projeksiyoncu',
      title: 'Atlas Sineması 40 Yıllık Makinisti',
      age: 63,
      relationToVictim: 'Fikret Saygun\'un eski Yeşilçam setlerinden arkadaşı.',
      bio: 'Kimyasal film solüsyonlarını ve arsenik koruyucularını iyi bilen, projeksiyon odasının tek anahtar sahibi emektar.',
      initialAlibi: 'Projeksiyon kabininde gala açılış filmini makaraya sarıyordum.',
      psychologicalTraits: 'Yaşlı, yorgun, eski sinema günlerine özlem duyan bir emektar.',
      initialStress: 30,
      breakingPoint: 80,
      confessionText: 'Ben kimseyi zehirlemedim! Deniz odaya gelip eski film makarasını görmek istedi, anahtarı verdim. Zehir şişesine dokunduğunu görmedim!',
      dialogueOptions: [
        {
          id: 'dial_haluk_chemicals',
          label: 'Projeksiyon odasındaki arsenik şişesi ne amaçla kullanılıyordu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Eski selüloit 35mm filmleri mantar ve küften korumak için 40 yıl önce kullanırdık.'
        }
      ]
    },
    {
      id: 'suspect_servet_teber',
      name: 'Servet Teber',
      title: 'Sinema Yazarları Derneği Başkanı & Jüri Üyesi',
      age: 56,
      relationToVictim: 'Ödül törenini organize eden sinema eleştirmeni.',
      bio: 'Fikret Saygun\'a onur ödülü verilmesine karşı çıkan ancak jüri kararına uyan bir gazeteci.',
      initialAlibi: 'Sahnede sunum kartlarını kontrol ediyordum.',
      psychologicalTraits: 'Entelektüel, eleştirel, Yeşilçam skandallarını çok iyi bilen bir yazar.',
      initialStress: 20,
      breakingPoint: 90,
      confessionText: 'Fikret Saygun sinema tarihinin en büyük telif gaspçısıydı ama ben onu kalemimle eleştirirdim, zehirle değil!',
      dialogueOptions: [
        {
          id: 'dial_servet_plagiarism',
          label: 'Fikret Saygun ile Deniz\'in babası arasındaki telif davasını biliyor muydunuz?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Bütün Yeşilçam bilir. Deniz\'in babası sokakta sefalet içinde öldü, Fikret ise onun filmleriyle zengin oldu.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_saygun_autopsy',
      category: 'adli_toksikoloji',
      categoryLabel: 'Adli Tıp Toksikoloji Raporu',
      title: 'Fikret Saygun Zehirlenme Raporu',
      searchKeywords: ['fikret saygun', 'arsenik', 'atlas pasaji', 'deniz korkut'],
      summary: 'Kurbanın midesinde ve kanında öldürücü dozun 5 katı arsenik trioksit saptanmıştır.',
      content: 'ADLİ TIP RAPORU:\nKurban şampanyayı içtikten 3 dakika sonra kardiyak arrest geçirmiş ve asfiksi sonucu ölmüştür.',
      clueConnectionIds: ['clue_arsenic_crystal_glass']
    }
  ],
  motives: [
    {
      id: 'motive_family_copyright_revenge',
      label: 'Babasının Çalınan Film Teliflerinin ve Hayatının İntikamını Almak',
      isCorrect: true,
      description: 'Deniz Korkut\'un babasını dolandıran yapımcı Fikret Saygun\'u Yeşilçam ödül gecesinde arsenikle zehirlemesi.'
    },
    {
      id: 'motive_money_extortion',
      label: 'Şantaj ve Para Talebi',
      isCorrect: false,
      description: 'Para talebi yoktur, doğrudan intikamdır.'
    },
    {
      id: 'motive_festival_sabotage',
      label: 'Film Festivalini İptal Ettirmek',
      isCorrect: false,
      description: 'Festival sabotajı motifi doğrulanmamıştır.'
    }
  ],
  weapons: [
    {
      id: 'weapon_arsenic_champagne',
      label: 'Şampanya Kadehine Karıştırılan Arsenik Trioksit',
      isCorrect: true,
      description: 'Projeksiyon odasındaki kimyasal şişeden alınan arsenik trioksit eriyiği ile zehirleme.'
    },
    {
      id: 'weapon_cyanide_pill',
      label: 'Siyanür Kapsülü',
      isCorrect: false,
      description: 'Siyanür bulunmamıştır.'
    },
    {
      id: 'weapon_heavy_award_statue',
      label: 'Bronz Ödül Heykeli ile Künt Darbe',
      isCorrect: false,
      description: 'Kafatasında künt travma izi yoktur.'
    }
  ],
  variations: [
    {
      variantId: 'v15_var_cinema_revenge',
      variantLabel: 'Gerçek 1: Sinemacının İntikam Zehri (Klasik)',
      culpritId: 'suspect_deniz',
      weaponId: 'weapon_arsenic_champagne',
      motiveId: 'motive_family_copyright_revenge',
      keyEvidenceClueIds: ['clue_arsenic_crystal_glass', 'clue_arsenic_bottle', 'clue_bloody_handkerchief'],
      keyLabResultIds: ['clue_arsenic_crystal_glass', 'clue_arsenic_bottle'],
      keyArchiveIds: ['rec_saygun_autopsy'],
      conclusionSuccess: 'TEBRİKLER! Beyoğlu Sinema Müzesi cinayeti aydınlatıldı! Arsenik şişesindeki parmak izi ve mendildeki DNA ile yönetmen Deniz Korkut yakalandı!',
      conclusionPartial: 'Katil bulundu ancak deliller eksik.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_deniz',
  correctWeaponId: 'weapon_arsenic_champagne',
  correctMotiveId: 'motive_family_copyright_revenge',
  conclusionSuccess: 'TEBRİKLER! Beyoğlu Sinema Müzesi cinayeti aydınlatıldı! Arsenik şişesindeki parmak izi ve mendildeki DNA ile yönetmen Deniz Korkut yakalandı!',
  conclusionPartial: 'Katil bulundu ancak deliller eksik.',
  conclusionFailure: 'Masum kişi suçlandı.'
};
