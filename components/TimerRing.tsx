"use client";

interface TimerRingProps {
  progress: number; // 0 to 1, where 1 = full (session start), 0 = empty (session end)
  timeLeft: number; // seconds
  isRunning: boolean;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function TimerRing({ progress, timeLeft, isRunning }: TimerRingProps) {
  const size = 280;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
        />
        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: isRunning ? "stroke-dashoffset 1s linear" : "none" }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute flex flex-col items-center gap-1">
        <span className="text-white text-5xl font-light tracking-widest tabular-nums">
          {formatTime(timeLeft)}
        </span>
        <span className="text-white/40 text-xs uppercase tracking-widest">
          {isRunning ? "breathe" : timeLeft === 0 ? "complete" : "ready"}
        </span>
      </div>
    </div>
  );
}
