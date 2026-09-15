import { CaseScenario } from '../../types/karanlikMasaTypes';

export const CASE_6_GALATA_KULESI: CaseScenario = {
  id: 'vaka_6_galata_kulesi',
  caseNumber: 6,
  title: 'Vaka 6: Galata Kulesi Seyir Terasında Düşüş',
  subtitle: 'Gece Yarısı Kule Terasından Şüpheli Düşüş',
  difficulty: 'easy',
  category: 'murder',
  estimatedMinutes: 20,
  briefing: 'Gece 01:15 sularında Galata Kulesi\'nin en üst seyir terasından ünlü astronomi profesörü Dr. Tarık Sezgin zemine düşmüş halde bulunmuştur. İlk bakışta intihar gibi görünse de seyir terasındaki korkuluklarda zorlama izleri, kırık dürbün parçaları ve kurbanın cebinde yarısı yırtılmış bir Ceneviz altın haritası notu bulunmuştur. 4 şüpheli olay saatinde kulenin yakınlarındadır.',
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
      labAnalysisReport: 'GRAFOLOJİ RAPORU: Harita üzerindeki koordinat notları Profesörün asistanı Burak Tunç\'un el yazısıyla birebir uyuşmaktadır.',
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
      labAnalysisReport: 'SİBER BİLİŞİM: Kamera görüntüsü güvenlik amiri Cemal Korkmaz\'ın kullanıcı hesabıyla devre dışı bırakılmış.',
      unlocksDialogueIds: ['dial_cemal_turnike']
    },
    {
      id: 'clue_bloody_leather_glove',
      name: 'Kan Lekeli Siyah Deri Eldiven',
      shortDescription: 'Meydandaki çöp tenekesinde kurbanın kanı ve katilin deri epitel hücrelerini içeren eldiven.',
      detailedDescription: 'İç astarında ter DNA\'sı ve parmak boğum izleri barındıran pahalı deri eldiven.',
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
      labAnalysisReport: 'DNA EŞLEŞTİRME: Eldivenin dışındaki kan kurbana, iç astarındaki ter DNA\'sı ise asistan Burak Tunç\'a aittir!',
      unlocksDialogueIds: ['dial_burak_glove']
    }
  ],
  suspects: [
    {
      id: 'suspect_burak',
      name: 'Burak Tunç',
      title: 'Kıdemli Doktora Asistanı & Arkeolog',
      age: 29,
      relationToVictim: 'Dr. Tarık Sezgin\'in 4 yıldır sağ kolu olan asistanı.',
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
          label: 'Kule meydanındaki güvenlik kameraları 01:10\'da sizin koşarak uzaklaştığınızı kaydetti!',
          tone: 'bluff',
          stressDelta: 20,
          response: 'O kameralar kapalıydı... Yani, beni kaydedemezler çünkü orada değildim!'
        },
        {
          id: 'dial_burak_glove',
          label: 'Meydanda bulunan kanlı eldivenin iç astarında sizin DNA\'nız tespit edildi!',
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
          response: 'Hayır efendim, saat 23:00\'te kapıları kilitleriz, kuş bile uçamaz.'
        },
        {
          id: 'dial_cemal_turnike',
          label: 'Gece saat 00:52\'de sizin master kartınızla teras kapısı açılmış ve kameralar kapatılmış.',
          tone: 'factual',
          stressDelta: 25,
          requiresClueId: 'clue_cctv_blindspot',
          response: 'Kartımı masada unutmuştum... Belki birisi alıp kullanmıştır!'
        },
        {
          id: 'dial_cemal_money',
          label: 'Banka hesap hareketlerinizde gece 02:00\'de hesabınıza yatan yüklü para transferi görünüyor.',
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
      relationToVictim: 'Dr. Tarık Sezgin\'in 20 yıllık eşi.',
      bio: 'Eşinin tarihi eser takıntısından ve son zamanlarda tüm birikimlerini Galata kazılarına harcamasından bıkmış bir antikacı.',
      initialAlibi: 'Moda\'daki evimizde uyuyordum. Gece polis arayınca öğrendim.',
      psychologicalTraits: 'Soğukkanlı, matem giysileri içinde ama gözyaşı dökmeyen mesafeli bir kadın.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Tarık\'ın hayalperestliği ikimizi de batıracaktı ama ben onu öldürmedim! O gece asistanı Burak\'ın onu kuleye çağırdığını biliyordum sadece!',
      dialogueOptions: [
        {
          id: 'dial_asuman_general',
          label: 'Eşinizin son günlerde tedirgin olduğu veya tehdit aldığı bir konu var mıydı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Sürekli Ceneviz haritasından ve asistanı Burak\'ın sabırsızlığından şikayet ediyordu.'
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
      relationToVictim: 'Tarık Hoca\'nın akademik rakibi ve Ceneviz eserleri alıcısı.',
      bio: 'Karaköy ve Galata bölgesindeki yeraltı tünelleri üzerine mülk toplayan, kurbanla mahkeme davaları olan karanlık bir koleksiyoncu.',
      initialAlibi: 'Gece Cihangir\'deki sanat kulübünde yabancı misafirlerimle antika müzakeresindeydim.',
      psychologicalTraits: 'Kurnaz, hukuki açıklarını iyi bilen, kurbanın ölümünden açıkça memnuniyet duyan bir simsar.',
      initialStress: 30,
      breakingPoint: 90,
      confessionText: 'Tarık öldü diye ağlayacak değilim ama katili ben değilim! Ben ona harita için 500 bin euro teklif etmiştim, reddetti. Asistanının açgözlü olduğunu herkes biliyordu!',
      dialogueOptions: [
        {
          id: 'dial_nevzat_deal',
          label: 'Tarık Sezgin\'e Ceneviz haritası için teklif yaptığınız doğru mu?',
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
      content: 'İSTANBUL ADLİ TIP RAPORU:\nKurbanın kafa arkasında 6x3 cm ezilme ve kafatası çatlağı mevcuttur. Teras korkuluk yüksekliği (1.20m) düşünüldüğünde kurbanın kendi isteğiyle düşmesi imkansızdır, fiziksel kuvvetle itilmiştir.',
      clueConnectionIds: ['clue_broken_telescope']
    }
  ],
  motives: [
    {
      id: 'motive_treasure_academic_theft',
      label: 'Ceneviz Hazinesini Ele Geçirme ve Akademik Keşfi Çalma',
      isCorrect: true,
      description: 'Asistan Burak Tunç\'un paha biçilmez Ceneviz altın haritasını tek başına sahiplenmek istemesi.'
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
      conclusionSuccess: 'TEBRİKLER DEDEKTİFLER! Galata Kulesi cinayeti çözüldü! Asistan Burak Tunç\'un haritayı çalmak için hocasını terastan attığı DNA ve kol düğmesiyle kanıtlandı!',
      conclusionPartial: 'Katil bulundu ancak delil zincirinde eksikler var.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_burak',
  correctWeaponId: 'weapon_telescope_push',
  correctMotiveId: 'motive_treasure_academic_theft',
  conclusionSuccess: 'TEBRİKLER DEDEKTİFLER! Galata Kulesi cinayeti çözüldü! Asistan Burak Tunç\'un haritayı çalmak için hocasını terastan attığı DNA ve kol düğmesiyle kanıtlandı!',
  conclusionPartial: 'Katil bulundu ancak delil zincirinde eksikler var.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_7_BELGRAD_ORMANI: CaseScenario = {
  id: 'vaka_7_belgrad_ormani',
  caseNumber: 7,
  title: 'Vaka 7: Belgrad Ormanı Av Kulübesinde Sır',
  subtitle: 'Fırtınalı Gecede Zehirli Ok ve Kayıp Pusula',
  difficulty: 'easy',
  category: 'murder',
  estimatedMinutes: 22,
  briefing: 'Belgrad Ormanı Neşet Suyu yakınlarındaki terk edilmiş tarihi ahşap avcı kulübesinde tanınmış doğa fotoğrafçısı Alperen Yılmaz göğsüne saplanmış bir arbalet okuyla ölü bulundu. Kulübe içindeki soba külleri, araba lastik izleri ve kırık kamera kartı katilin peşindeki ipuçlarıdır. 4 şüpheli sorgulanmayı bekliyor.',
  incidentTime: 'Dün Akşam, 20:30',
  incidentLocation: 'Neşet Suyu Mevkii, Ahşap Avcı Kulübesi, Belgrad Ormanı / Sarıyer',
  victim: {
    name: 'Alperen Yılmaz',
    age: 36,
    occupation: 'Yaban Hayatı Fotoğrafçısı & Belgeselci',
    causeOfDeath: 'Akonitin (Kurtboğan zehri) emdirilmiş arbalet oku yaralanması ve kardiyak arrest',
    foundCondition: 'Kulübedeki ahşap sandalyede geriye yaslanmış, göğsünde karbon ok ve masada kırık bir fotoğraf makinesi lensi.',
    background: 'Ormandaki kaçak avcılık ve yasa dışı kereste çetelerini belgeleyen gizli bir belgesel çekiyordu.'
  },
  locations: [
    {
      id: 'loc_hunting_cabin',
      name: 'Neşet Suyu Avcı Kulübesi İçi',
      description: 'Kütük duvarlar, tüten soba, devrilmiş termos ve sandalyede kurbanın cansız bedeni.',
      clueIds: ['clue_crossbow_bolt', 'clue_broken_sd_card']
    },
    {
      id: 'loc_forest_trail',
      name: 'Kulübe Önü Çamurlu Orman Patikası',
      description: 'Yoğun çamur tabakası üzerinde derin arazi aracı (4x4) lastik desenleri ve kırık çam dalları.',
      clueIds: ['clue_tire_mud_track', 'clue_hunting_knife_sheath']
    },
    {
      id: 'loc_ranger_station',
      name: 'Bahçeköy Orman Muhafaza Kulübesi',
      description: 'Orman bekçisinin haritalar ve telsizlerle dolu nöbet odası.',
      clueIds: ['clue_ranger_logbook']
    }
  ],
  clues: [
    {
      id: 'clue_crossbow_bolt',
      name: 'Zehirli Karbon Arbalet Oku',
      shortDescription: 'Kurbanın göğsüne saplanan, ucu siyah reçine kaplı özel av oku.',
      detailedDescription: 'Okun gövdesinde el yapımı çentik deseni ve avcı kulübü mührü var.',
      locationId: 'loc_hunting_cabin',
      searchActionName: 'Oku steril cımbızla çıkar ve toksikoloji tüpüne koy',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Toksikoloji Spektrometrisi: Ok ucundaki siyah reçinenin kimyasal yapısını tara.',
          actionLabel: 'Kimyasal Toksin Analizini Yap'
        }
      ],
      labAnalysisReport: 'TOKSİKOLOJİ RAPORU: Ok ucunda saf Akonitin (kurtboğan otu ekstresi) bulundu. Bu zehir sadece lisanslı profesyonel okçuluk avcısı Kadir Demir\'in laboratuvarında işlenmektedir.',
      unlocksDialogueIds: ['dial_kadir_bolt']
    },
    {
      id: 'clue_broken_sd_card',
      name: 'Kırılmış Fotoğraf Makinesi Hafıza Kartı',
      shortDescription: 'Sobanın yanına atılmış, köşesi bükülmüş SanDisk SD kart.',
      detailedDescription: 'Kurbanın ölmeden birkaç dakika önce çektiği yasa dışı av görüntülerini barındıran kart.',
      locationId: 'loc_hunting_cabin',
      searchActionName: 'Hafıza kartını topla ve kart okuyucu adaptörüne tak',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Bozuk Sektör Kurtarma: SD karttaki silinmiş RAW fotoğraf karelerini kurtar.',
          actionLabel: 'Siber Veri Kurtarma'
        }
      ],
      labAnalysisReport: 'DİJİTAL ADLİ BİLİŞİM: Kurtarılan son fotoğrafta Kadir Demir\'in elinde arbaletle kulübeye girdiği an net bir şekilde görülüyor!',
      unlocksDialogueIds: ['dial_kadir_photo']
    },
    {
      id: 'clue_tire_mud_track',
      name: 'Çamurdaki 4x4 Lastik Kalıbı',
      shortDescription: 'Patikadaki çamurda derin sırt deseni olan arazi lastiği izi.',
      detailedDescription: 'Sağ ön lastiğinde belirgin bir yarık ve aşınma olan özel bir off-road lastiği.',
      locationId: 'loc_forest_trail',
      searchActionName: 'Alçı kalıp dökerek lastik sırt izini sabitle',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'footstep_wood',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Lastik Deseni Karşılaştırması: Kalıbı şüphelilerin araç lastikleriyle eşleştir.',
          actionLabel: 'Lastik İzi Karşılaştırması'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Lastik izi Kadir Demir\'in siyah Jeep Wrangler aracının sağ ön lastiğindeki hasarla birebir örtüşüyor.',
      unlocksDialogueIds: ['dial_kadir_car']
    },
    {
      id: 'clue_hunting_knife_sheath',
      name: 'Deri Bıçak Kını',
      shortDescription: 'Çalıların arasına düşmüş kahverengi işlemeli avcı bıçağı kını.',
      detailedDescription: 'Üzerinde el yazısıyla "K.D." baş harfleri kazınmış deri kılıf.',
      locationId: 'loc_forest_trail',
      searchActionName: 'Kılıfı delil torbasına al',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'plastic_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Deri Kın Üzerinden Epitelyal Doku DNA Taraması yap.',
          actionLabel: 'DNA PCR Taraması'
        }
      ],
      labAnalysisReport: 'DNA BÜROSU: Kın üzerindeki ter ve doku örneği Kadir Demir ile eşleşti.',
      unlocksDialogueIds: ['dial_kadir_sheath']
    },
    {
      id: 'clue_ranger_logbook',
      name: 'Orman Giriş Bariyeri Nöbet Defteri',
      shortDescription: 'Bahçeköy kontrol noktasındaki plaka ve saat kayıt defteri.',
      detailedDescription: 'Olay gecesi ormana giren ve çıkan araçların resmi kayıtları.',
      locationId: 'loc_ranger_station',
      searchActionName: 'Defter sayfalarını incele ve fotoğrafını çek',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Giriş-Çıkış Zaman Analizi: Şüpheli plakaların giriş ve çıkış saatlerini doğrula.',
          actionLabel: 'Log Doğrulama'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Kadir Demir\'in 34 KD 990 plakalı aracı 19:45\'te ormana girmiş, cinayetten hemen sonra 20:50\'de hızla çıkış yapmıştır.',
      unlocksDialogueIds: ['dial_kadir_log']
    }
  ],
  suspects: [
    {
      id: 'suspect_kadir',
      name: 'Kadir Demir',
      title: 'Zengin Av Kulübü Başkanı & Kereste Tüccarı',
      age: 44,
      relationToVictim: 'Kurbanın gizlice belgelediği yasa dışı av organizasyonunun lideri.',
      bio: 'Belgrad Ormanı\'nda koruma altındaki geyikleri yasa dışı avlayan, güçlü nüfuz sahibi acımasız bir iş insanı.',
      initialAlibi: 'O akşam Sarıyer sahilinde balık restoranında iş ortaklarımla yemekteydim.',
      psychologicalTraits: 'Kibirli, parasıyla her şeyi kapatabileceğini düşünen, fotoğraflar gösterilince öfke patlaması yaşayan biri.',
      initialStress: 30,
      breakingPoint: 75,
      confessionText: 'Evet, vurdum onu! Kulübede beni fotoğraflamış, jandarmaya ve basına verecekti! Şöhretimi ve şirketimi bir fotoğrafçı parçasına feda edemezdim!',
      dialogueOptions: [
        {
          id: 'dial_kadir_general',
          label: 'Alperen Yılmaz ile daha önce ormanda hiç karşılaştınız mı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Fotoğrafçının biri işte, buralarda boş boş gezerdi. Beni ilgilendirmez.'
        },
        {
          id: 'dial_kadir_log',
          label: 'Orman giriş defterinde aracınızın cinayet saatinde kulübe bölgesinde olduğu kayıtlı.',
          tone: 'factual',
          stressDelta: 15,
          requiresClueId: 'clue_ranger_logbook',
          response: 'Aracımı şoförüm kullanmış olabilir, ben Sarıyer\'deydim.'
        },
        {
          id: 'dial_kadir_car',
          label: 'Kulübe önündeki çamurda Jeep Wrangler aracınızın sağ ön lastik yarığıyla eşleşen kalıp bulundu.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_tire_mud_track',
          response: 'O lastik deseni binlerce araçta var, bu bir kanıt değil!'
        },
        {
          id: 'dial_kadir_bolt',
          label: 'Ok ucundaki Akonitin zehri sadece sizin tescilli kimyasal envanterinizde bulunuyor.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_crossbow_bolt',
          response: 'Ben avcıyım, zehirli ok bulundurmak suç değil!'
        },
        {
          id: 'dial_kadir_photo',
          label: 'Kurbanın hafıza kartından kurtarılan son karede arbaletle kurbana nişan aldığınız görülüyor!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_broken_sd_card',
          response: 'O kartı parçalamıştım... Nasıl kurtardınız?! Evet ben vurdum!'
        }
      ]
    },
    {
      id: 'suspect_selim_ranger',
      name: 'Selim Uçar',
      title: 'Bölge Orman Muhafaza Memuru',
      age: 52,
      relationToVictim: 'Alperen\'e kaçak avcıların yerini fısıldayan muhbir bekçi.',
      bio: 'Yıllardır kaçak avcılardan rüşvet alan ama kurban ölünce korkudan tir tir titreyen bir memur.',
      initialAlibi: 'Nöbet kulübesinde çay içiyordum, telsiz başında nöbetteydim.',
      psychologicalTraits: 'Ürkek, elleri titreyen, jandarma lafı geçince her şeyi itiraf etmeye hazır biri.',
      initialStress: 45,
      breakingPoint: 80,
      confessionText: 'Ben kimseyi öldürmedim! Kadir Bey beni tehdit etti, kulübenin anahtarını istedi verdim! Alperen\'in orada olduğunu ona ben söyledim, ama öldüreceğini bilmiyordum!',
      dialogueOptions: [
        {
          id: 'dial_selim_general',
          label: 'Olay akşamı silah veya arbalet sesi duydunuz mu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Rüzgar ve yağmur çok şiddetliydi, hiçbir ses duymadım.'
        },
        {
          id: 'dial_selim_threat',
          label: 'Kadir Bey\'in kulübeye gideceğini biliyor muydunuz?',
          tone: 'pressure',
          stressDelta: 20,
          response: 'Bana sadece Alperen ile konuşacağını söyledi, silah çekeceğini bilmiyordum!'
        },
        {
          id: 'dial_selim_empathy',
          label: 'Selim Bey, eğer susarsanız cinayete iştirakten yargılanacaksınız.',
          tone: 'empathy',
          stressDelta: 15,
          response: 'Tamam anlatıyorum! Kadir bana 50 bin lira verdi, kapıyı açmamı ve nöbet defterini silmemi istedi!'
        }
      ]
    },
    {
      id: 'suspect_koray',
      name: 'Koray Çakır',
      title: 'Avcılık Ekipmanları Satıcısı & Okçuluk Eğitmeni',
      age: 38,
      relationToVictim: 'Alperen\'e orman haritası ve kamuflaj sağlayan eski arkadaşı.',
      bio: 'Kadir Demir ile ticari ortaklığı olan ve özel karbon arbalet oklarını ithal eden tüccar.',
      initialAlibi: 'Kemerburgaz\'daki av dükkanımda envanter sayımı yapıyordum.',
      psychologicalTraits: 'Rahat tavırlı, av jargonu kullanan, ticaretini korumaya çalışan biri.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Ben sadece malzeme satarım! Kadir Bey o karbon okları benden aldı, Akonitin zehrini de özel sipariş etti ama ben cinayetle ilgilenmem!',
      dialogueOptions: [
        {
          id: 'dial_koray_arrows',
          label: 'Kurbana saplanan karbon arbalet okunu siz mi sattınız?',
          tone: 'factual',
          stressDelta: 15,
          response: 'Bu seri özel üretim, evet. Sadece Kadir Demir\'in av grubuna 10 adet teslim ettim.'
        },
        {
          id: 'dial_koray_alibi',
          label: 'Dükkanınızın kamera kayıtlarında 20:00 - 21:00 arasında dükkanda olmadığınız görülüyor.',
          tone: 'pressure',
          stressDelta: 20,
          response: 'Yemek almak için çıktım sadece, ormana gitmedim!'
        }
      ]
    },
    {
      id: 'suspect_defne',
      name: 'Defne Yılmaz',
      title: 'Kurbanın Kardeşi & Doğa Derneği Yöneticisi',
      age: 31,
      relationToVictim: 'Alperen\'in belgesel projesini finanse eden kız kardeşi.',
      bio: 'Abisinin tehlikeli kaçak av çetelerini araştırmasını engellemeye çalışan ama projeyi destekleyen çevreci.',
      initialAlibi: 'Kadıköy\'deki dernek merkezinde rapor hazırlıyordum.',
      psychologicalTraits: 'Üzüntülü, abisini kaybetmenin şokuyla ağlayan ama intikam isteyen kararlı bir kadın.',
      initialStress: 20,
      breakingPoint: 90,
      confessionText: 'Abim bana Kadir Demir\'in tehdit mesajlarını göstermişti! O katil cezasını çekmeli!',
      dialogueOptions: [
        {
          id: 'dial_defne_threats',
          label: 'Abiniz daha önce ölüm tehdidi aldığından bahsetti mi?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Evet, Kadir Demir geçen hafta telefon açıp "O fotoğrafları silmezsen cesedin ormandan çıkmaz" demişti!'
        },
        {
          id: 'dial_defne_sd',
          label: 'Abinizin çektiği fotoğrafların yedeği sizde var mıydı?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Bana buluta yükleyeceğini söylemişti ama kulübede internet çekmediği için kartta tutuyordu.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_belgrad_poison',
      category: 'adli_kimya',
      categoryLabel: 'Orman ve Toksikoloji Envanter Raporu',
      title: 'Akonitin Zehri ve Arbalet Av Lisans Kayıtları',
      searchKeywords: ['akonitin', 'kadir demir', 'arbalet', 'zehir'],
      summary: 'İstanbul bölgesinde Akonitin maddesi kullanma ruhsatı sadece Kadir Demir\'in çiftliğine aittir.',
      content: 'TARIM VE ORMAN BAKANLIĞI RAPORU:\nAkonitin maddesi bitkisel bir toksin olup, 2025 yılı denetiminde Kadir Demir adına 500ml ithal izin belgesi düzenlenmiştir.',
      clueConnectionIds: ['clue_crossbow_bolt']
    }
  ],
  motives: [
    {
      id: 'motive_poaching_blackmail',
      label: 'Yasa Dışı Av Şebekesinin Deşifre Edilmesini Engellemek',
      isCorrect: true,
      description: 'Alperen\'in çektiği suç delili fotoğrafları yok etmek ve hapse girmekten kurtulmak.'
    },
    {
      id: 'motive_debt_dispute',
      label: 'Kumar Borcu İhtilafı',
      isCorrect: false,
      description: 'Borç ihtilafı bulunmamaktadır.'
    },
    {
      id: 'motive_inheritance',
      label: 'Aile Miras Paylaşımı',
      isCorrect: false,
      description: 'Miras ihtilafı yoktur.'
    }
  ],
  weapons: [
    {
      id: 'weapon_poison_crossbow',
      label: 'Akonitin Zehirli Karbon Arbalet Oku',
      isCorrect: true,
      description: 'Göğse isabet eden ve saniyeler içinde kalbi durduran zehirli av oku.'
    },
    {
      id: 'weapon_hunting_rifle',
      label: 'Yivli Av Tüfeği Ateşi',
      isCorrect: false,
      description: 'Ateşli silah sesi ve barut izi saptanmamıştır.'
    },
    {
      id: 'weapon_hunting_knife',
      label: 'Avcı Bıçağı ile Yaralama',
      isCorrect: false,
      description: 'Kesici alet yarası kurbanın ölüm sebebi değildir.'
    }
  ],
  variations: [
    {
      variantId: 'v7_var_hunter_silence',
      variantLabel: 'Gerçek 1: Kaçak Avcının İnfazı (Klasik)',
      culpritId: 'suspect_kadir',
      weaponId: 'weapon_poison_crossbow',
      motiveId: 'motive_poaching_blackmail',
      keyEvidenceClueIds: ['clue_crossbow_bolt', 'clue_broken_sd_card', 'clue_tire_mud_track'],
      keyLabResultIds: ['clue_crossbow_bolt', 'clue_broken_sd_card'],
      keyArchiveIds: ['rec_belgrad_poison'],
      conclusionSuccess: 'TEBRİKLER! Belgrad Ormanı av cinayeti çözüldü! Kurtarılan SD kart ve zehirli arbalet okuyla Kadir Demir köşeye sıkıştırıldı!',
      conclusionPartial: 'Katil tespit edildi ancak bazı deliller eksik kaldı.',
      conclusionFailure: 'Yanlış kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_kadir',
  correctWeaponId: 'weapon_poison_crossbow',
  correctMotiveId: 'motive_poaching_blackmail',
  conclusionSuccess: 'TEBRİKLER! Belgrad Ormanı av cinayeti çözüldü! Kurtarılan SD kart ve zehirli arbalet okuyla Kadir Demir köşeye sıkıştırıldı!',
  conclusionPartial: 'Katil tespit edildi ancak bazı deliller eksik kaldı.',
  conclusionFailure: 'Yanlış kişi suçlandı.'
};

export const CASE_8_KADIKOY_BOGA: CaseScenario = {
  id: 'vaka_8_kadikoy_boga',
  caseNumber: 8,
  title: 'Vaka 8: Kadıköy Boğa Heykeli Çıkmazında Cinayet',
  subtitle: 'Altıyol Sokak Sanat Atölyesinde Sprey ve Antik Sikke',
  difficulty: 'easy',
  category: 'theft',
  estimatedMinutes: 20,
  briefing: 'Kadıköy Altıyol Boğa Heykeli arkasındaki dar sokakta bulunan yeraltı heykel ve sanat atölyesinde, ünlü heykeltıraş ve nümizmat Caner Balkan çelik telle boğulmuş halde bulundu. Atölyedeki kasada saklanan paha biçilmez Lidya altın sikkeleri çalınmış, duvara ise kırmızı sprey boyayla grafitiler çizilmiştir. 4 şüpheli çapraz sorguya alınmalıdır.',
  incidentTime: 'Dün Gece, 23:45',
  incidentLocation: 'Altıyol Sanatçılar Çıkmazı, Heykel Atölyesi, Kadıköy / İstanbul',
  victim: {
    name: 'Caner Balkan',
    age: 42,
    occupation: 'Heykeltıraş & Antik Nümizmat Danışmanı',
    causeOfDeath: 'Çelik piyano teli ile mekanik asfiksi (Boğulma)',
    foundCondition: 'Atölye zeminindeki heykel kili çamurları üzerinde yüzüstü, boynunda derin tel kesiği ve elleri arkadan bağlı.',
    background: 'Müzeler için replika heykeller yapıyor, aynı zamanda Kapalıçarşı tüccarlarına antik sikke sertifikasyonu sağlıyordu.'
  },
  locations: [
    {
      id: 'loc_art_studio',
      name: 'Altıyol Heykel ve Döküm Atölyesi',
      description: 'Alçı tozları, heykel kili tekneleri, açık bırakılmış boş çelik kasa ve duvarda kırmızı sprey grafitisi.',
      clueIds: ['clue_piano_wire_garrote', 'clue_spray_can_red']
    },
    {
      id: 'loc_kadikoy_alley',
      name: 'Boğa Heykeli Arkası Arka Sokak',
      description: 'Grafitili tuğla duvarlar, devrilmiş çöp konteynerleri ve kaçış yönündeki çamurlu ayak izleri.',
      clueIds: ['clue_gold_lydian_coin', 'clue_muddy_sneaker_print']
    },
    {
      id: 'loc_moda_cafe_terrace',
      name: 'Kadıköy Barlar Sokağı Çatı Kafe',
      description: 'Şüphelilerin gece vakit geçirdiği teras mekan.',
      clueIds: ['clue_receipt_kadikoy']
    }
  ],
  clues: [
    {
      id: 'clue_piano_wire_garrote',
      name: 'Ahşap Saplı Çelik Piyano Teli',
      shortDescription: 'Heykel kili teknesinin arkasına saklanmış boğma teli.',
      detailedDescription: 'Kurbanın boynundaki kesiklerle uyuşan, ahşap tutacaklarında kan ve parmak izi olan cinayet aleti.',
      locationId: 'loc_art_studio',
      searchActionName: 'Boğma telini steril cımbızla delil kutusuna koy',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Siyanoakrilat Parmak İzi Buharı: Ahşap kabzadaki gizli izleri çıkar.',
          actionLabel: 'AFIS Parmak İzi Tara'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ RAPORU: Ahşap kabzada sokak sanatçısı Tolga Yaman\'ın sağ el başparmak izi kesin olarak saptandı.',
      unlocksDialogueIds: ['dial_tolga_wire']
    },
    {
      id: 'clue_spray_can_red',
      name: 'Kırmızı Akrilik Sprey Boya Kutusu',
      shortDescription: 'Duvardaki sembolü çizmekte kullanılan boş sprey kutusu.',
      detailedDescription: 'Üzerinde atölyedeki kilden kalıntılar ve taze boya damlaları var.',
      locationId: 'loc_art_studio',
      searchActionName: 'Sprey kutusunu topla',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Boya Kimyasal Spektroskopisi: Boya partiküllerini şüphelinin kıyafetleriyle eşleştir.',
          actionLabel: 'Kimyasal Boya Analizi'
        }
      ],
      labAnalysisReport: 'KİMYA RAPORU: Tolga Yaman\'ın ceketindeki kırmızı lekeler olay yerindeki sprey boyayla moleküler düzeyde eşleşti.',
      unlocksDialogueIds: ['dial_tolga_spray']
    },
    {
      id: 'clue_gold_lydian_coin',
      name: 'Düşürülmüş Antik Lidya Altın Sikkesi',
      shortDescription: 'Arka sokaktaki mazgalın üzerinde parlayan aslan figürlü antik sikke.',
      detailedDescription: 'Kasadaki çalınan 50 parçalık koleksiyona ait orijinal Lidya sikkesi.',
      locationId: 'loc_kadikoy_alley',
      searchActionName: 'Altın sikkeyi cımbızla al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Nümizmatik Envanter Eşleştirmesi: Kurbanın kataloğuyla sikkeyi doğrula.',
          actionLabel: 'Katalog Eşleştirmesi'
        }
      ],
      labAnalysisReport: 'NÜMİZMATİK RAPOR: Sikke maktul Caner Balkan\'ın çelik kasasından çalınan Lidya serisinin 12 no\'lu parçasıdır.',
      unlocksDialogueIds: ['dial_tolga_coin']
    },
    {
      id: 'clue_muddy_sneaker_print',
      name: 'Çamurlu 43 Numara Sneaker İzi',
      shortDescription: 'Heykel kilinden sokağa uzanan özel tabanlı ayakkabı izi.',
      detailedDescription: 'Vans marka özel desenli taban izi.',
      locationId: 'loc_kadikoy_alley',
      searchActionName: 'İzin fotoğrafını çek ve ölç',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'footstep_wood',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Ayakkabı Taban Morfolojisi Analizi yap.',
          actionLabel: 'Taban İzi Karşılaştırması'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: İz Tolga Yaman\'ın giydiği Vans ayakkabıyla %100 uyuşmaktadır.',
      unlocksDialogueIds: ['dial_tolga_shoes']
    },
    {
      id: 'clue_receipt_kadikoy',
      name: 'Barlar Sokağı Saatli Kafe Fişi',
      shortDescription: 'Saat 23:10 tarihli kafe fişi.',
      detailedDescription: 'Şüphelinin iddia ettiği alibinin saatini çürüten resmi fiş.',
      locationId: 'loc_moda_cafe_terrace',
      searchActionName: 'Fişi topla',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Zaman ve Kredi Kartı Slip Doğrulaması.',
          actionLabel: 'Finansal Log Doğrulama'
        }
      ],
      labAnalysisReport: 'MALİ ŞUBE RAPORU: Tolga Yaman saat 23:15\'te mekandan ayrılmış, cinayet saatinde (23:45) atölye yönüne yürümüştür.',
      unlocksDialogueIds: ['dial_tolga_receipt']
    }
  ],
  suspects: [
    {
      id: 'suspect_tolga',
      name: 'Tolga Yaman',
      title: 'Grafiti Sanatçısı & Heykel Çırağı',
      age: 26,
      relationToVictim: 'Caner Balkan\'ın yanında çalışan eski asistanı.',
      bio: 'Uyuşturucu borçları olan, atölyedeki altın sikkelerin yerini ve kasanın şifresini bilen yetenekli ama öfkeli bir grafiti sanatçısı.',
      initialAlibi: 'Gece 23:00\'ten sabah 04:00\'e kadar Barlar Sokağındaki kafede arkadaşlarımla oturuyordum.',
      psychologicalTraits: 'Asi, otoriteye meydan okuyan, sprey boya ve tel izleri gösterilince panikleyen bir genç.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Tamam teslim oluyorum! Sikkeleri alıp borçlarımı kapatacaktım! Kasayı açarken beni yakaladı, arkasından teli dolayıp sıktım! Duvardaki işareti de suçu sokak çetelerine atmak için çizdim!',
      dialogueOptions: [
        {
          id: 'dial_tolga_general',
          label: 'Caner Balkan ile son zamanlarda para yüzünden tartıştınız mı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Bana emeğimin karşılığını vermiyordu, ama onu öldürmedim.'
        },
        {
          id: 'dial_tolga_receipt',
          label: 'Kafedeki hesap fişi 23:15\'te kalktığınızı gösteriyor, 23:45\'te neredeydiniz?',
          tone: 'factual',
          stressDelta: 15,
          requiresClueId: 'clue_receipt_kadikoy',
          response: 'Sokakta yürüyüşe çıkmıştım... Kafamı dinliyordum!'
        },
        {
          id: 'dial_tolga_shoes',
          label: 'Atölyeden kaçış patikasındaki kil izleri sizin 43 numara Vans ayakkabınızla eşleşti.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_muddy_sneaker_print',
          response: 'O sokakta her gün yüzlerce kişi yürüyor!'
        },
        {
          id: 'dial_tolga_spray',
          label: 'Duvardaki kırmızı boya kutusu ile ceketinizdeki kimyasal leke birebir aynı!',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_spray_can_red',
          response: 'O spreyi gündüz heykel boyarken kullanmıştım...'
        },
        {
          id: 'dial_tolga_wire',
          label: 'Cinayet aleti piyano telinin ahşap sapında sağ başparmak iziniz çıktı!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_piano_wire_garrote',
          response: 'Yeter artık! Evet ben sıktım teli! Borçlular beni öldürecekti, mecburdum!'
        }
      ]
    },
    {
      id: 'suspect_derya_antique',
      name: 'Derya Altınel',
      title: 'Moda Antikacısı & Sikke Koleksiyoncusu',
      age: 46,
      relationToVictim: 'Caner\'den Lidya sikkelerini satın almak isteyen zengin koleksiyoncu.',
      bio: 'Nadir antik paralar için yüz binlerce lira ödeyen, Caner\'in satmaktan vazgeçmesi üzerine kavga eden bir antikacı.',
      initialAlibi: 'Gece Moda Çay Bahçesi tarafındaki antika dükkanımda katalog inceliyordum.',
      psychologicalTraits: 'Kültürlü, kibirli, polis sorgusundan rahatsız olan bir elit.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Ben Caner\'e o sikkeler için servet teklif ettim ama o satmadı! Yine de ben katil değilim, parayla çözerim her şeyi!',
      dialogueOptions: [
        {
          id: 'dial_derya_offer',
          label: 'Caner Bey ile dün akşam saatlerinde tartıştığınız doğru mu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, nümizmatik bir teklif sundum ama o müzeye bağışlayacağını söyledi.'
        },
        {
          id: 'dial_derya_tolga',
          label: 'Tolga Yaman\'ın atölyeden sikke çalacağını biliyor muydunuz?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'O çocuğun tekin biri olmadığını Caner\'e defalarca söylemiştim!'
        }
      ]
    },
    {
      id: 'suspect_semih_bouncer',
      name: 'Semih Karaca',
      title: 'Kadıköy Barlar Sokağı Güvenlik Şefi',
      age: 34,
      relationToVictim: 'Tolga\'nın tefeci borcunu tahsil etmekle görevli fedai.',
      bio: 'Tolga\'yı gece yarısına kadar parayı getirmesi için tehdit eden yeraltı tetikçisi.',
      initialAlibi: 'Gece 01:00\'e kadar kulüp kapısında korumalık yapıyordum.',
      psychologicalTraits: 'Sert mizaçlı, konuşurken tehditkar bakan ama cinayete bulaşmaktan çekinen bir güvenlikçi.',
      initialStress: 30,
      breakingPoint: 85,
      confessionText: 'Ben Tolga\'ya sadece borcunu ödemesini söyledim! "Bu gece parayı bulacağım" dedi, nereden bulduğunu sormadım!',
      dialogueOptions: [
        {
          id: 'dial_semih_threat',
          label: 'Tolga Yaman\'ı dün gece telefonla ölümle tehdit ettiğiniz tespit edildi.',
          tone: 'pressure',
          stressDelta: 20,
          response: 'Tefeci alacağı bu amir bey, tehdit ederiz ama gidip adam öldürmeyiz!'
        }
      ]
    },
    {
      id: 'suspect_aylin_balkan',
      name: 'Aylin Balkan',
      title: 'Kurbanın Eski Eşi & Seramik Sanatçısı',
      age: 39,
      relationToVictim: 'Caner ile boşanma davası süren eski eşi.',
      bio: 'Atölyenin tapu hissesini talep eden ve Caner\'in antik sikke gelirlerini sakladığını iddia eden bir sanatçı.',
      initialAlibi: 'Fenerbahçe\'deki evimde seramik fırınlıyordum.',
      psychologicalTraits: 'Duygusal, kırgın ama Caner\'in ölümünden dolayı derin üzüntü duyan bir kadın.',
      initialStress: 20,
      breakingPoint: 90,
      confessionText: 'Caner ile kavga ederdik ama onu asla öldürmezdim! Tolga\'nın atölyeye dadandığını biliyordum!',
      dialogueOptions: [
        {
          id: 'dial_aylin_general',
          label: 'Atölyedeki Lidya sikkelerinin varlığından kimlerin haberi vardı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Tolga kasanın yerini biliyordu. Caner ona çok güvendi ama o güveni boşa çıkardı.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_kadikoy_autopsy',
      category: 'adli_tip',
      categoryLabel: 'Adli Tıp Otopsi Raporu',
      title: 'Caner Balkan Otopsi ve Boğulma Analizi',
      searchKeywords: ['caner balkan', 'piyano teli', 'kadikoy', 'asfiksi'],
      summary: 'Kurban arkadan yaklaşan katil tarafından çelik piyano teli ile 40 saniye içinde boğularak öldürülmüştür.',
      content: 'ADLİ TIP KURUMU RAPORU:\nBoyunda 0.8 mm kalınlığında çelik tel basısına bağlı hipoksik asfiksi ve larenks kıkırdak kırığı tespit edilmiştir.',
      clueConnectionIds: ['clue_piano_wire_garrote']
    }
  ],
  motives: [
    {
      id: 'motive_lydian_coin_heist',
      label: 'Lidya Altın Sikkelerini Çalmak ve Tefeci Borcunu Kapatmak',
      isCorrect: true,
      description: 'Tolga Yaman\'ın kumar/uyuşturucu tefecilerine olan borcunu ödemek için sikkeleri yağmalaması.'
    },
    {
      id: 'motive_divorce_revenge',
      label: 'Boşanma ve Nafaka İntikamı',
      isCorrect: false,
      description: 'Eski eşin intikam motifi doğrulanmamıştır.'
    },
    {
      id: 'motive_graffiti_gang_war',
      label: 'Sokak Sanatı Alan Savaşı',
      isCorrect: false,
      description: 'Grafiti çete savaşı bir aldatmacadır.'
    }
  ],
  weapons: [
    {
      id: 'weapon_piano_wire',
      label: 'Ahşap Saplı Çelik Piyano Teli',
      isCorrect: true,
      description: 'Arkadan boyna dolanarak mekanik asfiksi ile boğma.'
    },
    {
      id: 'weapon_heavy_sculpture',
      label: 'Mermer Heykel Kaidesi ile Darbe',
      isCorrect: false,
      description: 'Kafatasında künt travma izi yoktur.'
    },
    {
      id: 'weapon_pottery_clay_suffocate',
      label: 'Heykel Kili ile Boğma',
      isCorrect: false,
      description: 'Solunum yolunda kil partikülü saptanmamıştır.'
    }
  ],
  variations: [
    {
      variantId: 'v8_var_apprentice_greed',
      variantLabel: 'Gerçek 1: Çırağın Sikkeleri Yağmalaması (Klasik)',
      culpritId: 'suspect_tolga',
      weaponId: 'weapon_piano_wire',
      motiveId: 'motive_lydian_coin_heist',
      keyEvidenceClueIds: ['clue_piano_wire_garrote', 'clue_spray_can_red', 'clue_muddy_sneaker_print'],
      keyLabResultIds: ['clue_piano_wire_garrote', 'clue_spray_can_red'],
      keyArchiveIds: ['rec_kadikoy_autopsy'],
      conclusionSuccess: 'TEBRİKLER! Kadıköy Boğa Heykeli cinayeti çözüldü! Piyano telindeki parmak izi ve sprey boya eşleşmesiyle Tolga Yaman yakalandı!',
      conclusionPartial: 'Katil tespit edildi ancak delil zincirinde eksikler var.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_tolga',
  correctWeaponId: 'weapon_piano_wire',
  correctMotiveId: 'motive_lydian_coin_heist',
  conclusionSuccess: 'TEBRİKLER! Kadıköy Boğa Heykeli cinayeti çözüldü! Piyano telindeki parmak izi ve sprey boya eşleşmesiyle Tolga Yaman yakalandı!',
  conclusionPartial: 'Katil tespit edildi ancak delil zincirinde eksikler var.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_9_BALAT_FIRINI: CaseScenario = {
  id: 'vaka_9_balat_firini',
  caseNumber: 9,
  title: 'Vaka 9: Balat Tarihi Taş Fırınında Zehirli Mayalama',
  subtitle: 'Sabah Ezanında Fırıncı Ustasının Gizemli Ölümü',
  difficulty: 'easy',
  category: 'poison',
  estimatedMinutes: 20,
  briefing: 'Balat Çorbacı Çeşmesi Sokağı\'nda 120 yıllık tarihi taş fırının sahibi usta fırıncı Yorgo Vasilakis, sabahın ilk saatlerinde un çuvallarının üzerinde zehirlenerek ölü bulundu. Ekmek mayasına arsenik trioksit katıldığı tespit edildi. 4 şüpheli fırın çevresindedir.',
  incidentTime: 'Dün Sabah, 04:30',
  incidentLocation: 'Tarihi Balat Taş Fırını, Fatih / İstanbul',
  victim: {
    name: 'Yorgo Vasilakis',
    age: 68,
    occupation: 'Tarihi Ekmek Ustası & Fırın Sahibi',
    causeOfDeath: 'Akut Arsenik Trioksit Zehirlenmesi',
    foundCondition: 'Fırın tezgahının arkasında un çuvallarına yaslanmış, ağzından köpük gelmiş ve elinde kırık mayalama kabı ile bulundu.',
    background: 'Balat\'ın en eski fırıncısı olup, tarihi binasını satın almak isteyen inşaat rantçılarına direniyordu.'
  },
  locations: [
    {
      id: 'loc_bakery_oven',
      name: 'Balat Taş Fırın Hamurhanesi',
      description: 'Kızgın taş fırın, ahşap hamur tekneleri, devrilmiş maya kovası ve un tozları.',
      clueIds: ['clue_poisoned_yeast_bowl', 'clue_arsenic_bottle']
    },
    {
      id: 'loc_bakery_storage',
      name: 'Bodrum Un ve Odun Deposu',
      description: 'Çuvallanmış unlar, nemli taş duvarlar ve kırık bir asma kilit.',
      clueIds: ['clue_cut_padlock', 'clue_bloody_flour_sack']
    },
    {
      id: 'loc_balat_tea_house',
      name: 'Balat Meydanı Çınaraltı Kahvehanesi',
      description: 'Mahalle sakinlerinin sabah toplandığı kahvehane.',
      clueIds: ['clue_threat_note_bakery']
    }
  ],
  clues: [
    {
      id: 'clue_poisoned_yeast_bowl',
      name: 'Zehirli Ekşi Maya Kazanı',
      shortDescription: 'Fırıncının sabah hazırladığı, dibinde beyaz toz kalıntısı olan bakır maya kazanı.',
      detailedDescription: 'İçerisine yüksek oranda arsenik trioksit karıştırılmış özel ekşi maya.',
      locationId: 'loc_bakery_oven',
      searchActionName: 'Mayadan 50ml steril numune al',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kromatografi ve Zehir Taraması yap.',
          actionLabel: 'Arsenik Toksin Testi'
        }
      ],
      labAnalysisReport: 'TOKSİKOLOJİ RAPORU: Mayada 500 mg saf Arsenik Trioksit saptandı. Fırıncı mayayı tadarken akut zehirlenmeyle hayatını kaybetmiştir.',
      unlocksDialogueIds: ['dial_sinan_yeast']
    },
    {
      id: 'clue_arsenic_bottle',
      name: 'Endüstriyel Fare Zehiri Şişesi',
      shortDescription: 'Odun yığınının arkasına atılmış boş beyaz plastik kimyasal şişesi.',
      detailedDescription: 'Üzerinde Sinan Kaya\'nın çalıştığı un fabrikasının etiket seri numarası var.',
      locationId: 'loc_bakery_oven',
      searchActionName: 'Şişeyi delil torbasına koy',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'plastic_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Şişe gövdesinden parmak izi tara.',
          actionLabel: 'AFIS Parmak İzi Tara'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ RAPORU: Zehir şişesinde kalfalık yapan Sinan Kaya\'nın parmak izi eşleşti.',
      unlocksDialogueIds: ['dial_sinan_bottle']
    },
    {
      id: 'clue_cut_padlock',
      name: 'Demir Testereyle Kesilmiş Asma Kilit',
      shortDescription: 'Arka kapının kesilmiş pirinç kilidi.',
      detailedDescription: 'İçeriden anahtarla açılmak yerine dışarıdan gece gizlice girildiğini gösteriyor.',
      locationId: 'loc_bakery_storage',
      searchActionName: 'Kilidi topla',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Metal Kesik Morfolojisi İncelemesi.',
          actionLabel: 'Metal Kesik Analizi'
        }
      ],
      labAnalysisReport: 'KRİMİNAL RAPOR: Kilit Sinan Kaya\'nın evinde bulunan demir testeresiyle kesilmiştir.',
      unlocksDialogueIds: ['dial_sinan_lock']
    },
    {
      id: 'clue_bloody_flour_sack',
      name: 'Kan Damlalı Un Çuvalı',
      shortDescription: 'Depodaki çuvallardan birinde taze kan damlası.',
      detailedDescription: 'Kilidi keserken elini yaralayan failin kan örneği.',
      locationId: 'loc_bakery_storage',
      searchActionName: 'Kandan pamukla DNA numunesi al',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'DNA PCR Eşleştirmesi yap.',
          actionLabel: 'DNA Taraması'
        }
      ],
      labAnalysisReport: 'DNA RAPORU: Çuvaldaki kan Sinan Kaya ile %99.9 eşleşti.',
      unlocksDialogueIds: ['dial_sinan_blood']
    },
    {
      id: 'clue_threat_note_bakery',
      name: 'Balat Fırını Rant Tehdit Notu',
      shortDescription: 'Fırının posta kutusuna bırakılmış dükkanı satması yönünde imzasız tehdit mektubu.',
      detailedDescription: 'İnşaat müteahhidi Murat Çelik\'in sekreterinin daktilo yazı karakteri.',
      locationId: 'loc_balat_tea_house',
      searchActionName: 'Notu incele',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Daktilo ve Kağıt Analizi.',
          actionLabel: 'Grafoloji ve Tipografi'
        }
      ],
      labAnalysisReport: 'BELGE İNCELEME: Tehdit notu Murat Çelik\'in ofisindeki Remington daktilo ile yazılmıştır.',
      unlocksDialogueIds: ['dial_murat_threat']
    }
  ],
  suspects: [
    {
      id: 'suspect_sinan',
      name: 'Sinan Kaya',
      title: 'Fırın Kalfası & Ekmek Ustası Adayı',
      age: 28,
      relationToVictim: 'Yorgo ustanın 6 yıllık kalfası.',
      bio: 'Yorgo ustanın fırını kendisine devretmek yerine vakfa bağışlayacağını öğrenince öfkelenen ve müteahhit Murat\'tan rüşvet alan kalfa.',
      initialAlibi: 'Sabah 05:00\'e kadar evde uyuyordum, fırına her zamanki saatimde geldim.',
      psychologicalTraits: 'Elleri unlu ve titrek, sağ elinde taze kesik bandajı olan ve köşeye sıkışınca ağlayan bir suçlu.',
      initialStress: 40,
      breakingPoint: 75,
      confessionText: 'Ben yaptım! 6 yılımı verdim o fırına! Beni kovup fırını kiliseye bağışlayacaktı! Müteahhit Murat bana 200 bin lira teklif etti, "fırını boşaltırsan yeni dükkan açarım sana" dedi! Zehri gece mayaya döktüm!',
      dialogueOptions: [
        {
          id: 'dial_sinan_general',
          label: 'Yorgo usta ile dün aranızda bir sürtüşme yaşandı mı?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Ustam biraz sertti ama bana mesleği öğretti, onun ölümü beni yıktı.'
        },
        {
          id: 'dial_sinan_lock',
          label: 'Fırının bodrum kilidini kesen testere evinizdeki takım çantasında bulundu.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_cut_padlock',
          response: 'O testereyi geçen ay ustam bana vermişti tamirat için!'
        },
        {
          id: 'dial_sinan_bottle',
          label: 'Zehir şişesinde ve mayalama kazanında sağ el parmak izleriniz tespit edildi.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_arsenic_bottle',
          response: 'O şişeyi fırındaki fareler için getirmiştim... Mayaya katmadım!'
        },
        {
          id: 'dial_sinan_blood',
          label: 'Depodaki un çuvalında elinizdeki kesikten damlayan kanın DNA\'sı eşleşti!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_bloody_flour_sack',
          response: 'Tamam durun! Dayanamıyorum! Müteahhit Murat beni kandırdı, fırını devralacaktım!'
        }
      ]
    },
    {
      id: 'suspect_murat_celik',
      name: 'Murat Çelik',
      title: 'İnşaat Müteahhidi & Butik Otel Yatırımcısı',
      age: 45,
      relationToVictim: 'Fırın binasını butik otele çevirmek isteyen alıcı.',
      bio: 'Balat\'taki tarihi binaları ucuza kapatmak için tehdit ve rüşvet yöntemlerini kullanan acımasız bir yatırımcı.',
      initialAlibi: 'Gece Boğaz\'daki lüks rezidansımdaydım.',
      psychologicalTraits: 'Pahalı takım elbiseli, avukatıyla konuşmadan tek kelime etmek istemeyen soğukkanlı bir iş insanı.',
      initialStress: 30,
      breakingPoint: 85,
      confessionText: 'Ben sadece ticari teklif yaptım! Fırıncı inat etti ama ben kimseye zehir vermedim! Sinan denen ahmak kendisi para istedi benden!',
      dialogueOptions: [
        {
          id: 'dial_murat_threat',
          label: 'Yorgo Usta\'ya gönderilen tehdit mektubu sizin ofisinizdeki daktilodan çıkmış.',
          tone: 'factual',
          stressDelta: 20,
          requiresClueId: 'clue_threat_note_bakery',
          response: 'O mektubu sekreterim emlak teklifi olarak hazırlamıştı, tehdit içermiyordu!'
        },
        {
          id: 'dial_murat_money',
          label: 'Sinan Kaya\'ya cinayetten bir gün önce elden para verdiğinizi gören tanıklar var.',
          tone: 'pressure',
          stressDelta: 25,
          response: 'Ona sadece ustayı ikna etmesi için avans vermiştim!'
        }
      ]
    },
    {
      id: 'suspect_harun_degirmenci',
      name: 'Harun Değirmenci',
      title: 'Un ve Kimyasal Hammadde Tedarikçisi',
      age: 50,
      relationToVictim: 'Fırına un ve fırıncılık katkı maddesi sağlayan toptancı.',
      bio: 'Tarihi fırına 20 yıldır un veren, ancak son aylarda ödenmeyen faturalar yüzünden kurbanla tartışan bir tüccar.',
      initialAlibi: 'Gece Rami Kuru Gıda toptancı halinde kamyon indiriyordum.',
      psychologicalTraits: 'Yorgun, un tozlu önlüğüyle duran, alacağını tahsil edememekten dert yanan bir esnaf.',
      initialStress: 25,
      breakingPoint: 90,
      confessionText: 'Yorgo bana 150 bin lira borçluydu ama o ölürse paramı hiç alamam! Katil ben değilim!',
      dialogueOptions: [
        {
          id: 'dial_harun_un',
          label: 'Zehir şişesi sizin deponuzun barkodunu taşıyor.',
          tone: 'factual',
          stressDelta: 15,
          response: 'O fare zehirlerini tüm fırınlara satıyorum yasal olarak. Sinan geçen hafta iki kutu aldı benden.'
        }
      ]
    },
    {
      id: 'suspect_zeliha_balatli',
      name: 'Zeliha Balatlı',
      title: 'Komşu Kahvehane İşletmecisi & Mülk Ortağı',
      age: 55,
      relationToVictim: 'Yorgo ustanın 30 yıllık komşusu ve bina hissedarı.',
      bio: 'Fırın binasının yüzde 20 hissesine sahip olan, Yorgo\'nun dükkanı satmamasına kızan mahalle sakini.',
      initialAlibi: 'Gece evimde torunlarıma bakıyordum.',
      psychologicalTraits: 'Dedikoducu, mahallenin her sırrını bilen ama Yorgo\'nun ölümüne samimiyetle üzülen bir kadın.',
      initialStress: 20,
      breakingPoint: 85,
      confessionText: 'Yorgo ile inatlaşmamız bina yüzündendi ama o bu mahallenin babasıydı! Sinan\'ın müteahhitle gizli gizli kahvede buluştuğunu ben gördüm!',
      dialogueOptions: [
        {
          id: 'dial_zeliha_witness',
          label: 'Sinan ile müteahhidin buluştuğunu ne zaman gördünüz?',
          tone: 'empathy',
          stressDelta: 10,
          response: 'İki gün önce akşam kahvede gizli gizli konuştular, Sinan cebine kalın bir zarf koydu!'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_balat_autopsy',
      category: 'adli_toksikoloji',
      categoryLabel: 'Adli Tıp Toksikoloji Raporu',
      title: 'Yorgo Vasilakis Toksikoloji Raporu',
      searchKeywords: ['yorgo', 'arsenik', 'balat', 'toksikoloji'],
      summary: 'Kurban ekşi maya karışımındaki yüksek doz arsenik trioksit emilimiyle dakikalar içinde vefat etmiştir.',
      content: 'ADLİ TIP RAPORU:\nMide içeriğinde ve kan plazmasında 120 mg/L ölümcül seviyede Arsenik Trioksit tespit edilmiştir.',
      clueConnectionIds: ['clue_poisoned_yeast_bowl']
    }
  ],
  motives: [
    {
      id: 'motive_bakery_inheritance_bribe',
      label: 'Fırını Ele Geçirme Hırsı ve Müteahhitten Alınan Rüşvet',
      isCorrect: true,
      description: 'Sinan Kaya\'nın hem fırını kiliseye devretmesini engellemek hem de müteahhitten 200 bin lira rüşvet almak için ustasını zehirlemesi.'
    },
    {
      id: 'motive_flour_debt',
      label: 'Ödenmeyen Un Faturası İntikamı',
      isCorrect: false,
      description: 'Tedarikçi borcu motifi doğrulanmamıştır.'
    },
    {
      id: 'motive_property_squatting',
      label: 'Mahalle Mülk Çatışması',
      isCorrect: false,
      description: 'Komşu husumeti cinayet sebebi değildir.'
    }
  ],
  weapons: [
    {
      id: 'weapon_arsenic_yeast',
      label: 'Ekşi Mayaya Karıştırılmış Arsenik Trioksit',
      isCorrect: true,
      description: 'Bakır maya kazanına dökülen endüstriyel fare zehiri.'
    },
    {
      id: 'weapon_carbon_monoxide_oven',
      label: 'Fırın Bacası Karbonmonoksit Zehirlenmesi',
      isCorrect: false,
      description: 'Kanda CO-Hb oranı normal seviyededir.'
    },
    {
      id: 'weapon_flour_blunt_force',
      label: 'Ağır Odun Kütüğü ile Künt Darbe',
      isCorrect: false,
      description: 'Kafatasında darbe izi yoktur.'
    }
  ],
  variations: [
    {
      variantId: 'v9_var_apprentice_poison',
      variantLabel: 'Gerçek 1: Kalfanın Zehirli Mayası (Klasik)',
      culpritId: 'suspect_sinan',
      weaponId: 'weapon_arsenic_yeast',
      motiveId: 'motive_bakery_inheritance_bribe',
      keyEvidenceClueIds: ['clue_poisoned_yeast_bowl', 'clue_arsenic_bottle', 'clue_bloody_flour_sack'],
      keyLabResultIds: ['clue_poisoned_yeast_bowl', 'clue_arsenic_bottle'],
      keyArchiveIds: ['rec_balat_autopsy'],
      conclusionSuccess: 'TEBRİKLER! Balat Tarihi Taş Fırını cinayeti aydınlatıldı! Zehir şişesindeki parmak izi ve un çuvalındaki DNA ile Sinan Kaya tutuklandı!',
      conclusionPartial: 'Katil bulundu ancak rüşvet zinciri tam çözülemedi.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_sinan',
  correctWeaponId: 'weapon_arsenic_yeast',
  correctMotiveId: 'motive_bakery_inheritance_bribe',
  conclusionSuccess: 'TEBRİKLER! Balat Tarihi Taş Fırını cinayeti aydınlatıldı! Zehir şişesindeki parmak izi ve un çuvalındaki DNA ile Sinan Kaya tutuklandı!',
  conclusionPartial: 'Katil bulundu ancak rüşvet zinciri tam çözülemedi.',
  conclusionFailure: 'Masum kişi suçlandı.'
};

export const CASE_10_HAYDARPASA_GARI: CaseScenario = {
  id: 'vaka_10_haydarpasa_gari',
  caseNumber: 10,
  title: 'Vaka 10: Haydarpaşa Garı Terk Edilmiş Vagonda Sır',
  subtitle: 'Tarihi Raylar Üzerinde Gece Yarısı İnfazı',
  difficulty: 'easy',
  category: 'murder',
  estimatedMinutes: 20,
  briefing: 'Haydarpaşa Garı 4 numaralı peronda bekleyen paslanmış tarihi Doğu Ekspresi yataklı vagonunda, TCDD emeklisi ve antik tren eşyaları restoratörü Hikmet Soydan kalbinden tek kurşunla vurulmuş bulundu. Susturuculu 9mm kovan, kaçak antika saatler ve 4 şüpheli dedektiflerin incelemesini bekliyor.',
  incidentTime: 'Dün Gece, 02:15',
  incidentLocation: 'Haydarpaşa Garı 4. Peron, Tarihi Yataklı Vagon No: 204, Kadıköy / İstanbul',
  victim: {
    name: 'Hikmet Soydan',
    age: 61,
    occupation: 'TCDD Emekli İstasyon Şefi & Antika Restoratörü',
    causeOfDeath: '9mm Parabellum mermi çekirdeğinin sol ventrikülü parçalaması',
    foundCondition: 'Kompartıman koltuğunda oturur vaziyette, göğsünde barut yanığı ve masada antika pirinç lokomotif saati ile bulundu.',
    background: 'Haydarpaşa restorasyonu sırasında bulunan tarihi mühür ve altın yadigarların envanterini tutuyordu.'
  },
  locations: [
    {
      id: 'loc_train_compartment',
      name: 'Vagon No 204 Yataklı Kompartıman',
      description: 'Kadife koltuklar, kırık cam, pirinç antika saat ve koltuğun altına yuvarlanmış 9mm boş kovan.',
      clueIds: ['clue_spent_9mm_casing', 'clue_antique_brass_clock']
    },
    {
      id: 'loc_platform_tracks',
      name: '4. Peron ve Paslı Raylar',
      description: 'Peron lambalarının loş ışığı, paslı traversler ve kaçış esnasında düşürülmüş susturucu adaptörü.',
      clueIds: ['clue_gun_silencer_adapter', 'clue_railway_cctv']
    },
    {
      id: 'loc_station_switchbox',
      name: 'Eski Gar Makas ve Sinyalizasyon Odası',
      description: 'Paslı makas kolları, eski fenerler ve kurbanın envanter defteri.',
      clueIds: ['clue_torn_inventory_log']
    }
  ],
  clues: [
    {
      id: 'clue_spent_9mm_casing',
      name: 'Susturucu İsli 9mm Boş Kovan',
      shortDescription: 'Kompartıman zemininde kurbanın ayağının dibinde bulunan özel işlemeli pirinç kovan.',
      detailedDescription: 'Üzerinde iğne izi ve susturucu gaz basısı yanığı barındıran kovan.',
      locationId: 'loc_train_compartment',
      searchActionName: 'Kovanı cımbızla al ve balistik tüpüne koy',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Balistik İğne İzi Mikroskopisi yap.',
          actionLabel: 'Balistik Karşılaştırma'
        }
      ],
      labAnalysisReport: 'BALİSTİK RAPORU: Kovan Erdem Kurt adına kayıtlı ruhsatlı Glock 19 tabancanın ateşleme iğnesiyle %100 eşleşti.',
      unlocksDialogueIds: ['dial_erdem_gun']
    },
    {
      id: 'clue_antique_brass_clock',
      name: 'Kan Lekeli Pirinç Lokomotif Saati',
      shortDescription: '1895 Alman yapımı paha biçilmez antika gar saati.',
      detailedDescription: 'Kurbanın saat 02:15\'te vurulup düşerken saatin akrebini o saatte durdurduğu görülüyor.',
      locationId: 'loc_train_compartment',
      searchActionName: 'Saati parmak izi ışığıyla tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'clock_tick',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Saat gövdesinden parmak izi kaldır.',
          actionLabel: 'AFIS Parmak İzi Tara'
        }
      ],
      labAnalysisReport: 'PARMAK İZİ RAPORU: Saatin pirinç kasasında Erdem Kurt\'un net parmak izleri tespit edildi.',
      unlocksDialogueIds: ['dial_erdem_clock']
    },
    {
      id: 'clue_gun_silencer_adapter',
      name: 'Özel Yapım Alüminyum Susturucu',
      shortDescription: 'Rayların arasına düşmüş, içi karbon isli susturucu.',
      detailedDescription: 'Kaçış esnasında cebinden düşürülmüş susturucu aparatı.',
      locationId: 'loc_platform_tracks',
      searchActionName: 'Susturucuyu topla',
      labAnalysisType: 'dna',
      labRequired: true,
      soundCue: 'plastic_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Susturucu namlu vidasından DNA tara.',
          actionLabel: 'DNA PCR Taraması'
        }
      ],
      labAnalysisReport: 'DNA RAPORU: Susturucu üzerindeki ter ve parmak doku DNA\'sı Erdem Kurt ile eşleşti.',
      unlocksDialogueIds: ['dial_erdem_silencer']
    },
    {
      id: 'clue_railway_cctv',
      name: 'Gar Peron Güvenlik Kamerası Kaydı',
      shortDescription: '02:05 - 02:25 arası 4. perona giren siyah montlu şahsın kaydı.',
      detailedDescription: 'Şahsın topallayarak kaçtığını gösteren net gece görüş görüntüsü.',
      locationId: 'loc_platform_tracks',
      searchActionName: 'Görüntüleri flash diske aktar',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Yüz ve Yürüyüş Biyometrisi Analizi yap.',
          actionLabel: 'Biyometrik Yürüyüş Analizi'
        }
      ],
      labAnalysisReport: 'SİBER BİLİŞİM: Görüntüdeki kişinin boy, kilo ve sol bacak aksama oranı Erdem Kurt ile %98.4 uyumludur.',
      unlocksDialogueIds: ['dial_erdem_gait']
    },
    {
      id: 'clue_torn_inventory_log',
      name: 'Yırtılmış TCDD Antika Envanter Defteri',
      shortDescription: 'Kurbanın hangi tarihi eserleri teslim aldığını gösteren resmi defter.',
      detailedDescription: 'Son sayfasında 500 bin euro değerindeki 6 adet Osmanlı lokomotif saatinin Erdem Kurt tarafından teslim alınmak istendiği yazılı.',
      locationId: 'loc_station_switchbox',
      searchActionName: 'Defteri topla',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Belge İmza ve Tarih Doğrulaması.',
          actionLabel: 'Belge Doğrulama'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Defter Hikmet Soydan\'ın antika saatleri devlete teslim etmeyi planladığını, bu yüzden öldürüldüğünü gösteriyor.',
      unlocksDialogueIds: ['dial_erdem_inventory']
    }
  ],
  suspects: [
    {
      id: 'suspect_erdem',
      name: 'Erdem Kurt',
      title: 'Koleksiyoncu & Kaçak Tarihi Eser Simsarı',
      age: 41,
      relationToVictim: 'Hikmet Bey\'den tarihi gar eşyalarını satın almaya çalışan karanlık alıcı.',
      bio: 'Sol bacağında eski bir sakatlık yüzünden hafif topallayan, müzayedelere sahte isimle katılan zengin bir antika kaçakçısı.',
      initialAlibi: 'Gece Fenerbahçe Orduevi karşısındaki evimdeydim, dışarı hiç çıkmadım.',
      psychologicalTraits: 'Soğukkanlı, suç geçmişini gizlemeye çalışan ama balistik raporu gösterilince çöken bir suçlu.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Evet, vurdum onu! O tarihi saatleri yurtdışındaki bir koleksiyoncuya 1 milyon euroya satmıştım! Hikmet inat etti, "devletin malını kimseye vermem" dedi. Susturucuyu takıp sıktım!',
      dialogueOptions: [
        {
          id: 'dial_erdem_general',
          label: 'Hikmet Soydan ile dün gece garda buluştuğunuzu inkar mı ediyorsunuz?',
          tone: 'empathy',
          stressDelta: -5,
          response: 'Hikmet Bey eski bir tanıdıktı ama dün gece görüşmedik.'
        },
        {
          id: 'dial_erdem_gun',
          label: 'Vagondaki 9mm kovan ruhsatlı Glock tabancanızın balistiğiyle birebir eşleşti.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_spent_9mm_casing',
          response: 'Silahım kasamda duruyordu... Birisi almış olmalı!'
        },
        {
          id: 'dial_erdem_silencer',
          label: 'Rayların arasında düşürdüğünüz susturucuda sizin ter DNA\'nız tespit edildi!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_gun_silencer_adapter',
          response: 'O susturucu... Nasıl buldunuz onu rayların arasında?!'
        },
        {
          id: 'dial_erdem_clock',
          label: 'Maktulün masasında duran kanlı antika saatte net parmak izleriniz var.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_antique_brass_clock',
          response: 'Saati gündüz incelemiştim sadece!'
        },
        {
          id: 'dial_erdem_gait',
          label: 'Güvenlik kamerasındaki kaçan topallayan şahsın biyometrisi sizinle %98 uyumlu.',
          tone: 'factual',
          stressDelta: 20,
          requiresClueId: 'clue_railway_cctv',
          response: 'Yeter! Hikmet açgözlülük etti, anlaşmayı bozdu! Evet ben sıktım!'
        }
      ]
    },
    {
      id: 'suspect_sefer_makasci',
      name: 'Sefer Makasçı',
      title: 'Haydarpaşa Gece Hat Makasçısı',
      age: 56,
      relationToVictim: 'Kurbanın 30 yıllık mesai arkadaşı.',
      bio: 'Garda gece vardiyasında çalışan, kaçakçıların gara girişine göz yumduğu iddia edilen demiryolu işçisi.',
      initialAlibi: 'Gece 02:00 sularında 1. peron tarafında makas kontrolü yapıyordum.',
      psychologicalTraits: 'Emekliliği yaklaşmış, işini kaybetmekten korkan, susturucu sesi duymadığını savunan bir demiryolcu.',
      initialStress: 30,
      breakingPoint: 85,
      confessionText: 'Ben silah sesi duymadım çünkü susturucu kullanmış! Erdem\'in gara girdiğini gördüm ama Hikmet ile antika baktıklarını sandım!',
      dialogueOptions: [
        {
          id: 'dial_sefer_witness',
          label: 'Erdem Kurt\'u gece 4. peronda gördünüz mü?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Evet, siyah montlu topallayan bir adam 204 numaralı vagona doğru yürüyordu.'
        }
      ]
    },
    {
      id: 'suspect_nihal_tcdd',
      name: 'Nihal Taşçı',
      title: 'TCDD Restorasyon Proje Müdürü',
      age: 38,
      relationToVictim: 'Hikmet Bey\'in amiri ve gar restorasyon sorumlusu.',
      bio: 'Envanterdeki kayıp tarihi eşyalar üzerine soruşturma açtıran titiz bir bürokrat.',
      initialAlibi: 'Kadıköy Rıhtım\'daki ofisimde restorasyon bütçe raporunu yazıyordum.',
      psychologicalTraits: 'Resmi, disiplinli, kurbanın öldürülmesine çok öfkelenen bir yönetici.',
      initialStress: 20,
      breakingPoint: 90,
      confessionText: 'Hikmet Bey bana tarihi saatlerin peşinde kaçakçıların olduğunu söylemişti! O saatleri korumaya çalışırken öldü!',
      dialogueOptions: [
        {
          id: 'dial_nihal_inventory',
          label: 'Kayıp tarihi saatlerin değeri ne kadardı?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Uluslararası müzayedelerde en az 1 milyon euro ederdi. Hikmet Bey asla satılmasına izin vermezdi.'
        }
      ]
    },
    {
      id: 'suspect_tayfun_kacak',
      name: 'Tayfun Demirbilek',
      title: 'Karaköy Antika Mezarcısı & Alıcı',
      age: 49,
      relationToVictim: 'Erdem Kurt\'un antika kaçakçılığı ortağı.',
      bio: 'Yurtdışına tarihi demiryolu eşyalarını kaçıran kurye ağının yöneticisi.',
      initialAlibi: 'Moda sahilde arabamda müşteri bekliyordum.',
      psychologicalTraits: 'Kurnaz, soğuk, polisi görünce avukatını arayan bir simsar.',
      initialStress: 30,
      breakingPoint: 85,
      confessionText: 'Erdem saatleri getirecekti ama eli kanlı geldi! "İhtiyar problem çıkardı hallettim" dedi, ben hemen oradan uzaklaştım!',
      dialogueOptions: [
        {
          id: 'dial_tayfun_deal',
          label: 'Erdem Kurt cinayetten sonra yanınıza geldi mi?',
          tone: 'pressure',
          stressDelta: 20,
          response: 'Garda buluşacaktık ama o silah patlatınca ben işin içine girmedim!'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_haydarpasa_autopsy',
      category: 'adli_tip',
      categoryLabel: 'Adli Tıp Otopsi ve Balistik Raporu',
      title: 'Hikmet Soydan Otopsi Raporu',
      searchKeywords: ['hikmet soydan', 'haydarpasa', 'glock', 'balistik'],
      summary: 'Kurban 1 metreden daha yakın mesafeden susturuculu 9mm tabancayla kalbinden vurulmuştur.',
      content: 'ADLİ TIP RAPORU:\nGöğüs sol 4. kaburga aralığında 9mm mermi giriş deliği ve bitişik atış barut yanığı izleri tespit edilmiştir.',
      clueConnectionIds: ['clue_spent_9mm_casing']
    }
  ],
  motives: [
    {
      id: 'motive_train_antique_theft',
      label: 'Tarihi Doğu Ekspresi Antika Saatlerini Gasp Etmek',
      isCorrect: true,
      description: 'Erdem Kurt\'un 1 milyon euro değerindeki tarihi gar saatlerini yurtdışına kaçırmak için Hikmet Bey\'i infaz etmesi.'
    },
    {
      id: 'motive_railway_dispute',
      label: 'TCDD Emeklilik Maaşı Anlaşmazlığı',
      isCorrect: false,
      description: 'Emeklilik anlaşmazlığı bulunmamaktadır.'
    },
    {
      id: 'motive_station_arson',
      label: 'Gar Binasına Sabotaj Düzenlemek',
      isCorrect: false,
      description: 'Yangın veya sabotaj girişimi yoktur.'
    }
  ],
  weapons: [
    {
      id: 'weapon_silenced_glock_9mm',
      label: 'Susturuculu 9mm Glock 19 Tabanca',
      isCorrect: true,
      description: 'Sol göğüsten bitişik atışla kalbi parçalayan susturuculu tabanca.'
    },
    {
      id: 'weapon_railway_crowbar',
      label: 'Demiryolu Makas Levyesi ile Darbe',
      isCorrect: false,
      description: 'Künt travma izi yoktur.'
    },
    {
      id: 'weapon_cyanide_whiskey',
      label: 'Zehirli İçki ile İnfaz',
      isCorrect: false,
      description: 'Toksikolojik bulgu negatiftir.'
    }
  ],
  variations: [
    {
      variantId: 'v10_var_smuggler_execution',
      variantLabel: 'Gerçek 1: Kaçakçının Gece İnfazı (Klasik)',
      culpritId: 'suspect_erdem',
      weaponId: 'weapon_silenced_glock_9mm',
      motiveId: 'motive_train_antique_theft',
      keyEvidenceClueIds: ['clue_spent_9mm_casing', 'clue_gun_silencer_adapter', 'clue_railway_cctv'],
      keyLabResultIds: ['clue_spent_9mm_casing', 'clue_gun_silencer_adapter'],
      keyArchiveIds: ['rec_haydarpasa_autopsy'],
      conclusionSuccess: 'TEBRİKLER! Haydarpaşa Garı vagon cinayeti aydınlatıldı! Balistik eşleşmesi ve susturucudaki DNA ile antika kaçakçısı Erdem Kurt adalete teslim edildi!',
      conclusionPartial: 'Katil yakalandı ancak antika saatlerin akıbeti netleşmedi.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_erdem',
  correctWeaponId: 'weapon_silenced_glock_9mm',
  correctMotiveId: 'motive_train_antique_theft',
  conclusionSuccess: 'TEBRİKLER! Haydarpaşa Garı vagon cinayeti aydınlatıldı! Balistik eşleşmesi ve susturucudaki DNA ile antika kaçakçısı Erdem Kurt adalete teslim edildi!',
  conclusionPartial: 'Katil yakalandı ancak antika saatlerin akıbeti netleşmedi.',
  conclusionFailure: 'Masum kişi suçlandı.'
};
