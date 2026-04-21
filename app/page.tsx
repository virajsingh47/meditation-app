"use client";

import { useCallback } from "react";
import { useState } from "react";
import Link from "next/link";
import TimerRing from "@/components/TimerRing";
import DurationPicker from "@/components/DurationPicker";
import SoundSettings from "@/components/SoundSettings";
import { useTimer } from "@/hooks/useTimer";
import { useSound } from "@/hooks/useSound";
import { useSessionLog } from "@/hooks/useSessionLog";

export default function Home() {
  const [durationMinutes, setDurationMinutes] = useState(10);

  const {
    ambientSound,
    setAmbientSound,
    volume,
    setVolume,
    playSessionBell,
    beginAmbient,
    endAmbient,
    startAmbient,
  } = useSound();

  const { logSession } = useSessionLog();

  const handleComplete = useCallback(() => {
    playSessionBell();
    endAmbient();
    logSession(durationMinutes);
  }, [playSessionBell, endAmbient, logSession, durationMinutes]);

  const handleStart = useCallback(() => {
    playSessionBell();
    beginAmbient();
  }, [playSessionBell, beginAmbient]);

  const { timeLeft, state, progress, start, pause, reset } = useTimer({
    durationMinutes,
    onStart: handleStart,
    onComplete: handleComplete,
  });

  function handleStop() {
    endAmbient();
    reset();
  }

  function handleAmbientChange(newSound: Parameters<typeof setAmbientSound>[0]) {
    setAmbientSound(newSound);
    if (state === "running") {
      startAmbient(newSound, volume);
    }
  }

  const isActive = state === "running" || state === "paused";

  return (
    <main className="min-h-screen bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 text-white flex flex-col items-center justify-between px-6 py-12 select-none">
      {/* Top nav */}
      <div className="w-full max-w-sm flex justify-end">
        <Link
          href="/history"
          className="text-white/40 hover:text-white/70 transition-colors text-sm tracking-widest uppercase"
        >
          History
        </Link>
      </div>

      {/* Center content */}
      <div className="flex flex-col items-center gap-12">
        {/* Timer ring */}
        <TimerRing
          progress={progress}
          timeLeft={timeLeft}
          isRunning={state === "running"}
        />

        {/* Controls */}
        <div className="flex items-center gap-4">
          {/* Stop — only shown when active */}
          {isActive && (
            <button
              onClick={handleStop}
              className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all duration-200"
              aria-label="Stop"
            >
              <span className="w-3.5 h-3.5 bg-white/70 rounded-sm" />
            </button>
          )}

          {/* Play / Pause */}
          {state !== "done" && (
            <button
              onClick={state === "running" ? () => { pause(); endAmbient(); } : () => { start(); if (state === "paused") beginAmbient(); }}
              className="w-16 h-16 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-all duration-200"
              aria-label={state === "running" ? "Pause" : "Start"}
            >
              {state === "running" ? (
                <span className="flex gap-1.5">
                  <span className="w-1.5 h-5 bg-white rounded-full" />
                  <span className="w-1.5 h-5 bg-white rounded-full" />
                </span>
              ) : (
                <span
                  className="border-t-[10px] border-b-[10px] border-l-[18px] border-transparent border-l-white ml-1"
                  style={{ display: "inline-block" }}
                />
              )}
            </button>
          )}

          {/* Restart — shown when done */}
          {state === "done" && (
            <button
              onClick={reset}
              className="w-16 h-16 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-all duration-200 text-white text-2xl"
              aria-label="Restart"
            >
              ↺
            </button>
          )}
        </div>
      </div>

      {/* Bottom settings */}
      <div className="flex flex-col items-center gap-6 w-full max-w-sm">
        <DurationPicker
          value={durationMinutes}
          onChange={setDurationMinutes}
          disabled={isActive}
        />
        <div className="w-full h-px bg-white/5" />
        <SoundSettings
          ambientSound={ambientSound}
          onAmbientChange={handleAmbientChange}
          volume={volume}
          onVolumeChange={setVolume}
          disabled={false}
        />
      </div>
    </main>
  );
}
