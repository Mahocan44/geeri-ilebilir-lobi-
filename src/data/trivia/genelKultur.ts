import { TriviaQuestion } from './types';

export const GENEL_KULTUR_QUESTIONS: TriviaQuestion[] = [
  {
    id: 'gk-1',
    category: 'Genel Kültür',
    question: 'Türkiye Cumhuriyeti’nin başkenti neresidir?',
    options: ['İstanbul', 'Ankara', 'İzmir', 'Bursa'],
    correctIndex: 1,
    explanation: 'Ankara, 13 Ekim 1923 tarihinde Türkiye’nin başkenti ilan edilmiştir.'
  },
  {
    id: 'gk-2',
    category: 'Genel Kültür',
    question: 'Periyodik tabloda "Au" simgesi hangi elementi temsil eder?',
    options: ['Gümüş', 'Altın', 'Bakır', 'Alüminyum'],
    correctIndex: 1,
    explanation: 'Au simgesi Latince Aurum (ışıldayan şafak) kelimesinden gelir ve altını temsil eder.'
  },
  {
    id: 'gk-3',
    category: 'Genel Kültür',
    question: 'Dünyanın en derin noktası olan Mariana Çukuru hangi okyanustadır?',
    options: ['Atlantik Okyanusu', 'Hint Okyanusu', 'Büyük (Pasifik) Okyanus', 'Arktik Okyanusu'],
    correctIndex: 2,
    explanation: 'Mariana Çukuru, Büyük Okyanus’ta yer alır ve yaklaşık 11.000 metre derinliğe sahiptir.'
  },
  {
    id: 'gk-4',
    category: 'Genel Kültür',
    question: 'Pusulada "N" harfi hangi ana yönü gösterir?',
    options: ['Kuzey', 'Güney', 'Doğu', 'Batı'],
    correctIndex: 0,
    explanation: 'N harfi İngilizce "North" kelimesinin baş harfidir ve Kuzeyi temsil eder.'
  },
  {
    id: 'gk-5',
    category: 'Genel Kültür',
    question: 'Satranç tahtasında toplam kaç adet kare bulunur?',
    options: ['36', '48', '64', '81'],
    correctIndex: 2,
    explanation: 'Satranç tahtası 8x8 olmak üzere toplam 64 kareden oluşur.'
  },
  {
    id: 'gk-6',
    category: 'Genel Kültür',
    question: 'Güneş sistemindeki en büyük gezegen hangisidir?',
    options: ['Mars', 'Satürn', 'Neptün', 'Jüpiter'],
    correctIndex: 3,
    explanation: 'Jüpiter, Güneş Sistemi’nin kütle ve hacimce en büyük gezegenidir.'
  },
  {
    id: 'gk-7',
    category: 'Genel Kültür',
    question: 'Bir takvim yılında kaç hafta vardır?',
    options: ['48', '50', '52', '54'],
    correctIndex: 2,
    explanation: 'Normal bir takvim yılında 52 tam hafta ve 1 artık gün bulunur.'
  },
  {
    id: 'gk-8',
    category: 'Genel Kültür',
    question: 'Hangisi insan vücudundaki en sert dokudur?',
    options: ['Uyluk Kemiği', 'Diş Minesi', 'Kıkırdak', 'Tırnak'],
    correctIndex: 1,
    explanation: 'Diş minesi, %96 oranındaki mineral içeriğiyle insan vücudunun en sert yapısıdır.'
  },
  {
    id: 'gk-9',
    category: 'Genel Kültür',
    question: 'Dünyanın en kalabalık nüfusa sahip ülkesi hangisidir?',
    options: ['Çin', 'Hindistan', 'Amerika Birleşik Devletleri', 'Endonezya'],
    correctIndex: 1,
    explanation: 'Hindistan, 1.43 milyarı aşan nüfusuyla dünyanın en kalabalık ülkesidir.'
  },
  {
    id: 'gk-10',
    category: 'Genel Kültür',
    question: 'Kahvenin ana vatanı olarak kabul edilen Afrika ülkesi hangisidir?',
    options: ['Kenya', 'Etiyopya', 'Mısır', 'Madagaskar'],
    correctIndex: 1,
    explanation: 'Kahve bitkisinin kökeni Etiyopya’nın Kaffa yaylalarındaki dağ ormanlarına uzanır.'
  },
  {
    id: 'gk-11',
    category: 'Genel Kültür',
    question: 'Hangisi Nobel Ödülü verilen alanlardan biri değildir?',
    options: ['Fizik', 'Matematik', 'Edebiyat', 'Barış'],
    correctIndex: 1,
    explanation: 'Alfred Nobel’in vasiyetinde Matematik ödülü yoktur; matematikte en prestijli ödül Fields Madalyası’dır.'
  },
  {
    id: 'gk-12',
    category: 'Genel Kültür',
    question: 'Türkiye’nin uluslararası telefon ülke alan kodu nedir?',
    options: ['+49', '+90', '+44', '+33'],
    correctIndex: 1,
    explanation: '+90, Türkiye’nin ITU tarafından tahsis edilen uluslararası telefon ülke kodudur.'
  },
  {
    id: 'gk-13',
    category: 'Genel Kültür',
    question: 'Dört yapraklı yoncanın genel olarak ne getirdiğine inanılır?',
    options: ['Huzur', 'Şans', 'Sağlık', 'Zenginlik'],
    correctIndex: 1,
    explanation: 'Doğada nadir bulunan 4 yapraklı yonca halk kültüründe uğur ve şans sembolüdür.'
  },
  {
    id: 'gk-14',
    category: 'Genel Kültür',
    question: 'Standart dikey trafik ışıklarında en üstte yer alan renk hangisidir?',
    options: ['Yeşil', 'Sarı', 'Kırmızı', 'Mavi'],
    correctIndex: 2,
    explanation: 'Standart dikey trafik sinyalizasyonlarında en üstte daima Kırmızı ışık yer alır.'
  },
  {
    id: 'gk-15',
    category: 'Genel Kültür',
    question: 'Bir deste kaç adetten oluşur?',
    options: ['10', '12', '15', '20'],
    correctIndex: 0,
    explanation: 'Deste 10 adet, düzine ise 12 adet aynı tür nesneden oluşur.'
  },
  {
    id: 'gk-16',
    category: 'Genel Kültür',
    question: 'Avrupa Birliği’nin ortak para birimi hangisidir?',
    options: ['Sterlin', 'Dolar', 'Euro', 'Frank'],
    correctIndex: 2,
    explanation: 'Euro (€), 1999 yılında kabul edilen ve Eurozone ülkelerinde kullanılan ortak para birimidir.'
  },
  {
    id: 'gk-17',
    category: 'Genel Kültür',
    question: 'Dünyanın en büyük adası hangisidir?',
    options: ['Madagaskar', 'Grönland', 'Borneo', 'İzlanda'],
    correctIndex: 1,
    explanation: 'Grönland, yaklaşık 2.16 milyon km² yüzölçümü ile kıta sayılmayan dünyanın en büyük adasıdır.'
  },
  {
    id: 'gk-18',
    category: 'Genel Kültür',
    question: 'Hangisi bir kış mevsimi ayı değildir?',
    options: ['Aralık', 'Ocak', 'Şubat', 'Kasım'],
    correctIndex: 3,
    explanation: 'Kasım ayı sonbahar mevsiminin son ayıdır; kış ayları Aralık, Ocak ve Şubattır.'
  },
  {
    id: 'gk-19',
    category: 'Genel Kültür',
    question: 'Dünyanın 7 Harikası arasında günümüze kadar ayakta kalmayı başaran tek yapı hangisidir?',
    options: ['Babil’in Asma Bahçeleri', 'Keops Piramidi', 'İskenderiye Feneri', 'Rodos Heykeli'],
    correctIndex: 1,
    explanation: 'Mısır’daki Keops (Gize) Piramidi, Antik Dünyanın 7 Harikası içinde bozulmadan günümüze ulaşan tek yapıdır.'
  },
  {
    id: 'gk-20',
    category: 'Genel Kültür',
    question: 'Hangi hayvanın sütü doğal olarak pembe renklidir?',
    options: ['Flamingo', 'Su Aygırı (Hipopotam)', 'Mavi Balina', 'Koala'],
    correctIndex: 1,
    explanation: 'Su aygırının salgıladığı özel asitler sütüyle birleştiğinde süte pembe bir ton kazandırır.'
  },
  {
    id: 'gk-21',
    category: 'Genel Kültür',
    question: 'Dünya Sağlık Örgütü’nün uluslararası kısaltması nedir?',
    options: ['UNICEF', 'WHO', 'UNESCO', 'NATO'],
    correctIndex: 1,
    explanation: 'WHO (World Health Organization), Birleşmiş Milletler’e bağlı Dünya Sağlık Örgütü’dür.'
  },
  {
    id: 'gk-22',
    category: 'Genel Kültür',
    question: 'Gökkuşağında toplam kaç ana renk görülür?',
    options: ['5', '6', '7', '8'],
    correctIndex: 2,
    explanation: 'Gökkuşağında kırmızı, turuncu, sarı, yeşil, mavi, lacivert ve mor olmak üzere 7 renk ayırt edilir.'
  },
  {
    id: 'gk-23',
    category: 'Genel Kültür',
    question: 'Olimpiyat Oyunları kaç yılda bir düzenlenir?',
    options: ['2', '3', '4', '5'],
    correctIndex: 2,
    explanation: 'Yaz ve Kış Olimpiyat Oyunları 4 yılda bir gerçekleştirilir.'
  },
  {
    id: 'gk-24',
    category: 'Genel Kültür',
    question: 'Bir futbol maçı normal sürede kaç dakikadır?',
    options: ['80', '90', '100', '120'],
    correctIndex: 1,
    explanation: 'Futbol maçı 45’er dakikalık iki devre halinde toplam 90 dakikadır.'
  },
  {
    id: 'gk-25',
    category: 'Genel Kültür',
    question: 'Güneşe en yakın gezegen hangisidir?',
    options: ['Venüs', 'Merkür', 'Mars', 'Dünya'],
    correctIndex: 1,
    explanation: 'Merkür, Güneş’e ortalama 58 milyon km mesafeyle en yakın gezegendir.'
  },
  {
    id: 'gk-26',
    category: 'Genel Kültür',
    question: 'Tavla tahtasında her oyuncunun kaç pulu vardır?',
    options: ['10', '12', '15', '16'],
    correctIndex: 2,
    explanation: 'Tavlada her oyuncu 15 pulla oyuna başlar (toplam 30 pul).'
  },
  {
    id: 'gk-27',
    category: 'Genel Kültür',
    question: 'Hangisi Akdeniz diyetiyle özdeşleşmiş en temel sağlıklı yağdır?',
    options: ['Tereyağı', 'Ayçiçek yağı', 'Zeytinyağı', 'Margarin'],
    correctIndex: 2,
    explanation: 'Zeytinyağı, tekli doymamış yağ asitleri ve antioksidanlarıyla Akdeniz mutfağının temelidir.'
  },
  {
    id: 'gk-28',
    category: 'Genel Kültür',
    question: 'Bir günde toplam kaç saat ve dakika vardır?',
    options: ['24 saat (1440 dk)', '24 saat (1200 dk)', '20 saat (1200 dk)', '25 saat (1500 dk)'],
    correctIndex: 0,
    explanation: 'Bir gün 24 saat olup 24 x 60 = 1440 dakikadır.'
  },
  {
    id: 'gk-29',
    category: 'Genel Kültür',
    question: 'Dünyanın en çok konuşulan ana dili hangisidir?',
    options: ['İngilizce', 'Mandarin Çincesi', 'İspanyolca', 'Arapça'],
    correctIndex: 1,
    explanation: 'Mandarin Çincesi, 900 milyondan fazla yerli konuşuruyla dünyada en çok ana dil olarak konuşulan dildir.'
  },
  {
    id: 'gk-30',
    category: 'Genel Kültür',
    question: 'Süveyş Kanalı hangi iki denizi birbirine bağlar?',
    options: ['Karadeniz - Marmara', 'Akdeniz - Kızıldeniz', 'Baltık - Kuzey Denizi', 'Manş - Atlas Okyanusu'],
    correctIndex: 1,
    explanation: '1869’da açılan Süveyş Kanalı, Akdeniz’i Kızıldeniz ve Hint Okyanusu’na bağlar.'
  },
  {
    id: 'gk-31',
    category: 'Genel Kültür',
    question: 'Hangi hayvan karada yaşayan en hızlı hayvandır?',
    options: ['Aslan', 'Çita', 'Ceylan', 'At'],
    correctIndex: 1,
    explanation: 'Çita, saatte 110-120 km hıza birkaç saniyede ulaşabilen en hızlı kara memelisidir.'
  },
  {
    id: 'gk-32',
    category: 'Genel Kültür',
    question: 'Arıların bal üretmek için çiçeklerden topladığı tatlı sıvıya ne ad verilir?',
    options: ['Polen', 'Nektar', 'Propolis', 'Reçine'],
    correctIndex: 1,
    explanation: 'Nektar, çiçeklerin salgıladığı şekerli sıvıdır; arılar bunu kovanda bala dönüştürür.'
  },
  {
    id: 'gk-33',
    category: 'Genel Kültür',
    question: 'Standart bir iskambil destesinde kaç kart bulunur?',
    options: ['48', '52', '54', '60'],
    correctIndex: 1,
    explanation: 'Jokersiz standart bir deste 4 takımda 13’er karttan olmak üzere 52 karttır.'
  },
  {
    id: 'gk-34',
    category: 'Genel Kültür',
    question: 'Müziğin ritmini ve temposunu düzenli vuruşlarla belirten alet hangisidir?',
    options: ['Akort aleti', 'Metronom', 'Diyapazon', 'Trompet'],
    correctIndex: 1,
    explanation: 'Metronom, sabit tempoda tık sesleri çıkararak müzisyene ritim rehberliği yapar.'
  },
  {
    id: 'gk-35',
    category: 'Genel Kültür',
    question: 'Dünya Çevre Günü her yıl hangi tarihte kutlanır?',
    options: ['22 Nisan', '5 Haziran', '1 Mayıs', '21 Mart'],
    correctIndex: 1,
    explanation: '5 Haziran, 1972 Stockholm Konferansı anısına Dünya Çevre Günü ilan edilmiştir.'
  },
  {
    id: 'gk-36',
    category: 'Genel Kültür',
    question: 'Bir üçgenin iç açıları toplamı kaç derecedir?',
    options: ['90', '180', '270', '360'],
    correctIndex: 1,
    explanation: 'Öklid geometrisinde tüm düzlemsel üçgenlerin iç açıları toplamı daima 180 derecedir.'
  },
  {
    id: 'gk-37',
    category: 'Genel Kültür',
    question: 'Türkiye’nin ilk yerli otomobil markasının kısaltması nedir?',
    options: ['TOGG', 'DEVRİM', 'ANADOL', 'BMC'],
    correctIndex: 0,
    explanation: 'TOGG (Türkiye’nin Otomobili Girişim Grubu), Türkiye’nin ilk yerli elektrikli akıllı otomobil markasıdır.'
  },
  {
    id: 'gk-38',
    category: 'Genel Kültür',
    question: 'İngiltere’nin ünlü saat kulesi Big Ben hangi şehirdedir?',
    options: ['Manchester', 'Liverpool', 'Londra', 'Oxford'],
    correctIndex: 2,
    explanation: 'Big Ben çanı ve Elizabeth Kulesi, Londra’daki Westminster Sarayı’nın bir parçasıdır.'
  },
  {
    id: 'gk-39',
    category: 'Genel Kültür',
    question: 'Deniz seviyesinde saf su kaç santigrat derecede donar?',
    options: ['-4 °C', '0 °C', '4 °C', '10 °C'],
    correctIndex: 1,
    explanation: '1 atmosfer basınç altında saf su 0 santigrat derecede buz haline geçer.'
  },
  {
    id: 'gk-40',
    category: 'Genel Kültür',
    question: 'Hangisi bir turunçgil (narenciye) meyvesi değildir?',
    options: ['Portakal', 'Greyfurt', 'Muz', 'Mandalina'],
    correctIndex: 2,
    explanation: 'Muz tropikal bir meyvedir; portakal, mandalina, limon ve greyfurt turunçgiller familyasındandır.'
  },
  {
    id: 'gk-41',
    category: 'Genel Kültür',
    question: 'Uluslararası Kızılhaç ve Kızılay hareketinin Türkiye’deki temsilcisi kuruluş nedir?',
    options: ['Yeşilay', 'Türk Kızılayı', 'AKUT', 'AFAD'],
    correctIndex: 1,
    explanation: 'Türk Kızılayı 1868 yılında Hilal-i Ahmer adıyla kurulmuş insani yardım teşkilatıdır.'
  },
  {
    id: 'gk-42',
    category: 'Genel Kültür',
    question: 'Gökyüzünün gündüz saatlerinde mavi görünmesinin temel fiziksel nedeni nedir?',
    options: ['Güneşin mavi ışık yayması', 'Rayleigh saçılması', 'Okyanusların yansıması', 'Bulutların kırılması'],
    correctIndex: 1,
    explanation: 'Güneş ışığındaki kısa dalga boylu mavi ışığın atmosferdeki gaz moleküllerince saçılmasıdır.'
  },
  {
    id: 'gk-43',
    category: 'Genel Kültür',
    question: 'Hangisi bir asal sayıdır?',
    options: ['9', '15', '21', '23'],
    correctIndex: 3,
    explanation: '23 yalnızca 1’e ve kendisine bölünebildiği için asal sayıdır.'
  },
  {
    id: 'gk-44',
    category: 'Genel Kültür',
    question: 'Bir orkestrayı yöneten kişiye ne ad verilir?',
    options: ['Solist', 'Şef (Kondüktör)', 'Koreograf', 'Piyanist'],
    correctIndex: 1,
    explanation: 'Orkestra şefi baget ve el hareketleriyle orkestranın temposunu ve dinamizmini yönetir.'
  },
  {
    id: 'gk-45',
    category: 'Genel Kültür',
    question: 'Matruşka adı verilen iç içe geçen ahşap bebekler hangi ülkenin simgesidir?',
    options: ['Polonya', 'Rusya', 'Almanya', 'Norveç'],
    correctIndex: 1,
    explanation: 'Matruşka bebekleri, geleneksel Rus el sanatlarının en bilinen simgesidir.'
  },
  {
    id: 'gk-46',
    category: 'Genel Kültür',
    question: 'Tuzun kimyasal adı ve formülü nedir?',
    options: ['Sodyum Klorür (NaCl)', 'Potasyum Nitrat (KNO3)', 'Kalsiyum Karbonat (CaCO3)', 'Sodyum Bikarbonat (NaHCO3)'],
    correctIndex: 0,
    explanation: 'Sofra tuzu, sodyum ve klor iyonlarından oluşan NaCl bileşiğidir.'
  },
  {
    id: 'gk-47',
    category: 'Genel Kültür',
    question: 'Bir maraton koşucusu ne tür bir spor dalıyla uğraşır?',
    options: ['Yüzme', 'Atletizm', 'Kürek', 'Jimnastik'],
    correctIndex: 1,
    explanation: 'Maraton, atletizmin uzun mesafe yol koşuları kategorisindedir.'
  },
  {
    id: 'gk-48',
    category: 'Genel Kültür',
    question: 'Güneş battıktan sonra gökyüzünde parlayan "Akşam Yıldızı" veya "Çoban Yıldızı" aslında hangi gezegendir?',
    options: ['Mars', 'Venüs', 'Jüpiter', 'Satürn'],
    correctIndex: 1,
    explanation: 'Venüs, kalın bulut tabakasının yüksek yansıtıcılığı sayesinde gökyüzündeki en parlak gezegendir.'
  },
  {
    id: 'gk-49',
    category: 'Genel Kültür',
    question: 'Eiffel Kulesi hangi şehirde yer almaktadır?',
    options: ['Lyon', 'Paris', 'Marsilya', 'Bordeaux'],
    correctIndex: 1,
    explanation: 'Eiffel Kulesi, 1889 Dünya Fuarı için Gustave Eiffel tarafından Paris’te inşa edilmiştir.'
  },
  {
    id: 'gk-50',
    category: 'Genel Kültür',
    question: 'Hangisi Türkiye’de resmi tatil olarak kutlanan bir gün değildir?',
    options: ['29 Ekim', '19 Mayıs', '1 Ocak', '14 Şubat'],
    correctIndex: 3,
    explanation: '14 Şubat Sevgililer Günü resmi tatil değildir.'
  },
  {
    id: 'gk-51',
    category: 'Genel Kültür',
    question: 'Peynir üretiminde sütün pıhtılaşmasını sağlayan enzime ne ad verilir?',
    options: ['Maya (Rennet)', 'Nişasta', 'Gluten', 'Pektin'],
    correctIndex: 0,
    explanation: 'Peynir mayası (rennet/kimozin enzimi), kazein proteinini çökelterek pıhtı oluşturur.'
  },
  {
    id: 'gk-52',
    category: 'Genel Kültür',
    question: 'Dünyada kaç kıta olduğu genel coğrafi kabulde en yaygındır?',
    options: ['5', '6', '7', '8'],
    correctIndex: 2,
    explanation: 'Asya, Afrika, Kuzey Amerika, Güney Amerika, Antarktika, Avrupa ve Avustralya olmak üzere 7 kıta modeli yaygındır.'
  },
  {
    id: 'gk-53',
    category: 'Genel Kültür',
    question: 'Bir dairenin çevresinin çapına oranını ifade eden sabit sayı hangisidir?',
    options: ['Euler sayısı (e)', 'Pi sayısı (π)', 'Altın Oran (φ)', 'Planck sabiti (h)'],
    correctIndex: 1,
    explanation: 'Pi (π) sayısı yaklaşık 3.14159 değerinde irrasyonel bir matematiksel sabittir.'
  },
  {
    id: 'gk-54',
    category: 'Genel Kültür',
    question: 'Fotoğrafçılıkta ışığın lense girdiği açıklığın boyutunu belirleyen mekanizmaya ne denir?',
    options: ['Enstantane', 'Diyafram', 'İSO', 'Flaş'],
    correctIndex: 1,
    explanation: 'Diyafram (aperture), göze giren ışık miktarını ve alan derinliğini kontrol eder.'
  },
  {
    id: 'gk-55',
    category: 'Genel Kültür',
    question: 'UNESCO Dünya Mirası listesindeki Peri Bacaları hangi ilimizdedir?',
    options: ['Nevşehir', 'Konya', 'Antalya', 'Eskişehir'],
    correctIndex: 0,
    explanation: 'Kapadokya ve Peri Bacaları oluşumları Nevşehir il sınırları içinde yer alır.'
  },
  {
    id: 'gk-56',
    category: 'Genel Kültür',
    question: 'Hangisi Türk kahvesinin geleneksel pişirme kabıdır?',
    options: ['Çaydanlık', 'Cezve', 'Semaver', 'Karaf'],
    correctIndex: 1,
    explanation: 'Türk kahvesi bakır veya pirinç cezvede kısık ateşte veya közde köpürtülerek pişirilir.'
  },
  {
    id: 'gk-57',
    category: 'Genel Kültür',
    question: 'Kağıt para basma yetkisine sahip tek resmi banka hangisidir?',
    options: ['Ziraat Bankası', 'Türkiye Cumhuriyet Merkez Bankası (TCMB)', 'İş Bankası', 'Halkbank'],
    correctIndex: 1,
    explanation: 'TCMB, Türkiye’de emisyon ve banknot basma imtiyazına sahip tek kurumdur.'
  },
  {
    id: 'gk-58',
    category: 'Genel Kültür',
    question: 'Hangisi insan vücudunun en uzun ve en güçlü kemiğidir?',
    options: ['Uyluk Kemiği (Femur)', 'Kaval Kemiği', 'Pazı Kemiği', 'Kaburga'],
    correctIndex: 0,
    explanation: 'Femur (uyluk kemiği), vücut ağırlığını taşıyan en büyük ve en mukavim kemiktir.'
  },
  {
    id: 'gk-59',
    category: 'Genel Kültür',
    question: 'Dünya Sağlık Örgütü’ne göre sağlıklı bir yetişkinin günde ortalama kaç litre su tüketmesi önerilir?',
    options: ['0.5 - 1 Litre', '2 - 2.5 Litre', '5 - 6 Litre', '8 Litre'],
    correctIndex: 1,
    explanation: 'Yetişkin bir insanın metabolik dengesi için günde yaklaşık 2 ila 2.5 litre sıvı tüketimi tavsiye edilir.'
  },
  {
    id: 'gk-60',
    category: 'Genel Kültür',
    question: 'Satrançta şahı tehdit altına alan hamleye ne ad verilir?',
    options: ['Rok', 'Pat', 'Şah çekmek', 'Gambit'],
    correctIndex: 2,
    explanation: 'Bir taş doğrudan rakip şaha saldırı pozisyonu aldığında buna "şah çekmek" denir.'
  }
];
