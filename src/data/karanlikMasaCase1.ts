import { CaseScenario } from '../types/karanlikMasaTypes';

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
      labAnalysisReport: 'BALİSTİK VE İZ İNCELEME RAPORU: Büst üzerindeki darbe açısı kurbanın arkadan ve boyu yaklaşık 1.70 - 1.80 m olan biri tarafından vurulduğunu gösteriyor. Büstün boyun kısmında zümrüt taşlı bir yüzük sürtünme çiziği tespit edildi!',
      unlocksDialogueIds: ['dial_derya_ring', 'dial_riza_bust'],
      unlocksArchiveKeywords: ['zumrut yuzuk', 'derya sungur']
    },
    {
      id: 'clue_torn_ledger',
      name: 'Yırtılmış Sayfalı Gizli Hesap Defteri',
      shortDescription: 'Restorasyon masasında duran, son sayfası yırtılmış deri kaplı kasa defteri.',
      detailedDescription: 'Salih Kalyoncu\'nun resmi olmayan kayıtları tuttuğu siyah deri defter. Dün geceye ait sayfa aceleyle koparılmış, ancak altındaki sayfada kurşun kalem baskı izleri kalmış.',
      locationId: 'loc_workshop',
      searchActionName: 'Defterin yırtılan sayfa altındaki kurşun kalem izlerini mikroskopik inceleme için al',
      labAnalysisType: 'document_forgery',
      labRequired: true,
      soundCue: 'paper_rustle',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Elektrostatik Belge İnceleme (ESDA): Sayfadaki girinti ve çıkıntıları elektrostatik tonerle belirginleştir.',
          actionLabel: 'ESDA Tarayıcısını Çalıştır'
        }
      ],
      labAnalysisReport: 'GRAFOLOJİ RAPORU: Yırtılan sayfadaki silik yazı çözüldü: "Av. Derya\'ya 3.200.000 TL sahte sikke aklama payı ödendi. Kemal\'in borç senetleri iptal edilecek. Rıza tehdit ediyor."',
      unlocksDialogueIds: ['dial_kemal_debt', 'dial_derya_blackmail', 'dial_riza_threat'],
      unlocksArchiveKeywords: ['3200000', 'sahte sikke aklama']
    },
    {
      id: 'clue_chemical_dropper',
      name: 'Atölyedeki Amber Renkli Kimyasal Damlalık',
      shortDescription: 'Restorasyon masasının çekmecesinde kimyasal çözücülerin arkasına saklanmış damlalıklı şişe.',
      detailedDescription: 'Küçük 30ml amber cam şişe. Üzerindeki etiket kazınmış. İçinde hafif yağlı, kokusuz bir sıvı artığı bulunuyor.',
      locationId: 'loc_workshop',
      searchActionName: 'Çekmecenin arkasına gizlenmiş kimyasal damlalığı delil kutusuna al',
      labAnalysisType: 'dna_blood',
      labRequired: true,
      soundCue: 'liquid_pour',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'DNA ve Toksik Ayrıştırma: Şişe boynundaki epitel doku ve sıvıyı santrifüj et.',
          actionLabel: 'Santrifüj ve DNA Ayrıştırmasını Başlat'
        }
      ],
      labAnalysisReport: 'KİMYASAL VE DNA RAPORU: Damlalıktaki sıvı fincandaki \'Akonitin\' zehri ile birebir uyuşuyor. Şişenin tıpasında Usta Kemal Demirci\'ye ait parmak izi ve epitel doku bulundu!',
      unlocksDialogueIds: ['dial_kemal_poison_confess'],
      unlocksArchiveKeywords: ['kemal demirci sabika']
    },
    {
      id: 'clue_muddy_boot',
      name: 'Yangın Merdivenindeki 43 Numara Çamur İzi',
      shortDescription: 'Arka kapı eşiğindeki taze toprak ve özel tırtıklı taban izi.',
      detailedDescription: 'Arka sokaktaki inşaat harcından bulaşmış taze killi çamur izi. Taban deseni askeri taktik bot modeline işaret ediyor.',
      locationId: 'loc_backyard',
      searchActionName: 'Çamur izinin alçı kalıbını al ve taban profilini kaydet',
      labAnalysisType: 'ballistics',
      labRequired: true,
      soundCue: 'footstep_mud',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Morfometrik Taban Eşleştirmesi: 3D taban taramasını şüpheli ayakkabı veri tabanıyla kıyasla.',
          actionLabel: 'Taban Profilini Eşleştir'
        }
      ],
      labAnalysisReport: 'AYAKKABI VE TOPRAK ANALİZİ: Taban izi \'Vibram Taktik Bot\' modeline ait. Toprak örneğinde Beyoğlu Kasımpaşa Tersane inşaatına ait özel curuf kumu bulundu. Rıza Güven\'in şoförünün ve kendisinin sıkça bulunduğu bölge!',
      unlocksDialogueIds: ['dial_riza_alibi_break'],
      unlocksArchiveKeywords: ['riza guven', 'kasimpasa hts']
    },
    {
      id: 'clue_encrypted_phone',
      name: 'Çalılıklara Atılmış Şifreli Akıllı Telefon',
      shortDescription: 'Yangın merdiveninin altındaki çalılıkta titreyen, ekranı kırık lüks telefon.',
      detailedDescription: 'Son model siyah akıllı telefon. Özel kriptolu mesajlaşma uygulaması yüklü. Dün gece 23:25\'te son kez sinyal almış.',
      locationId: 'loc_backyard',
      searchActionName: 'Şifreli telefonu güvenli Faraday kılıfına koy ve adli bilişime gönder',
      labAnalysisType: 'cyber_decrypt',
      labRequired: true,
      soundCue: 'phone_beep',
      labSteps: [
        {
          stepNumber: 1,
          instruction: 'Çip Bilişim Baypas: Ekran kilidini kırmak için adli imaj alma cihazını bağla.',
          actionLabel: 'Cellebrite Adli İmaj Al'
        },
        {
          stepNumber: 2,
          instruction: 'Kripto Mesaj Çözümleme: Silinen mesajlaşma loglarını kurtar.',
          actionLabel: 'Silinen Mesajları ve Ses Kayıtlarını Çöz'
        }
      ],
      labAnalysisReport: 'ADLİ BİLİŞİM RAPORU: Telefon kurbana ait! Dün gece 23:18\'de Avukat Derya\'dan gelen mesaj: "Ya vasiyeti ve sikke protokolünü bu gece imzalarsın ya da seni bitiririm Salih. 10 dakikaya dükkandayım." Ayrıca 23:28\'de kaydedilmiş 12 saniyelik kavga sesi kurtarıldı!',
      unlocksDialogueIds: ['dial_derya_audio_trap'],
      unlocksArchiveKeywords: ['ses kaydi derya', 'hts whatsapp derya']
    },
    {
      id: 'clue_fake_coins',
      name: 'Gizli Kasadaki Sahte Bizans Sikkeleri',
      shortDescription: 'Özel kadife kutuda saklanan, üzerine sahte patina sürülmüş 50 adet altın sikke.',
      detailedDescription: 'Kasa açıldığında bulunan sikkeler. Üzerindeki damgalar orijinal Bizans I. Justinianus dönemini taklit ediyor, fakat metal alaşımı modern pirinç-altın kaplama.',
      locationId: 'loc_secret_vault',
      searchActionName: 'Kasayı aç ve kadife kutudaki altın sikkeleri incele',
      labAnalysisType: 'toxicology',
      labRequired: false,
      labSteps: [],
      labAnalysisReport: 'METALURJİ ÖN RAPORU: Sikkeler sahte. Usta Kemal Demirci\'nin restorasyon atölyesinde bastığı ve Avukat Derya\'nın yabancı koleksiyonculara orijinal diye sattığı tespit edildi.',
      unlocksDialogueIds: ['dial_derya_fake_coins', 'dial_kemal_forgery_done'],
      unlocksArchiveKeywords: ['sahte bizans kacakcilik']
    },
    {
      id: 'clue_secret_will',
      name: 'Noter Tasdiksiz Değiştirilmiş Vasiyetname',
      shortDescription: 'Kasada bulunan, dükkanın ve tüm varlığın Avukat Derya\'ya devrini içeren yeni sözleşme.',
      detailedDescription: 'Salih Bey adına düzenlenmiş ancak imza kısmı titrek ve kan damlası bulaşmış vasiyet taslağı. Tarih: Dün gece.',
      locationId: 'loc_secret_vault',
      searchActionName: 'Kasadan kanlı vasiyetnameyi çıkar ve incele',
      labAnalysisType: 'document_forgery',
      labRequired: false,
      labSteps: [],
      labAnalysisReport: 'BELGE ÖN İNCELEMESİ: Vasiyet kurbanın rızası dışında, zorla imzalatılmak istenmiş. İmza yarım kalmış.',
      unlocksDialogueIds: ['dial_derya_will_confession']
    }
  ],
  suspects: [
    {
      id: 'suspect_kemal',
      name: 'Kemal Demirci',
      title: 'Restorasyon Ustası & Çırak',
      age: 38,
      relationToVictim: '15 yıldır kurbanın sağ kolu ve atölye sorumlusu',
      bio: 'Sessiz, içine kapanık, usta bir zanaatkar. Kumar borçları yüzünden tefecilerin kıskacında. Salih Bey\'in dükkanın devrini kendisine yapacağını umuyordu.',
      initialAlibi: 'Dün akşam 21:30\'da atölyeyi kitleyip Kasımpaşa\'daki kahvehaneye gittim. Gece 01:00\'e kadar okey oynuyordum, herkes şahidimdir.',
      psychologicalTraits: 'Baskı altında çabuk panikler, kurbanın onu kandırdığına dair derin bir öfke besliyor. Suçluluk duygusu yüksek.',
      initialStress: 35,
      breakingPoint: 75,
      confessionText: 'İTİRAF (KEMAL): "Yeter tamam anlatıyorum! Salih Usta beni kandırdı! 15 yılımı verdim, bana hiçbir şey bırakmayacaktı. Avukat Derya dün akşam bana geldi, \'Salih\'in çayına bu uyku ilacını damlatırsan borçlarını kapatırım, kasadaki senedini veririm\' dedi! Şişeyi bana o verdi! Ben sadece bayıltacak sandım, zehir olduğunu bilmiyordum! Damlalığı ben çaya döktüm ama kafasına o heykelle vuran Derya\'ydı!"',
      dialogueOptions: [
        {
          id: 'dial_kemal_routine',
          label: 'Dün akşam dükkandan çıkış saatini ve yaptıklarını sakin bir tonla sor.',
          tone: 'empathy',
          response: 'Salih Usta ile saat 21:00 gibi çay içtik. Bana biraz restorasyon işi verdi. Sonra dükkanı kapattım, kahveye geçtim. Usta akşamları tek başına çalışmayı severdi...',
          stressDelta: 5
        },
        {
          id: 'dial_kemal_tea',
          label: 'Masanın üzerindeki çayı Salih Bey\'e kimin hazırladığını sor.',
          tone: 'factual',
          requiresClueId: 'clue_broken_glass',
          requiresLabResultId: 'clue_broken_glass',
          response: 'Ç-çayı mı? Genelde ben demlerim... Ama dün akşam usta ıhlamur istemişti. Ben sadece bardağı koydum, içine bir şey katmadım yemin ederim!',
          stressDelta: 15,
          isBreakthrough: true
        },
        {
          id: 'dial_kemal_debt',
          label: 'Hesap defterindeki 3.2 Milyon TL ve tefeci borç senetlerini yüzüne vur.',
          tone: 'pressure',
          requiresClueId: 'clue_torn_ledger',
          requiresLabResultId: 'clue_torn_ledger',
          response: 'O defteri nereden buldunuz?! Evet borcum vardı, Rıza Bey beni sıkıştırıyordu. Ama Salih Usta borcumu kapatacaktı... Avukat Derya her şeyi biliyor, ona sorun!',
          stressDelta: 20
        },
        {
          id: 'dial_kemal_poison_confess',
          label: 'Atölyedeki damlalıkta parmak izi ve Akonitin zehri bulunduğunu söyleyerek köşeye sıkıştır.',
          tone: 'pressure',
          requiresClueId: 'clue_chemical_dropper',
          requiresLabResultId: 'clue_chemical_dropper',
          response: 'A-akonitin mi? Hayır... Derya Hanım bana bunun sadece zararsız bir uyutucu damla olduğunu söylemişti! Tanrım, beni cinayete alet etti!',
          stressDelta: 30,
          isBreakthrough: true
        },
        {
          id: 'dial_kemal_safe_code',
          label: 'Gizli kasa odasının şifresini bilip bilmediğini sor.',
          tone: 'empathy',
          minStressRequired: 50,
          response: 'Kasa mı? Ustanın şifresi rahmetli eşinin ölüm tarihiydi: "190584". Tablonun arkasındaki tuş takımına girerseniz açılır.',
          stressDelta: -10,
          isBreakthrough: true
        }
      ]
    },
    {
      id: 'suspect_derya',
      name: 'Av. Derya Sungur',
      title: 'Varlık Yönetimi Avukatı & Eski Ortak',
      age: 42,
      relationToVictim: 'Hukuk danışmanı ve gayriresmi antika fon yöneticisi',
      bio: 'Son derece zeki, soğukkanlı ve şık giyimli bir hukukçu. Parmağında gösterişli bir zümrüt yüzük taşır. Salih Bey\'in tüm mal varlığını üzerine geçirmek için sahte vasiyet hazırladığı şüphesi var.',
      initialAlibi: 'Dün gece tüm akşam Nişantaşı\'ndaki ofisimde müvekkil dosyaları hazırlıyordum. Salih Bey\'le sadece gündüz telefonda konuştuk.',
      psychologicalTraits: 'Narsist ve manipülatif. Hukuki terimlerle polisi yıldırır. Ancak somut fiziksel kanıtlar (adli bilişim, yüzük izi, ses kaydı) karşısında kontrolünü kaybeder.',
      initialStress: 15,
      breakingPoint: 85,
      confessionText: 'İTİRAF (DERYA SUNGUR): "O ihtiyar her şeyi mahvedecekti! 10 yılımı onun kaçak sikke ve kara para işlerini aklamaya harcadım. Polise gidip itirafçı olacağını, beni de hapse attıracağını söyledi! Dün gece dükkana gittim. Kemal\'in verdiği ıhlamuru içip masada uyukluyordu. Vasiyeti önüne koydum, \'İmzala yoksa polise gidemeden rezil olursun\' dedim. Uyandı, bana tükürdü ve bardağı fırlattı! Ben de masadaki bronz büstü kaptım ve vurdum! Hak etti o bunu! Hiçbir pişmanlığım yok!"',
      dialogueOptions: [
        {
          id: 'dial_derya_alibi_question',
          label: 'Dün geceki saat 23:00 - 00:00 arası nerede olduğunu kibar bir dille sor.',
          tone: 'factual',
          response: 'Müvekkillerimin gizlilik hakkı çerçevesinde dün akşam ofisimdeydim Memur Bey. Kamera kayıtlarım vardır, dilediğiniz gibi bakabilirsiniz.',
          stressDelta: 5
        },
        {
          id: 'dial_derya_ring',
          label: 'Cinayet aleti bronz büst üzerindeki zümrüt yüzük çiziğini göster.',
          tone: 'pressure',
          requiresClueId: 'clue_bronze_bust',
          requiresLabResultId: 'clue_bronze_bust',
          response: 'Zümrüt yüzük mü? İstanbul\'da binlerce kadında zümrüt yüzük var Dedektif. Bu saçma bir tesadüften öteye geçemez.',
          stressDelta: 20,
          isBreakthrough: true
        },
        {
          id: 'dial_derya_audio_trap',
          label: 'Telefondan kurtarılan tehdit mesajını ve 23:28 kavga ses kaydını dinlet.',
          tone: 'pressure',
          requiresClueId: 'clue_encrypted_phone',
          requiresLabResultId: 'clue_encrypted_phone',
          response: '(Rengi solar, elleri titremeye başlar) O ses kaydı... O telefonun yangın merdiveninden kaybolduğunu sanıyordum... Yani demek istediğim bu yasa dışı dinleme delil sayılamaz!',
          stressDelta: 35,
          isBreakthrough: true
        },
        {
          id: 'dial_derya_blackmail',
          label: 'Yırtık hesap defterindeki 3.2 Milyon TL sahte sikke aklama payını sor.',
          tone: 'factual',
          requiresClueId: 'clue_torn_ledger',
          requiresLabResultId: 'clue_torn_ledger',
          response: 'Salih Bey ile ticari anlaşmazlıklarımız vardı, hepsi legal komisyondu. Cinayetle bunun ne alakası var?',
          stressDelta: 15
        },
        {
          id: 'dial_derya_will_confession',
          label: 'Gizli kasadan çıkan kanlı zoraki vasiyetnameyi önüne koy.',
          tone: 'pressure',
          requiresClueId: 'clue_secret_will',
          response: 'O vasiyet... Kendi rızasıyla hazırlamıştı... Hayır, bunu ispatlayamazsınız!',
          stressDelta: 25,
          isBreakthrough: true
        }
      ]
    },
    {
      id: 'suspect_riza',
      name: 'Rıza "Karanlık" Güven',
      title: 'Yeraltı Sanat Simsarı & Tefeci',
      age: 50,
      relationToVictim: 'Tarihi eser kaçakçılığı alacaklısı ve hasmı',
      bio: 'Eski sabıkalı, tefecilik ve sahte antika ticaretinden sabıkaları var. Sert mizaçlı, iri yarı, Kasımpaşa\'da bir nargile kafe işletiyor.',
      initialAlibi: 'Dün akşam nargile kafemdeydim. Gece 23:00\'te Salih\'in dükkanının önünden arabamla geçtim ama içeri bile girmedim.',
      psychologicalTraits: 'Korkusuz, polise alışkın. Ancak haksız yere cinayetle suçlanmaktan nefret eder, kendi suçunu (tefecilik) kabul edip asıl katili ifşa etmeye meyillidir.',
      initialStress: 20,
      breakingPoint: 80,
      confessionText: 'İTİRAF (RIZA): "Bakın komiserim, ben tefeciyim, adam döverim ama bu yaşlı kurdu ben öldürmedim! Evet dün gece 23:20\'de dükkanın arka kapısına gittim, 43 numara botlarımı giymiştim. Paramı isteyecektim. Ama içeri baktığımda Avukat Derya içerideydi! Salih masada baygındı, Derya kadının büstü kafasına indirdiğini camdan gördüm! Kanı görünce korkup arka sokaktan kaçtım! Katil o süslü avukattır!"',
      dialogueOptions: [
        {
          id: 'dial_riza_threat',
          label: 'Salih Bey\'i son günlerde tehdit edip etmediğini sor.',
          tone: 'factual',
          response: 'Borcunu istedim komiserim, tehdit etmek suç mu? 1 Milyon alacağım vardı. Adam ölürse param batar, niye öldüreyim tavuk yumurtlayan tavuğu?',
          stressDelta: 10
        },
        {
          id: 'dial_riza_alibi_break',
          label: 'Arka yangın merdiveninde bulunan 43 numara çamurlu bot izini göster.',
          tone: 'pressure',
          requiresClueId: 'clue_muddy_boot',
          requiresLabResultId: 'clue_muddy_boot',
          response: 'Tamam ulan! Oraya gittim kabul! Ama içeri girdiğimde iş işten geçmişti! Masada kanlar içindeydi, bir kadın gölgesi hızla kaçtı!',
          stressDelta: 25,
          isBreakthrough: true
        },
        {
          id: 'dial_riza_bust',
          label: 'Bronz büstteki parmak izi hakkında ne bildiğini sor.',
          tone: 'empathy',
          response: 'O büstü Salih\'e 6 ay önce bir müzayededen ben bulup satmıştım. Ama dün gece o büstü elime bile sürmedim.',
          stressDelta: -5
        }
      ]
    }
  ],
  archiveRecords: [
    {
      id: 'arch_derya_lawyer',
      category: 'sabika',
      categoryLabel: 'Baro & Adli Sicil Kaydı',
      title: 'Avukat Derya Sungur - Disiplin ve Şüpheli Varlık Soruşturması',
      searchKeywords: ['derya', 'sungur', 'avukat', 'baro', 'zimmet'],
      summary: 'Derya Sungur hakkında son 2 yılda 3 farklı antika miras davasında şüpheli vekaletname tanziminden inceleme başlatılmış.',
      content: 'BEYOĞLU 4. AĞIR CEZA DOSYASI: Av. Derya Sungur\'un, yaşlı ve yalnız yaşayan koleksiyonerlerin varlıklarını vekaleten kendi şirketine aktardığına dair MASAK ihbarı mevcuttur. Salih Kalyoncu ile ortak kurdukları \'Pera Heritage Danışmanlık\' hesabından son 6 ayda 12 Milyon TL para çekilmiştir.',
      unlocksDialogueIds: ['dial_derya_blackmail']
    },
    {
      id: 'arch_kemal_record',
      category: 'sabika',
      categoryLabel: 'Emniyet Sabıka Kaydı',
      title: 'Kemal Demirci - Yasa Dışı Kimyasal ve Taklit Eser Sabıkası',
      searchKeywords: ['kemal', 'demirci', 'usta', 'sabika', 'kimyasal'],
      summary: '2019 yılında kimyasal solüsyon ve taklit antika sikke basmaktan 1 yıl 8 ay ertelenmiş hapis cezası.',
      content: 'ASAYİŞ ŞUBE ARŞİVİ: Kemal Demirci kimya lisesi terk. Antika eşyalara yapay yaşlandırma ve patina uygulama uzmanı. Yüksek faizli kumar borcu nedeniyle 3 icra takibi bulunmaktadır.',
      unlocksDialogueIds: ['dial_kemal_debt']
    },
    {
      id: 'arch_riza_hts',
      category: 'hts_sinyal',
      categoryLabel: 'GSM Baz İstasyonu & HTS Dökümü',
      title: 'Dün Gece 22:30 - 00:30 Pera Baz İstasyonu HTS Kayıtları',
      searchKeywords: ['hts', 'pera', 'sinyal', 'telefon', 'baz'],
      summary: 'Olay saatinde Pera sokak baz istasyonuna bağlanan 3 hedef numara tespit edildi.',
      content: 'HTS TRAFİK ANALİZİ:\n- 0532 *** 4412 (Av. Derya Sungur): 23:14\'te Pera bazına bağlandı, 23:38\'de Nişantaşı yönüne hareket etti.\n- 0544 *** 8890 (Kemal Demirci): 21:40\'a kadar bazda, sonra Kasımpaşa bazına geçti.\n- 0555 *** 1234 (Rıza Güven): 23:19 - 23:26 arası arka sokak bazından sinyal verdi.',
      unlocksDialogueIds: ['dial_derya_audio_trap', 'dial_riza_alibi_break']
    },
    {
      id: 'arch_autopsy_prelim',
      category: 'otopsi_on_rapor',
      categoryLabel: 'Adli Tıp Kurumu Ön Otopsi Raporu',
      title: 'Maktul Salih Kalyoncu Ön Otopsi Bulguları',
      searchKeywords: ['otopsi', 'salih', 'olum saati', 'zehir', 'rapor'],
      summary: 'Ölümün birincil sebebi kafatası kırığına bağlı beyin kanaması, ikincil faktör ise felç edici zehirlenme.',
      content: 'ADLİ TIP RAPORU NO: 2026/891\nMaktulün kanında yüksek oranda Akonitin tespit edilmiştir. Zehir kas felci ve bilinç kaybı yaratmış, ancak ölüm anı kafanın sağ temporal bölgesine indirilen sert metalik künt darbeyle gerçekleşmiştir. Ölüm saati kesin olarak 23:25 - 23:35 aralığıdır.',
      unlocksDialogueIds: ['dial_derya_ring', 'dial_kemal_tea']
    },
    {
      id: 'arch_safe_passcode',
      category: 'banka',
      categoryLabel: 'Salih Kalyoncu Özel Noter Kasası Kaydı',
      title: 'Kalyoncu Antika Özel Kasa Protokolü ve Şifre Notu',
      searchKeywords: ['kasa', 'sifre', 'kasa odasi', 'noter', '190584'],
      summary: 'Salih Bey\'in noter yediemininde bıraktığı mühürlü kasa güvenlik şifresi kaydı.',
      content: 'NOTER PROTOKOLÜ: "Kalyoncu Antika zemin kat gizli bölme şifresi kurbanın eşinin doğum günü olan 190584 olarak belirlenmiştir. Kasa kilidi açıldığında emniyet kilidi devre dışı kalır."',
      unlocksLocationIds: ['loc_secret_vault']
    }
  ],
  weapons: [
    {
      id: 'weapon_bronze_bust',
      label: 'Kan Lekeli Bronz Kadın Büstü & Akonitin Zehri',
      isCorrect: true,
      description: 'Kurban önce Akonitin zehriyle sersemletilip bayıltılmış, ardından masadaki 4.5 kiloluk bronz büst ile kafasına vurularak öldürülmüştür.'
    },
    {
      id: 'weapon_gun',
      label: '9mm Susturuculu Tabanca',
      isCorrect: false,
      description: 'Olay yerinde herhangi bir ateşli silah veya kovan bulunmamıştır.'
    },
    {
      id: 'weapon_dagger',
      label: 'Antika Osmanlı Hançeri',
      isCorrect: false,
      description: 'Maktulde herhangi bir kesici veya delici alet yarası yoktur.'
    }
  ],
  motives: [
    {
      id: 'motive_blackmail_forgery',
      label: 'Milyonluk Sahte Eser Zimmetini Kapatmak ve Zorla Vasiyet Alma',
      isCorrect: true,
      description: 'Salih Kalyoncu sahte Bizans sikkeleri ve kara para aklama suçlarını polise itiraf etmek üzereydi. Katil, hem bu suçu gizlemek hem de tüm mirası üzerine geçiren sahte vasiyeti imzalatmak için cinayeti işledi.'
    },
    {
      id: 'motive_simple_theft',
      label: 'Basit Hırsızlık ve Kasa Soygunu',
      isCorrect: false,
      description: 'Dükkandaki diğer değerli altın ve antika eşyalara dokunulmamıştır.'
    },
    {
      id: 'motive_family_feud',
      label: 'Eski Bir Aile Kan Davası ve İntikam',
      isCorrect: false,
      description: 'Kemal Usta\'nın babasının atölyesini gasp eden Salih Bey\'e duyduğu 20 yıllık intikam.'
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
