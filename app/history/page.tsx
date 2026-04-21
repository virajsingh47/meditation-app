"use client";

import { useSessionLog } from "@/hooks/useSessionLog";
import Link from "next/link";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function HistoryPage() {
  const { sessions, clearHistory, streak } = useSessionLog();

  return (
    <main className="min-h-screen bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 text-white flex flex-col items-center px-4 py-12">
      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-10">
        <Link
          href="/"
          className="text-white/50 hover:text-white transition-colors text-sm"
        >
          ← Back
        </Link>
        <h1 className="text-lg font-light tracking-widest uppercase">History</h1>
        <button
          onClick={() => {
            if (confirm("Clear all session history?")) clearHistory();
          }}
          className="text-white/30 hover:text-white/60 transition-colors text-sm"
        >
          Clear
        </button>
      </div>

      {/* Streak */}
      <div className="mb-10 flex flex-col items-center gap-1">
        <span className="text-5xl font-light">{streak}</span>
        <span className="text-white/40 text-xs uppercase tracking-widest">
          {streak === 1 ? "day streak" : "day streak"}
        </span>
      </div>

      {/* Session list */}
      {sessions.length === 0 ? (
        <p className="text-white/30 text-sm">No sessions yet. Start meditating!</p>
      ) : (
        <ul className="w-full max-w-md flex flex-col gap-3">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between bg-white/5 rounded-2xl px-5 py-4"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-white/80 text-sm">{formatDate(s.date)}</span>
                <span className="text-white/40 text-xs">{formatTime(s.date)}</span>
              </div>
              <span className="text-white font-light text-lg">
                {s.durationMinutes}
                <span className="text-white/40 text-sm ml-1">min</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
