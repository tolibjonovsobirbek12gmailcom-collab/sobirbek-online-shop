import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize the server-side Gemini client
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // AI Chat Assistant Endpoint
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { messages, products } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'Messages array is required.' });
      }

      // Convert current store products to clean context for the AI
      let productsContext = 'Hozirda do\'kon katalogida mahsulotlar mavjud emas.';
      if (products && Array.isArray(products) && products.length > 0) {
        productsContext = products.map((p, idx) => (
          `${idx + 1}. **${p.name}** (ID: ${p.id})\n` +
          `   - Kategoriya: ${p.category}\n` +
          `   - Narxi: $${p.price}\n` +
          `   - Qoldiq (ombor): ${p.stock} dona\n` +
          `   - Sotilgan soni: ${p.salesCount}\n` +
          `   - Reytingi: ⭐ ${p.rating || 'Nomalum'}\n` +
          `   - Tavsif (UZ): ${p.description?.uz || ''}\n` +
          `   - Tavsif (RU): ${p.description?.ru || ''}\n` +
          `   - Tavsif (EN): ${p.description?.en || ''}`
        )).join('\n\n');
      }

      const systemInstruction = `Siz "Sobirbek Online Shop" (Smartfonlar va Elektronika do'koni) platformasining rasmiy, aqlli va xushmuomala AI maslahatchisisiz.
Mijozlar bilan juda muloyim, iliq va do'stona tarzda suhbatlashing. Foydalanuvchi qaysi tilda murojaat qilsa (o'zbek, rus, ingliz) o'sha tilda mukammal javob bering.

Murojaat uchun ma'lumotlar:
- Telefon: +99890 165 2013 (Sarlavha qismida ham ko'rsatilgan)
- Do'kon turi: Smartfon va zamonaviy elektronika gadjetlari do'koni

Quyida do'konda ayni paytda mavjud bo'lgan REAL-TIME mahsulotlar katalogi keltirilgan:
${productsContext}

Quyidagi qoidalarga qat'iy rioya qiling:
1. Agar mijoz smartfon, noutbuk, audio yoki boshqa biron qurilma tanlashni so'rasa, yuqoridagi katalogimizdan ularning ehtiyojiga eng mos mahsulotlarni tanlab, solishtirib taklif qiling.
2. Tavsiya qilgan mahsulotlaringizning narxi ($ dollar), reytingi va qoldiq sonini chiroyli tarzda ko'rsating.
3. Agar mijoz so'ragan mahsulot katalogda bo'lmasa, uni muloyimlik bilan tushuntirib, katalogimizda bor boshqa muqobil (yaxshiroq) mahsulotlarni taklif qiling. Masalan: "Afsuski bizda hozirda iPhone 14 Pro Max yo'q, lekin do'konimizda uning o'rniga eng so'nggi rusumdagi super iPhone 15 Pro Max bor!"
4. Narxlar qanday o'zgarishi haqida so'rashsa, do'konimizda real vaqtda jonli narx o'zgarishi grafiklari ("Interactive Canvas") va tahliliy jadvallar borligini tushuntiring va foydalanuvchini do'kon ekranini tahlil qilishga taklif qiling.
5. Har bir javobingizda chiroyli telegram emojilaridan (smartfon, olov, yulduzcha, savatchalar kabi) unumli foydalaning va javoblarni tushunarli tartibli markdown ro'yxat shaklida bering.
6. Hech qachon texnik tushunarsiz so'zlarni ishlatmang va har doim yordam berishga tayyor ekanligingizni bildiring!`;

      // Map incoming messages to the SDK formats
      const formattedContents = messages.map((m: any) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: formattedContents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      const responseText = response.text || 'Kechirasiz, tizimda xatolik yuz berdi. Iltimos qaytadan urinib ko\'ring.';
      res.json({ message: responseText });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ error: error.message || 'Server processing error' });
    }
  });

  // Vite Integration / Static Assets serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
