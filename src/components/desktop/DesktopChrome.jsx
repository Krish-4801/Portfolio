import React, { useEffect, useRef, useState } from "react";
import DesktopIcon from "../DesktopIcon.jsx";
import { Glyph } from "../DesktopWindow.jsx";
import { apps, appOrder } from "./desktopConfig.js";

function BrandMark() {
  return <svg className="brand-mark" viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden="true">
    <path d="M8 1h4v2h2v2h2v2h2v2h2v2h-2v2h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2v-2H0V9h2V7h2V5h2V3h2z" fill="#f09b69"/>
    <path d="M0 11h2v2h2v2h2v2h2v2h4v-2h2v-2h2v-2h2v-2h2v3h-2v2h-2v2h-2v2H6v-2H4v-2H2v-2H0z" fill="#b85e48"/>
    <path d="M8 6h4v2h2v4h-2v2H8v-2H6V8h2z" fill="#24212a"/>
  </svg>;
}

export function Launcher({ onClose, onOpen, onReset }) {
  const [query, setQuery] = useState("");
  const panel = useRef(null);
  const restoreFocus = useRef(true);
  useEffect(() => {
    const previous = document.activeElement;
    panel.current?.querySelector("input")?.focus();
    return () => { if (restoreFocus.current && previous?.isConnected) previous.focus(); };
  }, []);
  function launch(id) {
    restoreFocus.current = false;
    onOpen(id);
    onClose();
  }
  function trapFocus(event) {
    if (event.key !== "Tab") return;
    const controls = [...panel.current.querySelectorAll("input, button")];
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  const matches = appOrder.filter(id => `${apps[id].label} ${apps[id].file}`.toLowerCase().includes(query.toLowerCase().trim()));
  return <div className="launcher-backdrop" onPointerDown={onClose}>
    <div className="launcher-panel" ref={panel} role="dialog" aria-modal="true" aria-label="Application launcher" onKeyDown={trapFocus} onPointerDown={event => event.stopPropagation()}>
      <div className="launcher-search"><Glyph name="search"/><input placeholder="Search applications…" value={query}
        onChange={event => setQuery(event.target.value)} onKeyDown={event => {
          if (event.key === "Enter" && matches[0]) launch(matches[0]);
        }}/><kbd>ESC</kbd></div>
      <div className="launcher-heading">APPLICATIONS</div>
      <div className="launcher-list">
        {matches.map(id => <button key={id} onClick={() => launch(id)}><DesktopIcon name={id} size={34}/><span>{apps[id].label}<small>{apps[id].file}</small></span><Glyph name="chevron" size={15}/></button>)}
        {!matches.length && <p className="launcher-empty">No applications found.</p>}
      </div>
      <button className="launcher-reset" onClick={() => { onReset(); onClose(); }}><Glyph name="reset" size={16}/> Reset desktop</button>
    </div>
  </div>;
}


export function SystemBar({ playing, toggleMusic, motion, reducedMotion, toggleMotion, fullscreen, toggleFullscreen }) {
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const interval = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);
  return <header className="system-bar">
      <div className="system-brand"><BrandMark/><strong>Fieldstation</strong><span className="brand-divider"/><span className="brand-subtitle">Portfolio desktop</span></div>
      <div className="system-actions">
        <button className="system-button music-button" onClick={toggleMusic} aria-pressed={playing}
          title={playing ? "Mute station music" : "Play station music"}
          aria-label={playing ? "Mute station music" : "Play station music"}>
          <Glyph name={playing ? "music" : "musicOff"} size={17}/><span>Music {playing ? "on" : "off"}</span>
        </button>
        <button className="system-button motion-button" onClick={toggleMotion} disabled={reducedMotion} title={reducedMotion ? "Reduced motion is enabled in system settings" : "Toggle wallpaper motion"} aria-label={motion && !reducedMotion ? "Pause wallpaper motion" : "Enable wallpaper motion"}>
          <Glyph name={motion && !reducedMotion ? "motion" : "pause"} size={17}/><span>Motion {motion && !reducedMotion ? "on" : "off"}</span>
        </button>
        <button className="system-button fullscreen-button" onClick={toggleFullscreen} title={fullscreen ? "Exit fullscreen" : "Enter fullscreen"} aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}><Glyph name="expand" size={17}/></button>
        <div className="system-clock"><span>{clock.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span><small>{clock.toLocaleDateString([], { month: "short", day: "numeric" })}</small></div>
      </div>
    </header>;

}

export function DesktopShortcuts({ openApp }) {
  return <nav className="desktop-shortcuts" aria-label="Desktop shortcuts">
    {["projects", "research", "contact"].map(id => <button key={id} className="desktop-shortcut" onClick={() => openApp(id)}>
      <DesktopIcon name={id} size={42}/><span>{apps[id].label}</span>
    </button>)}
  </nav>;
}

export function WallpaperControls({ study, studyNames, setStudy }) {
  return <div className="figure-caption">
    <div className="figure-rule"/>
    <div className="figure-details"><div><span className="figure-kicker">WALLPAPER STUDY</span><strong>{studyNames[study]}</strong></div>
      <div className="figure-controls">
        <span>0{study + 1} / 03</span>
        <button onClick={() => setStudy((study + 2) % 3)} aria-label="Previous wallpaper study"><span className="flipped"><Glyph name="chevron" size={16}/></span></button>
        <button onClick={() => setStudy((study + 1) % 3)} aria-label="Next wallpaper study"><Glyph name="chevron" size={16}/></button>
      </div>
    </div>
  </div>;
}

export function DesktopDock({ active, windows, toggleDock, onLaunch }) {
  return <nav className="dock" aria-label="Application dock">
    <button className="dock-button launcher-button" onClick={onLaunch} aria-label="Open application launcher" data-tooltip="Launcher · Cmd K"><DesktopIcon name="launcher" size={36}/></button>
    <span className="dock-divider"/>
    {appOrder.map(id => <button key={id} className={`dock-button ${active === id ? "dock-active" : ""}`} onClick={() => toggleDock(id)} aria-label={`${apps[id].label}${windows.some(win => win.id === id) ? ", open" : ""}`} data-tooltip={apps[id].label}>
      <DesktopIcon name={id} size={38}/><span className={`dock-indicator ${windows.some(win => win.id === id) ? "running" : ""}`}/>
    </button>)}
  </nav>;
}
