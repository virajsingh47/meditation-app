"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type TimerState = "idle" | "running" | "paused" | "done";

interface UseTimerOptions {
  durationMinutes: number;
  onStart?: () => void;
  onComplete?: () => void;
}

export function useTimer({ durationMinutes, onStart, onComplete }: UseTimerOptions) {
  const totalSeconds = durationMinutes * 60;
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const [state, setState] = useState<TimerState>("idle");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);
  const onStartRef = useRef(onStart);

  // Keep refs current without triggering re-renders
  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);
  useEffect(() => { onStartRef.current = onStart; }, [onStart]);

  // Reset when duration changes (only when idle)
  useEffect(() => {
    setTimeLeft(totalSeconds);
    setState("idle");
  }, [totalSeconds]);

  function clearTick() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  const start = useCallback(() => {
    if (state === "idle") onStartRef.current?.();
    setState("running");

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setState("done");
          onCompleteRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [state]);

  const pause = useCallback(() => {
    clearTick();
    setState("paused");
  }, []);

  const reset = useCallback(() => {
    clearTick();
    setTimeLeft(totalSeconds);
    setState("idle");
  }, [totalSeconds]);

  useEffect(() => () => clearTick(), []);

  const progress = totalSeconds > 0 ? timeLeft / totalSeconds : 0;

  return { timeLeft, state, progress, start, pause, reset };
}
