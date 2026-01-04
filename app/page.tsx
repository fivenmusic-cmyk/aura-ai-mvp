"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Download, Lock, Scan, Eye, AlertCircle, Palette, Scissors, Glasses, X, TriangleAlert, Gem, RefreshCw, Copy, Check } from "lucide-react";
import { toPng } from "html-to-image";

// 定義分析結果的介面 (嚴格對應後端)
interface AnalysisResult {
  free_section?: {
    predicted_age?: number;
    predicted_gender?: string;
    visual_age?: number;
    face_shape?: string;
    skin_tone?: string;
    vibe_score?: number;
    feature_scores?: {
      eyes?: number;
      nose?: number;
      mouth?: number;
      contour?: number;
      complexion?: number;
    };
    vibe_keywords?: string[];
    upsell_hook?: string;
    comments?: {
      eyes?: string;
      nose?: string;
      mouth?: string;
    };
  };
  styling_guide?: {
    celebrity_match?: {
      name: string;
      similarity_analysis: string;
    };
    seasonal_color?: {
      season: string;
      description: string;
      best_colors: Array<{
        hex: string;
        name: string;
        reason: string;
        usage_instruction: string;
      }>;
    };
    hairstyle_solution?: {
      name: string;
      order_ticket: string;
      reason: string;
    };
    hairstyle_suggestions?: Array<{
      name: string;
      reason: string;
    }>;
    hair_model_pic?: string;
    color_analysis?: {
      hex_codes?: string[];
      description?: string;
    };
    makeup_colors?: Array<{
      hex: string;
      name: string;
      type: string;
      usage_instruction?: string;
    }>;
    accessory_focus?: string;
    avoid_style?: string | string[];
  };
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scoreAnimation, setScoreAnimation] = useState(0);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  // 處理圖片上傳
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const objectUrl = URL.createObjectURL(selectedFile);
      setPreview(objectUrl);
      setAnalysisResult(null);
      setError(null);
      setScoreAnimation(0);
    }
  };

  // 執行分析
  const handleAnalyze = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("分析失敗，請稍後再試");
      }

      const data = await response.json();
      setAnalysisResult(data);

      // 分數動畫
      if (data.free_section?.vibe_score) {
        const targetScore = data.free_section.vibe_score;
        const duration = 2000;
        const steps = 60;
        const increment = targetScore / steps;
        let current = 0;
        const timer = setInterval(() => {
          current += increment;
          if (current >= targetScore) {
            setScoreAnimation(targetScore);
            clearInterval(timer);
          } else {
            setScoreAnimation(Math.floor(current));
          }
        }, duration / steps);
      }

      // 滾動到結果區
      setTimeout(() => {
        document.getElementById("result-section")?.scrollIntoView({ behavior: "smooth" });
      }, 100);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "發生未知錯誤");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 解鎖處理
  const handleUnlock = () => {
    if (password === "AURA2026") {
      setIsUnlocked(true);
      setPassword("");
    } else {
      alert("密碼錯誤 (提示: AURA2026)");
    }
  };

  // 複製功能
  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("複製失敗:", err);
    }
  };

  // 下載功能 - 使用 html-to-image
  const handleDownload = async () => {
    const element = document.getElementById("result-card");
    if (!element) {
      alert("找不到結果卡片");
      return;
    }

    try {
      const dataUrl = await toPng(element, {
        quality: 1.0,
        pixelRatio: 2,
        backgroundColor: "#000000",
      });

      const link = document.createElement("a");
      link.download = `AURA_Access_Card_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("下載失敗:", err);
      alert("下載失敗，請嘗試使用手機內建截圖");
    }
  };

  // 噪點背景效果
  const noiseStyle = {
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E")`,
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-x-hidden font-sans selection:bg-white/30">
      {/* 噪點背景 */}
      <div className="fixed inset-0 pointer-events-none opacity-40 z-0" style={noiseStyle}></div>

      {/* Hero Section */}
      <section className="relative px-6 pt-24 pb-12 text-center max-w-4xl mx-auto z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6"
        >
          <h1 className="font-serif text-6xl md:text-8xl font-bold text-white tracking-tighter">
            AURA.AI
          </h1>
          <div className="flex flex-col items-center gap-2">
            <p className="text-neutral-400 text-sm tracking-[0.2em] uppercase">
              解構亞洲骨相美學
            </p>
            <div className="h-[1px] w-12 bg-neutral-800"></div>
            <p className="text-neutral-600 text-[10px] font-light tracking-widest">
              DECONSTRUCTING ASIAN AESTHETICS
            </p>
          </div>
        </motion.div>
      </section>

      {/* Main Upload Section */}
      <main className="max-w-md mx-auto px-6 pb-32 relative z-10">
        <div className="space-y-8">
          
          {/* 上傳區塊 */}
          <div className="relative group">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="photo-upload"
            />
            <label
              htmlFor="photo-upload"
              className="block w-full aspect-[3/4] rounded-[2rem] cursor-pointer relative overflow-hidden bg-neutral-900 border border-neutral-800 transition-all hover:border-neutral-600"
            >
              {preview ? (
                <>
                  <img
                    src={preview}
                    alt="Background"
                    className="absolute inset-0 w-full h-full object-cover blur-3xl opacity-50 scale-125"
                  />
                  <img
                    src={preview}
                    alt="Preview"
                    className="relative z-10 w-full h-full object-contain p-4"
                  />
                  <div className="absolute bottom-4 right-4 z-20 bg-black/50 backdrop-blur-md p-2 rounded-full border border-white/10">
                    <RefreshCw size={16} className="text-white"/>
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-neutral-500 gap-4 z-10">
                  <div className="w-20 h-20 border border-neutral-700 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <Scan size={28} className="text-neutral-400" />
                  </div>
                  <span className="text-xs font-light tracking-[0.2em] uppercase text-neutral-400">
                    上傳人像照
                  </span>
                </div>
              )}

              {/* 掃描動畫 */}
              {isAnalyzing && (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-b from-transparent via-white/10 to-transparent z-30"
                  initial={{ top: "-100%" }}
                  animate={{ top: "100%" }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                />
              )}
            </label>
          </div>

          {/* 開始分析按鈕 */}
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !file}
            className="w-full py-4 bg-white text-black rounded-full font-bold tracking-widest text-xs hover:bg-neutral-200 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          >
            {isAnalyzing ? "ANALYZING..." : "START ANALYSIS"}
          </button>

          {error && (
            <div className="p-4 bg-red-900/20 border border-red-900/50 rounded-xl flex items-center gap-3">
               <AlertCircle size={16} className="text-red-500"/>
               <p className="text-red-400 text-xs">{error}</p>
            </div>
          )}
        </div>

        {/* Result Section */}
        <AnimatePresence>
          {analysisResult && (
            <motion.div
              id="result-section"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-20 space-y-10"
            >
              {/* 1. 電影感結果卡片 (可下載) */}
              <div id="result-card" className="bg-black text-white relative overflow-hidden border border-neutral-800 rounded-[2rem] aspect-[9/16] shadow-2xl">
                {/* 圖片層 */}
                <div className="absolute inset-0 h-[65%]">
                    <img src={preview!} className="w-full h-full object-cover object-[center_30%]" />
                    {/* 漸層遮罩 - 確保文字清晰 */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent h-full" />
                </div>

                {/* 數據層 - 浮動在上方 */}
                <div className="absolute bottom-0 w-full p-6 z-20 flex flex-col justify-end h-full">
                    
                    {/* 總分展示 */}
                    <div className="flex flex-col items-center mb-6">
                        <div className="relative">
                            <span className="text-[80px] font-serif font-bold leading-none tracking-tighter text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]">
                                {scoreAnimation}
                            </span>
                            <div className="absolute -top-4 -right-8 border border-white/30 bg-black/30 backdrop-blur-md px-2 py-1 rounded-full flex items-center gap-1">
                                <Eye size={10} className="text-white" />
                                <span className="text-[10px] font-medium">肌齡 {analysisResult.free_section?.visual_age}</span>
                            </div>
                        </div>
                        <div className="text-[10px] tracking-[0.5em] text-neutral-400 mt-2 uppercase">Aura Score</div>
                    </div>

                    {/* 五維度數據條 */}
                    <div className="space-y-2 mb-6 bg-black/20 backdrop-blur-sm p-4 rounded-xl border border-white/5">
                        {analysisResult.free_section?.feature_scores && Object.entries(analysisResult.free_section.feature_scores).map(([key, score]) => (
                            <div key={key} className="flex items-center gap-3">
                                <span className="text-[9px] font-bold text-neutral-400 w-16 uppercase tracking-wider">{key}</span>
                                <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                                    <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${score}%` }}
                                        transition={{ duration: 1, delay: 0.5 }}
                                        className="h-full bg-white shadow-[0_0_8px_white]"
                                    />
                                </div>
                                <span className="text-[9px] font-mono text-white w-6 text-right">{score}</span>
                            </div>
                        ))}
                    </div>

                    {/* 三段式點評 (修復 undefined 錯誤) */}
                    <div className="grid grid-cols-3 gap-2 text-[8px] leading-tight text-neutral-300 border-t border-white/10 pt-4 opacity-80">
                        <div className="space-y-1">
                            <span className="text-white font-bold block">EYES</span>
                            {analysisResult.free_section?.comments?.eyes}
                        </div>
                        <div className="space-y-1 border-l border-white/10 pl-2">
                            <span className="text-white font-bold block">NOSE</span>
                            {analysisResult.free_section?.comments?.nose}
                        </div>
                        <div className="space-y-1 border-l border-white/10 pl-2">
                            <span className="text-white font-bold block">MOUTH</span>
                            {analysisResult.free_section?.comments?.mouth}
                        </div>
                    </div>

                    <div className="text-center mt-6">
                        <p className="text-[8px] tracking-[0.3em] text-neutral-600 uppercase">AURA.AI • EST 2026</p>
                    </div>
                </div>
              </div>

              {/* 動作按鈕 */}
              <div className="flex gap-3">
                <button
                    onClick={handleDownload}
                    className="flex-1 py-3 bg-neutral-900 border border-neutral-800 text-white rounded-xl text-xs font-medium flex items-center justify-center gap-2 hover:bg-neutral-800 transition-all"
                >
                    <Download size={14} /> 保存分析卡片
                </button>
              </div>

              {/* 2. 付費解鎖區 (儀表板) */}
              <div className="border border-neutral-800 bg-neutral-900/50 rounded-2xl p-1 overflow-hidden">
                {!isUnlocked ? (
                    <div className="p-6 text-center space-y-4">
                        <div className="inline-flex p-3 rounded-full bg-neutral-800 text-neutral-400 mb-2">
                            <Lock size={20} />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-lg font-serif font-bold text-white">解鎖完整造型方案</h3>
                            <p className="text-xs text-neutral-400 max-w-xs mx-auto leading-relaxed">
                                {analysisResult.free_section?.upsell_hook}
                            </p>
                        </div>
                        
                        <div className="flex gap-2 max-w-[240px] mx-auto mt-4">
                            <input 
                                type="text" 
                                placeholder="輸入解鎖碼" 
                                className="flex-1 bg-black border border-neutral-700 rounded-lg px-3 text-center text-sm focus:border-white outline-none transition-colors"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button 
                                onClick={handleUnlock}
                                className="bg-white text-black px-4 rounded-lg text-xs font-bold hover:bg-neutral-200"
                            >
                                解鎖
                            </button>
                        </div>
                        <p className="text-[10px] text-neutral-500 mt-2">提示：測試密碼為 AURA2026</p>
                    </div>
                ) : (
                    <div className="p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4">
                        <div className="flex items-center justify-between border-b border-white/10 pb-4">
                            <h3 className="font-serif text-xl font-bold">Styling Guide</h3>
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded border border-emerald-500/30">UNLOCKED</span>
                        </div>

                        {/* 名人對照卡 (Hero Card) */}
                        {analysisResult.styling_guide?.celebrity_match && (
                            <div className="bg-gradient-to-br from-neutral-900 to-black border border-white/10 rounded-lg p-6 space-y-3">
                                <div className="flex items-center gap-2 mb-2">
                                    <Gem className="w-5 h-5 text-amber-500" />
                                    <h4 className="text-lg font-serif font-bold text-white">您的原生骨相模板</h4>
                                </div>
                                <div className="text-2xl font-serif font-bold text-amber-400 mb-2">
                                    {analysisResult.styling_guide.celebrity_match.name}
                                </div>
                                <p className="text-sm text-neutral-300 leading-relaxed whitespace-normal break-words">
                                    {analysisResult.styling_guide.celebrity_match.similarity_analysis}
                                </p>
                            </div>
                        )}

                        {/* 色彩戰略儀表板 */}
                        {analysisResult.styling_guide?.seasonal_color?.best_colors && (
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-xs text-neutral-400 uppercase tracking-widest font-bold">
                                    <Palette size={12} /> 色彩戰略儀表板
                                </div>
                                <div className="bg-neutral-900/50 border border-white/10 rounded-lg p-4 space-y-3">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-sm font-medium text-white">{analysisResult.styling_guide.seasonal_color.season}</span>
                                        <span className="text-xs text-neutral-400">•</span>
                                        <span className="text-xs text-neutral-400">{analysisResult.styling_guide.seasonal_color.description}</span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4">
                                        {analysisResult.styling_guide.seasonal_color.best_colors.map((color, idx) => (
                                            <div key={idx} className="flex flex-col items-center gap-2">
                                                <div
                                                    className="w-16 h-16 rounded-lg border-2 border-white/20 shadow-lg"
                                                    style={{ backgroundColor: color.hex }}
                                                />
                                                <div className="text-center space-y-1">
                                                    <p className="text-xs font-medium text-white">{color.name}</p>
                                                    <p className="text-[10px] text-neutral-400 font-mono">{color.hex}</p>
                                                    <p className="text-[10px] text-neutral-500 leading-relaxed">{color.usage_instruction}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 髮型師溝通卡 (Ticket) */}
                        {analysisResult.styling_guide?.hairstyle_solution && (
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-xs text-neutral-400 uppercase tracking-widest font-bold">
                                    <Scissors size={12} /> 髮型師溝通卡
                                </div>
                                <div className="border-2 border-dashed border-white/20 rounded-lg p-5 bg-black/30 relative">
                                    <div className="absolute top-2 right-2">
                                        <button
                                            onClick={() => handleCopy(analysisResult.styling_guide!.hairstyle_solution!.order_ticket)}
                                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all border border-white/10"
                                        >
                                            {copied ? (
                                                <Check className="w-4 h-4 text-emerald-400" />
                                            ) : (
                                                <Copy className="w-4 h-4 text-neutral-400" />
                                            )}
                                        </button>
                                    </div>
                                    <div className="space-y-3">
                                        <div>
                                            <h4 className="text-base font-bold text-white mb-1">
                                                {analysisResult.styling_guide.hairstyle_solution.name}
                                            </h4>
                                            <p className="text-xs text-neutral-400 leading-relaxed">
                                                {analysisResult.styling_guide.hairstyle_solution.reason}
                                            </p>
                                        </div>
                                        <div className="pt-3 border-t border-white/10">
                                            <p className="text-sm text-neutral-200 leading-relaxed whitespace-normal break-words font-medium">
                                                {analysisResult.styling_guide.hairstyle_solution.order_ticket}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 飾品建議 */}
                        {analysisResult.styling_guide?.accessory_focus && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-xs text-neutral-400 uppercase tracking-widest font-bold">
                                    <Gem size={12} /> Accessory
                                </div>
                                <p className="text-sm text-neutral-300 leading-relaxed bg-white/5 p-4 rounded-lg border border-white/10">
                                    {analysisResult.styling_guide.accessory_focus}
                                </p>
                            </div>
                        )}

                        {/* 雷區警示 */}
                        {analysisResult.styling_guide?.avoid_style && (
                            <div className="bg-red-950/40 border border-red-900/50 rounded-lg p-4 space-y-2">
                                <div className="flex items-center gap-2 text-xs text-red-500 uppercase tracking-widest font-bold">
                                    <TriangleAlert size={12} /> Risk Zone
                                </div>
                                <div className="text-xs text-red-400 leading-relaxed">
                                    {Array.isArray(analysisResult.styling_guide.avoid_style) ? (
                                        <ul className="space-y-1.5">
                                            {analysisResult.styling_guide.avoid_style.map((item, idx) => (
                                                <li key={idx} className="flex items-start gap-2">
                                                    <span className="text-red-600 mt-0.5">•</span>
                                                    <span className="whitespace-normal break-words">{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="whitespace-normal break-words">{analysisResult.styling_guide.avoid_style}</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}