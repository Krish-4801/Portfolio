import { useCallback, useEffect, useRef, useState } from "react";
import { apps, makeWindow } from "./desktopConfig.js";

export function useDesktopWindows() {
  const stageRef = useRef(null);
  const [area, setArea] = useState(() => ({ width: window.innerWidth, height: Math.max(220, window.innerHeight - 56) }));
  const [windows, setWindows] = useState(() => [makeWindow("about", { width: window.innerWidth, height: Math.max(220, window.innerHeight - 56) })]);
  const [fitHeights, setFitHeights] = useState({});

  const [launcher, setLauncher] = useState(false);
  useEffect(() => {
    const stage = stageRef.current;
    function measure() {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      setArea({ width, height });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    measure();
    return () => observer.disconnect();
  }, []);

  const focusWindow = useCallback(id => {
    setWindows(previous => {
      const item = previous.find(win => win.id === id);
      const top = Math.max(0, ...previous.map(win => win.z));
      if (!item || (item.z === top && !item.minimized)) return previous;
      return previous.map(win => win.id === id ? { ...win, z: top + 1, minimized: false } : win);
    });
  }, []);

  const openApp = useCallback(id => {
    if (!apps[id]) return;
    if (stageRef.current) stageRef.current.scrollTop = 0;
    setWindows(previous => {
      const existing = previous.find(win => win.id === id);
      const z = Math.max(0, ...previous.map(win => win.z)) + 1;
      return existing
        ? previous.map(win => win.id === id ? { ...win, z, minimized: false } : win)
        : [...previous, { ...makeWindow(id, area, previous.length % 5), z }];
    });
    requestAnimationFrame(() => stageRef.current?.querySelector(`.window-${id} .window-titlebar`)?.focus({ preventScroll: true }));
  }, [area]);

  const resetDesktop = useCallback(() => {
    if (stageRef.current) stageRef.current.scrollTop = 0;
    setWindows([makeWindow("about", area)]);
    setLauncher(false);
  }, [area]);

  useEffect(() => {
    function keyboard(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setLauncher(value => !value);
      }
      if (event.key === "Escape") setLauncher(false);
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, []);

  const active = windows.filter(win => !win.minimized).reduce((top, win) => !top || win.z >= top.z ? win : top, null)?.id;
  const measureWindow = useCallback((id, height) => {
    setFitHeights(previous => previous[id] === height ? previous : { ...previous, [id]: height });
  }, []);
  const workspaceHeight = Math.max(area.height, ...windows
    .filter(win => !win.minimized && (window.innerWidth > 700 || win.id === active))
    .filter(win => win.id !== "projects" && win.id !== "research" && win.id !== "about" && win.id !== "terminal")
    .map(win => (fitHeights[win.id] || 0) + 112));
  const workspaceOverflow = workspaceHeight > area.height;
  function changeWindow(id, changes) {
    setWindows(previous => previous.map(win => win.id === id ? { ...win, ...changes } : win));
  }
  function toggleDock(id) {
    if (active === id) changeWindow(id, { minimized: true });
    else openApp(id);
  }
  return { stageRef, area, windows, active, workspaceHeight, workspaceOverflow,
    launcher, setLauncher, focusWindow, openApp, resetDesktop, measureWindow, changeWindow, toggleDock, setWindows };
}
