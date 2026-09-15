import { CaseScenario } from '../../types/karanlikMasaTypes';

export const CASE_3_KAPALICARSI_SOYGUNU: CaseScenario = {
  id: 'vaka_3_kapalicarsi_soygunu',
  caseNumber: 3,
  title: 'Vaka 3: Kapalıçarşı Kuyumcu Soygunu',
  subtitle: 'Tarihi Çarşının Labirentinde Kayıp Mavi Elmas',
  difficulty: 'easy',
  category: 'heist_forgery',
  estimatedMinutes: 20,
  briefing:
    'İstanbul Emniyeti Hırsızlık ve Cinayet Büro Amirliği. Dün gece Kapalıçarşı Kalpakçılar Caddesi\'ndeki ünlü Altınbaşak Kuyumcusu\'nun arka kasası oksijen kaynağı ile yarılmış, ' +
    'gece bekçisi kafasına vurularak bayıltılmış ve kasadaki 5 karatlık 4 milyon dolar değerindeki "Boğaziçi Mavisi" elmas çalınmıştır. ' +
    'Saha Dedektifi çarşı sokaklarındaki izleri ve atölyeyi incelerken, Kriminal Analist metalurji, hafriyat çamuru ve PTS plaka tanıma kayıtlarını çözecektir.',
  incidentTime: 'Dün Gece, 02:00 - 03:30',
  incidentLocation: 'Kapalıçarşı Kalpakçılar Caddesi No: 42, Fatih / İstanbul',
  victim: {
    name: 'Bekçi Rıza Yaman (Yaralı & Kurban)',
    age: 52,
    occupation: 'Tarihi Çarşı Gece Güvenlik Görevlisi',
    causeOfDeath: 'Kafatasında kırık ve bayılma (Koma halinde hastanede)',
    foundCondition: 'Kuyumcu dükkanının arka koridorunda elleri koli bandıyla bağlanmış, kafasında kanama ile bulundu.',
    background: '12 yıldır Kapalıçarşı\'da dürüstlüğüyle bilinen kıdemli çarşı bekçisi.'
  },
  locations: [
    {
      id: 'loc_jewelry_store',
      name: 'Altınbaşak Kuyumcusu & Delinmiş Kasa',
      description: 'Cam vitrinler sağlam, ancak arkadaki 800 kiloluk çelik kasa oksijen torcuyla tam kilit piminin olduğu noktadan kusursuzca delinmiş.',
      clueIds: ['clue_melted_slag', 'clue_duct_tape']
    },
    {
      id: 'loc_roof_bazaar',
      name: 'Kapalıçarşı Tarihi Çatıları & Kaçış Yolu',
      description: 'James Bond filmlerini andıran kubbeli kiremit çatılar. Yağmur suyu oluğuna takılmış bir dağcı ipi ve düşürülmüş profesyonel alet çantası.',
      clueIds: ['clue_climbing_rope', 'clue_torch_nozzle']
    },
    {
      id: 'loc_drainage_tunnel',
      name: 'Tarihi Çarşı Drenaj ve Kanalizasyon Tüneli',
      description: 'Nuruosmaniye tarafına açılan nemli antik tünel. Yerde killi kırmızı çamur izleri ve atılmış bir termal kar maskesi.',
      clueIds: ['clue_red_clay', 'clue_thermal_balaclava']
    },
    {
      id: 'loc_hidden_workshop',
      name: 'Kasa Ustası Vartan\'ın Gizli Atölyesi',
      description: 'Tahtakale\'de eski bir han odası. Analist güvenlik kameralarını çözdüğünde bu mekan açılır.',
      clueIds: ['clue_diamond_loupe', 'clue_safe_blueprints'],
      isLocked: true,
      unlockConditionText: 'Analistin çatıdaki ip ve oksijen torcu seri numarasından Tahtakale atölye adresini tespit etmesi gerekir.'
    }
  ],
  clues: [
    {
      id: 'clue_melted_slag',
      name: 'Erimiş Çelik Çapakları ve Oksijen Torcu Kalıntısı',
      shortDescription: 'Delinmiş kasanın etrafındaki mikroskobik mavi metal tortuları.',
      detailedDescription: 'Kasa zırhını eriten 3000 derecelik profesyonel oksi-asetilen alevinin bıraktığı kimyasal kalıntı.',
      locationId: 'loc_jewelry_store',
      searchActionName: 'Kasa kapağındaki erimiş metal çapaklarını manyetik spatulayla topla',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Spektrografik Metalurji Testi: Kesici alevin gaz karışımını belirleyin.',
          actionLabel: 'Metal Spektrumunu Başlat'
        }
      ],
      labAnalysisReport: 'METALURJİ ANALİZİ: Kasa yalnızca kasanın iç mekanizmasını ezbere bilen bir usta tarafından 7 dakikada açılabilir. Torçta özel endüstriyel saf helyum katkısı kullanılmış.',
      unlocksDialogueIds: ['dial_vartan_safe', 'dial_owner_insurance'],
      unlocksArchiveKeywords: ['kasa patlatma', 'eksi-asetilen usta', 'vartan']
    },
    {
      id: 'clue_duct_tape',
      name: 'Bekçiyi Bağlayan Ağır Hizmet Koli Bandı',
      shortDescription: 'Bekçi Rıza\'nın bileklerindeki güçlendirilmiş siyah bant.',
      detailedDescription: 'Bant üzerinde aceleyle yapıştırılırken kalan eldiven lifleri ve bir adet saç kökü.',
      locationId: 'loc_jewelry_store',
      searchActionName: 'Bant yapışkanındaki saç telini ve epitel dokuyu dikkatlice ayır',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'camera_shutter',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'DNA & Nükleer Profilleme: Saç kökündeki genetik dizilimi çıkarın.',
          actionLabel: 'DNA Taramasını Başlat'
        }
      ],
      labAnalysisReport: 'DNA EŞLEŞMESİ: Saç teli sabıkalı eski kasa ustası Vartan Karagözyan\'ın DNA profiliyle %99.9 uyuştu!',
      unlocksDialogueIds: ['dial_vartan_dna']
    },
    {
      id: 'clue_climbing_rope',
      name: 'Kubbede Kalan Statik Dağcı İpi',
      shortDescription: 'Tarihi kubbeden sarkıtılmış profesyonel 11mm dağcılık ipi.',
      detailedDescription: 'İpin ucundaki özel alaşım karabinada bir spor kulübünün gravür seri kodu bulunuyor.',
      locationId: 'loc_roof_bazaar',
      searchActionName: 'Çatıdaki ipi ve karabinayı güvenli şekilde söküp al',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'camera_shutter',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Seri No & Ekipman Takibi: Karabinanın satın alındığı mağazayı sorgula.',
          actionLabel: 'Ekipman Veritabanını Sorgula'
        }
      ],
      labAnalysisReport: 'EKİPMAN RAPORU: Karabina 2 hafta önce Kadıköy\'deki bir mağazadan Kuyumcu Şefi Tarık Güner\'in kredi kartıyla satın alınmış!',
      unlocksDialogueIds: ['dial_tarik_rope'],
      unlocksArchiveKeywords: ['dagcilik ekipman', 'tarik guner']
    },
    {
      id: 'clue_torch_nozzle',
      name: 'Alman Malı Oksijen Torcu Başlığı',
      shortDescription: 'Çatı oluğunda unutulmuş özel tasarım pirinç torç ucu.',
      detailedDescription: 'Üzerindeki silinmiş seri numarası Tahtakale\'deki bir torna atölyesine işaret ediyor.',
      locationId: 'loc_roof_bazaar',
      searchActionName: 'Pirinç torç ucunu balistik torbasına koy',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Asit Dağlama ile Seri No Kurtarma: Silinen mikro damgaları ortaya çıkar.',
          actionLabel: 'Asit Dağlama Testini Uygula'
        }
      ],
      labAnalysisReport: 'LABORATUVAR RAPORU: Başlık Tahtakale Vartan Usta\'nın atölyesine ait özel mühür taşımaktadır. Adres: Tahtakale Balkapanı Han No: 18.',
      unlocksLocationIds: ['loc_hidden_workshop'],
      unlocksDialogueIds: ['dial_vartan_nozzle']
    },
    {
      id: 'clue_red_clay',
      name: 'Tünel Çıkışındaki Kırmızı Killi Toprak',
      shortDescription: 'Şüphelinin ayakkabısından dökülen nadir mineral içeren kırmızı çamur.',
      detailedDescription: 'İstanbul\'da yalnızca Kilyos sahil dolgu alanlarında ve Belgrad şantiyelerinde bulunan özel kırmızı kil.',
      locationId: 'loc_drainage_tunnel',
      searchActionName: 'Toprak örneğini steril tüpe doldur',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'camera_shutter',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Jeolojik Mineral Taraması: Toprağın coğrafi haritasını çıkar.',
          actionLabel: 'Jeolojik Analizi Başlat'
        }
      ],
      labAnalysisReport: 'JEOLOJİ RAPORU: Bu kil örneği Kuyumcu Sahibi Vedat Bey\'in Kilyos\'taki kaçak villa inşaatının toprağıyla birebir aynı mineral yapısına sahip.',
      unlocksDialogueIds: ['dial_owner_clay']
    },
    {
      id: 'clue_thermal_balaclava',
      name: 'Atılmış Termal Kar Maskesi & Ter Örneği',
      shortDescription: 'Drenaj çıkışındaki çalıların arasına fırlatılmış siyah kar maskesi.',
      detailedDescription: 'İç astarında yoğun ter kokusu ve kıl örnekleri olan termal maske.',
      locationId: 'loc_drainage_tunnel',
      searchActionName: 'Maskeyi steril eldivenle alıp DNA korumasına al',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'camera_shutter',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Ter Bezi DNA Taraması: Genetik profili şüphelilerle eşleştir.',
          actionLabel: 'DNA Taramasını Yap'
        }
      ],
      labAnalysisReport: 'ADLİ RAPOR: Maske astarından elde edilen DNA, kuyumcunun güvenlik şefi Tarık Güner ile tam eşleşti!',
      unlocksDialogueIds: ['dial_tarik_mask']
    },
    {
      id: 'clue_diamond_loupe',
      name: 'Kasa Kırıcı Büyüteci ve Çalıntı Mavi Elmas',
      shortDescription: 'Vartan Usta\'nın çekmecesinde pamuk arasına saklanmış parıltılı 5 karat elmas.',
      detailedDescription: 'Işıkta göz kamaştıran ünlü "Boğaziçi Mavisi" elmas. Üzerinde mikroskobik lazer sertifika numarası var: GIA-7740921.',
      locationId: 'loc_hidden_workshop',
      searchActionName: 'Gizli çekmecedeki elması ve büyüteci al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Lazer Gravür Okuma: Elmasın seri numarasını çalıntı kaydıyla doğrula.',
          actionLabel: 'Lazer Okuyucuyu Çalıştır'
        }
      ],
      labAnalysisReport: 'GEMOLOJİ RAPORU: Elmas %100 orijinal Boğaziçi Mavisi! Taşın üzerinde kuyumcu sahibi Vedat Altınbaşak ve Vartan Karagözyan\'ın taze parmak izleri var.',
      unlocksDialogueIds: ['dial_vartan_diamond_confess', 'dial_owner_confront']
    },
    {
      id: 'clue_safe_blueprints',
      name: 'Kasanın Orijinal İmalat Çizimi ve Şifre Notu',
      shortDescription: 'Altınbaşak kuyumcusunun kasasının zayıf noktalarını gösteren el çizimi mimari plan.',
      detailedDescription: 'Kasanın sol üst köşesindeki 3 cm\'lik sensör kör noktasını işaretleyen kırmızı kalem notları.',
      locationId: 'loc_hidden_workshop',
      searchActionName: 'Masanın altındaki gizli bölmeden kasa planlarını çıkar',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Grafoloji ve El Yazısı İncelemesi: Çizimdeki notların yazarını belirle.',
          actionLabel: 'El Yazısı Analizini Yap'
        }
      ],
      labAnalysisReport: 'GRAFOLOJİ RAPORU: Planlar 1998 yılında bizzat Vartan Usta tarafından çizilmiş. Notlar ise kuyumcu güvenlik şefi Tarık Güner\'e ait!',
      unlocksDialogueIds: ['dial_tarik_blueprint']
    }
  ],
  suspects: [
    {
      id: 'suspect_vedat',
      name: 'Vedat Altınbaşak',
      title: 'Kuyumcu Mağazasının Sahibi & İş İnsanı',
      age: 58,
      relationToVictim: 'Soyulan dükkanın ve çalınan elmasın sahibi.',
      bio: 'Son dönemde lüks inşaat projeleri yüzünden 10 milyon dolar borca batmış, elması 8 milyon dolara sigortalatmış bir tüccar. Şüpheli iflas beyanları nedeniyle mali şube tarafından inceleniyor.',
      initialAlibi: 'Bütün gece Kilyos\'taki yazlığımdaydım. Sabah polisin aramasıyla öğrendim.',
      psychologicalTraits: 'Kurnaz, sigorta şirketini dolandırmak için soygunu azmettirdiği düşünülen zengin bir iş adamı.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Ben kimseye zarar vermedim! Evet Tarık ve Vartan\'a kasanın şifresini ve kör noktalarını verdim çünkü sigortadan 8 milyon dolar almam gerekiyordu! ' +
        'Ama bekçiye dokunmayacaklardı, anlaşmamız öyleydi!',
      dialogueOptions: [
        {
          id: 'dial_owner_insurance',
          label: 'Elmasın değerinin 4 milyon dolar olmasına rağmen geçen hafta 8 milyon dolara sigortalandığı doğru mu?',
          tone: 'factual',
          stressDelta: 15,
          response: 'Elmasın değeri piyasada arttı, bu tamamen ticari bir önlemdi!'
        },
        {
          id: 'dial_owner_clay',
          label: 'Kaçış tünelindeki kırmızı kil Kilyos\'taki inşaatınızın toprağıyla birebir eşleşti.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_red_clay',
          response: 'Tarık arada sırada arabamla inşaata gidip gelirdi, oradan bulaşmıştır!'
        },
        {
          id: 'dial_owner_confront',
          label: 'Ele geçirilen elmasın üzerinde sizin ve Vartan\'ın ortak taze parmak izi bulundu!',
          tone: 'bluff',
          stressDelta: 30,
          requiresClueId: 'clue_diamond_loupe',
          response: 'İflas ediyordum anlayın beni! Başka çarem yoktu!'
        }
      ]
    },
    {
      id: 'suspect_riza_bekci',
      name: 'Rıza Demir',
      title: 'Kapalıçarşı Gece Güvenlik Görevlisi',
      age: 52,
      relationToVictim: 'Soygun gecesi nöbette olan ve kafasına vurulup koli bandıyla bağlanan bekçi.',
      bio: 'Yıllardır Kapalıçarşı\'da gece devriyesi atan emektar bekçi. Olay gecesi ses duyup kuyumcuya girdiğinde arkadan vuruldu.',
      initialAlibi: 'Gece 02:00\'de dükkanın içinde saldırıya uğrayıp bayıldı.',
      psychologicalTraits: 'Dürüst, başındaki darbe yüzünden sarsılmış, şüphelileri polise tarif etmeye çalışan bir görevli.',
      initialStress: 20,
      breakingPoint: 80,
      confessionText: 'Ben devriye atarken alarmın sustuğunu fark ettim. İçeri girdiğimde çatıdan inen kar maskeli birini gördüm, arkadan levye ile vurdu!',
      dialogueOptions: [
        {
          id: 'dial_riza_assault',
          label: 'Saldırganı görme fırsatınız oldu mu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Yüzünde siyah termal maske vardı, boyu uzundu ve dağcı tulumu gibi tulum giymişti. Tıpkı Tarık Şef gibiydi!'
        },
        {
          id: 'dial_riza_keys',
          label: 'Kapalıçarşı ana kapısının kilidinde zorlanma izi yok, anahtarınız kimsede var mıydı?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Yedek anahtarlar güvenlik ofisinde asılıydı. Tarık Şef\'te de bir kopyası vardı!'
        }
      ]
    },
    {
      id: 'suspect_vartan',
      name: 'Vartan Karagözyan',
      title: 'Eski Kasa Ustası & Çelik Kasa İmalatçısı',
      age: 63,
      relationToVictim: 'Soyulan kasanın 20 yıl önceki imalatçısı. Geçmişte kasa hırsızlığından sabıkası var.',
      bio: 'Kapalıçarşı\'nın en eski çelik ustalarından biri. Son yıllarda Tahtakale\'de münzevi bir hayat sürüyor.',
      initialAlibi: 'Bütün gece han odamda uyuyordum. Çarşıya aylar önce ayak basmadım.',
      psychologicalTraits: 'Ustalığıyla övünen, mekanik sistemleri kusursuz anlayan ancak yakalandığında gururunu saklayamayan bir zanaatkar.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'Tamam yakaladınız beni! Evet kasayı ben deldim! O kasayı 20 yıl önce ellerimle yapmıştım, neresinden vurulursa 5 dakikada açılacağını dünyada benden başka kimse bilemezdi! ' +
        'Ama bekçiye ben vurmadım, bekçiyi Tarık bayılttı! Elması yarı yarıya paylaşacaktık!',
      dialogueOptions: [
        {
          id: 'dial_vartan_alibi',
          label: 'Dün gece 02:00 sularında neredeydiniz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Atölyemde çay içip eski saatleri tamir ediyordum. Dışarı bile çıkmadım.'
        },
        {
          id: 'dial_vartan_safe',
          label: 'Kasanın delinme şekli yalnızca sizin imalat tekniğinizle örtüşüyor.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_melted_slag',
          response: 'Ben o kasalardan yüzlerce yaptım! Başka ustalar da bilebilir!'
        },
        {
          id: 'dial_vartan_dna',
          label: 'Bekçiyi bağlayan bantta sizin saç teliniz ve DNA profiliniz çıktı!',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_duct_tape',
          response: 'O bant... Atölyemden çalınmış olmalı!'
        },
        {
          id: 'dial_vartan_nozzle',
          label: 'Çatıda unutulan pirinç torç ucunda sizin özel atölye mührünüz bulundu.',
          tone: 'factual',
          stressDelta: 20,
          requiresClueId: 'clue_torch_nozzle',
          response: 'Torç başlığı mı? Lanet olsun, aceleden düşürmüşüz...'
        },
        {
          id: 'dial_vartan_diamond_confess',
          label: 'Atölyenizdeki çekmecede 5 karatlık Boğaziçi Mavisi elması ele geçirdik!',
          tone: 'bluff',
          stressDelta: 35,
          requiresClueId: 'clue_diamond_loupe',
          response: 'Beni Tarık kandırdı! Güvenlik şefi bütün planı hazırladı, ben sadece kasayı açtım!'
        }
      ]
    },
    {
      id: 'suspect_tarik',
      name: 'Tarık Güner',
      title: 'Kuyumcu Güvenlik Şefi & Eski Dağcı',
      age: 36,
      relationToVictim: 'Altınbaşak Kuyumculuk\'un güvenlik kameraları ve alarm sisteminden sorumlu şef.',
      bio: 'Eski bir profesyonel dağcı ve güvenlik uzmanı. Ağır kripto para borçları olduğu biliniyor.',
      initialAlibi: 'Gece nöbette değildim, evimde uyuyordum. Alarm sabah çalınca haberim oldu.',
      psychologicalTraits: 'Soğukkanlı, planlı, fiziksel olarak kuvvetli ancak teknolojik kanıtlar karşısında köşeye sıkışan bir profil.',
      initialStress: 30,
      breakingPoint: 80,
      confessionText: 'Yeter! Evet çatıdan ben girdim! Alarm sensörlerini kör noktaya aldım. ' +
        'Bekçi Rıza aniden koridora çıkınca panikledim, arkasından demir levyeyle vurdum. Öldürmek istemedim!',
      dialogueOptions: [
        {
          id: 'dial_tarik_alibi',
          label: 'Soygun anında alarm sistemi neden devreye girmedi?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Sistemde rutin bakım vardı memur bey. Şirketin onaylı bakım takvimiydi.'
        },
        {
          id: 'dial_tarik_rope',
          label: 'Çatıda bırakılan tırmanma ipindeki karabina sizin kredi kartınızla satın alınmış!',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_climbing_rope',
          response: 'Ben dağcılık kulübü üyesiyim, malzeme almış olmam suç mu?'
        },
        {
          id: 'dial_tarik_mask',
          label: 'Kanalizasyon çıkışında bulunan termal maskede doğrudan sizin ter DNA\'nız tespit edildi!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_thermal_balaclava',
          response: 'Kahretsin... Tünelden çıkarken maskeyi düşürmüş olamam...'
        },
        {
          id: 'dial_tarik_blueprint',
          label: 'Kasanın alarm kör noktalarını gösteren çizimlerde sizin el yazınız çıktı.',
          tone: 'factual',
          stressDelta: 20,
          requiresClueId: 'clue_safe_blueprints',
          response: 'Vartan ile sadece sohbet etmiştik... Plan yapmıyorduk!'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_forensic_bekci',
      category: 'otopsi_on_rapor',
      categoryLabel: 'Adli Tıp & Hastane Raporu',
      title: 'Bekçi Rıza Yaman Adli Muayene Raporu',
      searchKeywords: ['bekci riza', 'hastane', 'yaralanma', 'komt travma'],
      summary: 'Kafatasında 3 cm çökme kırığı ve demir levyeyle vurulma bulgusu.',
      content: 
        'İSTANBUL ÇAPA TIP FAKÜLTESİ ADLİ RAPOR:\n' +
        'Kurban Rıza Yaman arkadan tek ve sert bir darbeyle bayıltılmıştır. Darbe açısı saldırganın en az 1.85 m boyunda ve sağ elini kullandığını göstermektedir. (Tarık Güner ile tam uyumlu).',
      clueConnectionIds: ['clue_duct_tape']
    },
    {
      id: 'rec_insurance_policy',
      category: 'banka',
      categoryLabel: 'Mali & Sigorta Poliçe Raporu',
      title: 'Boğaziçi Mavisi Elmas Sigorta ve MASAK Dosyası',
      searchKeywords: ['sigorta', 'bogazici mavisi', 'vedat altinbasak', 'masak'],
      summary: 'Elmasın soygun tarihinden tam 6 gün önce fahiş bedelle sigortalandığı tespit edildi.',
      content: 
        'SİGORTA BİLGİ MERKEZİ KAYDI:\n' +
        'Altınbaşak Kuyumculuk son 3 ayda 12 milyon TL kredi temerrüdüne düşmüş, soygun öncesinde elmas için Londra merkezli şirketten 8 milyon Dolarlık hırsızlık poliçesi yaptırmıştır.',
      clueConnectionIds: ['clue_diamond_loupe']
    }
  ],
  motives: [
    {
      id: 'motive_insurance_fraud',
      label: 'Sigorta Vurgunu ve 8 Milyon Dolar Tazminat',
      isCorrect: true,
      description: 'Dükkan sahibi Vedat ve şef Tarık\'ın iflastan kurtulmak için kurguladığı organize sigorta dolandırıcılığı ve soygun.'
    },
    {
      id: 'motive_art_collector',
      label: 'Tarihi Elması Yurt Dışına Kaçırma İhtirası',
      isCorrect: false,
      description: 'Vartan Usta\'nın tek başına elması koleksiyonculara satma isteği.'
    },
    {
      id: 'motive_personal_feud',
      label: 'Bekçi ile Eski Husumet',
      isCorrect: false,
      description: 'Bekçi Rıza\'ya duyulan kişisel kin.'
    }
  ],
  weapons: [
    {
      id: 'weapon_heavy_crowbar',
      label: 'Çelik Levye ile Kafaya Darbe (Künt Travma)',
      isCorrect: true,
      description: 'Bekçi Rıza\'yı bayıltıp komaya sokan 60 cm\'lik ağır çelik levye darbesi.'
    },
    {
      id: 'weapon_oxy_torch',
      label: 'Oksijen Torcu ile Yakma',
      isCorrect: false,
      description: 'Torç sadece kasayı delmek için kullanılmıştır.'
    },
    {
      id: 'weapon_strangle_wire',
      label: 'Çelik Tel ile Boğma',
      isCorrect: false,
      description: 'Olay yerinde boğma teline rastlanmamıştır.'
    }
  ],
  variations: [
    {
      variantId: 'v3_var_security_chief',
      variantLabel: 'Gerçek 1: Güvenlik Şefinin İhaneti ve Soygun (Klasik)',
      culpritId: 'suspect_tarik',
      weaponId: 'weapon_heavy_crowbar',
      motiveId: 'motive_insurance_fraud',
      keyEvidenceClueIds: ['clue_thermal_balaclava', 'clue_climbing_rope', 'clue_diamond_loupe'],
      keyLabResultIds: ['clue_thermal_balaclava', 'clue_diamond_loupe'],
      keyArchiveIds: ['rec_forensic_bekci', 'rec_insurance_policy'],
      conclusionSuccess:
        'TEBRİKLER DEDEKTİFLER! KAPALIÇARŞI SOYGUNU ÇÖZÜLDÜ!\n\n' +
        'Kriminal Analist maskeden alınan DNA ile Tarık Güner\'i eşleştirdi. ' +
        'Saha Dedektifinin Tahtakale atölyesine yaptığı baskında Boğaziçi Mavisi elmas ele geçirildi ve Tarık suçunu itiraf etti!',
      conclusionPartial: 'Soyguncular yakalandı ancak azmettirici veya silah eksik sunuldu.',
      conclusionFailure: 'Yanlış kişi suçlandı, elmas yurt dışına kaçırıldı.'
    },
    {
      variantId: 'v3_var_master_locksmith',
      variantLabel: 'Gerçek 2: Usta Çilingirin Tek Başına İntikamı (Alternatif Gerçek)',
      culpritId: 'suspect_vartan',
      weaponId: 'weapon_heavy_crowbar',
      motiveId: 'motive_art_collector',
      keyEvidenceClueIds: ['clue_melted_slag', 'clue_duct_tape', 'clue_torch_nozzle'],
      keyLabResultIds: ['clue_duct_tape', 'clue_torch_nozzle'],
      keyArchiveIds: ['rec_forensic_bekci'],
      overrideSuspectConfessions: {
        suspect_vartan: {
          confessionText: 'Ben yaptım! O elması 40 yıl önce ben işlemiştim! Benim hakkımdı! Bekçiyi de ben vurdum!',
          breakingPoint: 60
        }
      },
      conclusionSuccess:
        'TEBRİKLER DEDEKTİFLER! VAKA KUSURSUZ ÇÖZÜLDÜ!\n\n' +
        'Banttaki DNA ve çatıdaki özel torç ucu Vartan Usta\'nın tek başına hareket ettiğini kanıtladı!',
      conclusionPartial: 'Katil doğru bulundu ancak kanıt zinciri eksik kaldı.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_tarik',
  correctWeaponId: 'weapon_heavy_crowbar',
  correctMotiveId: 'motive_insurance_fraud',
  conclusionSuccess:
    'TEBRİKLER DEDEKTİFLER! KAPALIÇARŞI SOYGUNU ÇÖZÜLDÜ!\n\n' +
    'Kriminal Analist maskeden alınan DNA ile Tarık Güner\'i eşleştirdi. ' +
    'Saha Dedektifinin Tahtakale atölyesine yaptığı baskında Boğaziçi Mavisi elmas ele geçirildi ve Tarık suçunu itiraf etti!',
  conclusionPartial: 'Soyguncular yakalandı ancak azmettirici veya silah eksik sunuldu.',
  conclusionFailure: 'Yanlış kişi suçlandı, elmas yurt dışına kaçırıldı.'
};
