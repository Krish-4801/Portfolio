import React, { useLayoutEffect, useRef, useState } from "react";

const glyphPixels = {
  motion: ["....####....","..##....##..",".#...##...#.",".#..#..#..#.","#..#....#..#","#.#..##..#.#","#.#..##..#.#","#..#....#..#",".#..#..#..#.",".#...##...#.","..##....##..","....####...."],
  pause: ["............","...##..##...","...##..##...","...##..##...","...##..##...","...##..##...","...##..##...","...##..##...","...##..##...","...##..##...","............","............"],
  music: ["........####",".....#######",".....###..##",".....##...##",".....##...##",".....##...##",".....##...##",".....##...##","..####.####.","..###..###..","..##...##...","............"],
  musicOff: ["##......####",".##..#######","..##.###..##","...##.#...##","....##....##",".....##...##",".....###..##",".....####.##","..####.#####","..###....##.","..##......##","............"],
  expand: [".####..####.",".##......##.",".##......##.",".#........#.","............","............","............","............",".#........#.",".##......##.",".##......##.",".####..####."],
  chevron: ["............","....##......",".....##.....","......##....",".......##...","........##..","........##..",".......##...","......##....",".....##.....","....##......","............"],
  search: ["...####.....","..##..##....",".##....##...",".#......#...",".#......#...",".#......#...",".##....##...","..##..##....","...####.##..",".........##.","..........##","............"],
  reset: ["...#####....","..##...##...","..#.....##..",".###.....#..","#####....#..",".........#..",".........#..",".#.......#..",".##.....##..","..##...##...","...#####....","............"],
  close: ["............",".##......##.","..##....##..","...##..##...","....####....",".....##.....",".....##.....","....####....","...##..##...","..##....##..",".##......##.","............"],
  minus: ["............","............","............","............","............",".##########.",".##########.","............","............","............","............","............"],
  max: ["............",".##########.",".##......##.",".#........#.",".#........#.",".#........#.",".#........#.",".#........#.",".#........#.",".##......##.",".##########.","............"],
  restore: ["....#######.","....#.....#.","....#.....#.","....#.....#.",".#######..#.",".#.....####.",".#.....#....",".#.....#....",".#.....#....",".#.....#....",".#######....","............"]
};

export function Glyph({ name, size = 18 }) {
  const rows = glyphPixels[name] || [];
  const path = rows.flatMap((row, y) => Array.from(row, (pixel, x) =>
    pixel === "#" ? `M${x} ${y}h1v1h-1z` : "")).join("");
  return <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor"
    shapeRendering="crispEdges" aria-hidden="true"><path d={path}/></svg>;
}

const clamp = (n, min, max) => Math.max(min, Math.min(n, Math.max(min, max)));

export function mobileWelcomeTop(area) {
  return Math.max(10, Math.min(Math.round(area.height * 0.28), area.height - 202));
}

export default function DesktopWindow({ item, config, active, area, onFocus, onChange, onClose, onMeasure, children }) {
  const drag = useRef(null);
  const section = useRef(null);
  const titlebar = useRef(null);
  const body = useRef(null);
  const [naturalHeight, setNaturalHeight] = useState(null);
  const contentFit = item.id !== "projects" && item.id !== "research" && item.id !== "terminal";

  // Measure the unconstrained content, including changes such as opening the profile log.
  useLayoutEffect(() => {
    if (!contentFit || !body.current || !titlebar.current || !section.current) return;
    function measure() {
      if (!body.current || !section.current) return;
      const style = getComputedStyle(section.current);
      const borders = (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
      const next = Math.ceil(body.current.getBoundingClientRect().height + titlebar.current.offsetHeight + borders);
      if (next > 0) {
        setNaturalHeight(previous => previous === next ? previous : next);
        onMeasure?.(item.id, next);
      }
    }
    const observer = new ResizeObserver(measure);
    observer.observe(body.current);
    observer.observe(titlebar.current);
    measure();
    return () => observer.disconnect();
  }, [contentFit, item.id, onMeasure]);

  const width = Math.min(item.width, Math.max(280, area.width - 24));
  const viewportHeight = Math.max(100, area.height - 112);
  const desiredHeight = contentFit && naturalHeight
    ? Math.max(naturalHeight, Math.min(item.manualHeight || 0, viewportHeight))
    : item.height;
  const mobileWelcome = item.id === "about" && window.innerWidth <= 700;
  const welcomeLimit = Math.max(1, Math.min(config.height, area.height - 102 - (mobileWelcome && !item.maximized ? mobileWelcomeTop(area) : 10)));
  const height = item.id === "about" ? Math.min(desiredHeight, welcomeLimit)
    : contentFit ? desiredHeight : Math.min(desiredHeight, viewportHeight);
  const x = clamp(item.x, 0, area.width - width);
  const y = mobileWelcome ? mobileWelcomeTop(area)
    : contentFit && height > viewportHeight ? 10 : clamp(item.y, 0, area.height - 102 - height);
  const bounds = item.maximized
    ? { left: 12, top: 10, width: area.width - 24, height: item.id === "about" ? Math.min(config.height, viewportHeight) : Math.max(viewportHeight, contentFit ? desiredHeight : 0) }
    : { left: x, top: y, width, height };

  function begin(event, mode) {
    if (event.button !== 0 || item.maximized || event.target.closest("button") || window.matchMedia("(max-width: 700px)").matches) return;
    event.preventDefault();
    onFocus(item.id);
    drag.current = { mode, x: event.clientX, y: event.clientY, item: { ...item, x, y, width, height } };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event) {
    if (!drag.current) return;
    const { mode, x, y, item: original } = drag.current;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    if (mode === "move") {
      onChange(item.id, {
        x: clamp(original.x + dx, 0, area.width - original.width),
        y: clamp(original.y + dy, 0, area.height - 102 - original.height)
      });
    } else {
      onChange(item.id, {
        x: original.x,
        y: original.y,
        width: clamp(original.width + dx, Math.min(300, area.width - 24), area.width - original.x - 8),
        [contentFit ? "manualHeight" : "height"]: clamp(original.height + dy, 100, area.height - 102 - original.y)
      });
    }
  }

  function end() { drag.current = null; }
  function handleKeys(event) {
    if (event.target !== event.currentTarget || item.maximized || window.matchMedia("(max-width: 700px)").matches) return;
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const [dx, dy] = direction.map(value => value * (event.altKey ? 20 : 5));
    if (event.shiftKey) {
      onChange(item.id, { x, y,
        width: clamp(width + dx, 300, area.width - x - 8),
        [contentFit ? "manualHeight" : "height"]: clamp(height + dy, 100, area.height - 102 - y)
      });
    } else {
      onChange(item.id, { x: clamp(x + dx, 0, area.width - width), y: clamp(y + dy, 0, area.height - 102 - height) });
    }
  }
  const handlers = { onPointerMove: move, onPointerUp: end, onPointerCancel: end, onLostPointerCapture: end };

  return <section ref={section} className={`desktop-window ${contentFit ? "is-content-fit" : ""} ${active ? "is-active" : ""} ${item.maximized ? "is-maximized" : ""} window-${item.id}`}
    style={item.id === "about" ? { ...bounds, maxHeight: welcomeLimit } : bounds} aria-label={config.label} onPointerDown={() => onFocus(item.id)} onFocusCapture={() => onFocus(item.id)}>
    <div ref={titlebar} className="window-titlebar" tabIndex={0} role="group"
      aria-label={`${config.label} title bar. Arrow keys move the window. Shift and arrow keys resize it.`}
      onKeyDown={handleKeys} onPointerDown={event => begin(event, "move")} {...handlers}
      onDoubleClick={() => {
        if (!window.matchMedia("(max-width: 700px)").matches) onChange(item.id, { maximized: !item.maximized });
      }}>
      <div className="window-controls" onDoubleClick={event => event.stopPropagation()}>
        <button className="control-close" aria-label={`Close ${config.label}`} title="Close" onClick={onClose}><Glyph name="close" size={11}/></button>
        <button className="control-minimize" aria-label={`Minimize ${config.label}`} title="Minimize" onClick={() => onChange(item.id, { minimized: true })}><Glyph name="minus" size={11}/></button>
        <button className="control-maximize" aria-label={item.maximized ? "Restore window" : "Maximize window"} title={item.maximized ? "Restore" : "Maximize"} onClick={() => onChange(item.id, { maximized: !item.maximized })}><Glyph name={item.maximized ? "restore" : "max"} size={10}/></button>
      </div>
      <div className="window-filename"><span className="filename-dot"/>{config.file}</div>
      <span className="titlebar-spacer" aria-hidden="true"/>
    </div>
    <div className="window-content"><div className="window-measure" ref={body}>{children}</div></div>
    {!item.maximized && <div className="window-resize" title="Drag to resize" onPointerDown={event => begin(event, "resize")} {...handlers} aria-hidden="true"/>}
  </section>;
}
