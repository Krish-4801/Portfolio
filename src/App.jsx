import React, { useEffect, useState } from "react";
import FieldWallpaper from "./components/FieldWallpaper.jsx";
import Firefly from "./components/Firefly.jsx";
import StationSaveEffect from "./components/StationSaveEffect.jsx";
import { useStationSaveEffect } from "./components/useStationSaveEffect.js";
import DesktopWindow from "./components/DesktopWindow.jsx";
import { useStationMusic } from "./components/useStationMusic.js";
import { AboutApp, ProjectsApp, ResearchApp, ContactApp, TerminalApp } from "./components/PortfolioApps.jsx";
import { apps, studyNames } from "./components/desktop/desktopConfig.js";
import { SystemBar, Launcher, DesktopShortcuts, DesktopDock, WallpaperControls } from "./components/desktop/DesktopChrome.jsx";
import { useDesktopWindows } from "./components/desktop/useDesktopWindows.js";
import { projects as bundledProjects } from "../shared/projects.js";

function readMotion() {
  try { return localStorage.getItem("fieldstation-motion") !== "false"; } catch { return true; }
}


export default function App() {
  const { playing, toggleMusic } = useStationMusic();
  const { stageRef, area, windows, active, workspaceHeight, workspaceOverflow, launcher, setLauncher,
    focusWindow, openApp, resetDesktop: resetWindows, measureWindow, changeWindow, toggleDock, setWindows } = useDesktopWindows();
  const [study, setStudy] = useState(0);
  const { trigger: saveCount, play: playSaveEffect } = useStationSaveEffect();
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [motion, setMotion] = useState(readMotion);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    function change(event) { setReducedMotion(event.matches); }
    function onFullscreen() { setFullscreen(Boolean(document.fullscreenElement)); }
    query.addEventListener("change", change);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      query.removeEventListener("change", change);
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, []);

  function toggleMotion() {
    setMotion(!motion);
    try { localStorage.setItem("fieldstation-motion", String(!motion)); } catch {}
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    } catch {}
  }

  function resetDesktop() {
    resetWindows();
    setStudy(0);
  }

  const content = {
    about: <AboutApp openApp={openApp}/>,
    projects: <ProjectsApp projects={bundledProjects}/>,
    research: <ResearchApp openApp={openApp}/>,
    contact: <ContactApp/>,
    terminal: <TerminalApp openApp={openApp} resetDesktop={resetDesktop} onSave={playSaveEffect}/>
  };

  return <main className="fieldstation">
    <SystemBar playing={playing} toggleMusic={toggleMusic} motion={motion} reducedMotion={reducedMotion}
      toggleMotion={toggleMotion} fullscreen={fullscreen} toggleFullscreen={toggleFullscreen}/>
    <div className={`desktop-stage ${workspaceOverflow ? "has-workspace-overflow" : ""}`} ref={stageRef}>
      <div className="wallpaper" aria-hidden="true"><div className="wallpaper-grid"/><FieldWallpaper moving={motion && !reducedMotion} study={study}/></div>
      <DesktopShortcuts openApp={openApp}/>
      <div className="window-layer">
        {windows.map(item => !item.minimized && <div key={item.id} className={`window-position ${active === item.id ? "is-front" : ""}`} style={{ zIndex: item.z + 2 }}>
          <DesktopWindow item={item} config={apps[item.id]} active={active === item.id} area={area} onFocus={focusWindow} onChange={changeWindow} onMeasure={measureWindow}
            onClose={() => setWindows(previous => previous.filter(win => win.id !== item.id))}>
            {content[item.id]}
          </DesktopWindow>
        </div>)}
      </div>
      <WallpaperControls study={study} studyNames={studyNames} setStudy={setStudy}/>
      <DesktopDock active={active} windows={windows} toggleDock={toggleDock} onLaunch={() => setLauncher(true)}/>
      <div className="workspace-status"><span className="status-dot"/> WORKSPACE 01</div>
      {launcher && <Launcher onClose={() => setLauncher(false)} onOpen={openApp} onReset={resetDesktop}/>}
      {workspaceOverflow && <div className="workspace-scroll-space" style={{ height: workspaceHeight }} aria-hidden="true"/>}
    </div>
    <Firefly/>
    <StationSaveEffect trigger={saveCount}/>
  </main>;
}
