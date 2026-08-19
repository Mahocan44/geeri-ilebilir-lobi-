import { TriviaQuestion } from './types';

export const COGRAFYA_QUESTIONS: TriviaQuestion[] = [
  {
    id: 'cog-1',
    category: 'Coğrafya',
    question: 'Türkiye’nin en yüksek dağı hangisidir?',
    options: ['Erciyes Dağı', 'Ağrı Dağı', 'Süphan Dağı', 'Kaçkar Dağı'],
    correctIndex: 1,
    explanation: 'Ağrı Dağı, 5.137 metre yüksekliğiyle Türkiye’nin ve Ermeni Yaylası’nın en yüksek zirvesidir.'
  },
  {
    id: 'cog-2',
    category: 'Coğrafya',
    question: 'Dünyanın en uzun nehri genel kabulde hangisidir?',
    options: ['Amazon Nehri', 'Nil Nehri', 'Yangtze Nehri', 'Mississippi Nehri'],
    correctIndex: 1,
    explanation: 'Afrika kıtasındaki Nil Nehri yaklaşık 6.650 km uzunluğu ile dünyanın en uzun nehridir.'
  },
  {
    id: 'cog-3',
    category: 'Coğrafya',
    question: 'Yüzölçümü bakımından dünyanın en büyük ülkesi hangisidir?',
    options: ['Kanada', 'Çin', 'Amerika Birleşik Devletleri', 'Rusya'],
    correctIndex: 3,
    explanation: 'Rusya Federasyonu yaklaşık 17.1 milyon km² ile dünya karalarının sekizde birini kaplar.'
  },
  {
    id: 'cog-4',
    category: 'Coğrafya',
    question: 'Türkiye’nin en büyük gölü hangisidir?',
    options: ['Tuz Gölü', 'Van Gölü', 'Beyşehir Gölü', 'İznik Gölü'],
    correctIndex: 1,
    explanation: 'Van Gölü, yaklaşık 3.755 km² yüzölçümü ile Türkiye’nin en büyük ve sodalı gölüdür.'
  },
  {
    id: 'cog-5',
    category: 'Coğrafya',
    question: 'Ekvator çizgisi hangi kıtadan geçmez?',
    options: ['Güney Amerika', 'Afrika', 'Asya', 'Avrupa'],
    correctIndex: 3,
    explanation: 'Ekvator çizgisi Avrupa kıtasından geçmez; Güney Amerika, Afrika ve Asya adalarından geçer.'
  },
  {
    id: 'cog-6',
    category: 'Coğrafya',
    question: 'Dünyanın en kurak çölü kabul edilen Atacama Çölü hangi ülkededir?',
    options: ['Mısır', 'Şili', 'Avustralya', 'Namibya'],
    correctIndex: 1,
    explanation: 'Şili’nin kuzeyindeki Atacama Çölü, gezegenin kutup dışı en kurak bölgesidir.'
  },
  {
    id: 'cog-7',
    category: 'Coğrafya',
    question: 'Avustralya’nın başkenti neresidir?',
    options: ['Sidney', 'Melbourne', 'Kanberra', 'Brisbane'],
    correctIndex: 2,
    explanation: 'Kanberra, Sidney ile Melbourne arasındaki uzlaşmayla 1913’te başkent olarak inşa edilmiştir.'
  },
  {
    id: 'cog-8',
    category: 'Coğrafya',
    question: 'Türkiye’nin en kuzey noktası hangi ilimiz sınırları içindedir?',
    options: ['Kırklareli', 'Sinop', 'Artvin', 'Kastamonu'],
    correctIndex: 1,
    explanation: 'Sinop İnceburun (42° 06\' Kuzey paraleli) Türkiye’nin en kuzey ucudur.'
  },
  {
    id: 'cog-9',
    category: 'Coğrafya',
    question: 'Büyük Kanyon (Grand Canyon) hangi ülkede bulunur?',
    options: ['Meksika', 'Amerika Birleşik Devletleri', 'Kanada', 'Brezilya'],
    correctIndex: 1,
    explanation: 'Arizona eyaletindeki Colorado Nehri’nin milyonlarca yılda oyduğu devasa bir kanyondur.'
  },
  {
    id: 'cog-10',
    category: 'Coğrafya',
    question: 'Japonya’nın en yüksek ve kutsal kabul edilen yanardağı hangisidir?',
    options: ['Fuji Dağı', 'Krakatoa', 'Etna', 'Vezüv'],
    correctIndex: 0,
    explanation: 'Fuji Dağı (3.776 m), Honshu adasında yer alan simetrik volkanik bir konidir.'
  },
  {
    id: 'cog-11',
    category: 'Coğrafya',
    question: 'Akdeniz’i Atlas Okyanusu’na bağlayan boğaz hangisidir?',
    options: ['Çanakkale Boğazı', 'Hürmüz Boğazı', 'Cebelitarık Boğazı', 'Malakka Boğazı'],
    correctIndex: 2,
    explanation: 'Cebelitarık Boğazı, İspanya ile Fas arasında yer alır ve Akdeniz’in okyanusa çıkış kapısıdır.'
  },
  {
    id: 'cog-12',
    category: 'Coğrafya',
    question: 'Türkiye’de Güneş’in en erken doğduğu il hangisidir?',
    options: ['Kars', 'Iğdır', 'Hakkari', 'Van'],
    correctIndex: 1,
    explanation: 'Iğdır Dilucu Sınır Kapısı Türkiye’nin en doğu noktası olduğu için Güneş burada en erken doğar.'
  },
  {
    id: 'cog-13',
    category: 'Coğrafya',
    question: 'Dünyanın en yüksek dağı olan Everest Tepesi hangi sıradağlar üzerindedir?',
    options: ['Alp Dağları', 'And Dağları', 'Himalayalar', 'Kafkas Dağları'],
    correctIndex: 2,
    explanation: 'Everest (8.848 m), Nepal ile Çin (Tibet) sınırında Himalayalar üzerinde yer alır.'
  },
  {
    id: 'cog-14',
    category: 'Coğrafya',
    question: 'Türkiye’nin en uzun kıyı şeridine sahip denizi hangisidir?',
    options: ['Akdeniz', 'Karadeniz', 'Ege Denizi', 'Marmara Denizi'],
    correctIndex: 2,
    explanation: 'Ege Denizi, girintili çıkıntılı koy ve körfez yapısı nedeniyle Türkiye’nin en uzun kıyı şeridine sahiptir.'
  },
  {
    id: 'cog-15',
    category: 'Coğrafya',
    question: 'Dünyanın en büyük tatlı su gölü yüzölçümü bakımından hangisidir?',
    options: ['Baykal Gölü', 'Superior Gölü', 'Victoria Gölü', 'Hazar Denizi'],
    correctIndex: 1,
    explanation: 'Kuzey Amerika’daki Superior Gölü yüzölçümü bakımından (82.100 km²) en büyük tatlı su gölüdür.'
  },
  {
    id: 'cog-16',
    category: 'Coğrafya',
    question: 'Dünyanın en derin ve en çok tatlı su hacmine sahip gölü hangisidir?',
    options: ['Baykal Gölü', 'Tanganyika Gölü', 'Titicaca Gölü', 'Leman Gölü'],
    correctIndex: 0,
    explanation: 'Sibirya’daki Baykal Gölü 1.642 m derinliğiyle dünya yüzey tatlı suyunun %20’sini barındırır.'
  },
  {
    id: 'cog-17',
    category: 'Coğrafya',
    question: 'Kanada’nın başkenti neresidir?',
    options: ['Toronto', 'Montreal', 'Ottava', 'Vancouver'],
    correctIndex: 2,
    explanation: 'Ottava, Ontario eyaletinde Kraliçe Victoria tarafından başkent seçilmiştir.'
  },
  {
    id: 'cog-18',
    category: 'Coğrafya',
    question: 'Türkiye’nin sınır komşusu olan ülkelerden hangisiyle olan sınırı en uzundur?',
    options: ['İran', 'Suriye', 'Yunanistan', 'Irak'],
    correctIndex: 1,
    explanation: 'Türkiye-Suriye kara sınırı yaklaşık 911 kilometre uzunluğundadır.'
  },
  {
    id: 'cog-19',
    category: 'Coğrafya',
    question: 'Dünyanın en sıcak çölü olan Büyük Sahra Çölü hangi kıtadadır?',
    options: ['Asya', 'Afrika', 'Avustralya', 'Güney Amerika'],
    correctIndex: 1,
    explanation: 'Kuzey Afrika’nın büyük bölümünü kaplayan Sahra Çölü 9 milyon km²’den geniştir.'
  },
  {
    id: 'cog-20',
    category: 'Coğrafya',
    question: 'Brezilya’nın resmi dili hangisidir?',
    options: ['İspanyolca', 'Portekizce', 'İngilizce', 'Fransızca'],
    correctIndex: 1,
    explanation: 'Brezilya, Güney Amerika’da Portekizce konuşan tek ülkedir.'
  },
  {
    id: 'cog-21',
    category: 'Coğrafya',
    question: 'Türkiye’de çay tarımının neredeyse tamamının yapıldığı bölge hangisidir?',
    options: ['Doğu Karadeniz', 'Batı Karadeniz', 'Ege', 'Akdeniz'],
    correctIndex: 0,
    explanation: 'Rize, Trabzon ve Artvin kıyıları bol yağış ve asidik topraklarıyla çay tarımının merkezidir.'
  },
  {
    id: 'cog-22',
    category: 'Coğrafya',
    question: 'Dünyanın en uzun sıradağlar zinciri hangisidir?',
    options: ['Kayalık Dağları', 'Alpler', 'And Dağları', 'Ural Dağları'],
    correctIndex: 2,
    explanation: 'Güney Amerika’nın batı kıyısı boyunca uzanan And Dağları 7.000 km’den uzundur.'
  },
  {
    id: 'cog-23',
    category: 'Coğrafya',
    question: 'İstanbul Boğazı hangi iki denizi birbirine bağlar?',
    options: ['Karadeniz ve Marmara Denizi', 'Marmara ve Ege Denizi', 'Akdeniz ve Ege', 'Kızıldeniz ve Akdeniz'],
    correctIndex: 0,
    explanation: 'İstanbul Boğazı Karadeniz ile Marmara Denizi’ni birleştirir.'
  },
  {
    id: 'cog-24',
    category: 'Coğrafya',
    question: 'İzlanda hangi okyanusun kuzeyinde yer alan volkanik bir ada ülkesidir?',
    options: ['Büyük Okyanus', 'Atlantik (Atlas) Okyanusu', 'Hint Okyanusu', 'Güney Okyanusu'],
    correctIndex: 1,
    explanation: 'Kuzey Atlantik sırtı üzerinde yer alan İzlanda gayzer ve buzullarıyla ünlüdür.'
  },
  {
    id: 'cog-25',
    category: 'Coğrafya',
    question: 'Türkiye’nin yüzölçümü bakımından en büyük ili hangisidir?',
    options: ['Ankara', 'Konya', 'Sivas', 'Erzurum'],
    correctIndex: 1,
    explanation: 'Konya, 40.838 km² yüzölçümüyle Türkiye’nin en geniş ilidir.'
  },
  {
    id: 'cog-26',
    category: 'Coğrafya',
    question: 'Dünyanın en yüksek kesintisiz şelalesi olan Angel Şelalesi hangi ülkededir?',
    options: ['Brezilya', 'Venezuela', 'Arjantin', 'Kolombiya'],
    correctIndex: 1,
    explanation: 'Venezuela’daki Angel Şelalesi 979 metre yüksekten dökülür.'
  },
  {
    id: 'cog-27',
    category: 'Coğrafya',
    question: 'İsviçre’nin fiili başkenti (federal yönetim merkezi) neresidir?',
    options: ['Cenevre', 'Zürih', 'Bern', 'Basel'],
    correctIndex: 2,
    explanation: 'Bern, İsviçre Konfederasyonu’nun federal parlamento ve hükümet merkezidir.'
  },
  {
    id: 'cog-28',
    category: 'Coğrafya',
    question: 'Fırat ve Dicle nehirleri birleşerek hangi nehir adını alır ve Basra Körfezi’ne dökülür?',
    options: ['Şattülarap', 'Asi Nehri', 'Kura Nehri', 'Aras Nehri'],
    correctIndex: 0,
    explanation: 'Irak’ta birleşen Fırat ve Dicle Şattülarap adıyla Basra Körfezi’ne akar.'
  },
  {
    id: 'cog-29',
    category: 'Coğrafya',
    question: 'Hollanda’nın başkenti neresidir?',
    options: ['Rotterdam', 'Lahey', 'Amsterdam', 'Utrecht'],
    correctIndex: 2,
    explanation: 'Hollanda Anayasası’na göre başkent Amsterdam’dır (hükümet merkezi Lahey’dedir).'
  },
  {
    id: 'cog-30',
    category: 'Coğrafya',
    question: 'Türkiye’de pamuk ve turunçgil üretiminde öncü olan geniş alüvyal ova hangisidir?',
    options: ['Çukurova', 'Bafra Ovası', 'Konya Ovası', 'Gediz Ovası'],
    correctIndex: 0,
    explanation: 'Seyhan ve Ceyhan nehirlerinin oluşturduğu Çukurova çok verimli bir delta ovasıdır.'
  },
  {
    id: 'cog-31',
    category: 'Coğrafya',
    question: 'Dünyanın en küçük bağımsız devleti hangisidir?',
    options: ['Monako', 'Vatikan', 'San Marino', 'Lihtenştayn'],
    correctIndex: 1,
    explanation: 'Roma şehri içinde yer alan Vatikan 0.44 km² alanı ile dünyanın en küçük devletidir.'
  },
  {
    id: 'cog-32',
    category: 'Coğrafya',
    question: 'Kızıldeniz ile Hint Okyanusu’nu (Aden Körfezi) birbirine bağlayan boğaz hangisidir?',
    options: ['Babülmendep Boğazı', 'Hürmüz Boğazı', 'Malakka Boğazı', 'Bering Boğazı'],
    correctIndex: 0,
    explanation: 'Yemen ile Cibuti arasındaki Babülmendep Boğazı stratejik deniz ticaret yoludur.'
  },
  {
    id: 'cog-33',
    category: 'Coğrafya',
    question: 'Türkiye’nin tektonik oluşumlu Pamukkale travertenleri hangi ilimizdedir?',
    options: ['Aydın', 'Denizli', 'Muğla', 'Afyonkarahisar'],
    correctIndex: 1,
    explanation: 'Kalsiyum karbonat çökeltileriyle oluşan beyaz travertenler Denizli’de yer alır.'
  },
  {
    id: 'cog-34',
    category: 'Coğrafya',
    question: 'Asya ile Kuzey Amerika kıtalarını ayıran boğaz hangisidir?',
    options: ['Bering Boğazı', 'Macellan Boğazı', 'Cook Boğazı', 'Dover Boğazı'],
    correctIndex: 0,
    explanation: 'Rusya ile Alaska (ABD) arasındaki Bering Boğazı iki kıtayı birbirinden ayırır.'
  },
  {
    id: 'cog-35',
    category: 'Coğrafya',
    question: 'Afrika kıtasının en yüksek zirvesi hangisidir?',
    options: ['Atlas Dağları', 'Kilimanjaro Dağı', 'Kenya Dağı', 'Ras Dashen'],
    correctIndex: 1,
    explanation: 'Tanzanya’daki sönmüş volkan Kilimanjaro 5.895 metre yüksekliğe sahiptir.'
  },
  {
    id: 'cog-36',
    category: 'Coğrafya',
    question: 'Türkiye’de rüzgar erozyonunun en şiddetli görüldüğü ve en az yağış alan yer neresidir?',
    options: ['Karapınar (Konya)', 'Çarşamba Ovası', 'Ergene Havzası', 'Iğdır Ovası'],
    correctIndex: 0,
    explanation: 'Konya Karapınar çevresi kurak iklimi ve kumul alanlarıyla rüzgar erozyonuna açıktır.'
  },
  {
    id: 'cog-37',
    category: 'Coğrafya',
    question: 'Almanya’nın içinden geçerek Karadeniz’e dökülen Avrupa’nın en uzun ikinci nehri hangisidir?',
    options: ['Ren Nehri', 'Tuna Nehri', 'Elbe Nehri', 'Sen Nehri'],
    correctIndex: 1,
    explanation: 'Tuna Nehri 10 ülkeyi geçerek 2.850 km yol kat eder ve Karadeniz’e dökülür.'
  },
  {
    id: 'cog-38',
    category: 'Coğrafya',
    question: 'Güney Afrika Cumhuriyeti’nin yürütme başkenti neresidir?',
    options: ['Cape Town', 'Pretoria', 'Johannesburg', 'Durban'],
    correctIndex: 1,
    explanation: 'Güney Afrika’nın 3 başkenti vardır: Pretoria (yürütme), Cape Town (yasama), Bloemfontein (yargı).'
  },
  {
    id: 'cog-39',
    category: 'Coğrafya',
    question: 'Türkiye’nin zeytin ve zeytinyağı üretiminde Edremit Körfezi hangi deniz kıyısındadır?',
    options: ['Ege Denizi', 'Marmara Denizi', 'Karadeniz', 'Akdeniz'],
    correctIndex: 0,
    explanation: 'Balıkesir ve Çanakkale arasındaki Edremit Körfezi Kuzey Ege’dedir.'
  },
  {
    id: 'cog-40',
    category: 'Coğrafya',
    question: 'Panama Kanalı hangi iki okyanusu birbirine bağlar?',
    options: ['Büyük Okyanus ve Atlas Okyanusu', 'Hint Okyanusu ve Pasifik', 'Arktik ve Atlantik', 'Akdeniz ve Hint Okyanusu'],
    correctIndex: 0,
    explanation: '1914’te açılan Panama Kanalı Atlantik ile Pasifik arasındaki gemi yolunu binlerce mil kısaltmıştır.'
  },
  {
    id: 'cog-41',
    category: 'Coğrafya',
    question: 'Türkiye’nin en batı noktası neresidir?',
    options: ['Çanakkale - Gökçeada İncirburnu', 'İzmir - Çeşme', 'Edirne - Kapıkule', 'Muğla - Datça'],
    correctIndex: 0,
    explanation: 'Gökçeada (İmroz) Avlaka/İncirburnu (25° 40\' Doğu meridyeni) en batı ucudur.'
  },
  {
    id: 'cog-42',
    category: 'Coğrafya',
    question: 'Dünyanın en güneyindeki yerleşim kabul edilen Ushuaia şehri hangi ülkededir?',
    options: ['Şili', 'Arjantin', 'Yeni Zelanda', 'Güney Afrika'],
    correctIndex: 1,
    explanation: 'Ateş Toprakları (Tierra del Fuego) bölgesinde Arjantin’e bağlıdır.'
  },
  {
    id: 'cog-43',
    category: 'Coğrafya',
    question: 'Türkiye’nin fındık üretiminde dünya lideri olmasını sağlayan ilimiz hangisidir?',
    options: ['Ordu', 'Giresun', 'Trabzon', 'Rize'],
    correctIndex: 0,
    explanation: 'Ordu, rekolte bakımından Türkiye’nin ve dünyanın en fazla fındık üreten ilidir.'
  },
  {
    id: 'cog-44',
    category: 'Coğrafya',
    question: 'İskandinav Yarımadası’nda yer almayan ülke hangisidir?',
    options: ['Norveç', 'İsveç', 'İtalya', 'Finlandiya'],
    correctIndex: 2,
    explanation: 'İtalya Güney Avrupa’da Apenin Yarımadası’ndadır.'
  },
  {
    id: 'cog-45',
    category: 'Coğrafya',
    question: 'Manyas (Kuş) Gölü hangi ilimiz sınırları içindedir?',
    options: ['Balıkesir', 'Bursa', 'Çanakkale', 'Manisa'],
    correctIndex: 0,
    explanation: 'Kuşcenneti Milli Parkı’na ev sahipliği yapan Manyas Gölü Balıkesir’dedir.'
  },
  {
    id: 'cog-46',
    category: 'Coğrafya',
    question: 'Avrupa kıtasının en yüksek dağı kabul edilen Elbruz Dağı hangi dağ sırasındadır?',
    options: ['Alpler', 'Pireneler', 'Kafkas Dağları', 'Karpatlar'],
    correctIndex: 2,
    explanation: 'Rusya Kafkasya’sındaki Elbruz Dağı 5.642 metre zirvesiyle Avrupa’nın çatısıdır.'
  },
  {
    id: 'cog-47',
    category: 'Coğrafya',
    question: 'Türkiye’de kış turizminin ve kayak merkezinin ünlü olduğu Uludağ hangi ildedir?',
    options: ['Bursa', 'Bolu', 'Erzurum', 'Kayseri'],
    correctIndex: 0,
    explanation: 'Uludağ (2.543 m), Bursa sınırları içinde yer alan kış turizmi merkezidir.'
  },
  {
    id: 'cog-48',
    category: 'Coğrafya',
    question: 'Temsili 0 derece Başlangıç Meridyeni (Greenwich) hangi ülkenin başkentindedir?',
    options: ['Fransa (Paris)', 'İngiltere (Londra)', 'Almanya (Berlin)', 'İspanya (Madrid)'],
    correctIndex: 1,
    explanation: 'Londra’daki Kraliyet Rasathanesi Greenwich, 0° boylamı olarak kabul edilir.'
  },
  {
    id: 'cog-49',
    category: 'Coğrafya',
    question: 'Kuzey Işıkları (Aurora Borealis) en iyi hangi enlemlerde izlenir?',
    options: ['Ekvator çevresinde', 'Kutup dairelerine yakın kuzey bölgelerinde', 'Yengeç dönencesinde', 'Güney kutup noktasında'],
    correctIndex: 1,
    explanation: 'Güneş rüzgarlarının Dünya’nın manyetik kutuplarıyla etkileşimi kutup kuşağında ışık şöleni oluşturur.'
  },
  {
    id: 'cog-50',
    category: 'Coğrafya',
    question: 'Türkiye’nin Doğu Anadolu Bölgesi’ndeki Nemrut Krater Gölü hangi ilimizdedir?',
    options: ['Bitlis (Tatvan)', 'Adıyaman', 'Van', 'Muş'],
    correctIndex: 0,
    explanation: 'Dünyanın en büyük ikinci kalderası olan Nemrut Krater Gölü Bitlis’in Tatvan ilçesindedir.'
  },
  {
    id: 'cog-51',
    category: 'Coğrafya',
    question: 'Basra Körfezi’nin Hint Okyanusu’na açılan petrol taşımacılığında kritik boğazı hangisidir?',
    options: ['Hürmüz Boğazı', 'Malakka Boğazı', 'Dover Boğazı', 'Cebelitarık Boğazı'],
    correctIndex: 0,
    explanation: 'İran ile Umman arasındaki Hürmüz Boğazı dünya petrol deniz sevkiyatının kalbidir.'
  },
  {
    id: 'cog-52',
    category: 'Coğrafya',
    question: 'Dünyanın en geniş debili (su taşıma kapasitesi en yüksek) nehri hangisidir?',
    options: ['Amazon Nehri', 'Nil Nehri', 'Kongo Nehri', 'Ganj Nehri'],
    correctIndex: 0,
    explanation: 'Amazon Nehri dünya nehir sularının yaklaşık %20’sini Atlas Okyanusu’na boşaltır.'
  },
  {
    id: 'cog-53',
    category: 'Coğrafya',
    question: 'Türkiye’nin gül ve lavanta bahçeleriyle tanınan Akdeniz ili hangisidir?',
    options: ['Isparta', 'Burdur', 'Antalya', 'Mersin'],
    correctIndex: 0,
    explanation: 'Isparta, dünya gülyağı üretiminin önemli bir kısmını karşılar.'
  },
  {
    id: 'cog-54',
    category: 'Coğrafya',
    question: 'Avrupa ile Asya kıtalarını ayıran doğal dağ sınırı hangisidir?',
    options: ['Ural Dağları', 'Alpler', 'Himalayalar', 'Pireneler'],
    correctIndex: 0,
    explanation: 'Rusya’yı kuzeyden güneye bölen Ural Dağları geleneksel Avrupa-Asya sınırıdır.'
  },
  {
    id: 'cog-55',
    category: 'Coğrafya',
    question: 'Türkiye’nin ilk milli parkı neresidir?',
    options: ['Yozgat Çamlığı Milli Parkı', 'Kuşcenneti Milli Parkı', 'Soğuksu Milli Parkı', 'Uludağ Milli Parkı'],
    correctIndex: 0,
    explanation: '1958 yılında ilan edilen Yozgat Çamlığı Türkiye’nin ilk milli parkıdır.'
  },
  {
    id: 'cog-56',
    category: 'Coğrafya',
    question: 'Madagaskar adası hangi okyanusta yer alır?',
    options: ['Atlas Okyanusu', 'Hint Okyanusu', 'Büyük Okyanus', 'Kuzey Buz Denizi'],
    correctIndex: 1,
    explanation: 'Afrika’nın doğu kıyısında Hint Okyanusu’nda yer alan eşsiz bir biyoçeşitlilik adasıdır.'
  },
  {
    id: 'cog-57',
    category: 'Coğrafya',
    question: 'Türkiye’de yer alan tortul ve volkanik Kapadokya peri bacaları hangi nehrin vadisinde şekillenmiştir?',
    options: ['Kızılırmak', 'Yeşilırmak', 'Sakarya', 'Gediz'],
    correctIndex: 0,
    explanation: 'Kızılırmak havzasındaki tüf ve bazalt tabakaları rüzgar ve yağmurla peri bacalarına dönüşmüştür.'
  },
  {
    id: 'cog-58',
    category: 'Coğrafya',
    question: 'Balkanlar’da yer alan ve Adriyatik Denizi’ne kıyısı olan "Karadağ" ülkesinin uluslararası adı nedir?',
    options: ['Montenegro', 'Macedonia', 'Moldova', 'Monaco'],
    correctIndex: 0,
    explanation: 'Montenegro İtalyanca kökenli olup "Kara Dağ" anlamına gelir.'
  },
  {
    id: 'cog-59',
    category: 'Coğrafya',
    question: 'Türkiye’nin Akdeniz Bölgesi’nde yer alan en derin kanyonlarından biri olan Saklıkent Kanyonu hangi ilçededir?',
    options: ['Seydikemer (Muğla / Fethiye sınırı)', 'Manavgat (Antalya)', 'Alanya', 'Anamur'],
    correctIndex: 0,
    explanation: 'Saklıkent Kanyonu 18 km uzunluğu ve dik yamaçlarıyla Muğla-Antalya sınırındadır.'
  },
  {
    id: 'cog-60',
    category: 'Coğrafya',
    question: 'Hangi kıtada hiçbir çöl bulunmaz?',
    options: ['Avrupa', 'Avustralya', 'Kuzey Amerika', 'Asya'],
    correctIndex: 0,
    explanation: 'Avrupa ılıman ve nemli iklim özellikleri nedeniyle geniş kurak çöl alanı bulunmayan tek kıtadır.'
  }
];
