import { useCallback, useRef, useState } from "react";

export const SAVE_EFFECT_MS = 600;
export const SAVE_EFFECT_COOLDOWN_MS = 1800;

// Keep repeated saves from restarting the full-screen pulses mid-animation.
export function canStartSaveEffect(lastStarted, now) {
  return now - lastStarted >= SAVE_EFFECT_COOLDOWN_MS;
}

export function useStationSaveEffect() {
  const [trigger, setTrigger] = useState(0);
  const lastStarted = useRef(-Infinity);
  const play = useCallback(() => {
    const now = performance.now();
    if (!canStartSaveEffect(lastStarted.current, now)) return;
    lastStarted.current = now;
    setTrigger(count => count + 1);
  }, []);
  return { trigger, play };
}
