"use client";

import { useCallback, useEffect, useState } from "react";

export interface Session {
  id: string;
  date: string; // ISO string
  durationMinutes: number;
}

const STORAGE_KEY = "meditation_sessions";

function loadSessions(): Session[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveSessions(sessions: Session[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function computeStreak(sessions: Session[]): number {
  if (sessions.length === 0) return 0;

  const days = new Set(
    sessions.map((s) => s.date.slice(0, 10)) // "YYYY-MM-DD"
  );

  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (days.has(key)) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function useSessionLog() {
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    setSessions(loadSessions());
  }, []);

  const logSession = useCallback((durationMinutes: number) => {
    const session: Session = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      durationMinutes,
    };
    setSessions((prev) => {
      const updated = [session, ...prev];
      saveSessions(updated);
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setSessions([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const streak = computeStreak(sessions);

  return { sessions, logSession, clearHistory, streak };
}
