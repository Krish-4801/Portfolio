import { useCallback, useEffect, useRef, useState } from "react";

const track = `${import.meta.env?.BASE_URL ?? "/"}audio/fieldstation-loop.wav`;

// Playback starts only after a visitor enables music.
export function useStationMusic() {
  const audioRef = useRef(null);
  const enabled = useRef(false);
  const [playing, setPlaying] = useState(false);

  const toggleMusic = useCallback(async () => {
    if (enabled.current) {
      enabled.current = false;
      audioRef.current?.pause();
      setPlaying(false);
      return;
    }

    if (typeof Audio === "undefined") return;
    try {
      if (!audioRef.current) {
        const audio = new Audio(track);
        audio.loop = true;
        audioRef.current = audio;
      }
      const audio = audioRef.current;
      enabled.current = true;
      setPlaying(true);
      if (!document.hidden) {
        await audio.play();
        // A pending play may resolve after the visitor muted or hid the tab.
        if (!enabled.current || document.hidden) audio.pause();
      }
    } catch {
      enabled.current = false;
      audioRef.current?.pause();
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    function onVisibility() {
      const audio = audioRef.current;
      if (!audio || !enabled.current) return;
      if (document.hidden) audio.pause();
      else audio.play().then(() => {
        if (!enabled.current || document.hidden) audio.pause();
      }).catch(() => {
        enabled.current = false;
        setPlaying(false);
      });
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      enabled.current = false;
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        audioRef.current = null;
      }
    };
  }, []);

  return { playing, toggleMusic };
}
