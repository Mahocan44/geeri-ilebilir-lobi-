import { CaseScenario } from '../../types/karanlikMasaTypes';

export const CASE_1_PERA_ANTIKACISI: CaseScenario = {
  id: 'vaka_1_pera_antikacisi',
  caseNumber: 1,
  title: 'Vaka 1: Pera Antikacısında Gece Yarısı',
  subtitle: 'Galata ve İstiklal Arasındaki Karanlık Sırlar',
  difficulty: 'tutorial',
  category: 'homicide',
  estimatedMinutes: 15,
  briefing: 
    'İstanbul Emniyeti Cinayet Büro Amirliği. Dün gece saat 23:30 sularında Beyoğlu Pera Sokak\'ta bulunan 3 katlı tarihi Kalyoncu Antika dükkanında cinayet ihbarı alındı. ' +
    'Dükkanın sahibi ünlü antika uzmanı ve eksper Salih Kalyoncu, bodrumdaki çalışma masasında hareketsiz bulundu. ' +
    'Saha Dedektifi olay yerindeki ipuçlarını inceleyecek ve şüphelileri sorgulayacaktır. ' +
    'Kriminal Analist ise laboratuvarda delilleri inceleyecek, adli bilişim ve arşiv sorgularıyla kritik sırları açığa çıkaracaktır.',
  incidentTime: 'Dün Gece, 23:15 - 23:45',
  incidentLocation: 'Pera Kalyoncu Antika Pasajı No: 14, Beyoğlu / İstanbul',
  victim: {
    name: 'Salih Kalyoncu',
    age: 64,
    occupation: 'Antika Eksperi, Koleksiyoncu ve Müzayede Danışmanı',
    causeOfDeath: 'Kafaya sert cisimle künt travma ve öncesinde zehirlenme şüphesi',
    foundCondition: 'Çalışma masasında sandalyede yığılmış vaziyette, masada devrilmiş bir porselen çay bardağı ve yerde bronz büst.',
    background: 'İstanbul antika çevrelerinde sözü geçen, ancak son aylarda sahte Bizans altınları ve kaçak eser iddialarıyla başı dertte olan bir tüccar.'
  },
  locations: [
    {
      id: 'loc_office',
      name: 'Salih Bey\'in Çalışma Ofisi & Masası',
      description: 'Ahşap oymalı geniş çalışma masası, devrilmiş çay tepsisi, kırık cam parçaları ve masanın arkasındaki kütüphane rafı. Oda hala taze demlenmiş ıhlamur ve acı badem kokuyor.',
      clueIds: ['clue_broken_glass', 'clue_bronze_bust']
    },
    {
      id: 'loc_workshop',
      name: 'Bodrum Restorasyon Atölyesi',
      description: 'Eski eserlerin onarıldığı kimyasal solüsyonlar, parlatma zımparaları ve antika saatlerle dolu karanlık atölye. Masanın üzerinde açık bırakılmış bir hesap defteri göze çarpıyor.',
      clueIds: ['clue_torn_ledger', 'clue_chemical_dropper']
    },
    {
      id: 'loc_backyard',
      name: 'Arka Çıkış ve Yangın Merdiveni',
      description: 'Dükkanın arka sokağa açılan dar demir kapısı. Yağmur sonrası nemli zemin ve aceleyle kaçarken düşürülmüş olabilecek kişisel eşyalar var.',
      clueIds: ['clue_muddy_boot', 'clue_encrypted_phone']
    },
    {
      id: 'loc_secret_vault',
      name: 'Gizli Çelik Kasa Odası',
      description: 'Tablonun arkasına gizlenmiş 6 haneli şifreli kasa. Analist arşivden kasa kodunu çözdüğünde veya şüpheli itiraf ettiğinde açılabilir.',
      clueIds: ['clue_fake_coins', 'clue_secret_will'],
      isLocked: true,
      unlockConditionText: 'Analistin Merkez Arşivden Salih Bey\'in özel kasa şifresini bulması veya restorasyon ustasının şifreyi itiraf etmesi gereklidir.'
    }
  ],
  clues: [
    {
      id: 'clue_broken_glass',
      name: 'Kırık Porselen Çay Bardağı',
      shortDescription: 'Masanın üzerinde devrilmiş, dibinde acı badem kokulu sıvı kalıntısı olan antika fincan.',
      detailedDescription: 'Salih Bey\'in çalışma masasında devrilmiş porselen fincan. Kenarında dudak izi ve dibinde kahverengi tortulu bir sıvı kalmış. Ağır bir acı badem kokusu yayıyor.',
      locationId: 'loc_office',
      searchActionName: 'Çalışma masasındaki devrilmiş çay fincanını dikkatlice steril delil poşetine al',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'glass_clink',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kromatografi Cihazını Hazırla: Fincan tortusundan 0.5 ml numune al ve çözücüyle karıştır.',
          actionLabel: 'Numuneyi Spektrometreye Yükle'
        },
        {
          stepNumber: 2,
          instruction: 'Toksik Spektrum Taraması: Zehir molekül bağlarını ayrıştır.',
          actionLabel: 'Spektrum Analizini Çalıştır'
        }
      ],
      labAnalysisReport: 'TOKSİKOLOJİ RAPORU: Fincandaki sıvıda ölümcül dozda \'Akonitin\' (Kurtboğan Otu Ekstraktı) tespit edildi. Kurban bayılmadan hemen önce bu zehri içmiş. Zehir kalp ritmini dakikalar içinde durduracak güçte.',
      unlocksDialogueIds: ['dial_derya_poison', 'dial_kemal_tea'],
      unlocksArchiveKeywords: ['akonitin', 'zehir temini', 'ecza kayitlari']
    },
    {
      id: 'clue_bronze_bust',
      name: 'Kan Lekeli Bronz Kadın Büstü',
      shortDescription: 'Yerde bulunan, tabanında saç teli ve kan izi olan 4.5 kiloluk antika büst.',
      detailedDescription: 'Kurbanın başının hemen yanında duran 4.5 kg ağırlığında bronz heykelcik. Tabanında kurbana ait saç telleri ve kabza kısmında kısmi bir eldiven/yüzük sürtünme izi var.',
      locationId: 'loc_office',
      searchActionName: 'Yerdeki bronz büstü lazer parmak izi ışığıyla tara ve delil çantasına koy',
      labAnalysisType: 'fingerprint',
      labRequired: true,
      soundCue: 'metal_thud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Siyanoakrilat Buhar Odası: Büst yüzeyindeki gizli parmak ve sürtünme izlerini görünür kıl.',
          actionLabel: 'Buhar Odasını Başlat'
        },
        {
          stepNumber: 2,
          instruction: 'AFIS Veritabanı Eşleştirmesi: Elde edilen izleri emniyet veri tabanında karşılaştır.',
          actionLabel: 'AFIS Parmak İzi Taramasını Başlat'
        }
      ],
      labAnalysisReport: 'BALİSTİK & PARMAK İZİ RAPORU: Büstün tabanında kurbanın kafa tası kemik dokusu ve kanı tespit edildi. Sap kısmında Avukat Derya Sungur\'un taktığı özel tasarım zümrüt yüzüğün metalik sürtünme izi ve mikroskobik deri döküntüsü eşleşti!',
      unlocksDialogueIds: ['dial_derya_bust'],
      unlocksArchiveKeywords: ['derya sungur', 'cinayet aleti', 'adli kayit']
    },
    {
      id: 'clue_torn_ledger',
      name: 'Yırtık Hesap Defteri Sayfası',
      shortDescription: 'Atölye masasında bulunan, üzeri karalanmış 500.000 Euro\'luk borç ve sahte sikke notları.',
      detailedDescription: 'Salih Kalyoncu\'nun el yazısıyla tutulmuş gizli defter. \'D.S. ile sahte vasiyet anlaşması - 500k EUR tahsilat\' ve \'Kemal\'e atölye hissesini devretme\' maddeleri yazılı.',
      locationId: 'loc_workshop',
      searchActionName: 'Restorasyon masasındaki açık defterin yırtık sayfasını topla',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kızılötesi Işık İncelemesi: Karalanmış ve silinmiş satırların altındaki orijinal mürekkep katmanını ayrıştır.',
          actionLabel: 'Kızılötesi Tarayıcıyı Çalıştır'
        }
      ],
      labAnalysisReport: 'GRAFOLOJİ RAPORU: Defterdeki silinmiş kısımda: "Derya sahte vasiyeti hazırladı. Payımı vermezse onu baroya şikayet edeceğim. Saat 23:00\'te buraya gelecek." yazısı deşifre edildi.',
      unlocksDialogueIds: ['dial_derya_ledger', 'dial_kemal_ledger'],
      unlocksArchiveKeywords: ['derya sungur baro', 'sahte vasiyet']
    },
    {
      id: 'clue_chemical_dropper',
      name: 'Eritici Kimyasal Damlalığı',
      shortDescription: 'Zehirli akonitin kalıntısı taşıyan cam damlalık.',
      detailedDescription: 'Atölye tezgahında vernik şişelerinin arasına gizlenmiş cam damlalık. İçinde renksiz ama keskin kokulu bir sıvı var.',
      locationId: 'loc_workshop',
      searchActionName: 'Vernik şişelerinin arkasındaki gizli damlalığı cımbızla al',
      labAnalysisType: 'toxicology',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kimyasal Reaktif Testi: Damlalıktaki sıvıyı laboratuvar reaktifi ile karıştır.',
          actionLabel: 'Reaktif Testini Başlat'
        }
      ],
      labAnalysisReport: 'KİMYASAL ANALİZ: Damlalık içindeki kalıntı çay fincanındaki Akonitin zehriyle %100 aynı biyokimyasal bileşime sahip. Üzerinde atölye ustası Kemal Demirci\'nin eldiven pudrası izi mevcut.',
      unlocksDialogueIds: ['dial_kemal_dropper']
    },
    {
      id: 'clue_muddy_boot',
      name: 'Çamurlu Ayakkabı İzi & Kumaş Parçası',
      shortDescription: 'Yangın merdiveni korkuluğuna takılmış ipek fular parçası ve 38 numara topuklu ayakkabı izi.',
      detailedDescription: 'Arka sokaktaki çamurda 38 numara sivri topuklu ayakkabı izi ve demir parmaklığa takılmış bordo renkli lüks İtalyan ipeği fular parçası.',
      locationId: 'loc_backyard',
      searchActionName: 'Çamur kalıbını alçıyla dök ve demirdeki ipek kumaş lifini topla',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'camera_shutter',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Kumaş Lif Mikroskopisi: İpek dokuyu ve boya kodunu analiz et.',
          actionLabel: 'Lif Spektrumunu Tara'
        }
      ],
      labAnalysisReport: 'LİF & İZ ANALİZİ: Kumaş lifleri Avukat Derya Sungur\'un dün gece giydiği Milano marka bordo fularla tam uyuşuyor. Topuklu ayakkabı izi de Derya Hanım\'ın ayak ölçüleriyle örtüşüyor.',
      unlocksDialogueIds: ['dial_derya_scarf']
    },
    {
      id: 'clue_encrypted_phone',
      name: 'Şifreli Akıllı Telefon',
      shortDescription: 'Arka kapıda düşürülmüş, kilitli akıllı telefon.',
      detailedDescription: 'Arka bahçedeki çöp kutusunun yanına atılmış, kurbanın ve şüphelilerin numaralarını içeren şifreli telefon.',
      locationId: 'loc_backyard',
      searchActionName: 'Islak zemindeki telefonu statik korumalı adli bilişim torbasına koy',
      labAnalysisType: 'digital',
      labRequired: true,
      soundCue: 'digital_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Brute-Force Şifre Kırma: Telefona adli bilişim yazılımıyla erişim sağla.',
          actionLabel: 'Adli Bilişim Baypasını Çalıştır'
        },
        {
          stepNumber: 2,
          instruction: 'Silinen WhatsApp ve Ses Kayıtlarını Kurtar: Çöp kutusu ve bulut yedeklerini tarat.',
          actionLabel: 'Silinen Mesajları Kurtar'
        }
      ],
      labAnalysisReport: 'ADLİ BİLİŞİM RAPORU: Saat 23:20\'de kurbana atılan mesaj: "O kasadaki belgeleri bana vermezsen bu gece son gecen olur Kalyoncu!" Gönderen: Derya Sungur. Ayrıca kasa şifresi de deşifre edildi: 409821.',
      unlocksLocationIds: ['loc_secret_vault'],
      unlocksDialogueIds: ['dial_derya_message'],
      unlocksArchiveKeywords: ['hts sinyal derya', 'tehdit mesaji']
    },
    {
      id: 'clue_fake_coins',
      name: 'Sahte Bizans Altın Sikkeleri',
      shortDescription: 'Gizli kasada bulunan profesyonelce üretilmiş 200 adet sahte sikke ve kalıplar.',
      detailedDescription: 'Kasadaki çelik kutuda duran sahte altınlar. Kalıpların Kemal Usta\'nın atölyesinde döküldüğünü gösteren üretim seri işaretleri var.',
      locationId: 'loc_secret_vault',
      searchActionName: 'Gizli kasadaki sahte sikke numunelerini ve döküm sertifikalarını al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'vault_open',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Alaşım Metalurji Testi: Sikkelerin gerçek altın oranını ölç.',
          actionLabel: 'XRF Alaşım Testini Yap'
        }
      ],
      labAnalysisReport: 'METALURJİ RAPORU: Sikkeler sahte pirinç ve kurşun kaplama. Döküm kalıpları Kemal Demirci\'nin bodrum atölyesindeki torna tezgahıyla birebir uyuşuyor.',
      unlocksDialogueIds: ['dial_kemal_coins']
    },
    {
      id: 'clue_secret_will',
      name: 'Noter Onaysız Sahte Vasiyetname Taslağı',
      shortDescription: 'Salih Kalyoncu\'nun tüm mirasını ve tarihi konağını Derya Sungur\'a bıraktığını belirten sahte belge.',
      detailedDescription: 'Salih Bey adına düzenlenmiş ancak imzası titrek ve taklit edilmiş sahte vasiyet. Altında Avukat Derya Sungur\'un kaşesi var.',
      locationId: 'loc_secret_vault',
      searchActionName: 'Kasanın en gizli bölmesindeki vasiyetname dosyasını al',
      labAnalysisType: 'document',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'İmza Sahteciliği ve Basınç Analizi: Kurbanın gerçek imza örnekleriyle karşılaştır.',
          actionLabel: 'Grafoloji İmza Analizi Yap'
        }
      ],
      labAnalysisReport: 'GRAFOLOJİ RAPORU: İmza sahte! Salih Bey\'in geçmiş noter imzalarıyla karşılaştırıldığında ışık masasında taklit edildiği ve baskı şiddetinin Derya Sungur\'un yazı karakteriyle uyuştuğu kesinleşti.',
      unlocksDialogueIds: ['dial_derya_will_confront']
    }
  ],
  suspects: [
    {
      id: 'suspect_kemal',
      name: 'Kemal Demirci',
      title: 'Restorasyon ve Döküm Ustası',
      age: 49,
      relationToVictim: '20 yıldır Salih Kalyoncu\'nun dükkanının bodrumunda antika onarımı yapan usta.',
      bio: 'Sessiz, içine kapanık, elleri kimyasal lekeler ve yanık izleriyle dolu eski bir zanaatkar. Salih Bey\'e yüklü miktarda borcu olduğu ve atölyede zehirli kimyasallarla çalıştığı biliniyor.',
      initialAlibi: 'Akşam 21:00\'de dükkanı kilitleyip Kasımpaşa\'daki kahvehaneye gittim. Gece yarısına kadar arkadaşlarımla okey oynadım.',
      psychologicalTraits: 'Vicdan azabı çeken, çabuk köşeye sıkışan, doğru yaklaşıldığında bildiği her şeyi anlatan ezik bir karakter.',
      initialStress: 45,
      breakingPoint: 75,
      confessionText: 'Beni dinleyin lütfen! Ben öldürmedim! Evet çaya o sıvıyı damlattım ama Derya Hanım bana bunun sadece Salih Bey\'i bayıltacak zararsız bir uyku ilacı olduğunu söyledi! ' +
        'Salih Bey borçlarım yüzünden beni hapse attırmakla tehdit ediyordu. Kasadaki sahte sikkeleri de Salih Bey\'in zoruyla ben döktüm!',
      dialogueOptions: [
        {
          id: 'dial_kemal_alibi',
          label: 'Dün akşam atölyeyi tam kaçta terk ettiniz ve çayı siz mi demlediniz?',
          tone: 'empathy',
          stressDelta: -10,
          response: 'Saat 21:00 gibi çıktım memur bey. Salih Bey ıhlamur istemişti, termosa koyup masasına bıraktım. Bir kötülüğüm olmadı.'
        },
        {
          id: 'dial_kemal_tea',
          label: 'Masanın üzerindeki çayda ölümcül Akonitin zehri çıktı. Çayı hazırlayan tek kişi sendin Kemal Usta!',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_broken_glass',
          response: 'Yemin ederim zehir olduğunu bilmiyordum! Derya Hanım verdi o şişeyi bana! Sadece uyuyacak, kasadan borç senetlerini alacağız dedi!'
        },
        {
          id: 'dial_kemal_dropper',
          label: 'Atölyendeki vernik şişelerinin arkasında zehir damlalığı bulundu. Üzerinde senin eldiven pudran var.',
          tone: 'factual',
          stressDelta: 25,
          requiresClueId: 'clue_chemical_dropper',
          response: 'Derya Hanım damlalığı orada saklamamı söyledi. Beni kullandı o kadın, beni mahvetti!'
        },
        {
          id: 'dial_kemal_coins',
          label: 'Gizli kasadaki sahte Bizans sikkelerinin kalıpları senin torna tezgahınla eşleşti.',
          tone: 'factual',
          stressDelta: 15,
          requiresClueId: 'clue_fake_coins',
          response: 'Salih Bey zorla yaptırdı bana o sikkeleri. Yapmazsam borcumu icraya vereceğini söyledi.'
        }
      ]
    },
    {
      id: 'suspect_murat',
      name: 'Murat Kalyoncu',
      title: 'Maktulün Yeğeni & Tek Kanuni Mirasçısı',
      age: 29,
      relationToVictim: 'Salih Kalyoncu\'nun vefat eden kardeşinin tek oğlu.',
      bio: 'Gece kulüplerinde para saçan, amcasıyla sürekli kavga eden, amcasının antika işlerini küçümseyen mirasyedi bir genç. Ağır kumar borçları yüzünden amcasını tehdit ettiği söyleniyor.',
      initialAlibi: 'Bütün gece Karaköy\'deki bir gece kulübündeydim. Kredi kartı sliplerim ve garson şahitlerim var.',
      psychologicalTraits: 'Küstah, umursamaz, amcasının ölümüne sevinmiş gibi görünen ancak cinayetle doğrudan bağı olmayan bir şüpheli.',
      initialStress: 20,
      breakingPoint: 95,
      confessionText: 'Ben kimseyi öldürmedim! Amcamdan nefret ederdim evet, ama onu öldürecek kadar aptal değilim. Avukat Derya\'nın onun etrafında sinsi sinsi dolaştığını herkes biliyordu!',
      dialogueOptions: [
        {
          id: 'dial_murat_alibi',
          label: 'Amcanızla son zamanlarda aranız nasıldı ve dün gece kendisini gördünüz mü?',
          tone: 'factual',
          stressDelta: 5,
          response: 'Bana tek kuruş vermezdi o pinti adam. Mirasını bir vakfa bırakacağını söyleyip beni tehdit ediyordu.'
        },
        {
          id: 'dial_murat_debts',
          label: 'Karaköy kulüplerindeki 800 bin TL\'lik kumar borcunuzu ödemek için amcanızdan dün zorla senet istemişsiniz.',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Evet tartıştık ama bana kapıyı gösterdi! Ben de küfredip bara döndüm, gece 02:00\'ye kadar oradaydım!'
        },
        {
          id: 'dial_murat_ledger',
          label: 'Amcanızın defterinde size verdiği borç ve sizi mirasından tamamen çıkartacağına dair not bulundu.',
          tone: 'pressure',
          stressDelta: 20,
          requiresClueId: 'clue_torn_ledger',
          response: 'O defteri Derya hazırlatmıştı! Amcamın aklına girip mirasa konmak istiyordu, kameralara bakın ben cinayet saatinde bardaydım!'
        }
      ]
    },
    {
      id: 'suspect_derya',
      name: 'Avukat Derya Sungur',
      title: 'Maktulün Hukuk Danışmanı & Vasiyet Yetkilisi',
      age: 38,
      relationToVictim: 'Salih Bey\'in son 5 yıldır tüm hukuki ve gayrimenkul işlerini yürüten vekili.',
      bio: 'Son derece hırslı, pahalı kıyafetler giyen, Pera sosyetesinde tanınan başarılı bir avukat. Son dönemde ağır lüks tüketim borçları ve baro disiplin soruşturması olduğu söyleniyor.',
      initialAlibi: 'Dün gece saat 22:00\'den sonra Nişantaşı\'ndaki evimdeydim. Salih Bey\'le sadece öğleden sonra telefonda konuştuk, dükkana hiç gitmedim.',
      psychologicalTraits: 'Soğukkanlı, kurallara hakim, hukuki terimlerle baskı kurmaya çalışan ancak deliller karşısında hızla panikleyen bir narsist.',
      initialStress: 30,
      breakingPoint: 85,
      confessionText: 'Tamam yeter! Evet oradaydım! O açgözlü ihtiyar beni tehdit etti! Sahte vasiyetten payını iki katına çıkarmak istedi, yoksa beni baroya verip meslekten attıracaktı. ' +
        'Önce çayına akonitin damlattırdım ama ölmeyip masadan kalkmaya çalışınca masadaki büstü alıp kafasına vurdum! Pişman değilim, o beni batıracaktı!',
      dialogueOptions: [
        {
          id: 'dial_derya_alibi',
          label: 'Dün gece 23:00 - 23:45 saatleri arasında tam olarak neredeydiniz?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evimdeydim dedim ya memur bey! Yalnız yaşıyorum, bir delilim yok ama dükkana gittiğimi kimse iddia edemez.'
        },
        {
          id: 'dial_derya_poison',
          label: 'Salih Bey\'in çayında ölümcül Akonitin zehri bulundu. Hukuk büronuzun bu zehirle bir ilgisi var mı?',
          tone: 'pressure',
          stressDelta: 15,
          requiresClueId: 'clue_broken_glass',
          response: 'Zehir mi?! Saçmalamayın! Ben hukukçuyum, kimyager değil! Çayı ona kimin getirdiğini atölyedeki çırağa sorun!'
        },
        {
          id: 'dial_derya_scarf',
          label: 'Yangın merdivenindeki demir korkulukta bordo ipek fularınızdan lifler ve 38 numara topuk izinizi bulduk!',
          tone: 'factual',
          stressDelta: 20,
          requiresClueId: 'clue_muddy_boot',
          response: 'O fuları... Geçen hafta dükkanda unutmuştum! Birisi beni komploya kurban etmek için bilerek oraya asmış olmalı!'
        },
        {
          id: 'dial_derya_message',
          label: 'Düşürdüğünüz telefondaki tehdit mesajını ve cinayet saatindeki HTS baz istasyonu sinyalinizi tespit ettik.',
          tone: 'pressure',
          stressDelta: 25,
          requiresClueId: 'clue_encrypted_phone',
          response: 'O telefon... Ben... Sadece konuşmak için gitmiştim. Tehdit değildi, iş ilişkisiydi!'
        },
        {
          id: 'dial_derya_bust',
          label: 'Cinayet aleti bronz büstün kabzasında parmağınızdaki zümrüt yüzüğün metalik sürtünme izi ve deri örneğiniz çıktı!',
          tone: 'pressure',
          stressDelta: 30,
          requiresClueId: 'clue_bronze_bust',
          response: 'Yalan söylüyorsunuz! Büstün üzerinde eldivenim... yani, el izim olamaz!'
        },
        {
          id: 'dial_derya_will_confront',
          label: 'Gizli kasadaki sahte vasiyetnamede maktulün imzasını taklit ettiğiniz kriminal grafoloji raporuyla tescillendi.',
          tone: 'bluff',
          stressDelta: 35,
          requiresClueId: 'clue_secret_will',
          response: 'Salih o vasiyeti kendi rızasıyla hazırlatmıştı! Beni kandırdı, beni köşeye sıkıştırdı!'
        }
      ]
    },
    {
      id: 'suspect_selma',
      name: 'Selma Aksoy',
      title: 'Antika Koleksiyoncusu & Müzayede Aracısı',
      age: 45,
      relationToVictim: 'Salih Kalyoncu\'nun müşterisi ve sahte sikkeleri fark eden koleksiyoncu.',
      bio: 'Pera\'da geniş bir antika ağı olan, Salih Bey\'in sattığı sikkelerin sahte olduğunu anlayınca dükkanı basıp parasını geri isteyen varlıklı bir koleksiyoncu.',
      initialAlibi: 'Gece Teşvikiye\'deki dairesinde antika kataloglarını inceliyordu.',
      psychologicalTraits: 'Titiz, saygın, dolandırıldığı için çok öfkeli ancak cinayetle ilgisi olmadığını net bir şekilde anlatan bir kadın.',
      initialStress: 25,
      breakingPoint: 85,
      confessionText: 'Salih bana sahte Bizans altını satmaya kalktı! Dükkana gittim, paramı geri aldım ve çıktım. Avukat kadının arkasından dükkana girdiğini gördüm!',
      dialogueOptions: [
        {
          id: 'dial_selma_coins',
          label: 'Salih Bey ile sahte sikkeler yüzünden tartıştığınız doğru mu?',
          tone: 'factual',
          stressDelta: 10,
          response: 'Evet tartıştım! Paramı aldım ve saat 22:30 gibi çıktım. Çıkarken Avukat Derya dükkana giriyordu.'
        },
        {
          id: 'dial_selma_threat',
          label: 'Görgü tanıkları dün akşam dükkandan çıkarken "Seni bu piyasada yaşatmam" diye bağırdığınızı söylüyor.',
          tone: 'pressure',
          stressDelta: 15,
          response: 'Ticari itibarını bitireceğimi söyledim, canına kastedeyim demedim! Zaten borcunu nakit ödedi, canını alacak halim yoktu!'
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'rec_forensic_prelim',
      category: 'otopsi_on_rapor',
      categoryLabel: 'Adli Tıp Ön Otopsi Raporu',
      title: 'Maktul Salih Kalyoncu Ön Otopsi Bulguları',
      searchKeywords: ['otopsi', 'salih kalyoncu', 'olum saati', 'zehirlenme', 'kunt travma'],
      content: 
        'OTOPSİ PROTOKOL NO: 2026/0412\n' +
        'Ölüm Saati: 23:25 - 23:40 arası.\n' +
        'Ölüm Sebebi: Kafa sol parietal kemikte parçalı çökme kırığı ve beyin kanaması (Bronz büst ile uyumlu). ' +
        'Midede ve kan dolaşımında yüksek oranda Akonitin alkaloidi tespit edilmiştir. Kurban kafasına darbe almadan yaklaşık 10-15 dakika önce zehirlenmiştir.',
      clueConnectionIds: ['clue_broken_glass', 'clue_bronze_bust']
    },
    {
      id: 'rec_hts_signals',
      category: 'hts_sinyal',
      categoryLabel: 'HTS & Baz İstasyonu Raporu',
      title: 'Pera Pasajı Çevresi Gece Yarısı Baz İstasyonu Dökümü',
      searchKeywords: ['hts', 'baz istasyonu', 'derya sungur', 'kemal demirci', 'murat kalyoncu'],
      content: 
        'TELEKOMÜNİKASYON BAZ RAPORU:\n' +
        '- Avukat Derya Sungur: Saat 23:14\'te Beyoğlu İstiklal Baz İstasyonuna bağlanmış, 23:42\'de Karaköy yönüne baz değiştirmiştir (Alibisi ÇÜRÜTÜLDÜ).\n' +
        '- Kemal Demirci: Saat 21:10\'da Kasımpaşa bazına geçmiş, gece boyunca hareket görülmemiştir.\n' +
        '- Murat Kalyoncu: Gece boyunca Karaköy Rıhtım baz istasyonundan sinyal vermiştir.',
      clueConnectionIds: ['clue_encrypted_phone']
    },
    {
      id: 'rec_bank_transfers',
      category: 'banka',
      categoryLabel: 'Mali Suçlar MASAK Raporu',
      title: 'Derya Sungur ve Salih Kalyoncu Hesap Hareketleri',
      searchKeywords: ['banka', 'masak', 'hesap', 'para transferi', 'derya sungur'],
      content: 
        'MASAK İNCELEME RAPORU:\n' +
        'Derya Sungur\'un hesaplarında 2.4 Milyon TL yasa dışı bahis ve lüks harcama borcu haczi bulunmaktadır. ' +
        'Son 1 ayda Salih Kalyoncu\'nun hesabından Derya Sungur\'a "Danışmanlık ve Protokol" açıklamasıyla 400.000 TL aktarılmıştır. Kurbanın bu ödemeleri durdurduğu görülmektedir.',
      clueConnectionIds: ['clue_torn_ledger']
    },
    {
      id: 'rec_lawyer_license',
      category: 'sabika',
      categoryLabel: 'Baro ve Sicil Kayıtları',
      title: 'Avukat Derya Sungur Baro Disiplin Soruşturması',
      searchKeywords: ['baro', 'disiplin', 'derya sungur', 'sahtecilik'],
      content: 
        'İSTANBUL BAROSU DİSİPLİN KURULU DOSYASI:\n' +
        'Derya Sungur hakkında 2024 yılında başka bir miras davasında "sahte vasiyet düzenleme şüphesiyle" soruşturma açılmış, delil yetersizliğinden ceza verilmemiştir.',
      clueConnectionIds: ['clue_secret_will']
    }
  ],
  motives: [
    {
      id: 'motive_blackmail_forgery',
      label: 'Sahte Vasiyetname Şantajı ve Gasp',
      isCorrect: true,
      description: 'Avukat Derya Sungur\'un düzenlediği sahte vasiyetin Salih Bey tarafından ifşa edilmesini ve baroya şikayet edilmesini engellemek.'
    },
    {
      id: 'motive_heir_greed',
      label: 'Mirasyedi Yeğenin Miras İhtirası',
      isCorrect: false,
      description: 'Murat Kalyoncu\'nun amcasının tüm servetine tek başına konma isteği.'
    },
    {
      id: 'motive_debt_despair',
      label: 'Ödenemeyen Borç Çaresizliği',
      isCorrect: false,
      description: 'Kemal Usta\'nın tefeci borçları yüzünden köşeye sıkışması.'
    },
    {
      id: 'motive_family_feud',
      label: 'Eski Bir Aile Kan Davası ve İntikam',
      isCorrect: false,
      description: 'Kemal Usta\'nın babasının atölyesini gasp eden Salih Bey\'e duyduğu 20 yıllık intikam.'
    }
  ],
  weapons: [
    {
      id: 'weapon_bronze_bust',
      label: 'Bronz Kadın Büstü (Künt Travma)',
      isCorrect: true,
      description: 'Salih Kalyoncu\'nun kafasına vurularak ölümcül beyin kanamasına yol açan 4.5 kiloluk ağır antika heykel.'
    },
    {
      id: 'weapon_poison_tea',
      label: 'Akonitin Zehirli Ihlamur Çayı',
      isCorrect: false,
      description: 'Kurbanı felç eden ve bayıltan ancak doğrudan ölümcül darbe olmayan zehir.'
    },
    {
      id: 'weapon_strangulation',
      label: 'İpek Fular ile Boğma',
      isCorrect: false,
      description: 'Olay yerinde fular bulunmuş ancak maktulün boğazında boğma izine rastlanmamıştır.'
    }
  ],
  variations: [
    {
      variantId: 'v1_var_derya_forgery',
      variantLabel: 'Gerçek 1: Avukatın Sahte Vasiyet Tuzağı (Klasik)',
      culpritId: 'suspect_derya',
      weaponId: 'weapon_bronze_bust',
      motiveId: 'motive_blackmail_forgery',
      keyEvidenceClueIds: ['clue_broken_glass', 'clue_encrypted_phone', 'clue_bronze_bust'],
      keyLabResultIds: ['clue_broken_glass', 'clue_encrypted_phone'],
      keyArchiveIds: ['rec_bank_transfers', 'rec_lawyer_license'],
      conclusionSuccess: 
        'TEBRİKLER DEDEKTİFLER! VAKA KUSURSUZ ÇÖZÜLDÜ!\n\n' +
        'Saha Dedektifi ve Kriminal Analist\'in kusursuz iş birliği sayesinde katil Avukat Derya Sungur suçunu itiraf etti! ' +
        'Kemal Demirci\'yi kandırarak zehirli çayı hazırlattığı, ardından dükkana gelip Salih Kalyoncu\'yu bronz büst ile katlettiği adli bilişim ses kaydı ve zümrüt yüzük iziyle kanıtlandı. ' +
        'İstanbul Emniyeti Cinayet Büro Amirliği üstün başarınızdan dolayı sizi tebrik eder!',
      conclusionPartial: 
        'VAKA KISMEN AYDINLATILDI.\n\n' +
        'Katil doğru tespit edildi ancak cinayet aleti veya cinayet motifi eksik/hatalı sunuldu. Şüpheli tutuklandı fakat mahkemede hafifletici sebeplerden yararlanma riski var.',
      conclusionFailure: 
        'VAKA BAŞARISIZLIKLA SONUÇLANDI (YANLIŞ İTHAM).\n\n' +
        'Yetersiz veya yanlış delillerle masum bir kişi suçlandı. Gerçek katil kaçtı ve cinayet dosyası karanlıkta kaldı. Dedektiflik bürosu idari soruşturma başlattı.'
    },
    {
      variantId: 'v1_var_kemal_revenge',
      variantLabel: 'Gerçek 2: Ustanın Zehirli İntikamı (Alternatif Gerçek)',
      culpritId: 'suspect_kemal',
      weaponId: 'weapon_bronze_bust',
      motiveId: 'motive_family_feud',
      keyEvidenceClueIds: ['clue_chemical_dropper', 'clue_torn_ledger', 'clue_broken_glass'],
      keyLabResultIds: ['clue_chemical_dropper', 'clue_torn_ledger'],
      keyArchiveIds: ['rec_forensic_prelim', 'rec_hts_signals'],
      overrideSuspectConfessions: {
        suspect_kemal: {
          confessionText: 'Tamam teslim oluyorum! 20 yılımı çaldı o adam! Babamın atölyesini hileyle elimizden almıştı. Zehri bizzat çayına damlattım, yere yığılınca da kafasına büstle vurdum!',
          breakingPoint: 65
        }
      },
      conclusionSuccess: 
        'TEBRİKLER DEDEKTİFLER! VAKA KUSURSUZ ÇÖZÜLDÜ!\n\n' +
        'Kriminal Analist atölyedeki damlalıkta kurbanın kanı ve akonitin kalıntısını eşleştirdi! Saha dedektifinin sıkıştırdığı Restoratör Kemal Demirci cinayeti babasının intikamı için işlediğini itiraf etti.',
      conclusionPartial: 'Katil doğru bulundu ancak kanıt zincirindeki eksikler nedeniyle vaka tam aydınlatılamadı.',
      conclusionFailure: 'Masum biri itham edildi. Gerçek katil delilleri yok ederek kaçtı.'
    }
  ],
  correctCulpritId: 'suspect_derya',
  correctWeaponId: 'weapon_bronze_bust',
  correctMotiveId: 'motive_blackmail_forgery',
  conclusionSuccess: 
    'TEBRİKLER DEDEKTİFLER! VAKA KUSURSUZ ÇÖZÜLDÜ!\n\n' +
    'Saha Dedektifi ve Kriminal Analist\'in kusursuz iş birliği sayesinde katil Avukat Derya Sungur suçunu itiraf etti! ' +
    'Kemal Demirci\'yi kandırarak zehirli çayı hazırlattığı, ardından dükkana gelip Salih Kalyoncu\'yu bronz büst ile katlettiği adli bilişim ses kaydı ve zümrüt yüzük iziyle kanıtlandı. ' +
    'İstanbul Emniyeti Cinayet Büro Amirliği üstün başarınızdan dolayı sizi tebrik eder!',
  conclusionPartial: 
    'VAKA KISMEN AYDINLATILDI.\n\n' +
    'Katil doğru tespit edildi ancak cinayet aleti veya cinayet motifi eksik/hatalı sunuldu. Şüpheli tutuklandı fakat mahkemede hafifletici sebeplerden yararlanma riski var.',
  conclusionFailure: 
    'VAKA BAŞARISIZLIKLA SONUÇLANDI (YANLIŞ İTHAM).\n\n' +
    'Yetersiz veya yanlış delillerle masum bir kişi suçlandı. Gerçek katil kaçtı ve cinayet dosyası karanlıkta kaldı. Dedektiflik bürosu idari soruşturma başlattı.'
};
