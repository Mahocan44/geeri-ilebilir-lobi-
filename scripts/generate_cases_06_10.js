const fs = require('fs');
const path = require('path');

const content = `import { CaseScenario } from '../../types/karanlikMasaTypes';

export const CASE_6_GALATA_KULESI: CaseScenario = {
  id: 'vaka_6_galata_kulesi',
  caseNumber: 6,
  title: 'Vaka 6: Galata Kulesi Seyir Terasında Düşüş',
  subtitle: 'Gece Yarısı Kule Terasından Şüpheli Düşüş',
  difficulty: 'easy',
  category: 'murder',
  estimatedMinutes: 20,
  briefing: 'Gece 01:15 sularında Galata Kulesi\\'nin en üst seyir terasından ünlü astronomi profesörü Dr. Tarık Sezgin zemine düşmüş halde bulunmuştur. Seyir terasındaki korkuluklarda zorlama izleri, kırık dürbün parçaları ve gizli Ceneviz altın haritası notu bulunmuştur. Saha Dedektifi ve Kriminal Analist terastaki delilleri incelemeli ve 4 şüpheliyi sorgulamalıdır.',
  incidentTime: 'Dün Gece, 01:15',
  incidentLocation: 'Galata Kulesi Seyir Balkonu & Meydanı, Beyoğlu / İstanbul',
  victim: {
    name: 'Dr. Tarık Sezgin',
    age: 54,
    occupation: 'Tarihçi ve Astronomi Kürsüsü Profesörü',
    causeOfDeath: 'Yüksekten düşmeye bağlı çoklu travma ve öncesinde kafatası arkasına sert darbe',
    foundCondition: 'Kule meydanındaki taş zeminde sırtüstü, boynunda tırnak izleri ve kırık gözlük parçalarıyla bulundu.',
    background: 'Ceneviz dönemi astronomi kuleleri ve Galata Kulesi altındaki gizli tüneller üzerine uluslararası araştırmalar yürütüyordu.'
  },
  locations: [
    {
      id: 'loc_galata_balcony',
      name: 'Galata Kulesi Seyir Balkonu (8. Kat)',
      description: 'Dar ahşap teras yolu, kırılmış pirinç dürbün ayağı ve korkulukta taze sürtünme izleri.',
      clueIds: ['clue_broken_telescope', 'clue_torn_map_note']
    },
    {
      id: 'loc_galata_stairs',
      name: 'Kule İçi Spiral Taş Merdivenler',
      description: 'Dar ve loş Ceneviz taş merdivenleri. Basamaklardan birinde düşürülmüş altın bir kol düğmesi parlıyor.',
      clueIds: ['clue_cufflink_gold', 'clue_cctv_blindspot']
    },
    {
      id: 'loc_galata_square',
      name: 'Kule Meydanı ve Taş Kafe Çevresi',
      description: 'Mavi tenteli kafelerin olduğu meydan. Bir çöp kutusunda atılmış kanlı deri eldiven bulundu.',
      clueIds: ['clue_bloody_leather_glove']
    }
  ],
  clues: [
    {
      id: 'clue_broken_telescope',
      name: 'Kırık Pirinç Dürbün Ayağı ve Doku İzi',
      shortDescription: 'Seyir terasındaki antika pirinç dürbünün kopan ağır metal ayağı.',
      detailedDescription: 'Kurbanın başına arkadan vurulduğunu gösteren mikroskobik saç ve doku kalıntıları içeriyor.',
      locationId: 'loc_galata_balcony',
      searchActionName: 'Dürbün ayağını delil poşetine al ve ultraviyole ışıkla tara',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Doku ve Kan Eşleştirmesi: Dürbündeki kanın kurbana ait olup olmadığını teyit et.',
          actionLabel: 'Luminol & Doku Analizini Yap'
        }
      ],
      labAnalysisReport: 'BALİSTİK VE ADLİ TIP: Kurban aşağı itilmeden hemen önce bu ağır dürbün ayağıyla kafatasının arkasına sert bir darbe almış ve sersemletilmiştir.',
      unlocksDialogueIds: ['dial_burak_telescope']
    },
    {
      id: 'clue_torn_map_note',
      name: 'Yırtılmış Ceneviz Harita Parçası',
      shortDescription: 'Kurbanın ceketinin iç cebindeki eski İtalyanca el yazması harita.',
      detailedDescription: 'Kule altındaki Ceneviz mahzeninde saklanan altın sikke sandığının koordinatlarını gösteriyor.',
      locationId: 'loc_galata_balcony',
      searchActionName: 'Ceket cebindeki yırtık kağıt parçasını cımbızla al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Mürekkep ve Spektral İnceleme: Haritadaki el yazısını şüphelilerin el yazısıyla kıyasla.',
          actionLabel: 'El Yazısı Grafoloji Analizi'
        }
      ],
      labAnalysisReport: 'GRAFOLOJİ RAPORU: Harita üzerindeki koordinat notları Profesörün asistanı Burak Tunç\\'un el yazısıyla birebir uyuşmaktadır.',
      unlocksDialogueIds: ['dial_burak_map', 'dial_asuman_map']
    },
    {
      id: 'clue_cufflink_gold',
      name: 'Özel İnisiyalli Altın Kol Düğmesi',
      shortDescription: 'Spiral taş merdivende 4. kat basamağında bulunan üzerinde "B.T." yazılı altın kol düğmesi.',
      detailedDescription: 'Kaçış esnasında merdiven korkuluğuna takılarak kopmuş lüks bir kol düğmesi.',
      locationId: 'loc_galata_stairs',
      searchActionName: 'Kol düğmesini parmak izi korumasıyla topla',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Parmak İzi Taraması: Kol düğmesi gövdesinden gizli parmak izi kaldır.',
          actionLabel: 'AFIS Parmak İzi Tara'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ BÜROSU: Kol düğmesindeki parmak izi kurbanın üniversitedeki asistanı Burak Tunç ile %99.8 eşleşti.',
      unlocksDialogueIds: ['dial_burak_alibi']
    },
    {
      id: 'clue_cctv_blindspot',
      name: 'Güvenlik Kamera Logları ve Kör Nokta',
      shortDescription: '00:50 - 01:20 saatleri arasında teras kamerasının manuel olarak kapatıldığını gösteren sunucu logu.',
      detailedDescription: 'Güvenlik kulübesinden master şifreyle kamera görüntüsünün 30 dakika dondurulduğu tespit edildi.',
      locationId: 'loc_galata_stairs',
      searchActionName: 'Kamera kayıt cihazının log dosyasını flash belleğe kopyala',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Siber Giriş Denetimi: Kameranın kapatıldığı IP ve yetkili oturumu doğrula.',
          actionLabel: 'Siber Log Analizi'
        }
      ],
      labAnalysisReport: 'SİBER BİLİŞİM: Kamera görüntüsü güvenlik amiri Cemal Korkmaz\\'ın kullanıcı hesabıyla devre dışı bırakılmış.',
      unlocksDialogueIds: ['dial_cemal_turnike']
    },
    {
      id: 'clue_bloody_leather_glove',
      name: 'Kan Lekeli Siyah Deri Eldiven',
      shortDescription: 'Meydandaki çöp tenekesinde kurbanın kanı ve katilin deri epitel hücrelerini içeren eldiven.',
      detailedDescription: 'İç astarında ter DNA\\'sı ve parmak boğum izleri barındıran pahalı deri eldiven.',
      locationId: 'loc_galata_square',
      searchActionName: 'Çöp kutusundaki eldiveni delil torbasına yerleştir',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'plastic_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'DNA Taraması: Eldiven içindeki ter kalıntısından DNA profili çıkar.',
          actionLabel: 'DNA PCR Testini Başlat'
        }
      ],
      labAnalysisReport: 'DNA EŞLEŞTİRME: Eldivenin dışındaki kan kurbana, iç astarındaki ter DNA\\'sı ise asistan Burak Tunç\\'a aittir!',
      unlocksDialogueIds: ['dial_burak_glove']
    }
  ],
  suspects: [
    {
      id: 'suspect_burak',
      name: 'Burak Tunç',
      title: 'Kıdemli Doktora Asistanı & Arkeolog',
      age: 29,
      relationToVictim: 'Dr. Tarık Sezgin\\'in 4 yıldır sağ kolu olan asistanı.',
      bio: 'Akademik hırsları yüksek, hocasının Ceneviz hazinesi keşfini kendi adına yayınlamak isteyen genç araştırmacı.',
      initialAlibi: 'Gece evde doktora tezimi yazıyordum. Hocamın kuleye gittiğinden bile haberim yoktu.',
      psychologicalTraits: 'Hırslı, terleyen ellerini sürekli ovuşturan, kanıtlar arttıkça sesi titreyen panik halinde bir şüpheli.',
      initialStress: 35,
      breakingPoint: 80,
      confessionText: 'Evet, ben yaptım! Bütün haritayı ben deşifre ettim ama o bütün şöhreti ve hazineyi kendine saklayacaktı! Terasında tartıştık, dürbünle vurdum ve dengesini kaybedip düştü!',
      dialogueOptions: [
        {
          id: 'dial_burak_general',
          label: 'Dr. Tarık Sezgin ile son dönemdeki akademik ilişkiniz nasıldı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Hocamla çok yakındık. Bana bir evlat gibi davranırdı ama son keşifte beni dışlayıp tek başına yürüttü.'
        },
        {
          id: 'dial_burak_alibi',
          label: 'Gece evde olduğunuzu söylüyorsunuz ama kule merdivenlerinde altın kol düğmeniz bulundu.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_cufflink_gold',
          response: 'O kol düğmesini geçen hafta kaybetmiştim! Hocam kulede bulup cebine koymuş olmalı!'
        },
        {
          id: 'dial_burak_map',
          label: 'Kurbanın cebindeki Ceneviz haritasındaki el yazısı sizinle eşleşti.',
          tone: 'factual',
          stressDelta: 15,
          requiresClueId: 'clue_torn_map_note',
          response: 'Haritayı ben çizdim evet ama bu bir suç değil, ortak çalışmamızdı!'
        },
        {
          id: 'dial_burak_telescope',
          label: 'Kurbanın kafatasına vurulan pirinç dürbün ayağında sizin parmak izleriniz saptandı!',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_broken_telescope',
          requiresLabResultId: 'clue_broken_telescope',
          response: 'Dürbünü gündüz rasat yaparken tutmuştum... Bu beni katil yapmaz!'
        },
        {
          id: 'dial_burak_bluff',
          label: 'Kule meydanındaki güvenlik kameraları 01:10\\'da sizin koşarak uzaklaştığınızı kaydetti!',
          tone: 'bluff',
          stressDelta: 20,
          response: 'O kameralar kapalıydı... Yani, beni kaydedemezler çünkü orada değildim!'
        },
        {
          id: 'dial_burak_glove',
          label: 'Meydanda bulunan kanlı eldivenin iç astarında sizin DNA\\'nız tespit edildi!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_bloody_leather_glove',
          requiresLabResultId: 'clue_bloody_leather_glove',
          response: 'Lanet olsun... O gece konuşmak için gitmiştim sadece... Beni küçümsedi, itiraf ediyorum!'
        }
      ]
    },
    {
      id: 'suspect_cemal',
      name: 'Cemal Korkmaz',
      title: 'Galata Kulesi Gece Güvenlik Amiri',
      age: 48,
      relationToVictim: 'Kulenin gece vardiyası amiri.',
      bio: 'Ağır kumar borçları olan ve gece izinsiz teras girişlerine rüşvet karşılığı göz yuman eski gardiyan.',
      initialAlibi: 'Bütün gece zemin kattaki güvenlik kulübesinde güvenlik kameralarını izliyordum.',
      psychologicalTraits: 'Savunmacı, sürekli sigara paketiyle oynayan, para lafı geçince gözlerini kaçıran biri.',
      initialStress: 40,
      breakingPoint: 85,
      confessionText: 'Ben sadece kapıyı açtım! Burak bana 30 bin lira verdi, "hocamla terasta özel fotoğraf çekeceğiz" dedi. Cinayet işleyeceğini asla bilmiyordum!',
      dialogueOptions: [
        {
          id: 'dial_cemal_routine',
          label: 'Gece kuleye normal ziyaret saatleri dışında kimse girdi mi?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Hayır efendim, saat 23:00\\'te kapıları kilitleriz, kuş bile uçamaz.'
        },
        {
          id: 'dial_cemal_turnike',
          label: 'Gece saat 00:52\\'de sizin master kartınızla teras kapısı açılmış ve kameralar kapatılmış.',
          tone: 'factual',
          stressDelta: 25,
          requiresClueId: 'clue_cctv_blindspot',
          response: 'Kartımı masada unutmuştum... Belki birisi alıp kullanmıştır!'
        },
        {
          id: 'dial_cemal_money',
          label: 'Banka hesap hareketlerinizde gece 02:00\\'de hesabınıza yatan yüklü para transferi görünüyor.',
          tone: 'pressure',
          stressDelta: 20,
          response: 'O para... Bir arkadaşıma verdiğim borcun geri ödemesiydi!'
        },
        {
          id: 'dial_cemal_empathy',
          label: 'Cemal Bey, cinayet ortağı olmak istemiyorsanız gerçeği anlatın, kim girdi içeri?',
          tone: 'empathy',
          stressDelta: 15,
          response: 'Tamam, Burak geldi... Ama cinayeti o işledi, ben sadece kapıyı açtım!'
        }
      ]
    },
    {
      id: 'suspect_asuman',
      name: 'Asuman Sezgin',
      title: 'Kurbanın Eşi & Antika Müzayede Danışmanı',
      age: 50,
      relationToVictim: 'Dr. Tarık Sezgin\\'in 20 yıllık eşi.',
      bio: 'Eşinin tarihi eser takıntısından ve son zamanlarda tüm birikimlerini Galata kazılarına harcamasından bıkmış bir antikacı.',
      initialAlibi: 'Moda\\'daki evimizde uyuyordum. Gece polis arayınca öğrendim.',
      psychologicalTraits: 'Soğukkanlı, matem giysileri içinde ama gözyaşı dökmeyen mesafeli bir kadın.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Tarık\\'ın hayalperestliği ikimizi de batıracaktı ama ben onu öldürmedim! O gece asistanı Burak\\'ın onu kuleye çağırdığını biliyordum sadece!',
      dialogueOptions: [
        {
          id: 'dial_asuman_general',
          label: 'Eşinizin son günlerde tedirgin olduğu veya tehdit aldığı bir konu var mıydı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Sürekli Ceneviz haritasından ve asistanı Burak\\'ın sabırsızlığından şikayet ediyordu.'
        },
        {
          id: 'dial_asuman_map',
          label: 'Eşinizin Ceneviz hazinesiyle ilgili son keşiflerinden haberiniz var mıydı?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Sürekli o kuledeki tünellerden bahsederdi. Ama o haritayı Burak çizmişti.'
        },
        {
          id: 'dial_asuman_will',
          label: 'Eşinizin 10 milyon liralık hayat sigortasından tek yararlanıcı sizsiniz.',
          tone: 'pressure',
          stressDelta: 20,
          response: 'Ben zaten zengin bir aileden geliyorum, para için kocamı öldürecek değilim!'
        }
      ]
    },
    {
      id: 'suspect_nevzat',
      name: 'Nevzat Sayar',
      title: 'Tarihi Eser Koleksiyoncusu & Mahzen Araştırmacısı',
      age: 58,
      relationToVictim: 'Tarık Hoca\\'nın akademik rakibi ve Ceneviz eserleri alıcısı.',
      bio: 'Karaköy ve Galata bölgesindeki yeraltı tünelleri üzerine mülk toplayan, kurbanla mahkeme davaları olan karanlık bir koleksiyoncu.',
      initialAlibi: 'Gece Cihangir\\'deki sanat kulübünde yabancı misafirlerimle antika müzakeresindeydim.',
      psychologicalTraits: 'Kurnaz, hukuki açıklarını iyi bilen, kurbanın ölümünden açıkça memnuniyet duyan bir simsar.',
      initialStress: 30,
      breakingPoint: 90,
      confessionText: 'Tarık öldü diye ağlayacak değilim ama katili ben değilim! Ben ona harita için 500 bin euro teklif etmiştim, reddetti. Asistanının açgözlü olduğunu herkes biliyordu!',
      dialogueOptions: [
        {
          id: 'dial_nevzat_deal',
          label: 'Tarık Sezgin\\'e Ceneviz haritası için teklif yaptığınız doğru mu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, yasal bir koleksiyon teklifiydi. Ama o tarihi halka açmak istiyordu.'
        },
        {
          id: 'dial_nevzat_burak',
          label: 'Asistan Burak Tunç ile cinayetten önce gizli bir görüşme yaptınız mı?',
          tone: 'pressure',
          stressDelta: 20,
          response: 'Burak bana haritayı getirebileceğini söyledi ama ben çalıntı malla uğraşmam dedim!'
        },
        {
          id: 'dial_nevzat_bluff',
          label: 'Kule merdivenlerinde sizin şoförünüzün arabasına ait geçiş kaydı var!',
          tone: 'bluff',
          stressDelta: 15,
          response: 'Şoförüm beni kulüpten aldı sadece, kule tarafına hiç yanaşmadık!'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_galata_autopsy',
      category: 'otopsi_on_rapor',
      categoryLabel: 'Adli Tıp Kurumu Otopsi Raporu',
      title: 'Dr. Tarık Sezgin Otopsi Bulguları',
      searchKeywords: ['otopsi', 'tarik sezgin', 'galata', 'dusus'],
      summary: 'Kurban düşmeden önce kafatası arkasına künt bir cisimle darbe almış ve sersemlemiş halde terastan itilmiştir.',
      content: 'İSTANBUL ADLİ TIP RAPORU:\\nKurbanın kafa arkasında 6x3 cm ezilme ve kafatası çatlağı mevcuttur. Teras korkuluk yüksekliği (1.20m) düşünüldüğünde kurbanın kendi isteğiyle düşmesi imkansızdır, fiziksel kuvvetle itilmiştir.',
      clueConnectionIds: ['clue_broken_telescope']
    }
  ],
  motives: [
    {
      id: 'motive_treasure_academic_theft',
      label: 'Ceneviz Hazinesini Ele Geçirme ve Akademik Keşfi Çalma',
      isCorrect: true,
      description: 'Asistan Burak Tunç\\'un paha biçilmez Ceneviz altın haritasını tek başına sahiplenmek istemesi.'
    },
    {
      id: 'motive_life_insurance',
      label: 'Hayat Sigortası Tazminatı',
      isCorrect: false,
      description: 'Eşinin sigorta parasını alma girişimi.'
    },
    {
      id: 'motive_blackmail_antiquity',
      label: 'Antika Koleksiyon Şantajı',
      isCorrect: false,
      description: 'Koleksiyoncu Nevzat ile kurban arasındaki ticari husumet.'
    }
  ],
  weapons: [
    {
      id: 'weapon_telescope_push',
      label: 'Pirinç Dürbün Ayağı ile Darbe ve Terastan Boşluğa İtme',
      isCorrect: true,
      description: 'Ağır pirinç dürbün ayağı ile sersemletilip 8. kat balkonundan aşağı itilme.'
    },
    {
      id: 'weapon_poison_dart',
      label: 'Zehirli İğne ile Felç Etme',
      isCorrect: false,
      description: 'Toksikolojik bulgu yoktur.'
    },
    {
      id: 'weapon_strangle_rope',
      label: 'İp ile Boğarak Öldürme',
      isCorrect: false,
      description: 'Mekanik boğulma izi bulunmamaktadır.'
    }
  ],
  variations: [
    {
      variantId: 'v6_var_assistant_rage',
      variantLabel: 'Gerçek 1: Asistanın Hazine Hırsı (Klasik)',
      culpritId: 'suspect_burak',
      weaponId: 'weapon_telescope_push',
      motiveId: 'motive_treasure_academic_theft',
      keyEvidenceClueIds: ['clue_broken_telescope', 'clue_cufflink_gold', 'clue_bloody_leather_glove'],
      keyLabResultIds: ['clue_broken_telescope', 'clue_bloody_leather_glove'],
      keyArchiveIds: ['rec_galata_autopsy'],
      conclusionSuccess: 'TEBRİKLER DEDEKTİFLER! Galata Kulesi cinayeti çözüldü! Asistan Burak Tunç\\'un haritayı çalmak için hocasını terastan attığı DNA ve kol düğmesiyle kanıtlandı!',
      conclusionPartial: 'Katil bulundu ancak delil zincirinde eksikler var.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_burak',
  correctWeaponId: 'weapon_telescope_push',
  correctMotiveId: 'motive_treasure_academic_theft',
  conclusionSuccess: 'TEBRİKLER DEDEKTİFLER! Galata Kulesi cinayeti çözüldü! Asistan Burak Tunç\\'un haritayı çalmak için hocasını terastan attığı DNA ve kol düğmesiyle kanıtlandı!',
  conclusionPartial: 'Katil bulundu ancak delil zincirinde eksikler var.',
  conclusionFailure: 'Masum kişi suçlandı.'
};
`;
