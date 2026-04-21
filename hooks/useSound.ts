"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AmbientSound = "silence" | "rain" | "bowl" | "ocean";

const AMBIENT_LABELS: Record<AmbientSound, string> = {
  silence: "Silence",
  rain: "Rain",
  bowl: "Singing Bowl",
  ocean: "Ocean",
};

// Synthesize a singing-bowl bell using Web Audio API
function playBell(ctx: AudioContext, volume: number) {
  const frequencies = [220, 440, 880];
  frequencies.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime((volume * 0.3) / (i + 1), ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 4);
  });
}

// Create looping noise-based ambient audio — returns the source node so it can be stopped
function createAmbientNode(
  ctx: AudioContext,
  type: AmbientSound,
  volume: number
): AudioBufferSourceNode | null {
  if (type === "silence") return null;

  const bufferSize = ctx.sampleRate * 4; // 4-second buffer, looped
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1);
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const gain = ctx.createGain();

  if (type === "rain") {
    // High-pass for rain hiss
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 2000;
    source.connect(filter);
    filter.connect(gain);
    gain.gain.value = volume * 0.3;
  } else if (type === "ocean") {
    // Low-pass for ocean rumble
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 400;
    source.connect(filter);
    filter.connect(gain);
    gain.gain.value = volume * 0.8;
  } else if (type === "bowl") {
    // Band-pass for bowl resonance
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 300;
    filter.Q.value = 0.5;
    source.connect(filter);
    filter.connect(gain);
    gain.gain.value = volume * 0.15;
  }

  gain.connect(ctx.destination);
  source.start();
  return source;
}

export function useSound() {
  const [ambientSound, setAmbientSound] = useState<AmbientSound>("silence");
  const [volume, setVolume] = useState(0.6);
  const ctxRef = useRef<AudioContext | null>(null);
  const ambientNodeRef = useRef<AudioNode | null>(null);
  const ambientSourceRef = useRef<AudioBufferSourceNode | null>(null);

  function getCtx(): AudioContext {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }

  const playSessionBell = useCallback(() => {
    playBell(getCtx(), volume);
  }, [volume]);

  const stopAmbient = useCallback(() => {
    if (ambientSourceRef.current) {
      try { ambientSourceRef.current.stop(); } catch {}
      ambientSourceRef.current = null;
    }
    ambientNodeRef.current = null;
  }, []);

  const startAmbient = useCallback((sound: AmbientSound, vol: number) => {
    stopAmbient();
    if (sound === "silence") return;
    const ctx = getCtx();
    ambientSourceRef.current = createAmbientNode(ctx, sound, vol);
  }, [stopAmbient]);

  // Restart ambient when settings change while a session is active
  const isAmbientActiveRef = useRef(false);

  const beginAmbient = useCallback(() => {
    isAmbientActiveRef.current = true;
    startAmbient(ambientSound, volume);
  }, [ambientSound, volume, startAmbient]);

  const endAmbient = useCallback(() => {
    isAmbientActiveRef.current = false;
    stopAmbient();
  }, [stopAmbient]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAmbient();
      ctxRef.current?.close();
    };
  }, [stopAmbient]);

  return {
    ambientSound,
    setAmbientSound,
    volume,
    setVolume,
    playSessionBell,
    beginAmbient,
    endAmbient,
    startAmbient,
    AMBIENT_LABELS,
  };
}
