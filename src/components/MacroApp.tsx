"use client";

import { useState } from "react";
import NutritionRings from "./NutritionRings";
import PhotoUpload from "./PhotoUpload";
import ManualInput from "./ManualInput";
import ChatCoach from "./ChatCoach";

interface Macros {
  protein: number;
  fat: number;
  carbs: number;
  calories: number;
  foodDescription?: string;
}

type Tab = "photo" | "manual" | "chat";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  {
    id: "photo",
    label: "写真",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" />
      </svg>
    ),
  },
  {
    id: "manual",
    label: "手動入力",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
      </svg>
    ),
  },
  {
    id: "chat",
    label: "コーチ",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
      </svg>
    ),
  },
];

export default function MacroApp() {
  const [activeTab, setActiveTab] = useState<Tab>("photo");
  const [macros, setMacros] = useState<Macros | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950">
      {/* Header */}
      <header className="px-4 pt-6 pb-2">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-zinc-100 tracking-tight">
              Macro<span className="text-emerald-400">AI</span>
            </h1>
            <p className="text-xs text-zinc-600 mt-0.5">AI栄養トラッカー</p>
          </div>
          {macros && (
            <button
              onClick={() => setMacros(null)}
              className="text-xs text-zinc-500 hover:text-zinc-300 px-3 py-1.5 rounded-lg border border-zinc-800 hover:border-zinc-700 transition-colors"
            >
              リセット
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 px-4 pb-8">
        <div className="max-w-lg mx-auto flex flex-col gap-4">
          {/* Rings */}
          <NutritionRings macros={macros} />

          {/* Food description badge */}
          {macros?.foodDescription && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
              <span className="text-emerald-400">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
              </span>
              <span className="text-sm text-zinc-300">{macros.foodDescription}</span>
            </div>
          )}

          {/* Tab panel */}
          <div className="rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden">
            {/* Tab bar */}
            <div className="flex border-b border-zinc-800">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? "text-emerald-400 border-b-2 border-emerald-500 -mb-px"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="p-4">
              {activeTab === "photo" && (
                <PhotoUpload onResult={setMacros} />
              )}
              {activeTab === "manual" && (
                <ManualInput onResult={setMacros} />
              )}
              {activeTab === "chat" && (
                <ChatCoach macros={macros} />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
