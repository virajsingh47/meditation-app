"use client";

import { AmbientSound } from "@/hooks/useSound";

const SOUNDS: { value: AmbientSound; label: string }[] = [
  { value: "silence", label: "Silence" },
  { value: "rain", label: "Rain" },
  { value: "bowl", label: "Singing Bowl" },
  { value: "ocean", label: "Ocean" },
];

interface SoundSettingsProps {
  ambientSound: AmbientSound;
  onAmbientChange: (s: AmbientSound) => void;
  volume: number;
  onVolumeChange: (v: number) => void;
  disabled: boolean;
}

export default function SoundSettings({
  ambientSound,
  onAmbientChange,
  volume,
  onVolumeChange,
  disabled,
}: SoundSettingsProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      {/* Ambient sound selector */}
      <div className="flex items-center gap-2 flex-wrap justify-center">
        {SOUNDS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => onAmbientChange(value)}
            disabled={disabled}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              ambientSound === value
                ? "bg-white/20 text-white"
                : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/70"
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Volume slider — only shown when a sound is selected */}
      {ambientSound !== "silence" && (
        <div className="flex items-center gap-3 w-48">
          <span className="text-white/40 text-xs">Vol</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            disabled={disabled}
            className="flex-1 accent-white/70 disabled:opacity-40"
          />
        </div>
      )}
    </div>
  );
}
