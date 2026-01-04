import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API Key missing" }, { status: 500 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString("base64");
    
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
    你是一位 "Vogue 雜誌級的頂尖造型師" 與 "面部骨相學家"。
    請分析這張照片的亞洲人臉孔 (Asian Aesthetics)。

    ### 核心任務 (對應前端需求)：
    1. **名人揭密**：找出神似的亞洲名人。
    2. **色彩鑑定**：判斷用戶是 "春/夏/秋/冬" 哪一型人，並給出命定色。
    3. **髮型方案**：選出 "這輩子最適合的一個髮型"，並寫出給髮型師的指令。

    ### 嚴格 JSON 輸出格式 (No Markdown):
    {
      "free_section": {
        "vibe_score": 88,
        "visual_age": 24,
        "feature_scores": { 
           "eyes": 85, "nose": 90, "mouth": 80, "contour": 75, "complexion": 82 
        },
        "upsell_hook": "✨ 骨相掃描發現您與某位 [亞洲頂流明星] 高度重合。解鎖查看您的「原生明星臉」，並獲取髮型師專用溝通小卡。",
        "comments": {
           "eyes": "眼型細長具有東方韻味，眼神聚焦力強...",
           "nose": "鼻樑線條流暢，鼻翼寬度適中...",
           "mouth": "唇峰明顯，唇形飽滿..."
        }
      },
      "styling_guide": {
        "celebrity_match": {
           "name": "韓素希 (Han So-hee)",
           "similarity_analysis": "您的眉骨立體度與下顎折角與她極為神似，都屬於「清冷系」骨相，自帶一種高級的疏離感。"
        },
        "seasonal_color": {
           "season": "暖秋型 (Warm Autumn)",
           "description": "您的膚色帶有暖調，適合低飽和度、濃郁的大地色系，能襯托出皮膚的通透感。",
           "best_colors": [
              { "hex": "#A0522D", "name": "陶土棕", "reason": "襯托膚色白皙", "usage_instruction": "適合大衣或針織衫" },
              { "hex": "#191970", "name": "午夜藍", "reason": "增加權威感", "usage_instruction": "適合西裝或正式場合" },
              { "hex": "#FFD700", "name": "復古金", "reason": "提升貴氣", "usage_instruction": "適合耳飾或項鍊點綴" }
           ]
        },
        "hairstyle_solution": {
           "name": "層次鎖骨髮 (Hush Cut)",
           "reason": "利用兩側層次修飾下顎線條，增加頭頂蓬鬆度，營造頭包臉效果。",
           "order_ticket": "請幫我剪 Hush Cut，重點是兩側髮流要向內收以修飾顴骨，髮尾打薄製造輕盈感，頭頂區需要摩根燙增加蓬鬆度，瀏海長度設定在顴骨下方。"
        },
        "accessory_focus": "建議選擇不規則金屬耳飾，打破面部對稱感，增加藝術氣息。",
        "avoid_style": ["緊貼頭皮的直髮", "螢光色系", "過於厚重的齊瀏海"]
      }
    }`;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType: file.type || "image/jpeg",
        },
      },
    ]);

    const response = await result.response;
    let rawText = response.text();
    rawText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
    
    try {
        const jsonData = JSON.parse(rawText);
        return NextResponse.json(jsonData);
    } catch (e) {
        console.error("JSON Parse Error:", rawText);
        return NextResponse.json({ error: "AI Output Parse Failed" }, { status: 500 });
    }

  } catch (error: any) {
    console.error("💥 Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}