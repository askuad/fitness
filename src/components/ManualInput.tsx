"use client";

import { useState } from "react";

interface MacroResult {
  protein: number;
  fat: number;
  carbs: number;
  calories: number;
  foodDescription: string;
}

interface ManualInputProps {
  onResult: (result: MacroResult) => void;
}

type Mode = "text" | "numbers";

export default function ManualInput({ onResult }: ManualInputProps) {
  const [mode, setMode] = useState<Mode>("text");
  const [description, setDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [manual, setManual] = useState({
    protein: "",
    fat: "",
    carbs: "",
    calories: "",
    foodDescription: "",
  });

  async function handleTextSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) return;
    setIsAnalyzing(true);
    setError(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      if (!res.ok) throw new Error("解析に失敗しました");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      onResult(data as MacroResult);
      setDescription("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    const protein = parseFloat(manual.protein) || 0;
    const fat = parseFloat(manual.fat) || 0;
    const carbs = parseFloat(manual.carbs) || 0;
    const calories =
      parseFloat(manual.calories) ||
      Math.round(protein * 4 + fat * 9 + carbs * 4);

    onResult({
      protein,
      fat,
      carbs,
      calories,
      foodDescription: manual.foodDescription || "手動入力",
    });
    setManual({ protein: "", fat: "", carbs: "", calories: "", foodDescription: "" });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex rounded-lg bg-zinc-800 p-1 gap-1">
        {(["text", "numbers"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === m
                ? "bg-zinc-700 text-zinc-100"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {m === "text" ? "テキスト説明" : "数値直接入力"}
          </button>
        ))}
      </div>

      {mode === "text" ? (
        <form onSubmit={handleTextSubmit} className="flex flex-col gap-3">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="例：鶏胸肉200g、玄米150g、ブロッコリー100g"
            rows={4}
            className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-600 resize-none text-sm"
          />
          <button
            type="submit"
            disabled={isAnalyzing || !description.trim()}
            className="py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-white font-semibold flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <svg
                  className="animate-spin w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                計算中…
              </>
            ) : (
              "AIでマクロ計算"
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleManualSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            value={manual.foodDescription}
            onChange={(e) =>
              setManual((m) => ({ ...m, foodDescription: e.target.value }))
            }
            placeholder="食品名（任意）"
            className="w-full rounded-xl bg-zinc-900 border border-zinc-700 px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-600 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            {[
              { key: "protein", label: "タンパク質 (g)", color: "focus:border-blue-500" },
              { key: "fat", label: "脂質 (g)", color: "focus:border-amber-500" },
              { key: "carbs", label: "炭水化物 (g)", color: "focus:border-red-500" },
              { key: "calories", label: "カロリー (kcal)", color: "focus:border-emerald-500" },
            ].map(({ key, label, color }) => (
              <div key={key} className="flex flex-col gap-1">
                <label className="text-xs text-zinc-500">{label}</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={manual[key as keyof typeof manual]}
                  onChange={(e) =>
                    setManual((m) => ({ ...m, [key]: e.target.value }))
                  }
                  placeholder="0"
                  className={`w-full rounded-xl bg-zinc-900 border border-zinc-700 px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none ${color} text-sm`}
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-zinc-600">
            ※ カロリー空欄の場合は自動計算します
          </p>
          <button
            type="submit"
            className="py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 transition-colors text-white font-semibold"
          >
            記録する
          </button>
        </form>
      )}

      {error && (
        <div className="rounded-xl bg-red-950/50 border border-red-900 px-4 py-3 text-red-400 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
