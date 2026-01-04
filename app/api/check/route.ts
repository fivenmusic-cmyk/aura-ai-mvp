import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    return NextResponse.json({ error: "沒有 API Key" }, { status: 500 });
  }

  try {
    // 直接向 Google 查詢可用模型列表
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
    );
    const data = await response.json();
    
    // 過濾出可以用來 "generateContent" (生成文字) 的模型
    const availableModels = data.models
      ?.filter((m: any) => m.supportedGenerationMethods.includes("generateContent"))
      .map((m: any) => m.name.replace("models/", ""));

    return NextResponse.json({ 
      "你的可用模型": availableModels,
      "原始回傳": data 
    });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}