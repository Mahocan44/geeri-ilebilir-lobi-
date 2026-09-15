import { CaseScenario } from '../../types/karanlikMasaTypes';

export const CASE_2_BOGAZICI_YALISI: CaseScenario = {
  id: 'vaka_2_bogazici_yalisi',
  caseNumber: 2,
  title: 'Vaka 2: Boğaziçi Yalısında Sessiz Zehir',
  subtitle: 'Yeniköy Sahilinde Miras Kavgası ve Soğuk Çorba',
  difficulty: 'easy',
  category: 'blackmail_poison',
  estimatedMinutes: 18,
  briefing:
    'İstanbul Emniyeti Cinayet Büro Amirliği. Dün akşam saat 20:30\'da Yeniköy sahilindeki tarihi Kaptanoğlu Yalısı\'nda armatör Haluk Kaptanoğlu aile yemeği sırasında aniden yığılarak can verdi. ' +
    'Masada servis edilen özel mantar çorbası, kurbanın kalp ilaçları ve aile fertlerinin miras çekişmeleri ilk şüphe odaklarıdır. ' +
    'Saha Dedektifi mutfak, yemek salonu ve kurbanın çalışma odasında delil arayacak; Kriminal Analist ise toksikoloji, farmakoloji ve banka hesap hareketlerini inceleyecektir.',
  incidentTime: 'Dün Akşam, 20:15 - 20:45',
  incidentLocation: 'Kaptanoğlu Yalısı, Köybaşı Caddesi No: 88, Yeniköy / İstanbul',
  victim: {
    name: 'Haluk Kaptanoğlu',
    age: 68,
    occupation: 'Uluslararası Armatör & Denizcilik Şirketler Grubu Yönetim Kurulu Başkanı',
    causeOfDeath: 'Akut kardiyak arrest (Kalp glikozidi zehirlenmesi şüphesi)',
    foundCondition: 'Yemek masasının başındaki koltuğunda geriye kaykılmış halde, önünde yarısı içilmiş mantar çorbası kasesi.',
    background: 'Denizcilik sektörünün önde gelen isimlerinden biri. Son zamanlarda ikinci eşiyle boşanma aşamasında olduğu ve şirket yönetimini büyük oğlundan almayı planladığı biliniyor.'
  },
  locations: [
    {
      id: 'loc_dining_room',
      name: 'Büyük Yemek Salonu & Masası',
      description: 'Gümüş servis takımları, kristal kadehler ve masanın ortasında duran porselen çorba tenceresi. Masada 4 kişilik servis açılmış.',
      clueIds: ['clue_soup_bowl', 'clue_water_glass']
    },
    {
      id: 'loc_mansion_kitchen',
      name: 'Yalı Mutfağı & Kiler',
      description: 'Profesyonel şef tezgahı, baharat dolapları ve organik ürünlerin saklandığı soğuk kiler. Çöp kutusunda atılmış taze bitki yaprakları var.',
      clueIds: ['clue_herb_residue', 'clue_spice_jar']
    },
    {
      id: 'loc_study_room',
      name: 'Haluk Bey\'in Çalışma Odası',
      description: 'Boğaz manzaralı geniş çalışma odası, kilitli çekmeceli meşe masa ve duvardaki gemi maketleri. Masada açık reçeteler ve avukat dosyası var.',
      clueIds: ['clue_heart_medicine', 'clue_divorce_settlement']
    },
    {
      id: 'loc_wine_cellar',
      name: 'Tarihi Şarap Mahzeni',
      description: 'Yalının zemin katındaki nemli taş mahzen. Kriminal Analist kilerdeki gizli geçit kodunu çözdüğünde açılabilir.',
      clueIds: ['clue_vintage_wine', 'clue_secret_safe_box'],
      isLocked: true,
      unlockConditionText: 'Analistin Merkez Arşivden yalı mimari planlarını taraması veya aşçının ifadesiyle mahzen kapı anahtarının bulunması gerekir.'
    }
  ],
  clues: [
    {
      id: 'clue_soup_bowl',
      name: 'Yarım İçilmiş Yabani Mantar Çorbası',
      shortDescription: 'Maktulün önündeki porselen çorba kasesi ve gümüş kaşık.',
      detailedDescription: 'Haluk Bey\'in tabağında kalan trüf ve yabani mantar çorbası kalıntısı. Kasede tuhaf yeşilimsi mikro lifler yüzüyor.',
      locationId: 'loc_dining_room',
      searchActionName: 'Çorba kasesinden ve kaşıktan steril şırıngayla sıvı numunesi al',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Sıvı Kromatografisi: Çorba yağ fazını ve bitkisel alkaloidleri ayrıştır.',
          actionLabel: 'Kromatografi Cihazını Çalıştır'
        },
        {
          stepNumber: 2,
          instruction: 'Kütle Spektrometresi: Toksik molekül yapısını tara.',
          actionLabel: 'Toksin Eşleştirmesini Başlat'
        }
      ],
      labAnalysisReport: 'TOKSİKOLOJİ RAPORU: Çorbada yüksek yoğunlukta \'Digitoxin\' (Yüksük Otu / Digitalis purpurea) glikozidi tespit edildi! Kurbanın kullandığı kalp ilacının etken maddesiyle aynı ancak öldürücü dozda (15 kat fazla) saf bitki özütü olarak karıştırılmış.',
      unlocksDialogueIds: ['dial_chef_soup', 'dial_wife_poison'],
      unlocksArchiveKeywords: ['digitalis', 'yuksek doz zehirlenme', 'kalp glikozidi']
    },
    {
      id: 'clue_water_glass',
      name: 'Kristal Su Kadehi & Dudak İzi',
      shortDescription: 'Maktulün sağ yanında duran, kenarında ruj izi olan su kadehi.',
      detailedDescription: 'Haluk Bey\'in bardağına temas etmiş hafif kırmızı renkli ruj lekesi ve parmak izleri.',
      locationId: 'loc_dining_room',
      searchActionName: 'Kadehteki ruj izini pamuklu çubukla topla ve parmak izi tara',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'glass_clink',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kozmetik Spektroskopisi & Parmak İzi: Ruj kimyası ile şüpheli eşleştirmesi.',
          actionLabel: 'Spektrometre Taramasını Yap'
        }
      ],
      labAnalysisReport: 'ADLİ İNCELEME: Bardaktaki parmak izleri maktule ve ikinci eşi Şebnem Kaptanoğlu\'na ait. Ruj lekesi Şebnem Hanım\'ın çantadaki Fransız marka rujuyla birebir eşleşti.',
      unlocksDialogueIds: ['dial_wife_glass']
    },
    {
      id: 'clue_herb_residue',
      name: 'Çöp Kutusundaki Ezilmiş Bitki Yaprakları',
      shortDescription: 'Mutfak çöpüne atılmış, havanda dövülmüş taze mor çiçek yaprakları.',
      detailedDescription: 'Mutfak lavabosunun altındaki çöpte peçeteye sarılı ezilmiş mor çiçekli yabani yüksük otu yaprakları ve tohumları.',
      locationId: 'loc_mansion_kitchen',
      searchActionName: 'Çöpteki ezilmiş bitki parçalarını cımbızla alıp delil poşetine koy',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Botanik DNA & Morfoloji Analizi: Bitkinin türünü ve kökenini saptayın.',
          actionLabel: 'Botanik Veritabanında Tara'
        }
      ],
      labAnalysisReport: 'BOTANİK ADLİ RAPOR: Yapraklar yalının arka serasında yetiştirilen \'Digitalis purpurea\' (Mor Yüksük Otu). Ezilerek suyu çıkarılmış ve çorbaya ilave edilmiş.',
      unlocksDialogueIds: ['dial_chef_herbs', 'dial_son_greenhouse']
    },
    {
      id: 'clue_spice_jar',
      name: 'Etiketsiz Özel Baharat Kavanozu',
      shortDescription: 'Kilerde en üst rafta saklanmış yeşil tozlu cam kavanoz.',
      detailedDescription: 'Kurutulup öğütülmüş kekik süsü verilmiş ancak kokusuz toksik bitki tozu.',
      locationId: 'loc_mansion_kitchen',
      searchActionName: 'Kavanozu delil çantasına al ve toz numunesi topla',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kimyasal Reaktif Testi: Tozun içeriğini analiz et.',
          actionLabel: 'Reaktif Testi Uygula'
        }
      ],
      labAnalysisReport: 'LABORATUVAR RAPORU: Kavanozdaki toz kurutulmuş yüksük otu yaprağı. Kavanozun kapağında aşçı Mehmet Usta\'nın ve Şebnem Hanım\'ın latent parmak izleri tespit edildi.',
      unlocksDialogueIds: ['dial_chef_jar']
    },
    {
      id: 'clue_heart_medicine',
      name: 'Reçeteli Kalp İlacı Kutusu & Dozaj Çizelgesi',
      shortDescription: 'Haluk Bey\'in masasında duran Digoksin 0.25mg tabletleri.',
      detailedDescription: 'Kurbanın günlük alması gereken 1 tablet yerine kutudan son 3 günde 12 tabletin eksildiği belirlenen ilaç kutusu.',
      locationId: 'loc_study_room',
      searchActionName: 'İlaç kutusunu ve reçete kağıdını delil torbasına yerleştir',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Eczane Barkod & Doz Sayımı: İlacın temin ve tüketim hızını karşılaştır.',
          actionLabel: 'İlaç Takip Sistemini Tara'
        }
      ],
      labAnalysisReport: 'FARMAKOLOJİ RAPORU: Kurbanın ilaç kutusundaki kapsüllerin içi boşaltılıp yerlerine zararsız nişasta tozu konmuş; gerçek etken maddeler ise biriktirilip konsantre hale getirilmiş!',
      unlocksDialogueIds: ['dial_son_medicine', 'dial_wife_medicine'],
      unlocksArchiveKeywords: ['haluk kaptanoglu recete', 'eczane kayitlari']
    },
    {
      id: 'clue_divorce_settlement',
      name: 'Yırtılmış Boşanma Protokolü & Miras Sözleşmesi',
      shortDescription: 'Çalışma masası çöpünde bulunan, Şebnem Hanım\'a tek kuruş bırakmayan taslak.',
      detailedDescription: 'Haluk Bey\'in avukatına hazırlattığı, Şebnem Kaptanoğlu\'na sadakatsizlik sebebiyle sıfır tazminat ve mirastan men maddesi içeren protokol.',
      locationId: 'loc_study_room',
      searchActionName: 'Yırtık kağıt parçalarını topla ve adli belge masasında birleştir',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Belge Birleştirme & Mürekkep İncelemesi: Protokol tarih ve imzalarını doğrula.',
          actionLabel: 'Belgeyi Birleştir ve Tara'
        }
      ],
      labAnalysisReport: 'BELGE RAPORU: Protokol dün sabah düzenlenmiş ve pazartesi günü mahkemeye sunulmak üzere imzalanmış. Şebnem Hanım bu evrak yürürlüğe girmeden önce Haluk Bey ölürse yasal mirasın %50\'sini alacaktı.',
      unlocksDialogueIds: ['dial_wife_divorce'],
      unlocksArchiveKeywords: ['sebnem kaptanoglu bosanma', 'miras payi']
    },
    {
      id: 'clue_vintage_wine',
      name: 'Mahzendeki Özel Şişelenmiş Zehirli Likör',
      shortDescription: 'Şarap mahzeninde arkaya gizlenmiş, üzerinde \'Ş.K.\' yazılı etiketli şişe.',
      detailedDescription: 'Ev yapımı likör şişesi. İçinde saf yüksük otu konsantresi ve badem likörü karışımı var.',
      locationId: 'loc_wine_cellar',
      searchActionName: 'Gizli raftaki mühürlü likör şişesini al',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'glass_clink',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kimyasal Damıtma Analizi: Sıvının alkol ve toksin derecesini hesapla.',
          actionLabel: 'Damıtma Analizini Başlat'
        }
      ],
      labAnalysisReport: 'ANALİZ RAPORU: Şişe %98 saflıkta konsantre kardiyotoksin içeriyor. Şişe üzerindeki el izleri doğrudan Şebnem Kaptanoğlu ile eşleşti.',
      unlocksDialogueIds: ['dial_wife_wine']
    },
    {
      id: 'clue_secret_safe_box',
      name: 'Mahzendeki İflas ve Kaçak Fon Belgeleri',
      shortDescription: 'Büyük oğul Sinan Kaptanoğlu\'nun sahte navlun faturaları.',
      detailedDescription: 'Şirketten 3 milyon dolar buharlaştıran ve gemileri gizlice satan Sinan\'ın suç itirafı içeren borç senetleri.',
      locationId: 'loc_wine_cellar',
      searchActionName: 'Mahzen kasasındaki muhasebe klasörlerini al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Mali Denetim & Dijital İmza Eşleme: Senetlerdeki imzaları tara.',
          actionLabel: 'Mali Taramayı Gerçekleştir'
        }
      ],
      labAnalysisReport: 'MALİ ANALİZ RAPORU: Sinan Kaptanoğlu şirketi iflasa sürüklemiş ve babası bunu dün akşam öğrenmiş. Dün gece Sinan\'ı şirketten tamamen kovacağı bir ihtarname hazırlamış.',
      unlocksDialogueIds: ['dial_son_embezzlement']
    }
  ],
  suspects: [
    {
      id: 'suspect_sinan',
      name: 'Sinan Kaptanoğlu',
      title: 'Maktulün Büyük Oğlu & Şirket Genel Müdürü',
      age: 41,
      relationToVictim: 'Haluk Bey\'in ilk evliliğinden olan tek oğlu ve şirket yöneticisi.',
      bio: 'Babasının otoritesi altında ezilmiş, kumarda ve kripto piyasalarında şirket sermayesini batırmış, babasından sürekli azar işiten bir iş insanı. Babasını devre dışı bırakıp şirketin tek varisi olmakla suçlanıyor.',
      initialAlibi: 'Yemekte babamla şirket hakkında tartıştık, sonra sinirlenip bahçeye hava almaya çıktım. Döndüğümde babam kendinden geçmişti.',
      psychologicalTraits: 'Hırslı, babasına öfkeli ancak zehirlemekten çok iflasını örtbas etmeye çalışan panik halinde bir karakter.',
      initialStress: 40,
      breakingPoint: 75,
      confessionText: 'Yemin ederim ben zehirlemedim! Evet şirket parasını batırdım, babam beni evlatlıktan ve şirketten atacaktı. ' +
        'Onunla tartıştım ama Şebnem\'in serada bitkileri kaynattığını kendi gözlerimle gördüm!',
      dialogueOptions: [
        {
          id: 'dial_son_alibi',
          label: 'Yemek masasından ayrıldığınız 15 dakika boyunca tam olarak nerede ne yapıyordunuz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Rıhtımda sigara içiyordum. Korumalar ve yalı güvenlik kameraları beni rıhtımda görmüş olmalı.'
        },
        {
          id: 'dial_son_medicine',
          label: 'Babanızın kalp ilaçlarının içindeki kapsüllerin boşaltıldığı tespit edildi.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_heart_medicine',
          response: 'İlaçları Şebnem verirdi ona! Babamın sağlık takibini üvey annem yapıyordu, benim ilaçlarla ne işim olur!'
        },
        {
          id: 'dial_son_embezzlement',
          label: 'Mahzende şirketten 3 milyon dolar buharlaştırdığınızı belgeleyen gizli klasörler bulundu.',
          tone: 'factual',
          stressDelta: 25,
          requiresClueId: 'clue_secret_safe_box',
          response: 'O parayı geri ödeyecektim! Bir yatırım battı sadece. Babamı öldürsem bile vasiyet bana kalmayacaktı ki!'
        },
        {
          id: 'dial_son_greenhouse',
          label: 'Seradaki zehirli otların yolunduğu saatte seranın etrafında görüldünüz.',
          tone: 'pressure',
          stressDelta: 15,
          requiresClueId: 'clue_herb_residue',
          response: 'Oradaydım çünkü Şebnem\'i takip ediyordum! Gece yarısı elinde makasla seraya girip çiçekleri kesiyordu!'
        }
      ]
    },
    {
      id: 'suspect_mehmet',
      name: 'Mehmet Usta',
      title: 'Yalının 15 Yıllık Özel Şefi',
      age: 56,
      relationToVictim: 'Kaptanoğlu ailesinin tüm yemeklerini hazırlayan sadık aşçısı.',
      bio: 'Mesleğine aşık, geleneksel lezzetler sunan, Haluk Bey\'in katı yemek disiplininden korkan usta bir aşçı.',
      initialAlibi: 'Bütün akşam mutfakta yemekleri pişirdim. Çorbayı tencereden servis edip hizmetçiye verdim, salona hiç geçmedim.',
      psychologicalTraits: 'Korkak, meslek onurunu korumaya çalışan, çorbada zehir çıkmasıyla şoka girmiş bir çalışan.',
      initialStress: 45,
      breakingPoint: 70,
      confessionText: 'Ben kimseyi zehirlemedim komiserim! Şebnem Hanım akşam üzeri mutfağa girdi, "Haluk Bey\'in kalbine iyi gelen organik Fransız baharatı getirdim" diyerek kavanozu çorbaya bizzat kendisi boşalttı! Engel olamadım!',
      dialogueOptions: [
        {
          id: 'dial_chef_soup',
          label: 'Çorbayı hazırlarken içine hangi malzemeleri koydunuz?',
          tone: 'empathy',
          stressDelta: -10,
          response: 'Sadece taze kültür mantarı, krema ve tereyağı koydum komiserim. Zehirli bir şeyi asla mutfağıma sokmam!'
        },
        {
          id: 'dial_chef_herbs',
          label: 'Çöp kutusunda ezilmiş yabani yüksük otu yaprakları bulundu.',
          tone: 'pressure',
          stressDelta: 15,
          requiresClueId: 'clue_herb_residue',
          response: 'O çöpleri ben atmadım! Şebnem Hanım akşam 18:00 gibi elinde bir bez torbayla kileri düzenlemeye gelmişti.'
        },
        {
          id: 'dial_chef_jar',
          label: 'Kilerde bulunan toksik toz kavanozunda sizin de parmak iziniz var!',
          tone: 'factual',
          stressDelta: 20,
          requiresClueId: 'clue_spice_jar',
          response: 'Şebnem Hanım o kavanozu bana uzatıp "Bunu en üst rafa kaldır Mehmet Usta" dedi. Sadece rafa koydum, yemin ederim!'
        }
      ]
    },
    {
      id: 'suspect_sebnem',
      name: 'Şebnem Kaptanoğlu',
      title: 'Maktulün İkinci Eşi (Eski Model & Cemiyet Hayatı)',
      age: 39,
      relationToVictim: 'Haluk Bey ile 4 yıldır evli. Son 6 aydır şiddetli geçimsizlik yaşıyorlardı.',
      bio: 'Lüks yaşama düşkün, cemiyet dergilerinin kapağında yer alan, kocasının baskısından ve boşanma durumunda beş parasız kalmaktan korkan bir kadın.',
      initialAlibi: 'Yemek boyunca masadaydım. Çorbayı ben de tattım ama bir şey hissetmedim. Eşim fenalaşınca hemen 112\'yi aradım.',
      psychologicalTraits: 'Dışarıdan son derece mağdur ve üzgün görünen, ancak köşeye sıkıştığında kibirli ve saldırgan bir savunmaya geçen kişilik.',
      initialStress: 30,
      breakingPoint: 80,
      confessionText: 'Evet ben yaptım! O zalim adam beni sokağa atacaktı! 4 yılımı verdim ona, gençliğimi çaldı! Hazırladığı boşanma sözleşmesiyle bana tek kuruş vermeyecekti. ' +
        'Bahçedeki yüksük otunun suyunu çıkarıp çorbasına damlattım. Zaten kalbi hastaydı, herkes eceliyle öldü sanacaktı!',
      dialogueOptions: [
        {
          id: 'dial_wife_alibi',
          label: 'Eşiniz fenalaşmadan hemen önce masada neler konuşuldu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Sadece şirketten ve denizcilik işlerinden bahsediyordu. Her zamanki gibi gergindi, kalbini tuttu ve sandalyeye yığıldı.'
        },
        {
          id: 'dial_wife_poison',
          label: 'Haluk Bey\'in çorbasında ölümcül dozda bahçenizde yetişen Mor Yüksük Otu zehri bulundu.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_soup_bowl',
          response: 'Yüksük otu mu? Bahçede ne yetiştiğini ben nereden bileyim! Çorbayı aşçı pişirdi, ona sorun!'
        },
        {
          id: 'dial_wife_glass',
          label: 'Haluk Bey\'in bardağında sizin ruj iziniz ve zehir temas izi bulundu.',
          tone: 'factual',
          stressDelta: 15,
          requiresClueId: 'clue_water_glass',
          response: 'Eşim su istediğinde bardağı ben uzattım, dudak izi bu yüzden bulaşmış olabilir!'
        },
        {
          id: 'dial_wife_divorce',
          label: 'Çalışma odasında sizi beş parasız bırakan imzalı boşanma protokolü bulundu. Cinayet için çok güçlü bir sebep!',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_divorce_settlement',
          response: 'O protokol... O öfkeyle yazılmış bir şeydi! Barışacaktık, beni seviyordu!'
        },
        {
          id: 'dial_wife_wine',
          label: 'Mahzendeki saf toksin şişesinde doğrudan sizin parmak izleriniz tespit edildi!',
          tone: 'bluff',
          stressDelta: 30,
          requiresClueId: 'clue_vintage_wine',
          response: 'Yalan söylüyorsunuz... O şişeye dokunmadım... Mahzene Sinan da iniyordu!'
        }
      ]
    },
    {
      id: 'suspect_aylin_hemsire',
      name: 'Aylin Çetin',
      title: 'Haluk Bey\'in Özel Yatılı Hemşiresi',
      age: 33,
      relationToVictim: 'Haluk Kaptanoğlu\'nun tansiyon ve kalp ilaçlarını takip eden hemşire.',
      bio: 'Yalıda yatılı kalan, Haluk Bey\'in sağlık durumunu ve ilaç saatlerini en iyi bilen, Şebnem Hanım\'ın kilerdeki şüpheli hareketlerine şahit olan sağlık personeli.',
      initialAlibi: 'Akşam yemek saatinde üst kattaki ecza dolabını düzenliyordu.',
      psychologicalTraits: 'Dikkatli, profesyonel, Haluk Bey\'in son günlerde aniden kötüleşmesinden şüphelenen bir tanık.',
      initialStress: 20,
      breakingPoint: 80,
      confessionText: 'Haluk Bey bana kalbinin son iki gündür çok hızlı çarptığını söyledi. Şebnem Hanım\'ın ona dışarıdan getirdiği özel çay ve çorbaları içirmesinden şüpheleniyordum!',
      dialogueOptions: [
        {
          id: 'dial_aylin_meds',
          label: 'Haluk Bey\'in düzenli kalp ilaçlarında bir değişiklik oldu mu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Hayır, reçeteli ilaçları normaldi. Zehir tamamen yemeklerine sonradan katılmış olmalı.'
        },
        {
          id: 'dial_aylin_observation',
          label: 'Şebnem Hanım\'ın kilerde veya serada olağandışı bir davranışını gördünüz mü?',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Dün ikindi vakti serada eldivenle yaprak topluyordu. Ne yaptığını sorduğumda cilt maskesi için olduğunu söyledi.'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_autopsy_haluk',
      category: 'otopsi_on_rapor',
      categoryLabel: 'Adli Tıp Otopsi Raporu',
      title: 'Maktul Haluk Kaptanoğlu Toksikoloji ve Kalp Raporu',
      searchKeywords: ['otopsi', 'haluk kaptanoglu', 'toksikoloji', 'digitoxin', 'zehirlenme'],
      summary: 'Kurbanın kanında 45 ng/mL seviyesinde ölümcül Digitalis glikozidi saptandı.',
      content: 
        'ADLİ TIP KURUMU OTOPSİ RAPORU:\n' +
        'Maktul Haluk Kaptanoğlu\'nun ölüm sebebi: Akut Digitalis İntoksikasyonuna bağlı Ventriküler Fibrilasyon.\n' +
        'Kurbanın midesindeki çorba kalıntıları ve kan serumu incelemesinde zehrin yemekten yaklaşık 15-25 dakika sonra kalbi durdurduğu tespit edilmiştir. Dış travma veya boğulma izi yoktur.',
      clueConnectionIds: ['clue_soup_bowl']
    },
    {
      id: 'rec_cctv_mansion',
      category: 'kamera_kaydi',
      categoryLabel: 'Yalı Güvenlik Kamerası Kayıtları',
      title: 'Köybaşı Caddesi ve Yalı Giriş-Çıkış Zaman Çizelgesi',
      searchKeywords: ['kamera', 'guvenlik', 'sebnem kaptanoglu', 'sinan kaptanoglu', 'giris cikis'],
      summary: 'Saat 18:15\'te Şebnem Hanım\'ın seradan mutfağa geçiş yaptığı kameralara yansıdı.',
      content: 
        'GÜVENLİK KAMERASI İNCELEME DÖKÜMÜ:\n' +
        '- 18:12: Şebnem Kaptanoğlu seradan elinde bahçe makasıyla çıkıp mutfak kapısından içeri giriyor.\n' +
        '- 20:00: Aile akşam yemeğine oturuyor.\n' +
        '- 20:22: Sinan Kaptanoğlu masadan kalkıp rıhtıma doğru yürüyor ve telefonla hararetli şekilde konuşuyor.\n' +
        '- 20:34: Hizmetçi salondan panikle fırlayıp 112\'yi arıyor.',
      clueConnectionIds: ['clue_herb_residue', 'clue_soup_bowl']
    },
    {
      id: 'rec_bank_sebnem',
      category: 'banka',
      categoryLabel: 'Mali Suçlar MASAK Raporu',
      title: 'Şebnem Kaptanoğlu Gizli Hesap ve Borç İncelemesi',
      searchKeywords: ['masak', 'banka', 'sebnem kaptanoglu', 'borc', 'kredi'],
      summary: 'Şebnem Hanım\'ın İsviçre\'de 1.8 milyon Frank kumar ve lüks tüketim borcu olduğu belirlendi.',
      content: 
        'MALİ SUÇLAR ARAŞTIRMA KURULU:\n' +
        'Şebnem Kaptanoğlu adına Zürih ve Monte Carlo\'daki lüks kumarhane işletmelerinden 1.8 milyon Frank icra takibi başlatıldığı, Haluk Kaptanoğlu\'nun bu borçları ödemeyi kesin bir dille reddettiği tespit edilmiştir.',
      clueConnectionIds: ['clue_divorce_settlement']
    }
  ],
  motives: [
    {
      id: 'motive_divorce_inheritance',
      label: 'Boşanma Öncesi 50 Milyon Dolarlık Miras İhtirası',
      isCorrect: true,
      description: 'Şebnem Kaptanoğlu\'nun kendisini beş parasız bırakacak boşanma protokolü mahkemeye sunulmadan önce mirasa konma planı.'
    },
    {
      id: 'motive_embezzlement_coverup',
      label: 'Şirket İflasını ve Vurgunu Gizleme',
      isCorrect: false,
      description: 'Sinan Kaptanoğlu\'nun zimmetine geçirdiği 3 milyon doların hesabını vermekten kaçınması.'
    },
    {
      id: 'motive_labor_revenge',
      label: '15 Yıllık Aşçının Hakaret İntikamı',
      isCorrect: false,
      description: 'Mehmet Usta\'nın yediği fırçalardan dolayı duyduğu husumet.'
    }
  ],
  weapons: [
    {
      id: 'weapon_digitalis_soup',
      label: 'Yüksük Otu (Digitalis Purpurea) Zehirli Mantar Çorbası',
      isCorrect: true,
      description: 'Maktulün kalp yetmezliğini tetikleyerek dakikalar içinde kalbini durduran konsantre kardiyotoksin.'
    },
    {
      id: 'weapon_concentrated_arsenic',
      label: 'Konsantre Arsenik',
      isCorrect: false,
      description: 'Olay yerinde arsenik bulgusuna rastlanmamıştır.'
    },
    {
      id: 'weapon_cyanide_water',
      label: 'Siyanürlü Su Kadehi',
      isCorrect: false,
      description: 'Kadehteki su temiz çıkmıştır.'
    }
  ],
  variations: [
    {
      variantId: 'v2_var_sebnem_greed',
      variantLabel: 'Gerçek 1: İkinci Eşin Zehirli Miras Tuzağı (Klasik)',
      culpritId: 'suspect_sebnem',
      weaponId: 'weapon_digitalis_soup',
      motiveId: 'motive_divorce_inheritance',
      keyEvidenceClueIds: ['clue_soup_bowl', 'clue_divorce_settlement', 'clue_vintage_wine'],
      keyLabResultIds: ['clue_soup_bowl', 'clue_vintage_wine'],
      keyArchiveIds: ['rec_autopsy_haluk', 'rec_cctv_mansion'],
      conclusionSuccess:
        'TEBRİKLER DEDEKTİFLER! BOĞAZİÇİ YALISI CİNAYETİ KUSURSUZ ÇÖZÜLDÜ!\n\n' +
        'Kriminal Analist çorbadaki Digitalis zehrini ve mahzendeki şişedeki parmak izini eşleştirdi. ' +
        'Saha Dedektifinin köşeye sıkıştırdığı Şebnem Kaptanoğlu, kendisini mirastan men edecek boşanma protokolünü engellemek için kocasını zehirlediğini itiraf etti!',
      conclusionPartial: 'Katil doğru tespit edildi ancak cinayet aleti veya motifi eksik sunuldu.',
      conclusionFailure: 'Yanlış kişi itham edildi. Şebnem Kaptanoğlu mirası alarak yurt dışına kaçtı.'
    },
    {
      variantId: 'v2_var_sinan_parricide',
      variantLabel: 'Gerçek 2: İflas Eden Oğlun Baba Katli (Alternatif Gerçek)',
      culpritId: 'suspect_sinan',
      weaponId: 'weapon_digitalis_soup',
      motiveId: 'motive_embezzlement_coverup',
      keyEvidenceClueIds: ['clue_heart_medicine', 'clue_secret_safe_box', 'clue_soup_bowl'],
      keyLabResultIds: ['clue_heart_medicine', 'clue_soup_bowl'],
      keyArchiveIds: ['rec_autopsy_haluk', 'rec_cctv_mansion'],
      overrideSuspectConfessions: {
        suspect_sinan: {
          confessionText: 'Tamam teslim oluyorum! Babam beni rezil edecekti, hapse attıracaktı! Kendi babam beni savcılığa verecekti! İlaçlarını kaynatıp çorbasına ben kattım!',
          breakingPoint: 65
        }
      },
      conclusionSuccess:
        'TEBRİKLER DEDEKTİFLER! VAKA KUSURSUZ ÇÖZÜLDÜ!\n\n' +
        'Boşaltılmış ilaç kapsülleri ve mahzende bulunan zimmet evrakları sayesinde Sinan Kaptanoğlu\'nun babasını şirketi kurtarmak için zehirlediği kanıtlandı!',
      conclusionPartial: 'Katil tespit edildi fakat delil zinciri eksik kaldı.',
      conclusionFailure: 'Masum kişi suçlandı. Gerçek katil şirketin başına geçti.'
    }
  ],
  correctCulpritId: 'suspect_sebnem',
  correctWeaponId: 'weapon_digitalis_soup',
  correctMotiveId: 'motive_divorce_inheritance',
  conclusionSuccess:
    'TEBRİKLER DEDEKTİFLER! BOĞAZİÇİ YALISI CİNAYETİ KUSURSUZ ÇÖZÜLDÜ!\n\n' +
    'Kriminal Analist çorbadaki Digitalis zehrini ve mahzendeki şişedeki parmak izini eşleştirdi. ' +
    'Saha Dedektifinin köşeye sıkıştırdığı Şebnem Kaptanoğlu, kendisini mirastan men edecek boşanma protokolünü engellemek için kocasını zehirlediğini itiraf etti!',
  conclusionPartial: 'Katil doğru tespit edildi ancak cinayet aleti veya motifi eksik sunuldu.',
  conclusionFailure: 'Yanlış kişi itham edildi. Şebnem Kaptanoğlu mirası alarak yurt dışına kaçtı.'
};
