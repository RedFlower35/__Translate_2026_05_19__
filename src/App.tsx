/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";
import { 
  ClipboardCopy, 
  Check, 
  Send, 
  FileText, 
  Sparkles, 
  RotateCcw, 
  Languages, 
  AlertCircle,
  Loader2
} from "lucide-react";
import { cn } from "./lib/utils";

export default function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const outputRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!input.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: input }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "傳送請求時發生錯誤");

      setOutput(data.result);
      // Wait for re-render then scroll
      setTimeout(() => {
        outputRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("無法複製到剪貼簿", err);
    }
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setError(null);
  };

  return (
    <div className="h-screen bg-slate-50 flex flex-col font-sans overflow-hidden text-slate-800">
      {/* Top Navigation Bar */}
      <nav className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-800 tracking-tight">AI 會議記錄生成與翻譯</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full border border-slate-200">
            <div className={cn("w-2 h-2 rounded-full", isLoading ? "bg-amber-500 animate-pulse" : "bg-green-500")}></div>
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
              {isLoading ? "處理中..." : "Gemini 3.0 穩定版"}
            </span>
          </div>
          <div className="w-10 h-10 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold">王</div>
        </div>
      </nav>

      {/* Main Content Grid */}
      <main className="flex-1 flex flex-col md:flex-row gap-6 p-6 overflow-hidden">
        
        {/* Left Section: Input Area */}
        <section className="flex-1 flex flex-col gap-4 bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-hidden">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-500" />
              會議逐字稿內容 / 重點筆記
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                {input.length} 字元
              </span>
              <button 
                onClick={handleReset}
                className="p-1 hover:bg-slate-100 rounded text-slate-400 transition-colors"
                title="清空內容"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          
          <div className="flex-1 relative overflow-hidden ring-1 ring-slate-100 rounded-lg">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full h-full p-4 bg-slate-50/50 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 resize-none leading-relaxed font-mono"
              placeholder="在此貼上您的會議錄音逐字稿或是重點筆記..."
            />
          </div>

          <div className="flex gap-3">
            <button 
              onClick={handleGenerate}
              disabled={isLoading || !input.trim()}
              className={cn(
                "w-full bg-indigo-600 text-white font-bold py-3.5 px-6 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 active:scale-[0.98]",
                (isLoading || !input.trim()) ? "opacity-50 cursor-not-allowed bg-slate-400 shadow-none" : "hover:bg-indigo-700"
              )}
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              {isLoading ? "正在分析並翻譯..." : "生成總結與翻譯"}
            </button>
          </div>
          
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-600 text-xs"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Right Section: Output Area */}
        <section className="flex-1 flex flex-col gap-4 bg-slate-900 rounded-xl shadow-xl p-6 relative overflow-hidden group">
          {/* Glassy Header for Output */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
            <div className="flex items-center gap-2">
              <div className={cn("w-2 h-2 rounded-full", output ? "bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]" : "bg-slate-700")} />
              <h2 className="text-sm font-bold text-white tracking-wide">AI 生成結果</h2>
            </div>
            
            {output && (
              <button 
                onClick={handleCopy}
                className={cn(
                  "px-3 py-1.5 rounded text-xs font-bold border transition-all flex items-center gap-1.5",
                  isCopied 
                    ? "bg-green-500/10 border-green-500/30 text-green-400" 
                    : "bg-white/5 hover:bg-white/10 text-white border-white/10"
                )}
              >
                {isCopied ? <Check className="w-3.5 h-3.5" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
                {isCopied ? "已複製" : "一鍵複製結果"}
              </button>
            )}
          </div>

          {/* Formatted Result Content */}
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
            {!output && !isLoading && (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-3 opacity-40">
                <Sparkles className="w-12 h-12" />
                <p className="text-sm font-medium">等待生成成果...</p>
              </div>
            )}
            
            {isLoading && !output && (
              <div className="h-full flex flex-col items-center justify-center space-y-4">
                <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                <p className="text-sm text-slate-400 animate-pulse">正在精煉您的會議紀錄...</p>
              </div>
            )}

            <AnimatePresence>
              {output && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6 text-slate-300"
                >
                  <div className="markdown-body dark">
                    <Markdown>{output}</Markdown>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* System Prompt Reference Footer */}
          <div className="mt-auto pt-4 border-t border-white/10 shrink-0">
            <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase tracking-widest font-bold">
              <AlertCircle className="w-3 h-3" />
              系統指令：專業摘要、行動項追蹤、精準技術翻譯
            </div>
          </div>
          
          {/* Subtle decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[100px] -z-0 pointer-events-none" />
        </section>
      </main>

      {/* Footer Status Bar */}
      <footer className="h-10 bg-white border-t border-slate-200 px-6 flex items-center justify-between shrink-0 text-[11px] text-slate-500 font-medium">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5 leading-none">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            服務狀態：線上運作中
          </span>
          <span className="hidden sm:inline opacity-40">|</span>
          <span className="hidden sm:inline">模型優先級：最高迴路</span>
        </div>
        <div className="font-mono uppercase opacity-40 italic tracking-tighter">
          Design Version 2.4.0 • Professional Edition
        </div>
      </footer>
    </div>
  );
}

