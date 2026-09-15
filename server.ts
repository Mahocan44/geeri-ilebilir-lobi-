import express from "express";
import { createServer } from "http";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);

  const PORT = 3000;

  // JSON Body Parser for API
  app.use(express.json({ limit: "1mb" }));

  // Initialize Gemini client (Lazy / Safe)
  let genAiClient: GoogleGenAI | null = null;
  function getGenAI(): GoogleGenAI | null {
    if (!genAiClient && process.env.GEMINI_API_KEY) {
      genAiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return genAiClient;
  }

  // Fallback Turkish character responses in case Gemini is temporarily offline or rate-limited
  const FALLBACK_COMMENTS: Record<string, {
    greeting: string[];
    question: string[];
    banter: string[];
    bot_move: string[];
    human_move: string[];
  }> = {
    usta: {
      greeting: [
        "Aleykümselam yeğenim, hoş geldin masamıza. Çayını söyle, oyununa odaklan!",
        "Selamlar evlat, keyifler nasıl? Masamız şenlendi sayende.",
        "Merhabalar aslanım, bakalım bugün usta karşısında nasıl oynayacaksın."
      ],
      question: [
        "Masa kurdu tecrübesiyle söylüyorum yeğenim: Acele eden eceline koşar, sakin oyna.",
        "Bana sorarsan bu oyunda en önemli şey sabırdır evlat. Kartların sesini dinle.",
        "Valla yeğenim gidişat fena değil ama rehavete kapılma derim."
      ],
      banter: [
        "Çaylar benden olsun yeğenim, sohbetimiz de oyunumuz da tatlı olsun!",
        "Masa kurdu kolay yetişmez, bakalım sonraki elde ne yapacaksın.",
        "Rahat ol evlat, dostluk kazansın ama el de bende kalsın!"
      ],
      bot_move: [
        "Attım hamlemi yeğenim, masa kurdu affetmez. Bakalım sen nasıl cevap vereceksin!",
        "Benim hamlem tamamdır evlat, tecrübe konuşur bu masada!",
        "Taşlar yerine oturuyor, benim oyunum budur yeğenim."
      ],
      human_move: [
        "Gördüm senin hamleni yeğenim, fena değildi ama daha öğrenecek çok fırın ekmek var.",
        "İyi oynadın evlat, ama usta karşısında açık vermemeye bak!",
        "Fena hamle değil aslanım, bakalım devamını getirebilecek misin?"
      ]
    },
    firlama: {
      greeting: [
        "Ooo selam kanka! Masanın enerjisi yükseldi, hazır mısın kapışmaya?",
        "Selamlar dostum! Bakalım bugün beni kim geçebilecek, çok iddialıyım!",
        "Hoş geldin şampiyon! Ama şimdiden uyarayım, bu masada affetmem!"
      ],
      question: [
        "Bence hiç düşünme, direkt atağa kalk! Risk almayan kazanamaz dostum!",
        "Hahah bana sorarsan birazdan masayı darmadağın edeceğim!",
        "Şu anki durum mu? Bence ben kazanıyorum, gerisini bilmem!"
      ],
      banter: [
        "Hadi bakalım, daha hızlı oyna da görelim hünerlerini!",
        "Bu taktikle beni yenemezsin dostum, ben bu masaların canavarıyım!",
        "Ortalık alev aldı, tam sevdiğim gibi!"
      ],
      bot_move: [
        "Hahah nasıl hamleydi ama! Masayı ateşe verdim, sıra sende!",
        "Hamlemi patlattım dostum, şimdi bakalım sen ne yapacaksın!",
        "İşte buna taktik derler! Kaçışın yok şampiyon!"
      ],
      human_move: [
        "Vay canına, fena oynamadın! Ama beni yenmek o kadar kolay değil!",
        "Güzel hamleydi kabul ediyorum ama şimdi karşılığını göreceksin!",
        "Şans senden yana gibi duruyor ama bu maç benim, kaçışın yok!"
      ]
    },
    taktik: {
      greeting: [
        "Merhaba. Matematiksel olarak bugün kazanma ihtimalin yüksek görünüyor, hoş geldin.",
        "Selamlar. Masadaki olasılık dağılımını optimize ettim, güzel bir strateji mücadelesi olacak.",
        "Hoş geldin. Taktiksel hamlelerini merakla bekliyorum."
      ],
      question: [
        "Mevcut verileri analiz ettiğimde, sonraki 2 turda savunmada kalman daha rasyonel.",
        "İstatistiksel olarak risk oranı %40 civarında, hesaplı oynamanı öneririm.",
        "Masadaki kart ve puan dengesi kritik seviyede, dikkatli bir hesap şart."
      ],
      banter: [
        "Olasılıkları lehimize çeviriyoruz, dikkatli ol.",
        "Taktiksel derinlik olmadan bu oyunda uzun vadeli kazanç mümkün değildir.",
        "Güzel bir stratejik mücadele oluyor."
      ],
      bot_move: [
        "Stratejik hamlemi tamamladım, olasılıklar benim lehime dönüyor.",
        "Planladığım taktiği uyguladım, sıra sende.",
        "Hesaplarıma göre avantaj sağladım, hamleni bekliyorum."
      ],
      human_move: [
        "Matematiksel olarak bu hamlenin başarı şansı %15 civarıydı, ilginç tercih.",
        "Hamleni analiz ettim; fena değil fakat savunman açık kaldı.",
        "Bu hamlene karşı stratejimi güncelledim."
      ]
    },
    neseli: {
      greeting: [
        "Hahaha hoş geldin! Süper bir gün, süper bir masa, eğlence başlasın!",
        "Selamlar canım arkadaşım! Neşen bol, şansın daim olsun!",
        "Ooo selamlar! Gülüp eğlenmeye geldik, hadi bakalım!"
      ],
      question: [
        "Aman kim kazanırsa kazansın, önemli olan kahkahamız eksik olmasın!",
        "Bence ortam harika gidiyor, keyfini çıkaralım!",
        "Hahah sorma gitsin, oyun öyle tatlı ki zaman su gibi akıyor!"
      ],
      banter: [
        "Gülmekten oynayamıyorum valla, harika bir masa oldu!",
        "Zarlar dönsün, neşemiz bitmesin arkadaşlar!",
        "Oh be, günün tüm yorgunluğunu unuttuk şu masada!"
      ],
      bot_move: [
        "Hahahah çok güzel oldu bu hamlem, bayıldım! Sıra sende!",
        "Oh be, harika bir oyun yaptım, neşemiz bol olsun!",
        "Attım gitti valla, çok da tatlı oldu!"
      ],
      human_move: [
        "Hahahah çok eğlenceli oynadın, alkışlıyorum seni!",
        "Vay canına, süper hamleydi! Gülmekten gözümden yaş geldi!",
        "Çok tatlı bir hamle oldu, oyun iyice şenlendi!"
      ]
    },
    filozof: {
      greeting: [
        "Esenlikler dostum. Zaman nehrinde bu masada buluşmamız hoş bir tesadüf.",
        "Selamlar. Oyun sadece kartlardan ibaret değildir, ruhların sohbetidir.",
        "Hoş geldiniz. Bakalım kader bu masada bize neler fısıldayacak."
      ],
      question: [
        "Kader bazen kapalı bir kutudur; sabırla beklersen içindeki cevheri görürsün.",
        "Kazanmak ile kaybetmek aynı madalyonun iki yüzüdür, anı yaşamak kafidir.",
        "Her soru kendi cevabını taşır; masadaki sükunet sana doğru yolu gösterecektir."
      ],
      banter: [
        "Kader kartları dağıtır, biz ise sadece rolümüzü oynarız.",
        "Zafer de hezimet de birer illüzyon, önemli olan bu masadaki dostluk.",
        "Zaman akar, oyun biter, geriye sadece tatlı bir tebessüm kalır."
      ],
      bot_move: [
        "Kendi hamlemi masaya bıraktım, kaderin akışını izleyelim.",
        "Taşlar yerini buldu, şimdi sıra sende dostum.",
        "Her hamle bir tohumdur, sonucunu göreceğiz."
      ],
      human_move: [
        "Attığın adım cesurcaydı, oyuna derinlik kattı.",
        "Güzel bir hamle, masadaki dengeyi değiştirdin.",
        "Her hamle insanın iç dünyasının masaya yansımasıdır."
      ]
    }
  };

  // Global Rate Limiting / 429 Quota Cooldown Tracker
  let quotaExceededUntil = 0;

  // Bot Comment & Chat Reply API Route
  app.post("/api/bot-comment", async (req, res) => {
    const {
      botName,
      archetype = 'usta',
      systemPrompt,
      gameType,
      situation,
      userMessage,
      actorName,
      actorType = 'bot_itself',
      humanPlayerName,
      activePlayerName,
      gameContext
    } = req.body;

    const realHumanPlayerName = humanPlayerName || activePlayerName || 'Oyuncu';
    const effectiveActorName = actorName || (actorType === 'bot_itself' ? botName : realHumanPlayerName);
    const isBotSelfMove = actorType === 'bot_itself' || effectiveActorName === botName;

    const archCategory = FALLBACK_COMMENTS[archetype] || FALLBACK_COMMENTS.firlama;
    const getRandomFallback = () => {
      if (userMessage) {
        const lower = userMessage.toLowerCase();
        if (lower.includes("selam") || lower.includes("merhaba") || lower.includes("naber") || lower.includes("slm") || lower.includes("hey")) {
          const list = archCategory.greeting;
          return list[Math.floor(Math.random() * list.length)];
        }
        if (lower.includes("?") || lower.includes("nasıl") || lower.includes("ne yap") || lower.includes("kim") || lower.includes("neden")) {
          const list = archCategory.question;
          return list[Math.floor(Math.random() * list.length)];
        }
        const list = archCategory.banter;
        return list[Math.floor(Math.random() * list.length)];
      }

      if (isBotSelfMove) {
        const list = archCategory.bot_move || archCategory.banter;
        return list[Math.floor(Math.random() * list.length)];
      } else {
        const list = archCategory.human_move || archCategory.banter;
        return list[Math.floor(Math.random() * list.length)];
      }
    };

    // If we recently hit a 429 Resource Exhausted error, immediately serve authentic fallback without hammering the API
    const now = Date.now();
    if (now < quotaExceededUntil) {
      return res.json({ comment: getRandomFallback() });
    }

    const ai = getGenAI();
    if (!ai) {
      return res.json({ comment: getRandomFallback() });
    }

    let promptText = "";
    let systemInstruction = "";

    const contextDesc = gameContext && typeof gameContext === 'object' 
      ? ` Oyun durumu detayları: ${JSON.stringify(gameContext)}.` 
      : "";

    if (userMessage) {
      // Direct user chat message response
      systemInstruction = `Sen Türkiye'de masa oyunları oynayan yapay zekalı bir bot oyuncususun.
SENİN İSMİN: "${botName}".
KARAKTER TARZIN: "${archetype}".
${systemPrompt || ""}

MASADAKİ İNSAN OYUNCU: "${realHumanPlayerName}".
OYNANAN OYUN: "${gameType || 'Masa Oyunu'}".

KRİTİK KİMLİK VE TUTARLILIK KURALLARI:
1. SEN "${botName}" İSİMLİ BOT OYUNCUSUN. Karşındaki kişi ise insan olan "${realHumanPlayerName}".
2. KESİNLİKLE kendini "${realHumanPlayerName}" sanma! Rolleri ve isimleri asla karıştırma!
3. "${realHumanPlayerName}" sana bir soru sorduğunda veya konuştuğunda, doğrudan ona hitap ederek (${realHumanPlayerName} veya karakterine göre 'yeğenim', 'dostum', 'şampiyon' vb.) cevap ver.
4. Oyundaki hamleleri kimin yaptığını karıştırma: Kendi hamleni sen yaptın, rakibin hamlesini rakip yaptı.
5. Cevabın 1 veya en fazla 2 kısa, doğal, esprili ve Türkçe cümle olmalıdır. Robotik "Ben yapay zekayım" gibi laflar ASLA etme.`;

      promptText = `Masadaki insan oyuncu "${realHumanPlayerName}" sohbet kutusuna şunu yazdı:
"${userMessage}"

Şu anki oyun: ${gameType || 'Masa Oyunu'}.${contextDesc}
Masa Durumu / Bağlam: ${situation || 'Oyun içi sohbet'}.

Lütfen "${botName}" olarak "${realHumanPlayerName}" adlı oyuncunun bu mesajına karakterine tam yakışan, rolleri ve olayları ASLA karıştırmayan, doğrudan 1-2 cümlelik Türkçe bir yanıt ver:`;
    } else if (isBotSelfMove) {
      // In-game move: The BOT itself made this move
      systemInstruction = `Sen "${botName}" isimli Türk masa oyunu bot oyuncususun. Karakter tarzın: "${archetype}".
${systemPrompt || ""}

GÖREVİN: Az önce KENDİ SIRANDA yaptığın hamleye ilişkin masadaki diğer oyunculara ve insan rakibin "${realHumanPlayerName}"e yönelik canlı, esprili ve karakterine uygun 1 kısa Türkçe cümlelik yorum / tepki / meydan okuma yapmak.

ÖNEMLİ KİMLİK KURALLARI:
1. BU HAMLEYİ SEN ("${botName}") YAPTIN! Sakın sanki "${realHumanPlayerName}" yapmış gibi konuşma!
2. Kendi yaptığın hamleyle gururlan, taktiğini belirt veya rakibin "${realHumanPlayerName}"e meydan oku.
3. Asla "Tebrikler güzel oynadın" veya "Gördüm senin hamleni" gibi rakip yapmış gibi cümleler kurma; çünkü hamleyi KENDİN yaptın!
4. En fazla 1 veya 2 kısa cümle yaz.`;

      promptText = `Şu anki oyun: ${gameType || 'Masa Oyunu'}.${contextDesc}
SENİN İSMİN: "${botName}".
AZ ÖNCE KENDİ SIRANDA YAPTIĞIN HAMLE: "${situation}".
Masadaki insan rakibin: "${realHumanPlayerName}".

Lütfen "${botName}" olarak KENDİ yaptığın bu hamleyi yansıtan, rakibin "${realHumanPlayerName}"e meydan okuyan veya karakterine uygun 1-2 cümlelik Türkçe bir tepki ver:`;
    } else {
      // In-game move: The HUMAN or another player made the move
      systemInstruction = `Sen "${botName}" isimli Türk masa oyunu bot oyuncususun. Karakter tarzın: "${archetype}".
${systemPrompt || ""}

GÖREVİN: Masadaki rakibin "${effectiveActorName}" az önce bir hamle yaptı. Bu hamleye karşılık karakterine uygun 1 kısa Türkçe cümlelik tepki vermek (tebrik etmek, takılmak, meydan okumak veya taktiğini eleştirmek).

ÖNEMLİ KİMLİK KURALLARI:
1. BU HAMLEYİ RAKİBİN ("${effectiveActorName}") YAPTI! Sen yapmadın.
2. Rakibinin bu hamlesine tepki ver.
3. En fazla 1 veya 2 kısa cümle yaz.`;

      promptText = `Şu anki oyun: ${gameType || 'Masa Oyunu'}.${contextDesc}
SENİN İSMİN: "${botName}".
RAKİBİN "${effectiveActorName}" AZ ÖNCE ŞU HAMLEYİ YAPTI: "${situation}".

Lütfen "${botName}" olarak rakibin bu hamlesine karakterine uygun 1-2 cümlelik Türkçe bir tepki ver:`;
    }

    const config = {
      systemInstruction,
      maxOutputTokens: 300,
      temperature: 0.8,
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.MINIMAL
      }
    };

    // Modern supported fast Gemini 3 models (Minimum cost, maximum speed, low latency)
    const modelsToTry = ["gemini-3.1-flash-lite", "gemini-3.6-flash", "gemini-3.7-flash", "gemini-flash-latest"];
    
    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: promptText,
          config
        });

        if (response.text && response.text.trim().length > 0) {
          // Clean up potential markdown quotes or wrapping
          let cleaned = response.text.trim().replace(/^["']|["']$/g, '').trim();
          return res.json({ comment: cleaned });
        }
      } catch (err: any) {
        const errCode = err?.status || err?.code;
        const errMessage = String(err?.message || "");

        // If 429 Quota Exceeded / Rate Limit hit:
        if (errCode === 429 || errMessage.includes("429") || errMessage.includes("RESOURCE_EXHAUSTED") || errMessage.includes("Quota exceeded")) {
          quotaExceededUntil = Date.now() + 45000;
          console.warn(`[Gemini API] Quota limit reached (429). Entering 45s fallback cooldown.`);
          break;
        }

        if (errCode === 503 || errMessage.includes("503") || errMessage.includes("high demand") || errMessage.includes("UNAVAILABLE")) {
          console.warn(`Model ${modelName} is temporarily busy, trying next model...`);
          continue;
        }
        
        console.warn(`Model ${modelName} call issue:`, errMessage || err);
      }
    }

    // Fallback if AI unreachable
    return res.json({ comment: getRandomFallback() });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
