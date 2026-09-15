import { CaseScenario } from '../../types/karanlikMasaTypes';

export const CASE_5_LEVENT_PLAZA: CaseScenario = {
  id: 'vaka_5_levent_plaza',
  caseNumber: 5,
  title: 'Vaka 5: Levent Plazada Siber Sabotaj',
  subtitle: '32. Kat Sunucu Odasında Fidye ve Zehirli Gaz',
  difficulty: 'easy',
  category: 'cyber_crime',
  estimatedMinutes: 22,
  briefing:
    'İstanbul Emniyeti Siber Suçlarla Mücadele ve Cinayet Büro Amirliği. Dün gece saat 22:00\'de Levent\'teki GlobalFinans Plaza\'nın 32. katındaki ana sunucu odasında ' +
    'Baş Sistem Mimarı Emre Aksoy baygın bulunmuş, tüm bankacılık veri tabanını kilitleyen 10 milyon dolarlık fidye virüsü devreye girmiştir. ' +
    'Odaya giren yangın söndürme sistemine zehirli gaz basıldığı anlaşılmıştır. ' +
    'Saha Dedektifi sunucu odası, yangın tüpleri ve USB izlerini toplarken; Kriminal Analist sunucu güvenlik duvarı logları, RFID turnike kayıtları ve zararlı yazılım kaynak kodunu deşifre edecektir.',
  incidentTime: 'Dün Gece, 21:30 - 22:15',
  incidentLocation: 'GlobalFinans Tower, Büyükdere Caddesi Kat: 32, Levent / İstanbul',
  victim: {
    name: 'Emre Aksoy',
    age: 38,
    occupation: 'Baş Sistem Mimarı ve Siber Güvenlik Direktörü',
    causeOfDeath: 'Halon gazı ve kloroform zehirlenmesine bağlı asfiksi (Yoğun bakımda)',
    foundCondition: 'Sunucu kabinlerinin arkasında yerde baygın, yanında yere düşmüş laptop ve takılı bir USB bellek.',
    background: 'Finans merkezinin en kıdemli mühendislerinden biri, şirketin güvenlik açıklarını kapatmakla görevliydi.'
  },
  locations: [
    {
      id: 'loc_server_room',
      name: 'Kat 32 Ana Sunucu Odası (Data Center)',
      description: 'Mavi LED ışıklı, soğutmalı cam kabinler. Yerde kurbanın açık laptopu ve konsola takılmış modifiye bir Rubber Ducky USB bellek.',
      clueIds: ['clue_rubber_ducky', 'clue_halon_valve']
    },
    {
      id: 'loc_it_breakroom',
      name: 'Yazılım Ekibi Dinlenme Odası',
      description: 'Kahve makineleri, atılmış enerji içeceği kutuları ve kilitli dolaplar. Çöp kutusunda kimyasal kloroform şişesi var.',
      clueIds: ['clue_chloroform_bottle', 'clue_rfid_card']
    },
    {
      id: 'loc_plaza_roof',
      name: 'Plaza Çatısı ve Havalandırma Santrali',
      description: 'Helikopter pistinin yanındaki dev klima santrali. Gaz tüplerinin havalandırma kanalına bağlandığı bir düzenek bulunuyor.',
      clueIds: ['clue_gas_canister', 'clue_burner_router']
    },
    {
      id: 'loc_cto_penthouse',
      name: 'Teknoloji Direktörü (CTO) VIP Ofisi',
      description: 'Lüks cam ofis. Analist ağ trafiğini ve kripto cüzdan transferlerini çözdüğünde açılır.',
      clueIds: ['clue_crypto_hardware_wallet', 'clue_termination_notice'],
      isLocked: true,
      unlockConditionText: 'Analistin Merkez Siber Arşivden zararlı yazılımın komuta-kontrol IP adresini CTO\'nun özel ağıyla eşleştirmesi gerekir.'
    }
  ],
  clues: [
    {
      id: 'clue_rubber_ducky',
      name: 'Modifiye Rubber Ducky USB Saldırı Belleği',
      shortDescription: 'Sunucu konsoluna takılı, klavye saldırısı emüle eden özel siyah USB.',
      detailedDescription: 'Saniyede binlerce satır şifre çözücü komut enjekte eden donanım. Çipinde saldırganın el lehim imzası var.',
      locationId: 'loc_server_room',
      searchActionName: 'USB belleği antistatik cımbızla sunucu portundan çıkar',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Hexadecimal Kod Dökümü: Bellekteki payload kodunu ve derleyici imzasını çıkar.',
          actionLabel: 'Siber Tersine Mühendisliği Başlat'
        },
        {
          stepNumber: 2,
          instruction: 'GitHub ve Depo Eşleştirmesi: Zararlı scriptin yazıldığı yerel bilgisayarı saptayın.',
          actionLabel: 'Kod İmzasını Tara'
        }
      ],
      labAnalysisReport: 'SİBER ANALİZ RAPORU: Zararlı yazılım Kıdemli Sistem Yöneticisi Barış Kaan\'ın kişisel ThinkPad bilgisayarında derlenmiş! Kodun içinde "PROJE-INTIKAM-2026" imzası mevcut.',
      unlocksDialogueIds: ['dial_baris_usb', 'dial_baris_code'],
      unlocksArchiveKeywords: ['rubber ducky', 'baris kaan', 'siber sabotaj']
    },
    {
      id: 'clue_halon_valve',
      name: 'Manipüle Edilmiş Yangın Söndürme Valfi',
      shortDescription: 'Odadaki oksijeni kesip kloroform basacak şekilde modifiye edilen elektronik valf.',
      detailedDescription: 'Üzerindeki mikroskobik parmak izleri ve tornavida çizikleri valfin içeriden manuel ayarlandığını gösteriyor.',
      locationId: 'loc_server_room',
      searchActionName: 'Valf kontrol panelini tozla ve parmak izi tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'AFIS Parmak İzi Taraması: Valf ayar vidasındaki izleri şirket veri tabanıyla karşılaştır.',
          actionLabel: 'Parmak İzi Taramasını Yap'
        }
      ],
      labAnalysisReport: 'ADLİ İNCELEME: Valfte Barış Kaan ve Güvenlik Müdürü Serhat Taş\'ın ortak parmak izleri tespit edildi.',
      unlocksDialogueIds: ['dial_baris_valve', 'dial_serhat_valve']
    },
    {
      id: 'clue_chloroform_bottle',
      name: 'Tıbbi Kloroform Şişesi ve Pamuk',
      shortDescription: 'Mutfak çöpünde peçeteye sarılı anestezik kimyasal şişe.',
      detailedDescription: 'Kurbanın arkadan bayıltılmasında kullanılan kimyasal. Şişe üzerindeki eczane barkodu silinmeye çalışılmış.',
      locationId: 'loc_it_breakroom',
      searchActionName: 'Şişeyi ve pamuğu delil torbasına koy',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Toksikoloji Spektroskopisi: Kloroform saflığını kurbanın kan örneğiyle eşleştir.',
          actionLabel: 'Spektrometre Analizini Çalıştır'
        }
      ],
      labAnalysisReport: 'KİMYASAL RAPOR: Kurbandan alınan kan örneğindeki anestezik bileşen bu şişeyle %100 uyuşuyor. Şişede Barış Kaan\'ın deri döküntüsü saptandı.',
      unlocksDialogueIds: ['dial_baris_chloroform']
    },
    {
      id: 'clue_rfid_card',
      name: 'Klonlanmış RFID Turnike Geçiş Kartı',
      shortDescription: 'Dinlenme odasındaki koltuk arasına düşmüş sahte beyaz manyetik kart.',
      detailedDescription: '32. kat sunucu odası yetkisi olmayan bir kartın manyetik çipine başka bir kart kopyalanmış.',
      locationId: 'loc_it_breakroom',
      searchActionName: 'Kartı RFID okuyucu torbasına yerleştir',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'RFID KartUID Analizi: Klonlanan kartın orijinal sahibini ve kopyalanma anını çıkar.',
          actionLabel: 'RFID Kartı Analiz Et'
        }
      ],
      labAnalysisReport: 'BİLİŞİM RAPORU: Kart Barış Kaan\'a ait, ancak çipine Güvenlik Müdürü Serhat\'ın master geçiş kodu Proxmark cihazı kullanılarak kopyalanmış!',
      unlocksDialogueIds: ['dial_serhat_card', 'dial_baris_rfid']
    },
    {
      id: 'clue_gas_canister',
      name: 'Çatıdaki Karbonmonoksit & Gaz Düzeneği',
      shortDescription: 'Havalandırma emiş menfezine bağlanmış zaman ayarlı solenoid gaz tüpü.',
      detailedDescription: 'Sunucu odasına yönlendirilen özel hava kanalına gaz salan düzenek.',
      locationId: 'loc_plaza_roof',
      searchActionName: 'Zamanlayıcı devresini ve tüpü dikkatlice sök',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Elektronik Kart Mikroskopisi: Zamanlayıcı mikrodenetleyici kodunu oku.',
          actionLabel: 'Mikrodenetleyici Kodunu Oku'
        }
      ],
      labAnalysisReport: 'ELEKTRONİK RAPOR: Arduino tabanlı zamanlayıcı gece saat 21:45\'te gazı salacak şekilde programlanmış. Cihazın Wi-Fi MAC adresi Barış Kaan\'ın cep telefonuyla eşleşti.',
      unlocksDialogueIds: ['dial_baris_arduino']
    },
    {
      id: 'clue_burner_router',
      name: 'Gizli 5G Taşınabilir Router ve Anten',
      shortDescription: 'Çatı parapetinin arkasına gizlenmiş, veri transferi yapan siyah modem.',
      detailedDescription: 'Fidye virüsünün şifreleme anahtarını Dark Web sunucularına aktaran anonim modem.',
      locationId: 'loc_plaza_roof',
      searchActionName: 'Modemi ve SIM kartı adli bilişim kutusuna al',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'IP ve Veri Akışı İzleme: Şifreleme anahtarının gönderildiği sunucuyu tespit et.',
          actionLabel: 'Ağ Trafiğini Çöz'
        }
      ],
      labAnalysisReport: 'SİBER GÜVENLİK RAPORU: Modem üzerinden çalınan 500.000 müşteri finansal verisi Rusya merkezli bir anonim sunucuya aktarılmış. Fidye adresi olarak 150 Bitcoin talep ediliyor.',
      unlocksLocationIds: ['loc_cto_penthouse'],
      unlocksDialogueIds: ['dial_cto_ransomware']
    },
    {
      id: 'clue_crypto_hardware_wallet',
      name: 'Ledger Kripto Donanım Cüzdanı',
      shortDescription: 'CTO ofisindeki kilitli kasada bulunan kripto soğuk cüzdan.',
      detailedDescription: 'İçinde 2 milyon dolar değerinde Monero gizlilik coini transfer kaydı olan cüzdan.',
      locationId: 'loc_cto_penthouse',
      searchActionName: 'Soğuk cüzdanı kasadan al',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Blokzincir Adli Analizi: Fonların kaynağını ve sahibini takip et.',
          actionLabel: 'Blokzincir Takibini Başlat'
        }
      ],
      labAnalysisReport: 'BLOKZİNCİR RAPORU: Cüzdan Barış Kaan adına kayıtlı! CTO Berk Bey\'in hesabından Barış\'a 2 hafta önce "Özel Güvenlik Testi" adı altında aktarılan fonlar tespit edildi.',
      unlocksDialogueIds: ['dial_baris_wallet', 'dial_cto_wallet']
    },
    {
      id: 'clue_termination_notice',
      name: 'Tazminatsız İşten Çıkarma Tebligatı',
      shortDescription: 'Emre Aksoy tarafından imzalanmış, Barış Kaan\'ın kovulma belgesi.',
      detailedDescription: 'Pazartesi günü Barış Kaan\'ın güvenlik ihlalleri sebebiyle şirketten kovulacağını bildiren resmi evrak.',
      locationId: 'loc_cto_penthouse',
      searchActionName: 'Masanın üzerindeki dosyayı al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Tarih ve İmza Doğrulaması: Belgenin ne zaman hazırlandığını tespit et.',
          actionLabel: 'Evrak Taramasını Yap'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Kurban Emre Aksoy, Barış\'ın şirket verilerini Dark Web\'e sattığını kanıtlamış ve onu kovdurmak için dün gece son raporu imzalamıştı. Barış bunu öğrenip Emre\'yi susturmak istedi.',
      unlocksDialogueIds: ['dial_baris_motive_confront']
    }
  ],
  suspects: [
    {
      id: 'suspect_berk',
      name: 'Berk Yalçın',
      title: 'GlobalFinans Teknoloji Direktörü (CTO)',
      age: 44,
      relationToVictim: 'Emre ve Barış\'ın bağlı olduğu en üst düzey yönetici.',
      bio: 'Şirket hisselerini düşürmemek için fidye olayını örtbas etmeye çalışan, prestij meraklısı bir üst düzey yönetici.',
      initialAlibi: 'Gece Swissotel\'de yabancı yatırımcılarla akşam yemeğindeydim.',
      psychologicalTraits: 'Şirket itibarını her şeyin üstünde tutan, hukuki skandallardan kaçınmaya çalışan bürokratik bir zihin.',
      initialStress: 25,
      breakingPoint: 90,
      confessionText: 'Fidye virüsünden haberim yoktu! Sadece hisse değerimiz düşmesin diye polise haber vermeden fidyeyi ödemeyi düşündüm ama Emre\'yi ben bayıltmadım!',
      dialogueOptions: [
        {
          id: 'dial_cto_ransomware',
          label: 'Sunucudaki fidye virüsünü neden polise bildirmek yerine örtbas etmeye çalıştınız?',
          tone: 'factual',
          stressDelta: 15,
          response: 'Borsada şirketimiz 2 milyar dolar değer kaybederdi! Önce durumu anlamak istedim!'
        },
        {
          id: 'dial_cto_wallet',
          label: 'Ofisinizdeki Ledger cüzdandan Barış\'a şüpheli kripto para transferleri yapılmış.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_crypto_hardware_wallet',
          response: 'O para sızma testi primiydi! Yasal bir ödemeydi!'
        }
      ]
    },
    {
      id: 'suspect_serhat',
      name: 'Serhat Taş',
      title: 'Plaza Güvenlik Müdürü & Eski Polis',
      age: 47,
      relationToVictim: 'Bina fiziki ve kartlı geçiş güvenliğinden sorumlu müdür.',
      bio: 'Disiplinli, güvenlik zaafiyetlerinden nefret eden ancak kart kopyalama konusunda bilgisiz bir güvenlik amiri.',
      initialAlibi: 'Bütün gece güvenlik merkezinde kameraların başındaydım.',
      psychologicalTraits: 'Sert, işine bağlı, kartının klonlandığını öğrenince çılgına dönen bir yönetici.',
      initialStress: 35,
      breakingPoint: 85,
      confessionText: 'Ben kimseye zarar vermedim! Barış geçen hafta kartımı "turnike yetkisi güncelliyorum" diyerek almıştı. Beni kullanmış o velet!',
      dialogueOptions: [
        {
          id: 'dial_serhat_card',
          label: 'Sunucu odasına giriş yapılan master kartın çipinde sizin yetki kodunuz çıktı.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_rfid_card',
          response: 'Kartım cebimdeydi! Ama Barış geçen gün sistem güncellemesi için benden kartımı 10 dakikalığına istemişti!'
        }
      ]
    },
    {
      id: 'suspect_baris',
      name: 'Barış Kaan',
      title: 'Kıdemli Sistem & Ağ Yöneticisi',
      age: 32,
      relationToVictim: 'Kurban Emre Aksoy\'un doğrudan emrinde çalışan yazılımcı.',
      bio: 'Dahi seviyesinde hacker yetenekleri olan, ancak kumar ve kripto kaldıraçlı işlemlerinde milyonlar kaybetmiş agresif bir mühendis.',
      initialAlibi: 'Gece 21:00\'de mesaiyi bitirip Kadıköy\'deki evime gittim. Evde bilgisayar oyunu oynuyordum.',
      psychologicalTraits: 'Kibirli, sistemin açıklarını kendisinden başka kimsenin çözemeyeceğini düşünen, loglar karşısında çöken bir narsist.',
      initialStress: 30,
      breakingPoint: 80,
      confessionText: 'Evet ben yaptım! O aptal Emre beni kovduracaktı! Benim yazdığım kodlarla milyar dolarlık banka ayakta duruyor, ama o beni hırsızlıkla suçlayıp sokağa atacaktı! ' +
        'Sunucuya USB\'yi taktım, arkasından kloroform koklattım. Gazı da sistemi dondurmak için açtım! 10 milyon doları alıp Singapur\'a kaçacaktım!',
      dialogueOptions: [
        {
          id: 'dial_baris_alibi',
          label: 'Dün gece 21:30\'da evde olduğunuzu log kayıtlarıyla ispatlayabilir misiniz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evdeki IP adresimden Steam ve Discord\'a bağlıydım. İstediğiniz gibi kontrol edin!'
        },
        {
          id: 'dial_baris_usb',
          label: 'Sunucuya takılı Rubber Ducky saldırı donanımında sizin özel kaynak kodunuz ve derleyici imzanız çıktı!',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_rubber_ducky',
          response: 'O kodlar açık kaynak projemdi, birisi GitHub\'dan indirip kullanmış olabilir!'
        },
        {
          id: 'dial_baris_chloroform',
          label: 'Mutfaktaki kloroform şişesinde sizin parmak iziniz ve kurbanın saç teli bulundu!',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_chloroform_bottle',
          response: 'Kloroform mu? Ben kimyager miyim! Bana komplo kuruluyor!'
        },
        {
          id: 'dial_baris_motive_confront',
          label: 'Emre Bey\'in sizi şirketten tazminatsız kovmak ve savcılığa vermek için hazırladığı raporu ele geçirdik!',
          tone: 'bluff',
          stressDelta: 30,
          requiresClueId: 'clue_termination_notice',
          response: 'O rapor yalandı! Emre beni kıskanıyordu! Benim emeğimi çalacaktı!'
        }
      ]
    },
    {
      id: 'suspect_derya_ik',
      name: 'Derya Yücel',
      title: 'İnsan Kaynakları & İç Denetim Direktörü',
      age: 39,
      relationToVictim: 'Emre Aksoy ile birlikte şirket içi veri sızıntısı soruşturmasını yürüten yönetici.',
      bio: 'Şirket disiplin kurulunu yöneten, Barış Kaan\'ın kovulma evraklarını hazırlayan ve Emre\'nin bulduğu kanıtları dosyalayan İK direktörü.',
      initialAlibi: 'Olay gecesi evinde online İK toplantı tutanaklarını hazırlıyordu.',
      psychologicalTraits: 'Titiz, kurumsal kurallara bağlı, Barış\'ın tehditkar tavırlarını önceden raporlamış bir yönetici.',
      initialStress: 20,
      breakingPoint: 85,
      confessionText: 'Emre Bey bana Barış\'ın Dark Web\'e müşteri verisi sattığını kanıtlayan logları getirmişti. Pazartesi sabahı kovacaktık!',
      dialogueOptions: [
        {
          id: 'dial_derya_investigation',
          label: 'Barış Kaan hakkındaki iç soruşturmanın detayları nelerdi?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Emre Bey onun tüm yetkilerini kısıtlamıştı. Barış bunu öğrenince koridorda Emre Bey\'in üzerine yürüyüp tehdit etti.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_cyber_forensic_log',
      category: 'siber_log',
      categoryLabel: 'Siber Suçlar Güvenlik Duvarı Logu',
      title: 'Kat 32 Sunucu Odası SIEM Güvenlik Logları',
      searchKeywords: ['siber log', 'siem', 'baris kaan', 'rubber ducky', 'fidye'],
      summary: '21:42\'de konsoldan manuel giriş yapılmış ve fidye yazılımı tetiklenmiştir.',
      content: 
        'GLOBALFINANS SIEM EVENT LOGS:\n' +
        '- 21:38: RFID Card UID: #9941 (Serhat Taş Klon) ile sunucu kapısı açıldı.\n' +
        '- 21:42: USB HID Aygıtı (Rubber Ducky) konsola bağlandı.\n' +
        '- 21:44: Halon Gaz Valfi manuel tetiklendi (Oksijen %8\'e düştü).\n' +
        '- 21:46: 5G Router üzerinden 500 GB veri transferi başlatıldı.',
      clueConnectionIds: ['clue_rubber_ducky', 'clue_halon_valve']
    },
    {
      id: 'rec_hospital_emre',
      category: 'otopsi_on_rapor',
      categoryLabel: 'Hastane Yoğun Bakım Raporu',
      title: 'Emre Aksoy Toksikoloji ve Asfiksi Raporu',
      searchKeywords: ['emre aksoy', 'hastane', 'kloroform', 'halon gazi'],
      summary: 'Kurbanın solunum yollarında kloroform ve yoğun halon gazı kalıntısı tespit edildi.',
      content: 
        'MASLAK ACIBADEM HASTANESİ ADLİ RAPOR:\n' +
        'Kurban Emre Aksoy arkadan kloroformlu bezle bayıltılmış, ardından sunucu odasındaki oksijensiz ortamda bırakılarak ölüme terk edilmiştir. Hızlı müdahale sayesinde hayata döndürülmüştür.',
      clueConnectionIds: ['clue_chloroform_bottle']
    }
  ],
  motives: [
    {
      id: 'motive_ransom_revenge',
      label: '10 Milyon Dolarlık Fidye Gaspı ve Kovulma İntikamı',
      isCorrect: true,
      description: 'Barış Kaan\'ın şirket verilerini satmasının ortaya çıkması üzerine hem Emre\'yi susturmak hem de 10 milyon dolar fidye alarak kaçma planı.'
    },
    {
      id: 'motive_corporate_espionage',
      label: 'Rakip Bankaya Ticari Sır Satışı',
      isCorrect: false,
      description: 'Berk Yalçın\'ın verileri rakip bankaya satması.'
    },
    {
      id: 'motive_personal_grudge',
      label: 'Ofis İçi Terfi Çekişmesi',
      isCorrect: false,
      description: 'Sıradan bir iş yeri tartışması.'
    }
  ],
  weapons: [
    {
      id: 'weapon_chloroform_gas',
      label: 'Kloroform ile Bayıltma ve Halon Gazı ile Boğma',
      isCorrect: true,
      description: 'Kurbanı arkadan kloroformla etkisiz hale getirip sunucu odasındaki halon gazıyla asfiksiye uğratma.'
    },
    {
      id: 'weapon_electric_shock',
      label: 'Sunucu Kablosu ile Yüksek Voltaj Elektrik Şoku',
      isCorrect: false,
      description: 'Elektrik çarpması bulgusuna rastlanmamıştır.'
    },
    {
      id: 'weapon_blunt_laptop',
      label: 'Laptop ile Başa Darbe',
      isCorrect: false,
      description: 'Kafada darbe izi yoktur.'
    }
  ],
  variations: [
    {
      variantId: 'v5_var_hacker_revenge',
      variantLabel: 'Gerçek 1: Yazılımcının Fidye ve İntikam Sabotajı (Klasik)',
      culpritId: 'suspect_baris',
      weaponId: 'weapon_chloroform_gas',
      motiveId: 'motive_ransom_revenge',
      keyEvidenceClueIds: ['clue_rubber_ducky', 'clue_chloroform_bottle', 'clue_termination_notice'],
      keyLabResultIds: ['clue_rubber_ducky', 'clue_chloroform_bottle'],
      keyArchiveIds: ['rec_cyber_forensic_log', 'rec_hospital_emre'],
      conclusionSuccess:
        'TEBRİKLER DEDEKTİFLER! LEVENT PLAZA SİBER SABOTAJI ÇÖZÜLDÜ!\n\n' +
        'Kriminal Analist sunucu loglarını ve modifiye USB bellek kodunu deşifre etti. ' +
        'Saha Dedektifinin kloroform şişesinde bulduğu parmak iziyle köşeye sıkışan Kıdemli Sistem Yöneticisi Barış Kaan suçunu itiraf etti ve bankacılık sistemi kurtarıldı!',
      conclusionPartial: 'Sabotajcı yakalandı ancak motivasyon veya silah eksik sunuldu.',
      conclusionFailure: 'Yanlış kişi suçlandı, fidye virüsü tüm bankayı kilitledi.'
    },
    {
      variantId: 'v5_var_security_insider',
      variantLabel: 'Gerçek 2: Güvenlik Müdürünün Şantajı (Alternatif Gerçek)',
      culpritId: 'suspect_serhat',
      weaponId: 'weapon_chloroform_gas',
      motiveId: 'motive_ransom_revenge',
      keyEvidenceClueIds: ['clue_halon_valve', 'clue_rfid_card', 'clue_chloroform_bottle'],
      keyLabResultIds: ['clue_halon_valve', 'clue_rfid_card'],
      keyArchiveIds: ['rec_cyber_forensic_log'],
      overrideSuspectConfessions: {
        suspect_serhat: {
          confessionText: 'Ben yaptım! Şirket bana hak ettiğim maaşı vermedi, ben de fidye yazılımını çalıştırdım!',
          breakingPoint: 65
        }
      },
      conclusionSuccess:
        'TEBRİKLER DEDEKTİFLER! VAKA KUSURSUZ ÇÖZÜLDÜ!\n\n' +
        'Valfteki parmak izleri ve master kart Serhat Taş\'ın bizzat eylemi gerçekleştirdiğini kanıtladı!',
      conclusionPartial: 'Fail bulundu ancak delil zinciri eksik kaldı.',
      conclusionFailure: 'Masum kişi suçlandı.'
    }
  ],
  correctCulpritId: 'suspect_baris',
  correctWeaponId: 'weapon_chloroform_gas',
  correctMotiveId: 'motive_ransom_revenge',
  conclusionSuccess:
    'TEBRİKLER DEDEKTİFLER! LEVENT PLAZA SİBER SABOTAJI ÇÖZÜLDÜ!\n\n' +
    'Kriminal Analist sunucu loglarını ve modifiye USB bellek kodunu deşifre etti. ' +
    'Saha Dedektifinin kloroform şişesinde bulduğu parmak iziyle köşeye sıkışan Kıdemli Sistem Yöneticisi Barış Kaan suçunu itiraf etti ve bankacılık sistemi kurtarıldı!',
  conclusionPartial: 'Sabotajcı yakalandı ancak motivasyon veya silah eksik sunuldu.',
  conclusionFailure: 'Yanlış kişi suçlandı, fidye virüsü tüm bankayı kilitledi.'
};
