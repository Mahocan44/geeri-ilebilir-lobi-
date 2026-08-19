import { TriviaQuestion } from './types';

export const GOZ_ERISILEBILIRLIK_QUESTIONS: TriviaQuestion[] = [
  {
    id: 'goz-1',
    category: 'Göz & Erişilebilirlik',
    question: 'Görme engelliler için 6 kabartma noktalı alfabe sistemini 1824 yılında geliştiren Fransız mucit kimdir?',
    options: ['Louis Braille', 'Valentin Haüy', 'Charles Barbier', 'Helen Keller'],
    correctIndex: 0,
    explanation: 'Louis Braille, henüz 15 yaşındayken Charles Barbier’in gece yazısından esinlenerek evrensel Braille alfabesini icat etmiştir.'
  },
  {
    id: 'goz-2',
    category: 'Göz & Erişilebilirlik',
    question: 'Gözde ışığa duyarlı fotoreseptör hücrelerin (koni ve çubuk hücreleri) bulunduğu en iç tabaka hangisidir?',
    options: ['Kornea', 'İris', 'Retina (Ağ Tabaka)', 'Sklera'],
    correctIndex: 2,
    explanation: 'Retina, ışık sinyallerini elektrik darbelerine dönüştürerek optik sinir aracılığıyla beyne ileten duyarlı tabakadır.'
  },
  {
    id: 'goz-3',
    category: 'Göz & Erişilebilirlik',
    question: 'Görme engelliler için geliştirilen bir Paralimpik takım sporu olan ve içinde zil bulunan topla oynanan oyun hangisidir?',
    options: ['Golbol (Goalball)', 'Boccia', 'Tekerlekli Sandalye Ragbisi', 'Körler Voleybolu'],
    correctIndex: 0,
    explanation: 'Golbol, 1946’da 2. Dünya Savaşı gazileri için geliştirilen, üçer kişilik takımların gözleri bantlı oynadığı işitsel oyundur.'
  },
  {
    id: 'goz-4',
    category: 'Göz & Erişilebilirlik',
    question: 'Kaldırımlarda görme engelli bireylerin bastonlarıyla yönlerini ve durak noktalarını bulmalarını sağlayan kabartmalı sarı taşlara ne denir?',
    options: ['Hissedilebilir Yüzey (Kılavuz / Uyarıcı İz)', 'Asfalt Kaplama', 'Bordür Taşı', 'Mozaik'],
    correctIndex: 0,
    explanation: 'Çubuklu yüzey yön gösterici (kılavuz), noktalı yüzey ise tehlike/dur uyarısı veren hissedilebilir yüzeydir.'
  },
  {
    id: 'goz-5',
    category: 'Göz & Erişilebilirlik',
    question: 'Web Erişilebilirliği Kılavuzu’nun uluslararası standart kısaltması nedir?',
    options: ['WCAG (Web Content Accessibility Guidelines)', 'W3C Standard', 'ARIA Web', 'ISO Accessibility'],
    correctIndex: 0,
    explanation: 'W3C tarafından hazırlanan WCAG (2.1 ve 2.2), dijital ortamların herkes için erişilebilir olmasını sağlayan temel standarttır.'
  },
  {
    id: 'goz-6',
    category: 'Göz & Erişilebilirlik',
    question: 'Görme engellilerin bağımsız hareketinde en yaygın ve güvenilir yol arkadaşı olan beyaz bastonun uluslararası günü ne zamandır?',
    options: ['15 Ekim (Dünya Beyaz Baston ve Güvenlik Günü)', '3 Aralık', '1 Mayıs', '23 Nisan'],
    correctIndex: 0,
    explanation: '15 Ekim, tüm dünyada beyaz bastonun bağımsızlık ve güvenlik sembolü olarak kutlandığı gündür.'
  },
  {
    id: 'goz-7',
    category: 'Göz & Erişilebilirlik',
    question: 'Gözün renkleri algılamasını sağlayan fotoreseptör hücreler hangileridir?',
    options: ['Koni Hücreleri (Koniler)', 'Çubuk Hücreleri (Rodlar)', 'Gangliyon Hücreleri', 'Amakrin Hücreleri'],
    correctIndex: 0,
    explanation: 'Koni hücreleri aydınlıkta kırmızı, yeşil ve mavi renkleri ayırt eder; çubuk hücreleri ise loş ışık ve gece görüşünü sağlar.'
  },
  {
    id: 'goz-8',
    category: 'Göz & Erişilebilirlik',
    question: 'Göz merceğinin saydamlığını kaybederek matlaşması ve bulanık görmeye yol açması hastalığına ne ad verilir?',
    options: ['Katarakt', 'Glokom (Göz Tansiyonu)', 'Miyop', 'Astigmat'],
    correctIndex: 0,
    explanation: 'Katarakt, yaşa veya travmaya bağlı mercek proteinlerinin yapısının bozulmasıyla oluşur ve ameliyatla düzeltilebilir.'
  },
  {
    id: 'goz-9',
    category: 'Göz & Erişilebilirlik',
    question: 'Ekran okuyucu yazılımlar (NVDA, JAWS, VoiceOver, TalkBack) ekrandaki grafikleri seslendirirken hangi HTML özniteliğini okur?',
    options: ['alt (Alternatif Metin)', 'src', 'title', 'href'],
    correctIndex: 0,
    explanation: 'HTML resim etiketindeki alt="" özniteliği, görselin içeriğini metin olarak tanımlayarak ekran okuyucuya aktarır.'
  },
  {
    id: 'goz-10',
    category: 'Göz & Erişilebilirlik',
    question: 'Görme engelli bireylere rehberlik etmek üzere özel olarak eğitilen köpeklere ne ad verilir?',
    options: ['Rehber Köpek (Guide Dog)', 'Çoban Köpeği', 'Arama Kurtarma Köpeği', 'Terapi Köpeği'],
    correctIndex: 0,
    explanation: 'Rehber köpekler engelleri haber verme, merdiven ve karşıdan karşıya geçişlerde sahibine güvenli rehberlik yapar.'
  },
  {
    id: 'goz-11',
    category: 'Göz & Erişilebilirlik',
    question: 'Web standartlarında WAI-ARIA’nın açılımı nedir?',
    options: ['Accessible Rich Internet Applications', 'Automated Responsive Interface Audio', 'Application Resource Index Access', 'All Readers Integration Act'],
    correctIndex: 0,
    explanation: 'WAI-ARIA, dinamik web içeriklerinin ekran okuyucular tarafından doğru roller ve durumlarla algılanmasını sağlar.'
  },
  {
    id: 'goz-12',
    category: 'Göz & Erişilebilirlik',
    question: 'Göz içi sıvı basıncının yükselerek görme sinirine zarar vermesi ve sessiz görme kaybına yol açması hastalığı nedir?',
    options: ['Glokom (Göz Tansiyonu / Karasu)', 'Katarakt', 'Arpacık', 'Konjonktivit'],
    correctIndex: 0,
    explanation: 'Glokom sinsi ilerleyebilen bir hastalıktır ve erken teşhisle görme sinirinin korunması mümkündür.'
  },
  {
    id: 'goz-13',
    category: 'Göz & Erişilebilirlik',
    question: 'Braille (Körler) alfabesinde tek bir hücre (kare) toplam kaç noktadan oluşur?',
    options: ['6 nokta (2 sütun x 3 satır)', '8 nokta', '4 nokta', '9 nokta'],
    correctIndex: 0,
    explanation: 'Standart Braille hücresinde sol sütunda 1-2-3, sağ sütunda 4-5-6 olmak üzere 6 kabartma nokta bulunur.'
  },
  {
    id: 'goz-14',
    category: 'Göz & Erişilebilirlik',
    question: 'Hem görme hem işitme engelli olmasına rağmen üniversite mezunu olup yazarlık ve aktivistlik yapan ünlü tarihi şahsiyet kimdir?',
    options: ['Helen Keller (1880-1968)', 'Laura Bridgman', 'Anne Sullivan', 'Haben Girma'],
    correctIndex: 0,
    explanation: 'Helen Keller, öğretmeni Anne Sullivan yardımıyla dokunarak öğrenmiş, kitaplar yazmış ve dünyayı dolaşmıştır.'
  },
  {
    id: 'goz-15',
    category: 'Göz & Erişilebilirlik',
    question: 'Kişinin yakını net görüp uzağı bulanık görmesi kırma kusuruna ne ad verilir?',
    options: ['Miyopi (Miyop)', 'Hipermetropi', 'Presbiyopi', 'Şaşılık'],
    correctIndex: 0,
    explanation: 'Miyopide göz küresi normalden uzun veya kornea kırıcılığı fazla olduğundan görüntü retinanın önüne düşer (içbükey mercekle düzeltilir).'
  },
  {
    id: 'goz-16',
    category: 'Göz & Erişilebilirlik',
    question: 'Gözün en önünde yer alan, ışığı ilk kıran şeffaf ve damarsız kubbe şeklindeki doku hangisidir?',
    options: ['Kornea (Saydam Tabaka)', 'Göz Bebeği', 'İris', 'Sert Tabaka'],
    correctIndex: 0,
    explanation: 'Kornea, gözün penceresi gibidir ve kırıcılık gücünün yaklaşık üçte ikisini sağlar.'
  },
  {
    id: 'goz-17',
    category: 'Göz & Erişilebilirlik',
    question: 'Web sitelerinde metin ile arka plan rengi arasındaki kontrast oranı WCAG AA standardında normal metinler için en az kaç olmalıdır?',
    options: ['4.5 : 1', '2.0 : 1', '3.0 : 1', '7.0 : 1'],
    correctIndex: 0,
    explanation: 'WCAG AA standardına göre normal gövde metinlerinde okunabilirlik için kontrast oranı en az 4.5:1 olmalıdır.'
  },
  {
    id: 'goz-18',
    category: 'Göz & Erişilebilirlik',
    question: 'Görme engelli bireylerin bilgisayarda ekranı kabartma olarak okumalarını sağlayan donanım aygıtı hangisidir?',
    options: ['Yenilenebilir Braille Ekran (Braille Display)', 'Braille Yazıcı', 'Kabartma Daktilo', 'Optik Tarayıcı'],
    correctIndex: 0,
    explanation: 'Braille Display, altındaki piezoelektrik iğnelerle ekrandaki metinleri anlık kabartma satırına dönüştürür.'
  },
  {
    id: 'goz-19',
    category: 'Göz & Erişilebilirlik',
    question: 'Göz bebeğinin (pupilla) ışığa göre büyüyüp küçülmesini sağlayan renkli kaslı tabaka hangisidir?',
    options: ['İris', 'Sklera', 'Retina', 'Koroit'],
    correctIndex: 0,
    explanation: 'İris, parlak ışıkta büzülerek göz bebeğini küçültür, karanlıkta ise genişletir.'
  },
  {
    id: 'goz-20',
    category: 'Göz & Erişilebilirlik',
    question: 'Görme engelliler futbolunda (B1 / Sesi Görenler) saha kenarında kalenin arkasında durup oyuncuları sesle yönlendiren görevliye ne denir?',
    options: ['Kılavuz (Yönlendirici / Guide)', 'Hakem', 'Kaleci Antrenörü', 'Gözlemci'],
    correctIndex: 0,
    explanation: 'Kılavuz, hücum yönünde kale arkasından bağırma komutlarıyla forvet oyuncusuna mesafeyi ve açıyı bildirir.'
  },
  {
    id: 'goz-21',
    category: 'Göz & Erişilebilirlik',
    question: 'İnsan retinasında merkezi keskin görmeyi sağlayan ve sarı nokta olarak bilinen bölgenin tıbbi adı nedir?',
    options: ['Makula (Macula Lutea / Fovea)', 'Optik Disk', 'Kör Nokta', 'Siliyer Cisim'],
    correctIndex: 0,
    explanation: 'Makula (fovea centralis), koni hücrelerinin en yoğun olduğu ve okuma, yüz tanıma gibi ayrıntılı görmeyi sağlayan merkezdir.'
  },
  {
    id: 'goz-22',
    category: 'Göz & Erişilebilirlik',
    question: 'Windows işletim sisteminde tamamen ücretsiz ve açık kaynak kodlu olarak geliştirilen popüler ekran okuyucu hangisidir?',
    options: ['NVDA (NonVisual Desktop Access)', 'JAWS', 'Narrator', 'ZoomText'],
    correctIndex: 0,
    explanation: 'NVDA, Michael Curran ve James Teh tarafından Avustralya’da başlatılan küresel açık kaynaklı ekran okuyucudur.'
  },
  {
    id: 'goz-23',
    category: 'Göz & Erişilebilirlik',
    question: 'Gözyaşının göze sağladığı en önemli koruyucu ve fizyolojik faydalar nelerdir?',
    options: ['Korneayı nemlendirmek, oksijen sağlamak ve lizozim enzimiyle mikropları öldürmek', 'Göz rengini değiştirmek', 'Kataraktı önlemek', 'Göz tansiyonunu sıfırlamak'],
    correctIndex: 0,
    explanation: 'Gözyaşı filmi (lipid, sulu ve mukus tabaka) kornea yüzeyini pürüzsüz ve enfeksiyonlara karşı korumalı tutar.'
  },
  {
    id: 'goz-24',
    category: 'Göz & Erişilebilirlik',
    question: 'Görme engelliler için sinema, tiyatro ve televizyon yapımlarında diyalog aralarında mekan, jest ve aksiyonun anlatılmasına ne denir?',
    options: ['Sesli Betimleme (Audio Description)', 'Dublaj', 'Altyazı', 'Foley'],
    correctIndex: 0,
    explanation: 'Sesli betimleme, görsel ayrıntıların konuşma boşluklarında spiker tarafından aktarılması sanatıdır.'
  },
  {
    id: 'goz-25',
    category: 'Göz & Erişilebilirlik',
    question: 'Retinada optik sinirin çıktığı ve hiç fotoreseptör hücresi bulunmayan görmesiz alana ne ad verilir?',
    options: ['Kör Nokta (Optik Disk)', 'Sarı Nokta', 'Kornea', 'Ora Serrata'],
    correctIndex: 0,
    explanation: 'Kör noktada ışığı algılayan alıcı hücre bulunmaz ancak beyin iki gözün verisiyle bu boşluğu tamamlar.'
  },
  {
    id: 'goz-26',
    category: 'Göz & Erişilebilirlik',
    question: 'Renk körlüğünde (Daltonizm) en yaygın görülen renk ayırt etme güçlüğü hangi iki renk arasındadır?',
    options: ['Kırmızı - Yeşil', 'Mavi - Sarı', 'Siyah - Beyaz', 'Mor - Pembe'],
    correctIndex: 0,
    explanation: 'Kırmızı-yeşil renk körlüğü X kromozomuna bağlı çekinik genle taşınır ve erkeklerde daha sık görülür.'
  },
  {
    id: 'goz-27',
    category: 'Göz & Erişilebilirlik',
    question: 'Klavye ile web sayfasında gezinirken bir bağlantı veya düğme seçildiğinde etrafında beliren çizgiye ne denir?',
    options: ['Odak Çerçevesi (Focus Ring / Focus Indicator)', 'Hover Efekti', 'Border Shadow', 'Margin'],
    correctIndex: 0,
    explanation: 'Focus göstergesi klavye kullanıcılarının sayfada nerede bulunduklarını takip etmelerini sağlar.'
  },
  {
    id: 'goz-28',
    category: 'Göz & Erişilebilirlik',
    question: 'Apple cihazlarında (iOS, macOS, watchOS) yerleşik olarak bulunan ekran okuyucunun adı nedir?',
    options: ['VoiceOver', 'TalkBack', 'Narrator', 'Orca'],
    correctIndex: 0,
    explanation: 'VoiceOver, 2005’ten bu yana Apple işletim sistemlerine entegre çalışan ekran okuma teknolojisidir.'
  },
  {
    id: 'goz-29',
    category: 'Göz & Erişilebilirlik',
    question: 'Android işletim sisteminde yerleşik gelen resmi ekran okuyucunun adı nedir?',
    options: ['TalkBack', 'VoiceOver', 'Voice Assistant', 'ScreenTalk'],
    correctIndex: 0,
    explanation: 'TalkBack (Android Accessibility Suite), Android cihazlarda dokunmatik hareketlerle sesli rehberlik sunar.'
  },
  {
    id: 'goz-30',
    category: 'Göz & Erişilebilirlik',
    question: 'Yaşa bağlı olarak 40 yaşından sonra göz merceğinin esnekliğini yitirmesiyle oluşan yakını görememe durumuna ne denir?',
    options: ['Presbiyopi', 'Miyopi', 'Keratokonus', 'Blefarit'],
    correctIndex: 0,
    explanation: 'Presbiyopi, merceğin uyum (akomodasyon) yeteneğinin azalması sonucu ortaya çıkan doğal bir süreçtir.'
  },
  {
    id: 'goz-31',
    category: 'Göz & Erişilebilirlik',
    question: 'Braille alfabesiyle kabartma yazı yazmaya yarayan 6 tuşlu mekanik daktiloya ne ad verilir?',
    options: ['Perkins Brailler (Perkins Daktilosu)', 'Remington', 'Monotip', 'Linotip'],
    correctIndex: 0,
    explanation: 'Perkins Daktilosu, 6 nokta ve bir boşluk çubuğuyla Braille kağıdına kabartma harfler basar.'
  },
  {
    id: 'goz-32',
    category: 'Göz & Erişilebilirlik',
    question: 'Göz kapağının iç yüzeyini ve gözün beyaz kısmını örten zar tabakasının iltihaplanmasına ne denir?',
    options: ['Konjonktivit (Kırmızı Göz)', 'Üveit', 'Keratit', 'Arpacık'],
    correctIndex: 0,
    explanation: 'Konjonktivit bakteriyel, viral veya alerjik nedenlerle gözde kızarıklık, çapaklanma ve kaşıntı yapar.'
  },
  {
    id: 'goz-33',
    category: 'Göz & Erişilebilirlik',
    question: 'Korneanın veya lensin küresel değil yumurta gibi eğri olması sonucu ışığın tek bir odakta toplanamayıp bulanık görmeye yol açmasına ne denir?',
    options: ['Astigmatizma (Astigmat)', 'Miyop', 'Hipermetrop', 'Pitozis'],
    correctIndex: 0,
    explanation: 'Astigmatizma silindirik (torik) merceklerle kırıcılık farkı dengelenerek düzeltilir.'
  },
  {
    id: 'goz-34',
    category: 'Göz & Erişilebilirlik',
    question: 'Görsel sanatlar veya müzelerde görme engellilerin eserleri anlaması için yapılan dokunsal kabartma tablolara ne denir?',
    options: ['Dokunsal Rölyef / Taktil Resim', 'Baskı Resim', 'Litografi', 'Fresk'],
    correctIndex: 0,
    explanation: 'Dokunsal modeller, parmak uçlarıyla kontur, derinlik ve form algısı kazandırır.'
  },
  {
    id: 'goz-35',
    category: 'Göz & Erişilebilirlik',
    question: 'Evrensel Tasarım (Universal Design) felsefesinin temel ilkesi nedir?',
    options: ['Ürünlerin ve mekanların özel bir uyarlamaya gerek kalmadan herkes tarafından kullanılabilecek şekilde tasarlanması', 'Yalnızca lüks tüketim için üretilmesi', 'Sadece tek bir kullanıcı grubuna odaklanması', 'Mümkün olan en karmaşık yapıya sahip olması'],
    correctIndex: 0,
    explanation: 'Evrensel tasarım, yaş, engellilik veya yetenek farkı gözetmeksizin herkesi kapsayan çözümler üretmektir.'
  },
  {
    id: 'goz-36',
    category: 'Göz & Erişilebilirlik',
    question: 'Gözün karanlığa uyum sağlamasında (gece görüşü) rol oynayan ve A vitamini türevi olan fotopigment hangisidir?',
    options: ['Rodopsin (Görme Moru)', 'Melanin', 'Hemoglobin', 'Keratin'],
    correctIndex: 0,
    explanation: 'Rodopsin, çubuk hücrelerinde ışık fotonlarını yakalar; A vitamini eksikliği gece körlüğüne (tavukkarası) yol açar.'
  },
  {
    id: 'goz-37',
    category: 'Göz & Erişilebilirlik',
    question: 'Klavye erişilebilirliğinde sayfada bir sonraki etkileşimli öğeye geçmek için en çok kullanılan standart tuş hangisidir?',
    options: ['Tab Tuşu (Geriye gitmek için Shift + Tab)', 'Enter Tuşu', 'Boşluk Tuşu', 'Ctrl Tuşu'],
    correctIndex: 0,
    explanation: 'Tab tuşu arayüzdeki düğmeler, formlar ve linkler arasında sıralı odaklanma sağlar.'
  },
  {
    id: 'goz-38',
    category: 'Göz & Erişilebilirlik',
    question: 'Göz doktorlarının görme keskinliğini ölçmek için kullandığı harf tablosuna ne ad verilir?',
    options: ['Snellen Eşeli (Snellen Tablosu)', 'İshihara Tablosu', 'Amsler Grid', 'Tonomètre'],
    correctIndex: 0,
    explanation: 'Herman Snellen tarafından 1862’de geliştirilen E, F, P, T, O, Z harfli tablo standart 20/20 görmeyi ölçer.'
  },
  {
    id: 'goz-39',
    category: 'Göz & Erişilebilirlik',
    question: 'Renk körlüğü testi için kullanılan renkli noktalardan oluşan sayılar içeren kartlara ne ad verilir?',
    options: ['İshihara Testi (Ishihara Tabloları)', 'Snellen Testi', 'Jaeger Eşeli', 'Göz Fundus'],
    correctIndex: 0,
    explanation: 'Dr. Shinobu Ishihara’nın 1917’de tasarladığı plakalar renk körlüğünü hızlıca tespit eder.'
  },
  {
    id: 'goz-40',
    category: 'Göz & Erişilebilirlik',
    question: 'Görme engelliler için geliştirilen özel satranç tahtalarının normal satrançtan temel farkı nedir?',
    options: ['Siyah karelerin hafif yüksek olması ve taşların tepesinde ayırt edici çivi/pürüz olması', 'Tahtanın yuvarlak olması', 'Zarlarla oynanması', 'Taş sayısının az olması'],
    correctIndex: 0,
    explanation: 'Karelerin delikli olması, taşların yerleştirilip dokunarak devrilmeden incelenmesini sağlar.'
  },
  {
    id: 'goz-41',
    category: 'Göz & Erişilebilirlik',
    question: 'Baston teknolojisinde ultrasonik veya lazer sensörlerle göğüs ve baş hizasındaki engelleri titreşimle haber veren bastonlara ne ad verilir?',
    options: ['Akıllı Baston (Smart Cane)', 'Standart Beyaz Baston', 'Katlanır Baston', 'Destek Bastonu'],
    correctIndex: 0,
    explanation: 'Akıllı bastonlar (WeWALK vb.), baş hizasındaki sarkan tabelaları ve ağaç dallarını sensörlerle tespit eder.'
  },
  {
    id: 'goz-42',
    category: 'Göz & Erişilebilirlik',
    question: 'Göz kırpma refleksinin temel amacı nedir?',
    options: ['Gözyaşını kornea yüzeyine yayarak gözü nemlendirmek ve yabancı maddelerden arındırmak', 'Göz kaslarını güçlendirmek', 'Uyku getirmek', 'Göz tansiyonunu artırmak'],
    correctIndex: 0,
    explanation: 'İnsanlar dakikada ortalama 15-20 kez istemsizce göz kırparak korneayı temizler ve besler.'
  },
  {
    id: 'goz-43',
    category: 'Göz & Erişilebilirlik',
    question: 'Web sayfalarında ekran okuyucu kullanıcılarının ana içeriğe doğrudan atlamasını sağlayan gizli bağlantıya ne ad verilir?',
    options: ['İçeriğe Atla Bağlantısı (Skip to Content / Skip Link)', 'Home Link', 'Footer', 'Breadcrumb'],
    correctIndex: 0,
    explanation: 'Skip Link, klavye ve ekran okuyucu kullanıcılarının onlarca menü linkini geçip doğrudan içeriğe ulaşmasını sağlar.'
  },
  {
    id: 'goz-44',
    category: 'Göz & Erişilebilirlik',
    question: 'Göz içi merceğin farklı mesafelerdeki nesneleri netlemek için şekil değiştirmesine ne ad verilir?',
    options: ['Uyum (Akomodasyon)', 'Refraksiyon', 'Polarizasyon', 'Konverjans'],
    correctIndex: 0,
    explanation: 'Siliyer kaslar kasılarak lensi kalınlaştırır ve yakındaki nesnelerin retinada net odaklanmasını sağlar.'
  },
  {
    id: 'goz-45',
    category: 'Göz & Erişilebilirlik',
    question: 'Göz siniri (Optik Sinir / Nervus Opticus) kaçıncı kranial (kafatası) siniridir?',
    options: ['2. Kranial Sinir (CN II)', '1. Kranial Sinir', '5. Kranial Sinir', '10. Kranial Sinir'],
    correctIndex: 0,
    explanation: 'Optik sinir, 1 milyondan fazla sinir lifiyle gözden beyindeki görme korteksine görüntü taşır.'
  },
  {
    id: 'goz-46',
    category: 'Göz & Erişilebilirlik',
    question: 'Görme engelli bireylerin el yazısıyla imza atabilmelerini veya satırı takip edebilmelerini sağlayan pencereli kalıba ne denir?',
    options: ['İmza Şablonu (İmza Rehberi)', 'Braille Tablet', 'Kabartma Cetvel', 'Ekran Filtresi'],
    correctIndex: 0,
    explanation: 'İmza kılavuzu, dikdörtgen bir pencereyle kalemin doğru alana imza atmasını sağlar.'
  },
  {
    id: 'goz-47',
    category: 'Göz & Erişilebilirlik',
    question: 'Trafik ışıklarında görme engellilerin güvenli geçişini sağlayan sesli sinyal sistemine ne denir?',
    options: ['Sesli Yaya Sinyalizasyonu (Akustik Yaya Butonu)', 'Radar Sensörü', 'Flaşör', 'Hız Kamerası'],
    correctIndex: 0,
    explanation: 'Farklı ritim ve ses tonlarıyla kırmızı ve yeşil ışık durumunu yayaya bildirir.'
  },
  {
    id: 'goz-48',
    category: 'Göz & Erişilebilirlik',
    question: 'Az gören bireylerin dijital ekranlardaki metinleri veya basılı kitapları büyüterek okumalarını sağlayan cihazlara ne denir?',
    options: ['Elektronik Büyüteç (Video Magnifier / CCTV)', 'Mikroskop', 'Teleskop', 'Periskop'],
    correctIndex: 0,
    explanation: 'Elektronik büyüteçler yüksek kontrast modları (siyah üstüne sarı yazı vb.) ve büyütme sağlar.'
  },
  {
    id: 'goz-49',
    category: 'Göz & Erişilebilirlik',
    question: 'Türk Lirası banknotlarında görme engellilerin para değerlerini ayırt edebilmesi için hangi özellikler bulunur?',
    options: ['Farklı banknot boyutları ve ön yüzdeki dokunsal kabartma noktalar', 'Banknotun ağırlığı', 'Kokusu', 'Renkleri'],
    correctIndex: 0,
    explanation: 'Her banknot kupürünün boyutu farklıdır ve sol üst köşede dokunsal kabartma Braille noktalar yer alır.'
  },
  {
    id: 'goz-50',
    category: 'Göz & Erişilebilirlik',
    question: 'Gözün sert beyaz dış tabakasına anatomi biliminde ne ad verilir?',
    options: ['Sklera (Göz Akı)', 'Koroit', 'Retina', 'Endotelyum'],
    correctIndex: 0,
    explanation: 'Sklera, kolajen liflerden oluşan ve göz küresinin şeklini koruyan dayanıklı dış kılıftır.'
  },
  {
    id: 'goz-51',
    category: 'Göz & Erişilebilirlik',
    question: 'Görme merkezini (Makula) etkileyen ve ileri yaşlarda görme alanının tam ortasında karanlık lekeye yol açan hastalık nedir?',
    options: ['Sarı Nokta Hastalığı (Makula Dejenerasyonu)', 'Göz Tansiyonu', 'Katarakt', 'Göz Tembelliği'],
    correctIndex: 0,
    explanation: 'Sarı nokta hastalığı kuru ve yaş tip olarak ikiye ayrılır; merkezi görüşü zayıflatırken çevre görüş korunur.'
  },
  {
    id: 'goz-52',
    category: 'Göz & Erişilebilirlik',
    question: 'Çocukluk çağında bir gözün diğerine göre net görememesi sonucu beynin o gözden gelen görüntüyü baskılamasına ne denir?',
    options: ['Göz Tembelliği (Ambliyopi)', 'Miyopi', 'Şaşılık', 'Ptozis'],
    correctIndex: 0,
    explanation: 'Erken yaşta sağlam gözün kapatılması ve kapatma tedavisiyle tembel gözün görme keskinliği artırılabilir.'
  },
  {
    id: 'goz-53',
    category: 'Göz & Erişilebilirlik',
    question: 'Braille alfabesinde kağıda elle nokta kabartmak için kullanılan sivri uçlu araca ne ad verilir?',
    options: ['Biz (Stylus)', 'Tablet', 'Kalem', 'Pres'],
    correctIndex: 0,
    explanation: 'Stylus (biz), Braille tabletinin pencerelerindeki noktalara bastırılarak kabartma oluşturur.'
  },
  {
    id: 'goz-54',
    category: 'Göz & Erişilebilirlik',
    question: '20 dakikada bir, 20 saniye boyunca, 20 fit (6 metre) uzağa bakmayı öneren göz sağlığı kuralı hangisidir?',
    options: ['20-20-20 Kuralı', '10-10 Kuralı', 'Göz Masajı Kuralı', 'Odak Çemberi'],
    correctIndex: 0,
    explanation: '20-20-20 kuralı dijital ekran karşısında göz kaslarının yorulmasını ve kurumasını önler.'
  },
  {
    id: 'goz-55',
    category: 'Göz & Erişilebilirlik',
    question: 'Göz hekimlerinin gözün iç tabakalarını (retina, damarlar, optik sinir) incelemek için kullandığı ışıklı alet nedir?',
    options: ['Oftalmoskop', 'Otoskop', 'Stetoskop', 'Laringoskop'],
    correctIndex: 0,
    explanation: 'Oftalmoskop, göz dibi (fundus) muayenesinde retinayı ayrıntılı incelemeyi sağlar.'
  },
  {
    id: 'goz-56',
    category: 'Göz & Erişilebilirlik',
    question: 'Dijital dünyada "Erişilebilirlik" (Accessibility) kavramı için yaygın kullanılan ve 11 harfi kısaltan numeronim nedir?',
    options: ['a11y', 'i18n', 'l10n', 'g11n'],
    correctIndex: 0,
    explanation: '"Accessibility" kelimesinin baş harfi A, son harfi Y ve aradaki 11 harf nedeniyle "a11y" olarak yazılır.'
  },
  {
    id: 'goz-57',
    category: 'Göz & Erişilebilirlik',
    question: 'Göz kırpma refleksi ve kornea duyusunu beyne ileten sinir hangisidir?',
    options: ['Trigeminal Sinir (5. Sinir) ve Fasiyal Sinir (7. Sinir)', 'Optik Sinir', 'Vagus Siniri', 'İşitme Siniri'],
    correctIndex: 0,
    explanation: 'Korneaya yabancı bir cisim dokunduğunda Trigeminal sinir duyuyu alır, Fasiyal sinir gözü anında kapattırır.'
  },
  {
    id: 'goz-58',
    category: 'Göz & Erişilebilirlik',
    question: 'Körler için ilk resmi okulu (Institut National des Jeunes Aveugles) 1784’te Paris’te kuran öncü eğitimci kimdir?',
    options: ['Valentin Haüy', 'Louis Braille', 'Charles Barbier', 'Denis Diderot'],
    correctIndex: 0,
    explanation: 'Valentin Haüy, kabartma harflerle görme engellilere okuma yazma öğreten dünyadaki ilk okulun kurucusudur.'
  },
  {
    id: 'goz-59',
    category: 'Göz & Erişilebilirlik',
    question: 'Görme engelli bireylerin yön ve mekan algılamasında kullandıkları ayak sesleri veya baston tıkırtılarının yankılanması yöntemine ne denir?',
    options: ['Ekoyol / Yankıyla Algılama (Echolocation)', 'Manyetizma', 'Termal Algı', 'GPS Yönü'],
    correctIndex: 0,
    explanation: 'Ekolokasyon, ses dalgalarının duvar ve engellerden dönen yankısını dinleyerek mekan boyutunu kestirme yeteneğidir.'
  },
  {
    id: 'goz-60',
    category: 'Göz & Erişilebilirlik',
    question: 'Gözlerimizin aynı nesneye hafif farklı açılardan bakması ve beynin bunları birleştirerek 3 boyutlu derinlik algılamasına ne denir?',
    options: ['Binoküler Görme / Stereopsis', 'Monoküler Görüş', 'Tünel Görüşü', 'Periferik Görüş'],
    correctIndex: 0,
    explanation: 'İki gözün birlikte çalışması (binoküler görme), mesafeleri ve derinliği 3 boyutlu algılamamızı sağlar.'
  }
];
