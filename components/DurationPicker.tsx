"use client";

import { useState } from "react";

const PRESETS = [5, 10, 15, 20, 30];

interface DurationPickerProps {
  value: number; // minutes
  onChange: (minutes: number) => void;
  disabled: boolean;
}

export default function DurationPicker({ value, onChange, disabled }: DurationPickerProps) {
  const [showCustom, setShowCustom] = useState(false);
  const [customInput, setCustomInput] = useState("");

  function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseInt(customInput, 10);
    if (!isNaN(parsed) && parsed > 0 && parsed <= 180) {
      onChange(parsed);
      setShowCustom(false);
      setCustomInput("");
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2 flex-wrap justify-center">
        {PRESETS.map((min) => (
          <button
            key={min}
            onClick={() => { onChange(min); setShowCustom(false); }}
            disabled={disabled}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              value === min && !showCustom
                ? "bg-white text-stone-800"
                : "bg-white/10 text-white/70 hover:bg-white/20"
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            {min}m
          </button>
        ))}
        <button
          onClick={() => setShowCustom((v) => !v)}
          disabled={disabled}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
            showCustom
              ? "bg-white text-stone-800"
              : "bg-white/10 text-white/70 hover:bg-white/20"
          } disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          Custom
        </button>
      </div>

      {showCustom && (
        <form onSubmit={handleCustomSubmit} className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={180}
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="min"
            className="w-20 bg-white/10 text-white text-center rounded-full px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-white/40 placeholder:text-white/30"
            autoFocus
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-full bg-white/10 text-white/70 hover:bg-white/20 text-sm transition-all duration-200"
          >
            Set
          </button>
        </form>
      )}
    </div>
  );
}
