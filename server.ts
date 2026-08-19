import express from "express";
import { createServer } from "http";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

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
      genAiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return genAiClient;
  }

  // Fallback Turkish lines in case Gemini is offline or not configured
  const FALLBACK_COMMENTS: Record<string, string[]> = {
    usta: [
      "Çaylar benden olsun yeğenim, oyun böyle oynanır!",
      "Gördüm senin hamleni, fena değildi ama daha öğrenecek çok şeyin var.",
      "Masa kurdu kolay yetişmez, bakalım sonraki elde ne yapacaksın.",
      "Rahat ol evlat, oyunun zevkini çıkaralım."
    ],
    firlama: [
      "Hahah nasıl hamleydi ama! Masayı ateşe verdim!",
      "Şans senden yana gibi duruyor ama bu el benim, affetmem!",
      "Hadi bakalım, daha hızlı oyna da görelim hünerlerini!",
      "Bu taktikle beni yenemezsin dostum, ben bu masaların canavarıyım!"
    ],
    taktik: [
      "Matematiksel olarak bu hamlenin başarı şansı %15 civarıydı, ilginç tercih.",
      "Kart dağılımını hesapladım, sonraki tur avantaj bende olacak gibi.",
      "Güzel bir stratejik hamle, fakat savunman açık kaldı.",
      "Olasılıkları lehimize çeviriyoruz, dikkatli ol."
    ],
    neseli: [
      "Hahahah çok eğlenceli gidiyor, kazanmak da kaybetmek de tatlı!",
      "Gülmekten oynayamıyorum valla, harika bir masa oldu!",
      "Zarlar dönsün, neşemiz bitmesin arkadaşlar!",
      "Oh be, günün tüm yorgunluğunu unuttuk şu masada!"
    ],
    filozof: [
      "Kader kartları dağıtır, biz ise sadece rolümüzü oynarız.",
      "Zafer de hezimet de birer illüzyon, önemli olan bu masadaki dostluk.",
      "Zaman akar, oyun biter, geriye sadece tatlı bir tebessüm kalır.",
      "Her hamle insanın iç dünyasının masaya yansımasıdır."
    ]
  };

  // Global Rate Limiting / 429 Quota Cooldown Tracker
  let quotaExceededUntil = 0;

  // Bot Comment API Route
  app.post("/api/bot-comment", async (req, res) => {
    const {
      botName,
      archetype,
      systemPrompt,
      gameType,
      situation,
      userMessage,
      activePlayerName
    } = req.body;

    const fallbackList = FALLBACK_COMMENTS[archetype] || FALLBACK_COMMENTS.firlama;
    const getRandomFallback = () => fallbackList[Math.floor(Math.random() * fallbackList.length)];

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
    if (userMessage) {
      promptText = `Masadaki gerçek oyuncu (${activePlayerName || 'Oyuncu'}) sana şunu yazdı: "${userMessage}".
Şu anki oyun türü: ${gameType || 'Masa Oyunu'}.
Masa bağlamı: ${situation || 'Sohbet'}.
SEN BU BOTSUN: "${botName}". Karakterine tam uygun, mantıklı, tutarlı, Türkçe ve EN FAZLA 1-2 cümlelik canlı bir yanıt ver.`;
    } else {
      promptText = `Şu anki oyun: ${gameType || 'Masa Oyunu'}.
Masadaki son olay / hamle: "${situation}".
Hamleyi yapan veya olayın merkezindeki kişi: ${activePlayerName || 'Oyuncu'}.
SEN BU BOTSUN: "${botName}".
DİKKAT: Eğer hamleyi yapan sen değilsen başkasına laf at/yorum yap. Eğer hamleyi sen yaptıysan kendi hamleni papağan gibi tekrarlamak yerine masadaki duruma, sonraki tura veya rakibe yönelik mantıklı ve esprili 1-2 cümlelik Türkçe bir şey söyle.`;
    }

    const config = {
      systemInstruction: systemPrompt || "Sen Türkçe konuşan, esprili, mantıklı ve canlı bir masa oyunu botusun. Asla 2 cümleden uzun konuşma.",
      maxOutputTokens: 60,
      temperature: 0.75
    };

    // Modern recommended models order (with latest supported versions)
    const modelsToTry = ["gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.7-flash"];
    
    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: promptText,
          config
        });

        if (response.text && response.text.trim().length > 0) {
          return res.json({ comment: response.text.trim() });
        }
      } catch (err: any) {
        const errCode = err?.status || err?.code;
        const errMessage = String(err?.message || "");

        // If 429 Quota Exceeded / Rate Limit hit:
        if (errCode === 429 || errMessage.includes("429") || errMessage.includes("RESOURCE_EXHAUSTED") || errMessage.includes("Quota exceeded")) {
          // Set a 45-second cooldown to protect the API quota and avoid console spam
          quotaExceededUntil = Date.now() + 45000;
          console.warn(`[Gemini API] Quota limit reached (429). Entering 45s fallback cooldown.`);
          break; // Stop attempting other models in this batch since project quota is exhausted
        }

        // If 503 or transient unavailability, try next fallback model
        if (errCode === 503 || errMessage.includes("503") || errMessage.includes("high demand") || errMessage.includes("UNAVAILABLE")) {
          console.warn(`Model ${modelName} is temporarily busy, trying next model...`);
          continue;
        }
        
        console.warn(`Model ${modelName} call issue:`, errMessage || err);
      }
    }

    // If all models failed, were rate-limited or busy, seamlessly return the authentic Turkish character line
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
