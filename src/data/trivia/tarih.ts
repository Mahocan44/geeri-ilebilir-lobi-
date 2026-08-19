import { TriviaQuestion } from './types';

export const TARIH_QUESTIONS: TriviaQuestion[] = [
  {
    id: 'tar-1',
    category: 'Tarih',
    question: 'İstanbul hangi yıl fethedilmiştir?',
    options: ['1071', '1299', '1453', '1517'],
    correctIndex: 2,
    explanation: 'Fatih Sultan Mehmet komutasındaki Osmanlı ordusu 29 Mayıs 1453’te İstanbul’u fethetmiştir.'
  },
  {
    id: 'tar-2',
    category: 'Tarih',
    question: 'Kurtuluş Savaşı’nda Mustafa Kemal Paşa’ya "Gazilik" unvanı ve "Mareşallik" rütbesi hangi savaştan sonra verilmiştir?',
    options: ['I. İnönü Savaşı', 'Sakarya Meydan Muharebesi', 'Büyük Taarruz', 'Çanakkale Savaşı'],
    correctIndex: 1,
    explanation: 'Sakarya Meydan Muharebesi zaferinin ardından TBMM tarafından 19 Eylül 1921’de tevcih edilmiştir.'
  },
  {
    id: 'tar-3',
    category: 'Tarih',
    question: 'Türkiye Cumhuriyeti hangi tarihte ilan edilmiştir?',
    options: ['23 Nisan 1920', '19 Mayıs 1919', '30 Ağustos 1922', '29 Ekim 1923'],
    correctIndex: 3,
    explanation: 'Cumhuriyet 29 Ekim 1923 tarihinde TBMM kararıyla resmen ilan edilmiştir.'
  },
  {
    id: 'tar-4',
    category: 'Tarih',
    question: 'Tarihte bilinen ilk yazılı barış antlaşması hangisidir?',
    options: ['Kadeş Antlaşması', 'Lozan Antlaşması', 'Vestfalya Antlaşması', 'Amasya Antlaşması'],
    correctIndex: 0,
    explanation: 'MÖ 1280 civarında Hititler ile Mısırlılar arasında imzalanan Kadeş Antlaşması ilk yazılı antlaşmadır.'
  },
  {
    id: 'tar-5',
    category: 'Tarih',
    question: 'Osmanlı Devleti’nin kurucusu kabul edilen ilk padişah kimdir?',
    options: ['Orhan Bey', 'Osman Gazi', 'Ertuğrul Gazi', 'I. Murad'],
    correctIndex: 1,
    explanation: 'Osman Gazi, 1299 yılında bağımsızlığını ilan ederek devleti kurmuştur.'
  },
  {
    id: 'tar-6',
    category: 'Tarih',
    question: 'Anadolu’nun kapılarını Türklere açan 1071 Malazgirt Zaferi’nin Selçuklu sultanı kimdir?',
    options: ['Sultan Alparslan', 'Tuğrul Bey', 'Melikşah', 'Kılıçarslan'],
    correctIndex: 0,
    explanation: 'Büyük Selçuklu Sultanı Alparslan, Malazgirt’te Bizans ordusunu mağlup ederek Anadolu’yu yurt edinme sürecini başlatmıştır.'
  },
  {
    id: 'tar-7',
    category: 'Tarih',
    question: 'Pusula, barut, matbaa ve kağıt gibi buluşların kökeni olan antik medeniyet hangisidir?',
    options: ['Antik Mısır', 'Mezopotamya', 'Çin', 'Antik Yunan'],
    correctIndex: 2,
    explanation: 'Kağıt, matbaa, barut ve pusula eski Çin uygarlığının dört büyük icadı olarak bilinir.'
  },
  {
    id: 'tar-8',
    category: 'Tarih',
    question: 'Türkiye Büyük Millet Meclisi (TBMM) hangi tarihte açılmıştır?',
    options: ['19 Mayıs 1919', '23 Nisan 1920', '29 Ekim 1923', '30 Ağustos 1922'],
    correctIndex: 1,
    explanation: 'TBMM, 23 Nisan 1920’de Ankara’da açılarak ulusal egemenliğin temsilcisi olmuştur.'
  },
  {
    id: 'tar-9',
    category: 'Tarih',
    question: 'Fransız İhtilali hangi yıl gerçekleşmiştir?',
    options: ['1453', '1789', '1881', '1914'],
    correctIndex: 1,
    explanation: '1789 Fransız İhtilali, milliyetçilik ve hürriyet akımlarını dünya geneline yaymıştır.'
  },
  {
    id: 'tar-10',
    category: 'Tarih',
    question: 'İlk Türkçe sözlük olan "Divan-ı Lügati’t-Türk"ün yazarı kimdir?',
    options: ['Yusuf Has Hacip', 'Kaşgarlı Mahmud', 'Ahmet Yesevi', 'Edip Ahmet Yükneki'],
    correctIndex: 1,
    explanation: 'Kaşgarlı Mahmud, 11. yüzyılda Türkçenin zenginliğini kanıtlamak için kaleme almıştır.'
  },
  {
    id: 'tar-11',
    category: 'Tarih',
    question: 'Gazi Mustafa Kemal Atatürk nerede ve hangi yılda doğmuştur?',
    options: ['Selanik - 1881', 'Manastır - 1880', 'İstanbul - 1881', 'İzmir - 1882'],
    correctIndex: 0,
    explanation: 'Atatürk 1881 yılında Selanik’te dünyaya gelmiştir.'
  },
  {
    id: 'tar-12',
    category: 'Tarih',
    question: 'Tarihte ilk parayı basan ve kullanan Anadolu uygarlığı hangisidir?',
    options: ['Hititler', 'Urartular', 'Lidyalılar', 'Frigyalılar'],
    correctIndex: 2,
    explanation: 'Lidyalılar MÖ 7. yüzyılda ilk madeni parayı basarak takas usulüne son vermiştir.'
  },
  {
    id: 'tar-13',
    category: 'Tarih',
    question: 'Piri Reis’in ünlü dünya haritasını çizdiği ve denizcilik bilgilerini topladığı eseri hangisidir?',
    options: ['Kitab-ı Bahriye', 'Seyahatname', 'Cihannüma', 'Siyasetname'],
    correctIndex: 0,
    explanation: 'Kitab-ı Bahriye, Piri Reis’in Akdeniz kıyılarını ve haritalarını anlattığı başyapıtıdır.'
  },
  {
    id: 'tar-14',
    category: 'Tarih',
    question: 'İlk Türk yazılı metinleri kabul edilen kitabeler hangisidir?',
    options: ['Orhun Yazıtları', 'Karahalgasun Yazıtı', 'Bugut Yazıtı', 'Yenisey Yazıtları'],
    correctIndex: 0,
    explanation: 'Bilge Kağan, Kül Tigin ve Tonyukuk adına dikilen Orhun Yazıtları ilk edebi ve tarihi metinlerimizdir.'
  },
  {
    id: 'tar-15',
    category: 'Tarih',
    question: 'Türkiye Cumhuriyeti’nin ilk Başbakanı kimdir?',
    options: ['İsmet İnönü', 'Kazım Karabekir', 'Fevzi Çakmak', 'Celal Bayar'],
    correctIndex: 0,
    explanation: 'İsmet İnönü, Cumhuriyetin ilanıyla birlikte ilk hükümeti kurarak ilk Başbakan olmuştur.'
  },
  {
    id: 'tar-16',
    category: 'Tarih',
    question: 'Osmanlı Devleti’nde ilk matbaayı kuran İbrahim Müteferrika hangi eseri ilk olarak basmıştır?',
    options: ['Vankulu Lügati', 'Tarih-i Seyyah', 'Cihannüma', 'Naima Tarihi'],
    correctIndex: 0,
    explanation: '1729 yılında basılan Vankulu Lügati, Osmanlı’daki ilk matbu Türkçe kitaptır.'
  },
  {
    id: 'tar-17',
    category: 'Tarih',
    question: 'Mustafa Kemal Paşa Milli Mücadele’yi başlatmak üzere Samsun’a hangi tarihte ayak basmıştır?',
    options: ['23 Nisan 1920', '19 Mayıs 1919', '29 Ekim 1923', '4 Eylül 1919'],
    correctIndex: 1,
    explanation: '19 Mayıs 1919, Kurtuluş Savaşı’nın fiilen başladığı tarih olarak kabul edilir.'
  },
  {
    id: 'tar-18',
    category: 'Tarih',
    question: 'Lozan Barış Antlaşması hangi yılda imzalanmıştır?',
    options: ['1920', '1921', '1922', '1923'],
    correctIndex: 3,
    explanation: '24 Temmuz 1923’te imzalanan Lozan Antlaşması ile Türkiye’nin bağımsızlığı uluslararası alanda tescillenmiştir.'
  },
  {
    id: 'tar-19',
    category: 'Tarih',
    question: 'Mısır’da ilk piramit olan Basamaklı Piramidi inşa ettiren firavun kimdir?',
    options: ['Zoser (Djoser)', 'Ramses II', 'Tutankhamun', 'Keops'],
    correctIndex: 0,
    explanation: 'Mimar İmhotep tarafından Firavun Zoser için Sakkara’da inşa edilmiştir.'
  },
  {
    id: 'tar-20',
    category: 'Tarih',
    question: 'Büyük İskender hangi antik krallığın hükümdarıydı?',
    options: ['Sparta', 'Makedonya', 'Pers', 'Atina'],
    correctIndex: 1,
    explanation: 'Makedonya Kralı II. Filip’in oğlu Büyük İskender, Hindistan’a kadar uzanan bir imparatorluk kurmuştur.'
  },
  {
    id: 'tar-21',
    category: 'Tarih',
    question: 'Roma İmparatorluğu’nun ikiye ayrıldığı yıl hangisidir?',
    options: ['MS 395', 'MS 476', 'MS 1453', 'MÖ 44'],
    correctIndex: 0,
    explanation: 'I. Theodosius’un ölümüyle MS 395’te Doğu ve Batı Roma olarak ikiye ayrılmıştır.'
  },
  {
    id: 'tar-22',
    category: 'Tarih',
    question: 'Çanakkale Kara Savaşları zaferle sonuçlanırken Mustafa Kemal Paşa’nın görev yaptığı ünlü tümen hangisidir?',
    options: ['19. Tümen', '57. Alay Komutanlığı', '1. Ordu', 'Kuvayı Milliye'],
    correctIndex: 0,
    explanation: 'Mustafa Kemal, 19. Tümen Komutanı olarak Conkbayırı ve Anafartalar’da tarihi zaferler kazanmıştır.'
  },
  {
    id: 'tar-23',
    category: 'Tarih',
    question: 'Magna Carta Libertatum (Büyük Şart) hangi ülkede ve yılda imzalanmıştır?',
    options: ['Fransa - 1789', 'İngiltere - 1215', 'Almanya - 1871', 'İtalya - 1492'],
    correctIndex: 1,
    explanation: '1215 yılında Kral Yurtsuz John tarafından imzalanarak kralın yetkileri ilk kez sınırlandırılmıştır.'
  },
  {
    id: 'tar-24',
    category: 'Tarih',
    question: 'Osmanlı Devleti’nde hilafetin Osmanlı Hanedanı’na geçtiği padişah kimdir?',
    options: ['Fatih Sultan Mehmet', 'Yavuz Sultan Selim', 'Kanuni Sultan Süleyman', 'II. Abdülhamid'],
    correctIndex: 1,
    explanation: '1517 Mısır Seferi (Mercidabık ve Ridaniye) sonrası hilafet Yavuz Sultan Selim’e intikal etmiştir.'
  },
  {
    id: 'tar-25',
    category: 'Tarih',
    question: 'Tarihte yazıyı ilk bulan ve kullanan Mezopotamya uygarlığı hangisidir?',
    options: ['Babilliler', 'Sümerler', 'Asurlular', 'Akadlar'],
    correctIndex: 1,
    explanation: 'Sümerler MÖ 3500 civarında çivi yazısını icat ederek tarihi çağları başlatmıştır.'
  },
  {
    id: 'tar-26',
    category: 'Tarih',
    question: 'Kanuni Sultan Süleyman’ın 1526 yılında sadece 2 saatte Macar ordusunu mağlup ettiği meydan savaşı hangisidir?',
    options: ['Mohaç Meydan Muharebesi', 'Varna Savaşı', 'Niğbolu Savaşı', 'Çaldıran Savaşı'],
    correctIndex: 0,
    explanation: 'Mohaç Meydan Muharebesi, tarihin en kısa sürede kesin sonuç alınan meydan savaşlarından biridir.'
  },
  {
    id: 'tar-27',
    category: 'Tarih',
    question: 'Kutadgu Bilig (Mutluluk Veren Bilgi) adlı siyasetname türündeki ilk eserin yazarı kimdir?',
    options: ['Yusuf Has Hacip', 'Kaşgarlı Mahmud', 'Edip Ahmet Yükneki', 'Hoca Dehhani'],
    correctIndex: 0,
    explanation: 'Yusuf Has Hacip, Karahanlı hükümdarı Tabgaç Buğra Han’a sunduğu bu eseri 1069’da yazmıştır.'
  },
  {
    id: 'tar-28',
    category: 'Tarih',
    question: 'Birinci Dünya Savaşı hangi yıllar arasında gerçekleşmiştir?',
    options: ['1912 - 1913', '1914 - 1918', '1939 - 1945', '1920 - 1923'],
    correctIndex: 1,
    explanation: 'I. Dünya Savaşı 28 Temmuz 1914’te başlamış ve 11 Kasım 1918’de mütareke ile sona ermiştir.'
  },
  {
    id: 'tar-29',
    category: 'Tarih',
    question: 'İkinci Dünya Savaşı hangi olayın gerçekleşmesiyle resmen sona ermiştir?',
    options: ['Almanya’nın teslim olması', 'Japonya’nın teslim olması', 'Pearl Harbor Baskını', 'Normandiya Çıkarması'],
    correctIndex: 1,
    explanation: '2 Eylül 1945’te Missouri zırhlısında Japonya’nın teslim belgesini imzalamasıyla savaş bitmiştir.'
  },
  {
    id: 'tar-30',
    category: 'Tarih',
    question: 'Hitit Devleti’nin başkenti neresidir?',
    options: ['Hattuşa (Çorum)', 'Gordion (Ankara)', 'Sardes (Manisa)', 'Tuşpa (Van)'],
    correctIndex: 0,
    explanation: 'Hattuşa (Boğazköy/Çorum), Hitit İmparatorluğu’nun görkemli başkentidir.'
  },
  {
    id: 'tar-31',
    category: 'Tarih',
    question: 'Hammurabi Kanunları hangi antik medeniyete aittir?',
    options: ['Babil', 'Sümer', 'Asur', 'Hitit'],
    correctIndex: 0,
    explanation: 'Babil Kralı Hammurabi tarafından MÖ 1750 civarında taş stel üzerine kazınmış kanunlardır.'
  },
  {
    id: 'tar-32',
    category: 'Tarih',
    question: 'Sivas Kongresi hangi tarihte toplanmıştır?',
    options: ['23 Temmuz 1919', '4 Eylül 1919', '23 Nisan 1920', '19 Mayıs 1919'],
    correctIndex: 1,
    explanation: '4-11 Eylül 1919 tarihleri arasında toplanan Sivas Kongresi’nde milli cemiyetler tek çatı altında birleştirilmiştir.'
  },
  {
    id: 'tar-33',
    category: 'Tarih',
    question: 'Osmanlı’da ilk anayasa olan Kanun-i Esasi hangi padişah döneminde ilan edilmiştir?',
    options: ['Abdülmecid', 'II. Abdülhamid', 'III. Selim', 'II. Mahmud'],
    correctIndex: 1,
    explanation: '1876 yılında II. Abdülhamid döneminde Meşrutiyet ile birlikte Kanun-i Esasi yürürlüğe girmiştir.'
  },
  {
    id: 'tar-34',
    category: 'Tarih',
    question: 'Mimar Sinan Osmanlı’da hangi padişah dönemlerinde başmimarlık yapmıştır?',
    options: ['I. Selim, I. Süleyman, II. Selim, III. Murad', 'Yalnız Kanuni', 'Fatih ve Yavuz', 'II. Mahmud dönemi'],
    correctIndex: 0,
    explanation: 'Kanuni, II. Selim ve III. Murad dönemlerinde yarım asra yakın başmimarlık yapmıştır.'
  },
  {
    id: 'tar-35',
    category: 'Tarih',
    question: 'Amerika kıtasına 1492’de ulaşarak Yeni Dünya’yı keşfeden Cenevizli kaşif kimdir?',
    options: ['Kristof Kolomb', 'Amerigo Vespucci', 'Vasco da Gama', 'Ferdinand Macellan'],
    correctIndex: 0,
    explanation: 'Kristof Kolomb İspanyol bayrağı altında 1492’de Bahamalar’a ulaşmıştır.'
  },
  {
    id: 'tar-36',
    category: 'Tarih',
    question: 'Dünyanın çevresini dolaşan ilk deniz seferini başlatan kaşif kimdir?',
    options: ['Ferdinand Macellan', 'Marco Polo', 'Kaptan Cook', 'Bartolomeu Dias'],
    correctIndex: 0,
    explanation: 'Macellan seferi başlatmış, Filipinler’de ölünce yolculuğu Juan Sebastián Elcano tamamlamıştır.'
  },
  {
    id: 'tar-37',
    category: 'Tarih',
    question: 'Milli Mücadele döneminde "Ya istiklal ya ölüm!" parolası ilk nerede vurgulanmıştır?',
    options: ['Amasya Genelgesi', 'Erzurum Kongresi', 'Sivas Kongresi', 'TBMM Açılışı'],
    correctIndex: 2,
    explanation: 'Sivas Kongresi sırasında manda ve himaye kesin olarak reddedilirken bu ilke şiar edinilmiştir.'
  },
  {
    id: 'tar-38',
    category: 'Tarih',
    question: 'Büyük Taarruz ve Başkomutanlık Meydan Muharebesi hangi gün kazanılmıştır?',
    options: ['19 Mayıs', '23 Nisan', '30 Ağustos', '29 Ekim'],
    correctIndex: 2,
    explanation: '30 Ağustos 1922’de Dumlupınar’da kazanılan zafer Zafer Bayramı olarak kutlanır.'
  },
  {
    id: 'tar-39',
    category: 'Tarih',
    question: 'Batı Roma İmparatorluğu hangi yılda yıkılmıştır?',
    options: ['MS 476', 'MS 1453', 'MS 395', 'MÖ 27'],
    correctIndex: 0,
    explanation: 'MS 476’da son imparator Romulus Augustulus’un tahttan indirilmesiyle Orta Çağ başlamıştır.'
  },
  {
    id: 'tar-40',
    category: 'Tarih',
    question: 'Tarihte bilinen ilk Türk devleti hangisidir?',
    options: ['Asya Hun Devleti', 'Göktürk Devleti', 'Uygur Devleti', 'Avarlar'],
    correctIndex: 0,
    explanation: 'Bilinen ilk teşkilatlı Türk devleti Teoman ve Mete Han önderliğindeki Asya Hun Devleti’dir.'
  },
  {
    id: 'tar-41',
    category: 'Tarih',
    question: 'Türk ordusunda onlu teşkilat sistemini ilk kuran hükümdar kimdir?',
    options: ['Mete Han', 'Bumin Kağan', 'Atilla', 'Bilge Kağan'],
    correctIndex: 0,
    explanation: 'Mete Han’ın MÖ 209’da tahta çıkışı ve onluk ordu sistemi Türk Kara Kuvvetleri’nin kuruluş yılıdır.'
  },
  {
    id: 'tar-42',
    category: 'Tarih',
    question: 'Fransa’da mutlak krallığın simgesi olan Bastille Hapishanesi’nin basıldığı gün hangi bayramdır?',
    options: ['14 Temmuz Fransız Ulusal Bayramı', '1 Mayıs', '14 Şubat', '4 Temmuz'],
    correctIndex: 0,
    explanation: '14 Temmuz 1789’da Bastille baskını Fransız İhtilali’nin başlangıç simgesidir.'
  },
  {
    id: 'tar-43',
    category: 'Tarih',
    question: 'Osmanlı Devleti’nde Lale Devri hangi padişah döneminde yaşanmıştır?',
    options: ['III. Ahmed', 'I. Mahmud', 'II. Mustafa', 'III. Selim'],
    correctIndex: 0,
    explanation: '1718 Pasarofça Antlaşması ile 1730 Patrona Halil İsyanı arası Sultan III. Ahmed devridir.'
  },
  {
    id: 'tar-44',
    category: 'Tarih',
    question: 'Ankara Savaşı (1402) hangi iki hükümdar arasında gerçekleşmiştir?',
    options: ['Yıldırım Bayezid - Timur', 'Fatih - Uzun Hasan', 'Yavuz - Şah İsmail', 'Alparslan - Romen Diyojen'],
    correctIndex: 0,
    explanation: '1402’de Çubuk Ovası’nda Yıldırım Bayezid ile Timur orduları karşılaşmış ve Fetret Devri başlamıştır.'
  },
  {
    id: 'tar-45',
    category: 'Tarih',
    question: 'Türk kadınına milletvekili seçme ve seçilme hakkı hangi yılda tanınmıştır?',
    options: ['1926', '1930', '1934', '1938'],
    correctIndex: 2,
    explanation: '5 Aralık 1934 tarihinde yapılan anayasa değişikliği ile Türk kadınları seçme-seçilme hakkına kavuşmuştur.'
  },
  {
    id: 'tar-46',
    category: 'Tarih',
    question: 'Tarihte ilk yazılı anayasa kabul edilen ABD Anayasası hangi yılda kabul edilmiştir?',
    options: ['1776', '1787', '1804', '1865'],
    correctIndex: 1,
    explanation: 'Philadelphia Konvansiyonu’nda 1787’de kabul edilmiş ve 1789’da yürürlüğe girmiştir.'
  },
  {
    id: 'tar-47',
    category: 'Tarih',
    question: 'Preveze Deniz Zaferi (1538) hangi Osmanlı Kaptan-ı Deryası komutasında kazanılmıştır?',
    options: ['Barbaros Hayreddin Paşa', 'Piri Reis', 'Turgut Reis', 'Oruç Reis'],
    correctIndex: 0,
    explanation: 'Barbaros Hayreddin Paşa, Andrea Doria komutasındaki Haçlı donanmasını bozguna uğratmıştır.'
  },
  {
    id: 'tar-48',
    category: 'Tarih',
    question: 'Tanzimat Fermanı hangi yıl ilan edilmiştir?',
    options: ['1808', '1839', '1856', '1876'],
    correctIndex: 1,
    explanation: 'Gülhane Hatt-ı Hümayunu 3 Kasım 1839’da Mustafa Reşid Paşa tarafından okunmuştur.'
  },
  {
    id: 'tar-49',
    category: 'Tarih',
    question: 'Kıbrıs Barış Harekatı hangi yılda gerçekleştirilmiştir?',
    options: ['1960', '1971', '1974', '1983'],
    correctIndex: 2,
    explanation: 'Türk Silahlı Kuvvetleri 20 Temmuz 1974’te adadaki barış ve güvenliği sağlamak için harekatı başlatmıştır.'
  },
  {
    id: 'tar-50',
    category: 'Tarih',
    question: 'İngiltere’de Sanayi Devrimi’ni başlatan en önemli teknolojik icat nedir?',
    options: ['Buhar Makinesi', 'Telgraf', 'Dizel Motor', 'Matbaa'],
    correctIndex: 0,
    explanation: 'James Watt’ın geliştirdiği buhar makinesi fabrikalarda ve lokomotiflerde köklü devrim yaratmıştır.'
  },
  {
    id: 'tar-51',
    category: 'Tarih',
    question: 'Montrö Boğazlar Sözleşmesi hangi yılda imzalanarak Türk Boğazları’nın tam egemenliği sağlanmıştır?',
    options: ['1923', '1932', '1936', '1939'],
    correctIndex: 2,
    explanation: '20 Temmuz 1936’da imzalanan Montrö Sözleşmesi ile Boğazlar Komisyonu lağvedilmiş ve kontrol Türkiye’ye geçmiştir.'
  },
  {
    id: 'tar-52',
    category: 'Tarih',
    question: 'Hatay Devleti Türkiye Cumhuriyeti’ne hangi yılda katılmıştır?',
    options: ['1923', '1936', '1938', '1939'],
    correctIndex: 3,
    explanation: 'Hatay Millet Meclisi’nin 1939’daki oybirliği kararıyla anavatana katılmıştır.'
  },
  {
    id: 'tar-53',
    category: 'Tarih',
    question: 'İbn-i Sina’nın tıp alanındaki yüzyıllarca Avrupa üniversitelerinde okutulan eseri hangisidir?',
    options: ['El-Kanun fi’t-Tıbb', 'Kitabü’ş-Şifa', 'Kitabü’l-Kimya', 'Fususü’l-Hikem'],
    correctIndex: 0,
    explanation: 'El-Kanun fi’t-Tıbb (Tıbbın Kanunu), modern tıbbın öncüsü dev bir ansiklopedidir.'
  },
  {
    id: 'tar-54',
    category: 'Tarih',
    question: 'Osmanlı Devleti’nde Lale Devri’nde Avrupa’ya gönderilen ilk geçici elçi kimdir?',
    options: ['28 Çelebi Mehmed Efendi', 'Ebuseleme Efendi', 'Yusuf Agah Efendi', 'Ahmet Resmi Efendi'],
    correctIndex: 0,
    explanation: '28 Çelebi Mehmed Efendi Paris’e gönderilmiş ve Sefaretname’sini kaleme almıştır.'
  },
  {
    id: 'tar-55',
    category: 'Tarih',
    question: 'Berlin Duvarı hangi yılda yıkılmıştır?',
    options: ['1985', '1989', '1991', '1995'],
    correctIndex: 1,
    explanation: '9 Kasım 1989’da Berlin Duvarı yıkılarak Soğuk Savaş döneminin kapanışı simgelenmiştir.'
  },
  {
    id: 'tar-56',
    category: 'Tarih',
    question: 'Sovyetler Birliği (SSCB) hangi yıl resmen dağılmıştır?',
    options: ['1989', '1990', '1991', '1993'],
    correctIndex: 2,
    explanation: '26 Aralık 1991’de Sovyetler Birliği resmen feshedilmiştir.'
  },
  {
    id: 'tar-57',
    category: 'Tarih',
    question: 'Çin Seddi hangi amaçla inşa edilmeye başlanmıştır?',
    options: ['Ticaret yolunu korumak', 'Kuzeyden gelen göçebe (Hun) akınlarını durdurmak', 'Su taşkınlarını önlemek', 'Törensel sınır çizmek'],
    correctIndex: 1,
    explanation: 'Çin hanedanları özellikle Hun ve Moğol akınlarına karşı savunma amacıyla seddi inşa etmiştir.'
  },
  {
    id: 'tar-58',
    category: 'Tarih',
    question: 'Osmanlı Devleti’nde Yeniçeri Ocağı’nı kaldıran padişah kimdir?',
    options: ['III. Selim', 'II. Mahmud', 'Abdülaziz', 'II. Abdülhamid'],
    correctIndex: 1,
    explanation: '1826 yılında Vaka-i Hayriye olayıyla II. Mahmud yeni ordu (Asakir-i Mansure-i Muhammediye) kurmuştur.'
  },
  {
    id: 'tar-59',
    category: 'Tarih',
    question: 'Milletler Cemiyeti (Cemiyet-i Akvam) yerine 1945’te kurulan küresel örgüt hangisidir?',
    options: ['NATO', 'Birleşmiş Milletler (BM)', 'Avrupa Konseyi', 'Varşova Paktı'],
    correctIndex: 1,
    explanation: 'San Francisco Konferansı sonrası 24 Ekim 1945’te Birleşmiş Milletler resmen kurulmuştur.'
  },
  {
    id: 'tar-60',
    category: 'Tarih',
    question: 'Atatürk’ün kaleme aldığı ve 1919-1927 yıllarını anlatan tarihi eseri hangisidir?',
    options: ['Nutuk', 'Geometri', 'Zabit ve Kumandan ile Hasbihal', 'Medeni Bilgiler'],
    correctIndex: 0,
    explanation: 'Nutuk, Atatürk’ün 1927 CHP kurultayında 6 gün boyunca okuduğu tarihi vesikadır.'
  }
];
