import { CaseScenario } from '../../types/karanlikMasaTypes';

export const CASE_4_MODA_ISKELESI: CaseScenario = {
  id: 'vaka_4_moda_iskelesi',
  caseNumber: 4,
  title: 'Vaka 4: Moda İskelesinde Son Randevu',
  subtitle: 'Kadıköy Sahilinde Susturuculu İntikam',
  difficulty: 'easy',
  category: 'homicide',
  estimatedMinutes: 20,
  briefing:
    'İstanbul Emniyeti Cinayet Büro Amirliği. Bu sabah 06:15\'te Moda İskelesi kayalıklarında araştırmacı gazeteci Caner Ersoy göğsünden 7.65mm mermiyle vurulmuş olarak bulundu. ' +
    'Fotoğraf makinesinin SD kartı sökülmüş, cepleri boşaltılmıştır. Son günlerde kentsel dönüşüm yolsuzluklarını araştıran gazetecinin ölümü büyük yankı uyandırdı. ' +
    'Saha Dedektifi kayalıklarda balistik kovan ve şüpheli araç izi ararken; Kriminal Analist balistik mikroskopi, silinen dijital veriler ve silah ruhsat arşivini inceleyecektir.',
  incidentTime: 'Dün Gece, 23:45 - 00:30',
  incidentLocation: 'Moda Tarihi İskelesi & Kayalıklar, Kadıköy / İstanbul',
  victim: {
    name: 'Caner Ersoy',
    age: 34,
    occupation: 'Serbest Araştırmacı Gazeteci & Fotoğrafçı',
    causeOfDeath: 'Ateşli silah yaralanması (Sol göğüs apeksine tek kuruşun girişi ve iç kanama)',
    foundCondition: 'İskele bankının hemen yanında kayalıklara düşmüş halde, üzerinde fotoğraf yeleği ve boş bir kamera çantası.',
    background: 'Kadıköy ve Fikirtepe kentsel dönüşüm ihalelerindeki rüşvet ağını ve kaçak ruhsatları haberleştirmeye hazırlanan cesur bir gazeteci.'
  },
  locations: [
    {
      id: 'loc_pier_rocks',
      name: 'Moda İskelesi Kayalıkları & Bank',
      description: 'Dalgaların vurduğu nemli kayalıklar. Bankın altında sigara izmaritleri, bir mermi kovanı ve kan damlaları göze çarpıyor.',
      clueIds: ['clue_bullet_casing', 'clue_smashed_camera']
    },
    {
      id: 'loc_moda_promenade',
      name: 'Sahil Yürüyüş Yolu & Otopark Çıkışı',
      description: 'Gece araçların park ettiği sahil kenarı. Islak asfaltta ani fren lastik izleri ve düşürülmüş bir vale fişi.',
      clueIds: ['clue_skid_marks', 'clue_valet_ticket']
    },
    {
      id: 'loc_press_office',
      name: 'Caner\'in Kadıköy\'deki Gazete Ofisi',
      description: 'Dağınık çalışma masası, dosya klasörleri ve kurşun geçirmez kilitli çekmece.',
      clueIds: ['clue_bribe_documents', 'clue_sd_backup']
    },
    {
      id: 'loc_contractor_yacht',
      name: 'Müteahhidin Kalamış Marina\'daki Yatı',
      description: 'Lüks motor yat. Analist marina PTS ve HTS verilerini eşleştirdiğinde açılır.',
      clueIds: ['clue_silenced_pistol', 'clue_contractor_ledger'],
      isLocked: true,
      unlockConditionText: 'Analistin Merkez Arşivden şüpheli müteahhidin yat kayıtlarını ve ruhsatlı silah numarasını teyit etmesi gerekir.'
    }
  ],
  clues: [
    {
      id: 'clue_bullet_casing',
      name: '7.65mm Boş Kovan & Yiv-Set İzi',
      shortDescription: 'Kayalıkların yarığına sıkışmış pirinç mermi kovanı.',
      detailedDescription: 'Üzerinde özel susturucu gaz lekesi olan 7.65x17mm Browning kovan. İğne izi karakteristik bir üçgen çentik taşıyor.',
      locationId: 'loc_pier_rocks',
      searchActionName: 'Kovanı cımbızla alıp balistik delil tüpüne yerleştir',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Karşılaştırmalı Balistik Mikroskopisi: Kovan iğne ve tırnak izini tara.',
          actionLabel: 'Balistik Veritabanında Eşleştir'
        }
      ],
      labAnalysisReport: 'BALİSTİK RAPORU: Kovan Müteahhit Bahri Erdem adına ruhsatlı Walther PPK model tabancanın iğne iziyle %100 eşleşti!',
      unlocksDialogueIds: ['dial_bahri_gun', 'dial_bahri_casing'],
      unlocksArchiveKeywords: ['walther ppk', 'bahri erdem ruhsat', 'balistik']
    },
    {
      id: 'clue_smashed_camera',
      name: 'Parçalanmış Profesyonel Fotoğraf Makinesi',
      shortDescription: 'Kayalara fırlatılmış, SD kart yuvası zorlanarak kırılmış DSLR kamera.',
      detailedDescription: 'Kamera gövdesinde saldırganın parmak izi ve kurbanın kanı var.',
      locationId: 'loc_pier_rocks',
      searchActionName: 'Kamera gövdesini topla ve parmak izi tozlaması yap',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'camera_shutter',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Siyanoakrilat ve AFIS Taraması: Gövdedeki parmak izlerini tara.',
          actionLabel: 'AFIS Taramasını Başlat'
        }
      ],
      labAnalysisReport: 'ADLİ İNCELEME: Kameradaki parmak izleri Bahri Erdem\'in koruması ve şoförü Cengiz Doğan\'a ait!',
      unlocksDialogueIds: ['dial_cengiz_camera']
    },
    {
      id: 'clue_skid_marks',
      name: 'Fren Lastik İzi ve Çamurluk Parçası',
      shortDescription: 'Otopark çıkışındaki siyah lüks SUV lastik izi ve kırık far camı.',
      detailedDescription: 'Pirelli P-Zero 275/40 R20 desenli lastik izi ve Mercedes G-Serisi far camı kırığı.',
      locationId: 'loc_moda_promenade',
      searchActionName: 'Lastik izinin silikon kalıbını dök ve cam kırıklarını topla',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'camera_shutter',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'PTS & Şasi Eşleme: Olay saatinde Moda\'dan geçen aracı tespit et.',
          actionLabel: 'Trafik PTS Kayıtlarını Tara'
        }
      ],
      labAnalysisReport: 'TRAFİK BİLİŞİM RAPORU: 34 BHR 88 plakalı siyah Mercedes G63 aracın gece 00:12\'de Moda sahilinden hızla uzaklaştığı tespit edildi. Araç Bahri Erdem İnşaat A.Ş. adına kayıtlı.',
      unlocksDialogueIds: ['dial_bahri_car']
    },
    {
      id: 'clue_valet_ticket',
      name: 'Moda Kulübü Vale Fişi',
      shortDescription: 'Yerde bulunan, saat 23:30 tarihli vale fişi.',
      detailedDescription: 'Gazeteci arkadaşı Aylin\'in aynı saatte sahildeki restoranda olduğunu gösteren fiş.',
      locationId: 'loc_moda_promenade',
      searchActionName: 'Vale fişini delil torbasına al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Zaman ve Barkod Doğrulaması: Vale giriş-çıkış saatini teyit et.',
          actionLabel: 'Vale Sistemini Sorgula'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Fiş Gazeteci Aylin Yılmaz\'ın aracına ait. Aylin olay saatinde restorandan ayrılıp iskeleye doğru yürümüş.',
      unlocksDialogueIds: ['dial_aylin_valet']
    },
    {
      id: 'clue_bribe_documents',
      name: 'Kentsel Dönüşüm Rüşvet Dosyası',
      shortDescription: 'Ofisteki gizli dosyada belediye ve Bahri Erdem arasındaki milyonluk rüşvet dekontları.',
      detailedDescription: 'Caner\'in yayımlamak üzere olduğu, 4 binanın usulsüz yıkımına dair onay belgeleri.',
      locationId: 'loc_press_office',
      searchActionName: 'Masanın altındaki çelik evrak kutusunu aç ve dosyayı al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Mali Sahtecilik ve Belge Doğrulama: İmzaları ve belediye mühürlerini tara.',
          actionLabel: 'Mali Taramayı Başlat'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Bahri Erdem\'in rüşvet ağı deşifre edilmiş. Dosyanın dün gece Caner tarafından Bahri\'ye gösterildiği ve şantaj/haber restleşmesi yaşandığı anlaşılıyor.',
      unlocksDialogueIds: ['dial_bahri_bribe', 'dial_aylin_story']
    },
    {
      id: 'clue_sd_backup',
      name: 'Bulut Yedekleme ve Silinen Ses Kaydı',
      shortDescription: 'Caner\'in ofisteki bilgisayarında otomatik senkronize olan son ses kaydı.',
      detailedDescription: 'İskelede vurulmadan 2 dakika önce kaydedilen konuşma.',
      locationId: 'loc_press_office',
      searchActionName: 'Bilgisayarın sabit diskini imaj alarak incelemeye yükle',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Ses Spektrum ve Dip Gürültü Filtresi: Rüzgar sesini temizle ve konuşmaları netleştir.',
          actionLabel: 'Ses Filtresini Çalıştır'
        }
      ],
      labAnalysisReport: 'SES ANALİZİ: Kayıtta Bahri Erdem\'in sesi net şekilde duyuluyor: "Sana bu haber için 1 milyon teklif ettim Caner! Beni batıramazsın!" ardından tek el susturuculu silah sesi patlıyor.',
      unlocksDialogueIds: ['dial_bahri_audio_confess']
    },
    {
      id: 'clue_silenced_pistol',
      name: 'Yattaki Gizli Bölmede Bulunan Walther PPK ve Susturucu',
      shortDescription: 'Yatın kamarasında havalandırma menfezine gizlenmiş 7.65mm tabanca.',
      detailedDescription: 'Namlusunda barut kokusu ve namlu ucunda vidalı susturucu aparatı olan silah.',
      locationId: 'loc_contractor_yacht',
      searchActionName: 'Menfezi tornavidayla açıp silahı delil çantasına al',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Balistik İğne ve Yiv Karşılaştırması: Olay yerindeki kovanla eşleştir.',
          actionLabel: 'Balistik Testi Yap'
        }
      ],
      labAnalysisReport: 'KESİN BALİSTİK RAPORU: Olay yerindeki mermi kovanı ve kurbanın bedeninden çıkarılan mermi çekirdeği doğrudan bu silahtan atılmıştır! Silahın kabzasında Bahri Erdem\'in DNA\'sı vardır.',
      unlocksDialogueIds: ['dial_bahri_gun_confront']
    },
    {
      id: 'clue_contractor_ledger',
      name: 'Müteahhidin Kara Kaplı Defteri',
      shortDescription: 'Yat kasasındaki rüşvet ve suikast ödeme listesi.',
      detailedDescription: 'Aylin Yılmaz\'a haberin sızdırılmaması için yapılan 200.000 TL\'lik havale notu.',
      locationId: 'loc_contractor_yacht',
      searchActionName: 'Defteri kasanın içinden al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Mali Hareket Eşlemesi: Havale kayıtlarını banka verileriyle doğrula.',
          actionLabel: 'Mali Taramayı Yap'
        }
      ],
      labAnalysisReport: 'MALİ ANALİZ: Gazeteci Aylin Yılmaz\'ın Bahri Erdem\'den rüşvet alarak Caner\'in randevu yerini ve saatini Bahri\'ye sızdırdığı ortaya çıktı!',
      unlocksDialogueIds: ['dial_aylin_betrayal']
    }
  ],
  suspects: [
    {
      id: 'suspect_aylin',
      name: 'Aylin Yılmaz',
      title: 'Araştırmacı Gazeteci & Caner\'in Meslektaşı',
      age: 31,
      relationToVictim: 'Caner ile birlikte kentsel dönüşüm haberini hazırlayan gazeteci.',
      bio: 'Hırslı, borçları olan ve büyük manşeti tek başına atmak isteyen bir gazeteci.',
      initialAlibi: 'Gece Moda\'da restorandaydım. Caner ile buluşacaktık ama gelmeyince eve döndüm.',
      psychologicalTraits: 'Panikleyen, vicdan azabı çeken ve suçluluk duygusuyla ağlayan bir karakter.',
      initialStress: 50,
      breakingPoint: 70,
      confessionText: 'Ben öldürmedim! Bahri Erdem bana 200 bin lira verdi, sadece Caner\'in bu gece randevuya geleceğini söylememi istedi. ' +
        'Onu öldüreceğini bilmiyordum, sadece para teklif edip anlaşacak sandım!',
      dialogueOptions: [
        {
          id: 'dial_aylin_valet',
          label: 'Vale fişi olay saatinde tam iskele çıkışında olduğunuzu gösteriyor.',
          tone: 'factual',
          stressDelta: 15,
          requiresClueId: 'clue_valet_ticket',
          response: 'Caner\'i bekliyordum, silah sesini duyunca korkup kaçtım!'
        },
        {
          id: 'dial_aylin_betrayal',
          label: 'Bahri Erdem\'in kara defterinde adınıza 200.000 TL\'lik rüşvet havalesi bulundu!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_contractor_ledger',
          response: 'Çok borcum vardı... Caner\'i öldüreceğini tahmin edemedim!'
        }
      ]
    },
    {
      id: 'suspect_cengiz',
      name: 'Cengiz Doğan',
      title: 'Bahri Erdem\'in Özel Koruma ve Şoförü',
      age: 40,
      relationToVictim: 'Cinayet mahallinde görülen şüpheli koruma.',
      bio: 'Eski uzman çavuş, Bahri Erdem\'in tüm kirli işlerini yürüten sağ kolu.',
      initialAlibi: 'Patronumu yata bıraktıktan sonra arabayı yıkamaya götürdüm.',
      psychologicalTraits: 'Sadık, az konuşan ancak patronunun kendisini satacağını anladığında her şeyi anlatan bir tetikçi.',
      initialStress: 40,
      breakingPoint: 75,
      confessionText: 'Patronu ben getirdim Moda\'ya! Caner\'in fotoğraf makinesini ben kırdım ama tetiği Bahri Bey çekti! ' +
        'Beni suça ortak etti ama katil o!',
      dialogueOptions: [
        {
          id: 'dial_cengiz_camera',
          label: 'Kırık fotoğraf makinesinin üzerinde doğrudan sizin parmak izleriniz tespit edildi!',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_smashed_camera',
          response: 'Ben sadece makineyi elinden aldım! Caner üzerimize yürümüştü!'
        }
      ]
    },
    {
      id: 'suspect_bahri',
      name: 'Bahri Erdem',
      title: 'İnşaat Şirketi Sahibi & Müteahhit',
      age: 54,
      relationToVictim: 'Caner\'in rüşvet haberleriyle hedef aldığı nüfuzlu iş adamı.',
      bio: 'Sert, acımasız, siyasilerle yakın ilişkileri olan ve projesinin durdurulmasına asla tahammülü olmayan bir iş insanı.',
      initialAlibi: 'Gece Kalamış Marina\'da teknemde misafirlerimi ağırlıyordum. Moda\'ya hiç gitmedim.',
      psychologicalTraits: 'Küstah, gücüne güvenen ancak balistik ve ses kayıtları karşısında anında avukatını çağıran bir figür.',
      initialStress: 30,
      breakingPoint: 85,
      confessionText: 'Evet vurdum onu! O velet bütün hayatımı, 50 milyon dolarlık kentsel dönüşüm projemi çöpe atacaktı! ' +
        'Ona parayı alıp susmasını söyledim ama bana ahlak dersi vermeye kalktı! Hak etti!',
      dialogueOptions: [
        {
          id: 'dial_bahri_alibi',
          label: 'Dün gece 23:30 - 00:30 saatleri arasında nerede olduğunuzu ispatlayabilir misiniz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Yatımdaydım, şampanya içiyordum. İtibar suikastı yapmaya çalışıyorsunuz!'
        },
        {
          id: 'dial_bahri_gun',
          label: 'Ruhsatlı Walther PPK silahınızın olay yerinde bulunan 7.65mm kovanla eşleştiği belirlendi.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_bullet_casing',
          response: 'Silahım yatımda kilitli duruyor! Biri çalmış olabilir!'
        },
        {
          id: 'dial_bahri_car',
          label: '34 BHR 88 plakalı SUV aracınızın gece 00:12\'de Moda sahilinden hızla kaçtığı PTS kameralarında kayıtlı!',
          tone: 'factual',
          stressDelta: 20,
          requiresClueId: 'clue_skid_marks',
          response: 'Şoförüm Cengiz aracı kullanıyordu, ne bileyim nereye gittiğini!'
        },
        {
          id: 'dial_bahri_audio_confess',
          label: 'Kurbanın buluta yüklenen ses kaydında Caner\'i tehdit edip vurduğunuz an saniye saniye kaydedilmiş!',
          tone: 'bluff',
          stressDelta: 30,
          requiresClueId: 'clue_sd_backup',
          response: 'O ses kaydı montaj! Beni tuzağa düşürdüler!'
        },
        {
          id: 'dial_bahri_gun_confront',
          label: 'Yatınızın menfezinde susturuculu Walther PPK tabancanızı parmak izlerinizle birlikte ele geçirdik!',
          tone: 'pressure',
          stressDelta: 35,
          requiresClueId: 'clue_silenced_pistol',
          response: 'Kahretsin... Evet ben vurdum! Hak etti o velet!'
        }
      ]
    },
    {
      id: 'suspect_levent_editor',
      name: 'Levent Şen',
      title: 'Gazete Yazı İşleri Müdürü',
      age: 49,
      relationToVictim: 'Caner Ersoy ve Aylin\'in amiri, haberin manşet onayını veren editör.',
      bio: 'Yılların tecrübeli gazetecisi. Caner\'in Bahri Erdem dosyasını basması için ona destek vermiş ancak güvenlik tehditleri konusunda uyarmıştı.',
      initialAlibi: 'Gece Cağaloğlu\'ndaki gazete merkezinde baskı onayındaydı.',
      psychologicalTraits: 'Otoriter, Caner\'in öldürülmesiyle şoke olmuş, Bahri Erdem\'in tehdit telefonlarını polise anlatan bir müdür.',
      initialStress: 20,
      breakingPoint: 85,
      confessionText: 'Bahri Erdem beni iki gün önce arayıp "O haberi basarsanız hem Caner\'i hem gazeteyi yakarım" diye tehdit etti!',
      dialogueOptions: [
        {
          id: 'dial_levent_threats',
          label: 'Caner\'in araştırdığı kentsel dönüşüm dosyası hakkında size gelen tehditler var mıydı?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet, Bahri Erdem doğrudan arayıp Caner\'in susturulacağını söylemişti. Aylin\'in de bu işe karıştığını yeni öğreniyorum!'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_autopsy_caner',
      category: 'otopsi_on_rapor',
      categoryLabel: 'Adli Tıp Otopsi Raporu',
      title: 'Maktul Caner Ersoy Balistik Otopsi Raporu',
      searchKeywords: ['otopsi', 'caner ersoy', 'balistik', 'kursun'],
      summary: 'Sol göğüsten 7.65mm mermi girişi, bitişik atış izi (susturucu yanığı) mevcut.',
      content: 
        'İSTANBUL ADLİ TIP OTOPSİ PROTOKOLÜ:\n' +
        'Ölüm Saati: 00:05 - 00:20 arası.\n' +
        'Ölüm Sebebi: 7.65mm mermi çekirdeğinin aort damarını yırtması sonucu masif iç kanama. ' +
        'Mermi giriş deliği etrafında dairesel namlu baskı izi (susturucu contası izi) saptanmıştır.',
      clueConnectionIds: ['clue_bullet_casing']
    },
    {
      id: 'rec_gun_license_bahri',
      category: 'ruhsat',
      categoryLabel: 'Emniyet Silah Ruhsat Kayıtları',
      title: 'Bahri Erdem Ruhsatlı Silah Envanteri',
      searchKeywords: ['silah ruhsat', 'bahri erdem', 'walther ppk'],
      summary: 'Bahri Erdem adına kayıtlı 1 adet Walther PPK 7.65mm tabanca bulunmaktadır.',
      content: 
        'İSTANBUL VALİLİĞİ SİLAH RUHSAT ŞUBE MÜDÜRLÜĞÜ:\n' +
        'Ruhsat Sahibi: Bahri Erdem\n' +
        'Silah Marka/Model: Walther PPK 7.65mm (Seri No: W-882109)\n' +
        'Ruhsat Türü: Bulundurma ve Taşıma (İş İnsanı Statüsü)',
      clueConnectionIds: ['clue_silenced_pistol']
    }
  ],
  motives: [
    {
      id: 'motive_bribe_silence',
      label: '50 Milyon Dolarlık Rüşvet Ağının İfşasını Engelleme',
      isCorrect: true,
      description: 'Müteahhit Bahri Erdem\'in kentsel dönüşüm yolsuzluklarının manşet yapılmasını ve şirketin batmasını engellemek için gazeteciyi infaz etmesi.'
    },
    {
      id: 'motive_journalism_rivalry',
      label: 'Haber Hırsızlığı ve Mesleki Kıskançlık',
      isCorrect: false,
      description: 'Aylin\'in haberi tek başına yapmak istemesi.'
    },
    {
      id: 'motive_robbery',
      label: 'Gasp ve Kamera Hırsızlığı',
      isCorrect: false,
      description: 'Sıradan bir sokak hırsızlığı.'
    }
  ],
  weapons: [
    {
      id: 'weapon_silenced_walther',
      label: 'Susturuculu Walther PPK 7.65mm Tabanca',
      isCorrect: true,
      description: 'Bitişik mesafeden gazetecinin göğsüne tek kurşun sıkan susturuculu tabanca.'
    },
    {
      id: 'weapon_knife',
      label: 'Sustalı Bıçak',
      isCorrect: false,
      description: 'Olay yerinde kesici alet izine rastlanmamıştır.'
    },
    {
      id: 'weapon_drowning',
      label: 'Denizde Boğma',
      isCorrect: false,
      description: 'Kurban karada vurulmuştur.'
    }
  ],
  variations: [
    {
      variantId: 'v4_var_contractor_execution',
      variantLabel: 'Gerçek 1: Müteahhidin Soğukkanlı İnfazı (Klasik)',
      culpritId: 'suspect_bahri',
      weaponId: 'weapon_silenced_walther',
      motiveId: 'motive_bribe_silence',
      keyEvidenceClueIds: ['clue_bullet_casing', 'clue_sd_backup', 'clue_silenced_pistol'],
      keyLabResultIds: ['clue_bullet_casing', 'clue_sd_backup'],
      keyArchiveIds: ['rec_autopsy_caner', 'rec_gun_license_bahri'],
      conclusionSuccess:
        'TEBRİKLER DEDEKTİFLER! MODA İSKELESİ CİNAYETİ KUSURSUZ ÇÖZÜLDÜ!\n\n' +
        'Kriminal Analist balistik kovanı ve buluttan kurtarılan ses kaydını eşleştirdi. ' +
        'Saha Dedektifinin Kalamış Marina yatına yaptığı baskında susturuculu Walther PPK ele geçirildi ve Bahri Erdem tutuklandı!',
      conclusionPartial: 'Katil tespit edildi ancak cinayet aleti veya motifi eksik sunuldu.',
      conclusionFailure: 'Yanlış kişi suçlandı, Bahri Erdem yurt dışına kaçtı.'
    },
    {
      variantId: 'v4_var_driver_hitman',
      variantLabel: 'Gerçek 2: Tetikçi Şoförün İnfazı (Alternatif Gerçek)',
      culpritId: 'suspect_cengiz',
      weaponId: 'weapon_silenced_walther',
      motiveId: 'motive_bribe_silence',
      keyEvidenceClueIds: ['clue_smashed_camera', 'clue_skid_marks', 'clue_bullet_casing'],
      keyLabResultIds: ['clue_smashed_camera', 'clue_bullet_casing'],
      keyArchiveIds: ['rec_autopsy_caner'],
      overrideSuspectConfessions: {
        suspect_cengiz: {
          confessionText: 'Ben vurdum! Patron bana 500 bin lira teklif etti, tetiği ben çektim!',
          breakingPoint: 60
        }
      },
      conclusionSuccess:
        'TEBRİKLER DEDEKTİFLER! VAKA ÇÖZÜLDÜ!\n\n' +
        'Fotoğraf makinesindeki parmak izi ve lastik izleri tetikçi Cengiz Doğan\'ı ele verdi!',
      conclusionPartial: 'Tetikçi yakalandı ancak azmettirici eksik kaldı.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_bahri',
  correctWeaponId: 'weapon_silenced_walther',
  correctMotiveId: 'motive_bribe_silence',
  conclusionSuccess:
    'TEBRİKLER DEDEKTİFLER! MODA İSKELESİ CİNAYETİ KUSURSUZ ÇÖZÜLDÜ!\n\n' +
    'Kriminal Analist balistik kovanı ve buluttan kurtarılan ses kaydını eşleştirdi. ' +
    'Saha Dedektifinin Kalamış Marina yatına yaptığı baskında susturuculu Walther PPK ele geçirildi ve Bahri Erdem tutuklandı!',
  conclusionPartial: 'Katil tespit edildi ancak cinayet aleti veya motifi eksik sunuldu.',
  conclusionFailure: 'Yanlış kişi suçlandı, Bahri Erdem yurt dışına kaçtı.'
};
