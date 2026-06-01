"use client";

interface Macros {
  protein: number;
  fat: number;
  carbs: number;
  calories: number;
}

interface RingProps {
  value: number;
  max: number;
  color: string;
  trackColor: string;
  label: string;
  unit: string;
  size?: number;
  strokeWidth?: number;
}

function Ring({
  value,
  max,
  color,
  trackColor,
  label,
  unit,
  size = 100,
  strokeWidth = 10,
}: RingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(value / max, 1);
  const offset = circumference * (1 - pct);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.6s ease" }}
          />
        </svg>
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ transform: "rotate(0deg)" }}
        >
          <span className="text-lg font-bold text-zinc-100 leading-none">
            {Math.round(value)}
          </span>
          <span className="text-xs text-zinc-500">{unit}</span>
        </div>
      </div>
      <span className="text-xs font-medium text-zinc-400">{label}</span>
    </div>
  );
}

interface NutritionRingsProps {
  macros: Macros | null;
  goals?: { protein: number; fat: number; carbs: number; calories: number };
}

const DEFAULT_GOALS = {
  protein: 150,
  fat: 65,
  carbs: 200,
  calories: 2000,
};

export default function NutritionRings({
  macros,
  goals = DEFAULT_GOALS,
}: NutritionRingsProps) {
  const p = macros ?? { protein: 0, fat: 0, carbs: 0, calories: 0 };

  return (
    <div className="w-full rounded-2xl bg-zinc-900 border border-zinc-800 p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest">
          栄養素
        </h2>
        {macros && (
          <span className="text-xs text-zinc-600">
            目標の{Math.round((p.calories / goals.calories) * 100)}%
          </span>
        )}
      </div>
      <div className="flex justify-around items-end">
        <Ring
          value={p.protein}
          max={goals.protein}
          color="#3b82f6"
          trackColor="#1e3a5f"
          label="タンパク質"
          unit="g"
        />
        <Ring
          value={p.fat}
          max={goals.fat}
          color="#f59e0b"
          trackColor="#422006"
          label="脂質"
          unit="g"
        />
        <Ring
          value={p.carbs}
          max={goals.carbs}
          color="#ef4444"
          trackColor="#3f1616"
          label="炭水化物"
          unit="g"
        />
        <Ring
          value={p.calories}
          max={goals.calories}
          color="#10b981"
          trackColor="#052e16"
          label="カロリー"
          unit="kcal"
          size={110}
          strokeWidth={11}
        />
      </div>
      {macros && (
        <div className="mt-4 pt-4 border-t border-zinc-800 grid grid-cols-3 gap-2 text-center">
          {[
            {
              label: "P",
              pct: Math.round((p.protein * 4 / p.calories) * 100) || 0,
              color: "text-blue-400",
            },
            {
              label: "F",
              pct: Math.round((p.fat * 9 / p.calories) * 100) || 0,
              color: "text-amber-400",
            },
            {
              label: "C",
              pct: Math.round((p.carbs * 4 / p.calories) * 100) || 0,
              color: "text-red-400",
            },
          ].map(({ label, pct, color }) => (
            <div key={label} className="flex flex-col">
              <span className={`text-lg font-bold ${color}`}>{pct}%</span>
              <span className="text-xs text-zinc-600">{label} ratio</span>
            </div>
          ))}
        </div>
      )}
      {!macros && (
        <p className="text-center text-zinc-600 text-sm mt-2">
          食事を記録するとここに表示されます
        </p>
      )}
    </div>
  );
}
