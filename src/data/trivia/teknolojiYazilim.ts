import { TriviaQuestion } from './types';

export const TEKNOLOJI_YAZILIM_QUESTIONS: TriviaQuestion[] = [
  {
    id: 'tek-1',
    category: 'Teknoloji & Yazılım',
    question: 'World Wide Web (WWW) sistemini ve HTML dilini 1989’da CERN’de icat eden bilgisayar bilimcisi kimdir?',
    options: ['Bill Gates', 'Steve Jobs', 'Tim Berners-Lee', 'Linus Torvalds'],
    correctIndex: 2,
    explanation: 'Sir Tim Berners-Lee, internet üzerinde hipermetin tabanlı web ağını geliştirmiştir.'
  },
  {
    id: 'tek-2',
    category: 'Teknoloji & Yazılım',
    question: 'Linux çekirdeğini (kernel) 1991 yılında geliştiren ve açık kaynak dünyasını başlatan Finli yazılımcı kimdir?',
    options: ['Linus Torvalds', 'Richard Stallman', 'Ken Thompson', 'Dennis Ritchie'],
    correctIndex: 0,
    explanation: 'Linus Torvalds, Helsinki Üniversitesi’nde öğrenciyken Linux çekirdeğini yazıp dünyayla paylaşmıştır.'
  },
  {
    id: 'tek-3',
    category: 'Teknoloji & Yazılım',
    question: 'Tarihteki ilk bilgisayar programcısı kabul edilen İngiliz kadın matematikçi kimdir?',
    options: ['Ada Lovelace', 'Grace Hopper', 'Margaret Hamilton', 'Joan Clarke'],
    correctIndex: 0,
    explanation: 'Ada Lovelace, Charles Babbage’in Fark Motoru için yazdığı Bernoulli sayıları algoritmasıyla ilk programcıdır.'
  },
  {
    id: 'tek-4',
    category: 'Teknoloji & Yazılım',
    question: 'Python programlama dilinin yaratıcısı olan Hollandalı yazılımcı kimdir?',
    options: ['Guido van Rossum', 'Bjarne Stroustrup', 'James Gosling', 'Brendan Eich'],
    correctIndex: 0,
    explanation: 'Guido van Rossum, 1991 yılında Monty Python komedi grubundan esinlenerek Python’ı geliştirmiştir.'
  },
  {
    id: 'tek-5',
    category: 'Teknoloji & Yazılım',
    question: 'JavaScript programlama dilini 1995 yılında sadece 10 günde tasarlayan bilgisayar mühendisi kimdir?',
    options: ['Brendan Eich', 'Anders Hejlsberg', 'Rasmus Lerdorf', 'Yukihiro Matsumoto'],
    correctIndex: 0,
    explanation: 'Brendan Eich, Netscape Navigator tarayıcısı için Mocha adıyla JavaScript’i 10 günde yaratmıştır.'
  },
  {
    id: 'tek-6',
    category: 'Teknoloji & Yazılım',
    question: 'C programlama dilini ve Unix işletim sistemini Bell Laboratuvarları’nda geliştiren efsanevi bilim insanı kimdir?',
    options: ['Dennis Ritchie', 'Alan Turing', 'John von Neumann', 'Donald Knuth'],
    correctIndex: 0,
    explanation: 'Dennis Ritchie, modern yazılım dünyasının temel taşı olan C dilinin yaratıcısıdır.'
  },
  {
    id: 'tek-7',
    category: 'Teknoloji & Yazılım',
    question: 'İnternetin atası kabul edilen ve 1969’da ABD Savunma Bakanlığı tarafından kurulan ilk ağ sistemi nedir?',
    options: ['ARPANET', 'Ethernet', 'World Wide Web', 'Telnet'],
    correctIndex: 0,
    explanation: 'ARPANET, paket anahtarlamalı ilk bilgisayar ağı olup modern internetin temelini atmıştır.'
  },
  {
    id: 'tek-8',
    category: 'Teknoloji & Yazılım',
    question: 'Bilgisayar biliminin kurucusu kabul edilen ve İkinci Dünya Savaşı’nda Enigma şifresini kıran İngiliz dahi kimdir?',
    options: ['Alan Turing', 'Charles Babbage', 'Claude Shannon', 'John McCarthy'],
    correctIndex: 0,
    explanation: 'Alan Turing, Turing Makinesi konsepti ve Bletchley Park’taki çalışmalarıyla yapay zeka ve bilişimin babasıdır.'
  },
  {
    id: 'tek-9',
    category: 'Teknoloji & Yazılım',
    question: 'Web sayfalarında görsel stilleri, renkleri ve sayfa düzenini tanımlamak için kullanılan standart teknoloji hangisidir?',
    options: ['CSS (Cascading Style Sheets)', 'SQL', 'JSON', 'XML'],
    correctIndex: 0,
    explanation: 'CSS, HTML iskeletine görsel tasarım, duyarlı (responsive) yerleşim ve estetik kazandırır.'
  },
  {
    id: 'tek-10',
    category: 'Teknoloji & Yazılım',
    question: 'Bilgisayar mimarisinde 1 Bayt (Byte) kaç Bit’ten (0 veya 1 ikili basamak) oluşur?',
    options: ['8 Bit', '4 Bit', '16 Bit', '32 Bit'],
    correctIndex: 0,
    explanation: '1 Byte 8 bittir ve 2^8 = 256 farklı karakter veya değeri temsil edebilir.'
  },
  {
    id: 'tek-11',
    category: 'Teknoloji & Yazılım',
    question: 'Git dağıtık versiyon kontrol sisteminin yaratıcısı kimdir?',
    options: ['Linus Torvalds', 'Mark Zuckerberg', 'Satya Nadella', 'Larry Page'],
    correctIndex: 0,
    explanation: 'Linus Torvalds, Linux çekirdeği geliştirmesini hızlandırmak için 2005 yılında Git’i tasarlamıştır.'
  },
  {
    id: 'tek-12',
    category: 'Teknoloji & Yazılım',
    question: 'İlişkisel veritabanlarını sorgulamak ve yönetmek için kullanılan standart dil hangisidir?',
    options: ['SQL (Structured Query Language)', 'HTML', 'NoSQL', 'HTTP'],
    correctIndex: 0,
    explanation: 'SQL, ilişkisel tablolar üzerinde veri ekleme, silme, güncelleme ve filtreleme yapar.'
  },
  {
    id: 'tek-13',
    category: 'Teknoloji & Yazılım',
    question: 'React JavaScript kütüphanesini geliştiren ve açık kaynak olarak dünyaya sunan teknoloji şirketi hangisidir?',
    options: ['Meta (Facebook)', 'Google', 'Microsoft', 'Apple'],
    correctIndex: 0,
    explanation: 'Jordan Walke tarafından geliştirilen React, 2013’te Facebook (Meta) tarafından açık kaynak yapılmıştır.'
  },
  {
    id: 'tek-14',
    category: 'Teknoloji & Yazılım',
    question: 'Modern akıllı telefonlarda yaygın kullanılan Android işletim sisteminin tabanı hangi işletim sistemi çekirdeğine dayanır?',
    options: ['Linux Çekirdeği', 'Windows NT', 'FreeBSD', 'MS-DOS'],
    correctIndex: 0,
    explanation: 'Android, Google tarafından geliştirilen açık kaynaklı Linux çekirdeği üzerine inşa edilmiştir.'
  },
  {
    id: 'tek-15',
    category: 'Teknoloji & Yazılım',
    question: 'Bilgisayar donanımında verilerin geçici olarak tutulduğu ve elektrik kesildiğinde sıfırlanan hızlı bellek birimi hangisidir?',
    options: ['RAM (Random Access Memory)', 'ROM', 'SSD', 'Sabit Disk (HDD)'],
    correctIndex: 0,
    explanation: 'RAM, işlemcinin o an aktif olarak kullandığı program ve değişkenleri tutan uçucu bellektir.'
  },
  {
    id: 'tek-16',
    category: 'Teknoloji & Yazılım',
    question: 'Web adreslerinin başında yer alan "HTTPS" protokolündeki sondaki "S" harfi neyi ifade eder?',
    options: ['Secure (Güvenli - SSL/TLS Şifrelemeli)', 'Server', 'System', 'Speed'],
    correctIndex: 0,
    explanation: 'HTTPS, tarayıcı ile sunucu arasındaki veri trafiğinin TLS/SSL ile şifrelendiğini belirtir.'
  },
  {
    id: 'tek-17',
    category: 'Teknoloji & Yazılım',
    question: 'Apple şirketinin kurucu ortakları kimlerdir?',
    options: ['Steve Jobs, Steve Wozniak, Ronald Wayne', 'Bill Gates ve Paul Allen', 'Larry Page ve Sergey Brin', 'Gordon Moore ve Robert Noyce'],
    correctIndex: 0,
    explanation: 'Apple Computer 1 Nisan 1976’da Cupertino’da bir garajda Jobs, Wozniak ve Wayne tarafından kuruldu.'
  },
  {
    id: 'tek-18',
    category: 'Teknoloji & Yazılım',
    question: 'Yapay zeka modellerinde "LLM" kısaltması ne anlama gelir?',
    options: ['Large Language Model (Büyük Dil Modeli)', 'Logical Learning Machine', 'Linear Level Matrix', 'Low Latency Module'],
    correctIndex: 0,
    explanation: 'Büyük Dil Modelleri, devasa metin verileriyle eğitilmiş derin öğrenme modelleridir.'
  },
  {
    id: 'tek-19',
    category: 'Teknoloji & Yazılım',
    question: 'TypeScript programlama dilini JavaScript’e statik tip güvenliği kazandırmak amacıyla geliştiren şirket hangisidir?',
    options: ['Microsoft', 'Google', 'Oracle', 'Mozilla'],
    correctIndex: 0,
    explanation: 'Anders Hejlsberg öncülüğünde Microsoft tarafından 2012 yılında piyasaya sunulmuştur.'
  },
  {
    id: 'tek-20',
    category: 'Teknoloji & Yazılım',
    question: 'Blokzincir (Blockchain) teknolojisinin ilk pratik uygulaması olan Bitcoin’in gizemli kurucusu hangi takma adı kullanmıştır?',
    options: ['Satoshi Nakamoto', 'Nick Szabo', 'Hal Finney', 'Vitalik Buterin'],
    correctIndex: 0,
    explanation: '2008 yılında Bitcoin teknik makalesini yayımlayan anonim kişinin/grubun mahlası Satoshi Nakamoto’dur.'
  },
  {
    id: 'tek-21',
    category: 'Teknoloji & Yazılım',
    question: 'Web geliştirmede "API" kısaltmasının açılımı nedir?',
    options: ['Application Programming Interface (Uygulama Programlama Arayüzü)', 'Automated Program Integration', 'Advanced Protocol Internet', 'Application Process Index'],
    correctIndex: 0,
    explanation: 'API, iki farklı yazılım sisteminin birbiriyle veri ve fonksiyon alışverişi yapmasını sağlayan arayüzdür.'
  },
  {
    id: 'tek-22',
    category: 'Teknoloji & Yazılım',
    question: 'HTTP durum kodlarında (Status Code) "404" ne anlama gelir?',
    options: ['Not Found (İstenen sayfa/kaynak bulunamadı)', 'Unauthorized (Yetkisiz)', 'Internal Server Error', 'OK (Başarılı)'],
    correctIndex: 0,
    explanation: '404 durum kodu, istemcinin aradığı URL kaynağının sunucuda mevcut olmadığını gösterir.'
  },
  {
    id: 'tek-23',
    category: 'Teknoloji & Yazılım',
    question: 'JavaScript’te nesneleri ve veri yapılarını metin formatında iletmek için kullanılan hafif veri formatı hangisidir?',
    options: ['JSON (JavaScript Object Notation)', 'YAML', 'CSV', 'TOML'],
    correctIndex: 0,
    explanation: 'JSON, insan tarafından kolay okunabilen ve anahtar-değer çiftlerinden oluşan evrensel veri formatıdır.'
  },
  {
    id: 'tek-24',
    category: 'Teknoloji & Yazılım',
    question: 'İşlemcinin (CPU) temel hızını belirten ve saniyedeki çevrim sayısını ölçen birim nedir?',
    options: ['Hertz (GHz / MHz)', 'Bayt', 'Flops', 'Watt'],
    correctIndex: 0,
    explanation: 'Gigahertz (GHz), işlemci saat frekansının saniyede milyarlarca saat darbesi ürettiğini ifade eder.'
  },
  {
    id: 'tek-25',
    category: 'Teknoloji & Yazılım',
    question: 'Yazılım geliştirmede "Hata Ayıklama" (Debugging) teriminin kökenindeki gerçek böcek (moth) hangi öncü kadın yazılımcının sisteminde bulunmuştur?',
    options: ['Grace Hopper (Harvard Mark II bilgisayarı)', 'Ada Lovelace', 'Margaret Hamilton', 'Katherine Johnson'],
    correctIndex: 0,
    explanation: 'Amiral Grace Hopper ve ekibi 1947’de röleye sıkışan bir güveyi (moth) günlüğe yapıştırarak ilk "bug"ı kaydetmiştir.'
  },
  {
    id: 'tek-26',
    category: 'Teknoloji & Yazılım',
    question: 'Bilgisayar ağlarında her cihaza atanan benzersiz mantıksal adresleme protokolü nedir?',
    options: ['IP Adresi (Internet Protocol)', 'MAC Adresi', 'DNS', 'DHCP'],
    correctIndex: 0,
    explanation: 'IP adresi (IPv4 veya IPv6), cihazların ağ üzerinde birbirini bulmasını ve iletişim kurmasını sağlar.'
  },
  {
    id: 'tek-27',
    category: 'Teknoloji & Yazılım',
    question: 'Google arama motorunu Stanford Üniversitesi’nde doktora yaparken kuran iki kurucu ortak kimdir?',
    options: ['Larry Page ve Sergey Brin', 'Steve Jobs ve Steve Wozniak', 'Bill Gates ve Paul Allen', 'Jerry Yang ve David Filo'],
    correctIndex: 0,
    explanation: 'Larry Page ve Sergey Brin 1998’de PageRank algoritmasıyla Google’ı kurmuştur.'
  },
  {
    id: 'tek-28',
    category: 'Teknoloji & Yazılım',
    question: 'Yazılımda kodun bir koşul doğru olduğu sürece tekrar tekrar çalışmasını sağlayan temel kontrol yapısına ne denir?',
    options: ['Döngü (Loop - for, while)', 'Koşullu ifade (if-else)', 'Değişken', 'Fonksiyon'],
    correctIndex: 0,
    explanation: 'Döngüler, yinelenen işlemleri tek tek yazmak yerine belirli kurallar dahilinde otomatik tekrarlar.'
  },
  {
    id: 'tek-29',
    category: 'Teknoloji & Yazılım',
    question: 'CSS’te elemanları tek boyutlu (satır veya sütun) eksende kolayca hizalamayı sağlayan popüler yerleşim modeli nedir?',
    options: ['Flexbox (Flexible Box Layout)', 'Grid Layout', 'Float', 'Table Layout'],
    correctIndex: 0,
    explanation: 'Flexbox, boşlukları dinamik dağıtarak duyarlı arayüz elemanlarını eksenler boyunca esnek dizer.'
  },
  {
    id: 'tek-30',
    category: 'Teknoloji & Yazılım',
    question: 'Açık kaynak dünyasında popüler "Tux" maskotu (penguen) hangi projeyi temsil eder?',
    options: ['Linux İşletim Sistemi', 'GNU', 'Apache', 'Python'],
    correctIndex: 0,
    explanation: 'Tux pengueni, Larry Ewing tarafından çizilen ve Linux çekirdeğinin resmi maskotudur.'
  },
  {
    id: 'tek-31',
    category: 'Teknoloji & Yazılım',
    question: 'DNS (Domain Name System) sisteminin internetteki temel görevi nedir?',
    options: ['Alan adlarını (örn: google.com) IP adreslerine çevirmek', 'Dosyaları sıkıştırmak', 'Şifreleri korumak', 'E-postaları filtrelemek'],
    correctIndex: 0,
    explanation: 'DNS, insanların hatırladığı alan adlarını bilgisayarların anladığı sayısal IP adresleriyle eşler.'
  },
  {
    id: 'tek-32',
    category: 'Teknoloji & Yazılım',
    question: 'Modern web tarayıcılarında istemci tarafında hızlı ikili kod çalıştırmaya olanak tanıyan düşük seviyeli format nedir?',
    options: ['WebAssembly (Wasm)', 'Flash', 'Java Applet', 'ActiveX'],
    correctIndex: 0,
    explanation: 'WebAssembly, C/C++/Rust gibi dillerin derlenerek tarayıcıda neredeyse yerel hızda çalışmasını sağlar.'
  },
  {
    id: 'tek-33',
    category: 'Teknoloji & Yazılım',
    question: 'Bilgisayar grafiklerinde ve ekranlarda renkleri oluşturmak için kullanılan üç ana ışık kanalı nedir?',
    options: ['RGB (Kırmızı, Yeşil, Mavi)', 'CMYK (Camgöbeği, Macenta, Sarı, Siyah)', 'HSL', 'Pantone'],
    correctIndex: 0,
    explanation: 'RGB modeli, ışıkların toplanmasıyla ekran piksellerinde milyonlarca rengi üretir.'
  },
  {
    id: 'tek-34',
    category: 'Teknoloji & Yazılım',
    question: 'Katı Hal Sürücüleri (SSD) geleneksel Manyetik Sabit Disklere (HDD) göre neden çok daha hızlıdır?',
    options: ['Mekanik hareketli parça bulunmayıp flaş bellek çiplerinde elektronik okunması', 'Daha büyük olması', 'Daha çok elektrik harcaması', 'Plakaların daha hızlı dönmesi'],
    correctIndex: 0,
    explanation: 'SSD’ler NAND flaş bellek teknolojisi kullanarak mikro saniyeler içinde rastgele erişim sağlar.'
  },
  {
    id: 'tek-35',
    category: 'Teknoloji & Yazılım',
    question: 'İlk mikroişlemci kabul edilen "Intel 4004" hangi yılda üretilmiştir?',
    options: ['1971', '1960', '1981', '1990'],
    correctIndex: 0,
    explanation: 'Federico Faggin ve Ted Hoff tarafından 1971’de tasarlanan 4-bitlik 4004, ilk ticari mikroişlemcidir.'
  },
  {
    id: 'tek-36',
    category: 'Teknoloji & Yazılım',
    question: 'Kullanıcının şifresine ek olarak telefonuna gelen SMS veya doğrulama koduyla giriş yapmasına ne denir?',
    options: ['İki Aşamalı Doğrulama (2FA / MFA)', 'Biyometrik Kilit', 'VPN Tüneli', 'Firewall'],
    correctIndex: 0,
    explanation: 'Two-Factor Authentication, bildiğiniz bir şey (şifre) ile sahip olduğunuz bir şeyi (cihaz) birleştirir.'
  },
  {
    id: 'tek-37',
    category: 'Teknoloji & Yazılım',
    question: 'Yapay sinir ağlarında (Deep Learning) ağırlıkların hataya göre güncellenmesini sağlayan temel algoritma nedir?',
    options: ['Geriye Yayılım (Backpropagation)', 'K-Means', 'Dijkstra Algoritması', 'Hızlı Sıralama'],
    correctIndex: 0,
    explanation: 'Backpropagation, zincir kuralı türevleriyle çıktı hatasını katmanlar boyunca geriye doğru yayar.'
  },
  {
    id: 'tek-38',
    category: 'Teknoloji & Yazılım',
    question: 'Kablosuz ağ teknolojisi Wi-Fi’ın IEEE standart numarası hangisidir?',
    options: ['IEEE 802.11', 'IEEE 802.3', 'IEEE 802.15', 'IEEE 1394'],
    correctIndex: 0,
    explanation: 'IEEE 802.11 ailesi kablosuz yerel alan ağları (WLAN / Wi-Fi) iletişim protokolleridir.'
  },
  {
    id: 'tek-39',
    category: 'Teknoloji & Yazılım',
    question: 'Kısa mesafeli kablosuz radyo dalgası iletişimi sağlayan "Bluetooth" adı nereden gelmektedir?',
    options: ['10. yüzyıl Danimarka Kralı Harald Bluetooth (Harald Mavi Diş)', 'Mavi renkli bir LED lamba tasarımından', 'Silikon Vadisi’ndeki bir tepeden', 'Diş hekimliği aletinden'],
    correctIndex: 0,
    explanation: 'İskandinav kabilelerini birleştiren Kral Harald Bluetooth gibi cihazları kablosuz birleştirmesi amaçlanmıştır.'
  },
  {
    id: 'tek-40',
    category: 'Teknoloji & Yazılım',
    question: 'Node.js çalışma ortamı JavaScript kodlarını sunucu tarafında hangi tarayıcı motoru üzerinde yürütür?',
    options: ['Google Chrome V8 Motoru', 'SpiderMonkey', 'JavaScriptCore (WebKit)', 'Chakra'],
    correctIndex: 0,
    explanation: 'Ryan Dahl tarafından 2009’da geliştirilen Node.js, C++ ile yazılmış Chrome V8 motorunu kullanır.'
  },
  {
    id: 'tek-41',
    category: 'Teknoloji & Yazılım',
    question: 'Kuantum bilgisayarlarında klasik bitlerin (0 veya 1) yerine hem 0 hem 1 süperpozisyonunu alabilen temel birim nedir?',
    options: ['Kübit (Qubit / Quantum Bit)', 'Foton', 'Transistör', 'Nöron'],
    correctIndex: 0,
    explanation: 'Kübitler kuantum süperpozisyon ve dolanıklık ilkeleriyle paralel hesaplama gücü sağlar.'
  },
  {
    id: 'tek-42',
    category: 'Teknoloji & Yazılım',
    question: 'Yazılım mimarisinde bir uygulamanın bağımsız küçük servislere bölünerek çalıştırılması modeline ne ad verilir?',
    options: ['Mikroservis Mimarisi (Microservices)', 'Monolitik Mimari', 'P2P Mimarisi', 'İstemci-Sunucu'],
    correctIndex: 0,
    explanation: 'Mikroservisler her işlevin kendi veritabanı ve API’siyle bağımsız ölçeklenmesini sağlar.'
  },
  {
    id: 'tek-43',
    category: 'Teknoloji & Yazılım',
    question: 'Uygulamaları işletim sistemi seviyesinde yalıtılmış paketler (container) halinde çalıştırmaya yarayan açık kaynak araç nedir?',
    options: ['Docker', 'VirtualBox', 'VMware', 'Kubernetes'],
    correctIndex: 0,
    explanation: 'Docker, tüm bağımlılıkları içeren hafif konteynerler oluşturarak "benim makinemde çalışıyordu" sorununu çözer.'
  },
  {
    id: 'tek-44',
    category: 'Teknoloji & Yazılım',
    question: 'Yapay zeka terminolojisinde "Overfitting" (Aşırı Uyum) ne anlama gelir?',
    options: ['Modelin eğitim verilerini ezberleyip yeni görülmemiş verilerde başarısız olması', 'Modelin çok hızlı eğitilmesi', 'Modelin hiç öğrenememesi', 'Veri setinin çok küçük olması'],
    correctIndex: 0,
    explanation: 'Overfitting, modelin genelleştirme yeteneğini kaybederek gürültüyü bile ezberlemesidir.'
  },
  {
    id: 'tek-45',
    category: 'Teknoloji & Yazılım',
    question: 'Moore Yasası (Moore’s Law) temel olarak neyi öngörmüştür?',
    options: ['Bir mikroçipteki transistör sayısının yaklaşık her iki yılda bir ikiye katlanacağını', 'İnternet hızının her yıl üçe katlanacağını', 'Sabit disklerin ucuzlayacağını', 'Yazılımların yavaşlayacağını'],
    correctIndex: 0,
    explanation: 'Intel kurucusu Gordon Moore 1965’te yarı iletken entegrasyonunun bu geometrik artışını formüle etmiştir.'
  },
  {
    id: 'tek-46',
    category: 'Teknoloji & Yazılım',
    question: 'GitHub ve GitLab gibi platformlarda başkasının projesini kendi hesabınıza klonlayıp katkı sunmaya ne denir?',
    options: ['Fork (Çatallama)', 'Merge', 'Commit', 'Pull Request'],
    correctIndex: 0,
    explanation: 'Fork işlemi, kaynak deponun bağımsız bir kopyasını alarak üzerinde geliştirme yapmayı sağlar.'
  },
  {
    id: 'tek-47',
    category: 'Teknoloji & Yazılım',
    question: 'Veri yapılarında son giren ilk çıkar (LIFO - Last In First Out) prensibiyle çalışan yapı hangisidir?',
    options: ['Yığın (Stack)', 'Kuyruk (Queue - FIFO)', 'Bağlı Liste (Linked List)', 'Ağaç (Tree)'],
    correctIndex: 0,
    explanation: 'Stack yapısına eklenen son eleman (push) ilk olarak çıkarılır (pop).'
  },
  {
    id: 'tek-48',
    category: 'Teknoloji & Yazılım',
    question: 'Web sayfalarında kullanıcı giriş bilgilerini ve tercihlerini tarayıcıda saklayan küçük veri parçacıklarına ne ad verilir?',
    options: ['Çerez (Cookie)', 'Cache (Önbellek)', 'Token', 'Proxy'],
    correctIndex: 0,
    explanation: 'HTTP Cookie’ler sunucu tarafından istemciye gönderilip oturum durumunu takip etmek için saklanır.'
  },
  {
    id: 'tek-49',
    category: 'Teknoloji & Yazılım',
    question: 'C++ programlama dilini 1979’da C diline nesne yönelimli sınıflar ekleyerek geliştiren Danimarkalı bilim insanı kimdir?',
    options: ['Bjarne Stroustrup', 'Niklaus Wirth', 'Ken Thompson', 'Anders Hejlsberg'],
    correctIndex: 0,
    explanation: 'Bjarne Stroustrup "C with Classes" adıyla başladığı projeyi C++ olarak geliştirmiştir.'
  },
  {
    id: 'tek-50',
    category: 'Teknoloji & Yazılım',
    question: 'Nesne Yönelimli Programlamada (OOP) bir sınıfın özelliklerinin başka bir sınıfa aktarılmasına ne denir?',
    options: ['Kalıtım / Miras Alma (Inheritance)', 'Kapsülleme (Encapsulation)', 'Çok Biçimlilik (Polymorphism)', 'Soyutlama (Abstraction)'],
    correctIndex: 0,
    explanation: 'Inheritance, üst sınıfın (parent class) metot ve alanlarını alt sınıfa (subclass) aktarır.'
  },
  {
    id: 'tek-51',
    category: 'Teknoloji & Yazılım',
    question: 'Veritabanlarında "ACID" prensiplerindeki "A" harfi neyi ifade eder?',
    options: ['Atomicity (Bölünemezlik - ya hep ya hiç)', 'Availability', 'Accuracy', 'Authentication'],
    correctIndex: 0,
    explanation: 'Atomisite, bir transaction içindeki adımlardan biri başarısız olursa tüm işlemin geri alınmasını sağlar.'
  },
  {
    id: 'tek-52',
    category: 'Teknoloji & Yazılım',
    question: 'Modern web uygulamalarında sayfa yenilenmeden arka planda asenkron veri alışverişi yapma tekniğine ne ad verilir?',
    options: ['AJAX / Fetch API', 'IFrame', 'FTP', 'Telnet'],
    correctIndex: 0,
    explanation: 'AJAX ve modern Fetch API, tarayıcıda sayfa akışı kesilmeden sunucudan JSON/XML çeker.'
  },
  {
    id: 'tek-53',
    category: 'Teknoloji & Yazılım',
    question: 'Siber güvenlikte kullanıcıyı sahte web sitelerine veya e-postalara yönlendirip şifrelerini çalma saldırısına ne ad verilir?',
    options: ['Oltalama (Phishing)', 'DDoS Saldırısı', 'Man-in-the-Middle', 'Ransomware'],
    correctIndex: 0,
    explanation: 'Phishing (oltalama), banka veya kurum taklidi yaparak kullanıcı bilgilerini ele geçirmeyi hedefler.'
  },
  {
    id: 'tek-54',
    category: 'Teknoloji & Yazılım',
    question: 'Dünyanın ilk programlanabilir genel amaçlı elektronik bilgisayarı hangisidir?',
    options: ['ENIAC (1945)', 'UNIVAC', 'Colossus', 'Z3'],
    correctIndex: 0,
    explanation: 'Pennsylvania Üniversitesi’nde geliştirilen ENIAC, 18.000 vakum tüpüyle çalışan dev bir hesaplayıcıydı.'
  },
  {
    id: 'tek-55',
    category: 'Teknoloji & Yazılım',
    question: 'Web geliştirmede "CSS Box Model" (Kutu Modeli) hangi 4 katmandan oluşur?',
    options: ['Content (İçerik), Padding (İç Boşluk), Border (Kenarlık), Margin (Dış Boşluk)', 'Width, Height, Top, Left', 'Font, Color, Background, Shadow', 'Flex, Grid, Inline, Block'],
    correctIndex: 0,
    explanation: 'Tüm HTML kutuları sırasıyla içerik, dolgu boşluğu, kenarlık ve dış kenar boşluğundan meydana gelir.'
  },
  {
    id: 'tek-56',
    category: 'Teknoloji & Yazılım',
    question: 'Akıllı sözleşmeler (Smart Contracts) çalıştırma özelliğiyle blokzincir dünyasında ikinci nesli başlatan platform hangisidir?',
    options: ['Ethereum', 'Bitcoin', 'Litecoin', 'Monero'],
    correctIndex: 0,
    explanation: 'Vitalik Buterin tarafından kurulan Ethereum, Solidity diliyle programlanabilir merkeziyetsiz uygulamalara yol açtı.'
  },
  {
    id: 'tek-57',
    category: 'Teknoloji & Yazılım',
    question: 'Grafik İşlemci Birimi (GPU) mimarisini yapay zeka ve paralel hesaplama için CUDA platformuyla açan lider çip üreticisi kimdir?',
    options: ['NVIDIA', 'Intel', 'AMD', 'Qualcomm'],
    correctIndex: 0,
    explanation: 'NVIDIA, Jensen Huang liderliğinde GPU’ları yapay zeka devriminin birincil donanımı haline getirmiştir.'
  },
  {
    id: 'tek-58',
    category: 'Teknoloji & Yazılım',
    question: 'Optik fiber kablolarda veriler hangi fiziksel ortam ve sinyal türüyle ışık hızında iletilir?',
    options: ['Cam/Plastik fiber lifler içinde Işık (Lazer/LED) sinyalleriyle', 'Bakır kabloda elektrikle', 'Radyo dalgalarıyla', 'Manyetik bantla'],
    correctIndex: 0,
    explanation: 'Fiber optik, toplam iç yansıma prensibiyle ışık palslerini kilometrelerce mesafeye kayıpsız taşır.'
  },
  {
    id: 'tek-59',
    category: 'Teknoloji & Yazılım',
    question: 'Yazılım testlerinde tek tek fonksiyonların veya metodların doğru çalıştığını denetleyen en temel test türü hangisidir?',
    options: ['Birim Testi (Unit Test)', 'Entegrasyon Testi', 'Kullanıcı Kabul Testi (UAT)', 'Yük Testi (Load Test)'],
    correctIndex: 0,
    explanation: 'Unit testler kodun en küçük yapıtaşlarının beklenen girdiye doğru çıktıyı verdiğini doğrular.'
  },
  {
    id: 'tek-60',
    category: 'Teknoloji & Yazılım',
    question: 'Yapay zeka modellerinin metin girdi parçalarını sayılara ve vektör uzayına dönüştürme işlemine ne ad verilir?',
    options: ['Tokenizasyon ve Gömme (Embedding)', 'Derleme (Compilation)', 'Render etme', 'Şifreleme (Hashing)'],
    correctIndex: 0,
    explanation: 'Embedding vektörleri kelimelerin ve kavramların anlamsal yakınlıklarını çok boyutlu uzayda matematiksel olarak temsil eder.'
  }
];
