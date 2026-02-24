import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

export const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy init Gemini
let genAI: any = null;
function getGenAI() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing");
    }
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
}

// API Routes
app.post("/api/verify", async (req, res) => {
  try {
    const { content, type, imageUrl } = req.body;
    const ai = getGenAI();
    
    let prompt = "";
    let parts: any[] = [];

    if (type === "text" || type === "url") {
      prompt = `Bạn là một chuyên gia phân tích tin giả và nội dung do AI tạo ra. 
      Hãy phân tích nội dung sau đây:
      
      "${content}"
      
      Trả về kết quả dưới dạng JSON với cấu trúc sau:
      {
        "credibility": "Real" | "Fake" | "Unknown",
        "ai_probability": number (0-100),
        "risk_score": number (0-100),
        "fact_check_score": number (0-100),
        "emotional_score": number (0-100),
        "source_reliability": number (0-100),
        "explanation": "Giải thích ngắn gọn, dễ hiểu cho người cao tuổi",
        "detailed_report": "Báo cáo phân tích chuyên sâu về tính xác thực, cấu trúc ngôn ngữ và các điểm nghi vấn",
        "signals": ["Dấu hiệu 1", "Dấu hiệu 2", ...]
      }
      
      Lưu ý: 
      - "credibility": "Real" nếu tin cậy, "Fake" nếu có dấu hiệu tin giả/sai lệch, "Unknown" nếu không đủ dữ liệu.
      - "ai_probability": Xác suất nội dung được tạo bởi AI.
      - "fact_check_score": Điểm số dựa trên việc đối chiếu với các sự thật khách quan.
      - "emotional_score": Mức độ sử dụng ngôn ngữ kích động, giật gân.
      - "source_reliability": Đánh giá độ uy tín của nguồn tin (nếu có thể xác định).
      - "explanation": Phải cực kỳ dễ hiểu, tránh thuật ngữ chuyên môn phức tạp.
      - "detailed_report": Cung cấp cái nhìn sâu sắc hơn về lý do tại sao nội dung này được đánh giá như vậy.
      - "signals": Các điểm nghi vấn cụ thể.`;
      parts.push({ text: prompt });
    } else if (type === "image" && imageUrl) {
      // Handle image analysis
      const base64Data = imageUrl.split(",")[1];
      const mimeType = imageUrl.split(";")[0].split(":")[1];
      
      prompt = `Phân tích hình ảnh này để xem nó có phải do AI tạo ra hoặc có dấu hiệu chỉnh sửa giả mạo không.
      Trả về JSON:
      {
        "credibility": "Real" | "Fake" | "Unknown",
        "ai_probability": number (0-100),
        "risk_score": number (0-100),
        "fact_check_score": number (0-100),
        "emotional_score": number (0-100),
        "source_reliability": number (0-100),
        "explanation": "Giải thích dễ hiểu cho người cao tuổi",
        "detailed_report": "Phân tích chi tiết các dấu hiệu kỹ thuật trên ảnh (ánh sáng, bóng đổ, chi tiết da, bối cảnh)",
        "signals": ["Dấu hiệu 1", "Dấu hiệu 2", ...]
      }`;
      
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
      parts.push({ text: prompt });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        systemInstruction: "Bạn là một chuyên gia phân tích tin giả và nội dung do AI tạo ra. Bạn có khả năng nhận diện các mẫu ngôn ngữ đặc trưng của AI, các cấu trúc lập luận thiếu logic, và các dấu hiệu của tin giả (fake news). Mục tiêu của bạn là giúp người dùng, đặc biệt là người cao tuổi, hiểu rõ độ tin cậy của nội dung một cách đơn giản nhất.",
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text || "{}");
    res.json(result);
  } catch (error: any) {
    console.error("Analysis error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Mock URL scraping
app.post("/api/scrape", async (req, res) => {
  try {
    const { url } = req.body;
    const response = await fetch(url);
    const text = await response.text();
    // Strip HTML tags (very basic)
    const cleanText = text.replace(/<[^>]*>?/gm, ' ').substring(0, 5000);
    res.json({ content: cleanText });
  } catch (error: any) {
    res.status(500).json({ error: "Không thể lấy nội dung từ URL này." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  // Only listen if not running as a serverless function
  if (process.env.VITE_DEV === 'true' || process.env.NODE_ENV === 'production') {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  }
}

// Only start the server if this file is run directly
if (import.meta.url === `file://${process.argv[1]}` || process.env.VITE_DEV === 'true') {
  startServer();
}

