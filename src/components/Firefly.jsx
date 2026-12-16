import React, { memo, useEffect, useState } from "react";
import { FIREFLY_IDLE_MS, LANDING_MS, FLEE_MS, HOLD_MS, RESCUE_MS, RESCUE_FOLLOW_MS, offscreenPoint, flightPoint, followPoint, hitsFirefly, perchPoint } from "./fireflyFlight.js";
import "./Firefly.css";

const rescueCount = 24;

const FireflySprite = memo(function FireflySprite({ x, y, size, phase }) {
  return <div className="station-firefly" style={{
    transform: `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) translate(-50%, -50%)`,
    width: size, height: size, "--fly-phase": `${phase}ms`
  }}>
    <svg viewBox="0 0 20 20" shapeRendering="crispEdges">
      <g className="station-firefly-glow">
        <path fill="#f5a83d" opacity=".10" d="M6 1h8v2h4v3h3v5h2v5h-2v4h-4v3H6v-2H2v-4h-3v-6h2V7h3V4h2z"/>
        <path fill="#ffbe49" opacity=".17" d="M7 4h7v2h4v3h2v7h-3v3h-4v2H7v-2H4v-3H1v-6h3V7h3z"/>
        <path fill="#ffda70" opacity=".24" d="M8 7h6v2h3v4h1v3h-3v2H7v-2H4v-5h2V9h2z"/>
        <path fill="#f7bb55" opacity=".24" d="M7 5h6v2h3v3h2v5h-3v3H6v-2H3v-6h3V7h1z"/>
        <path fill="#ffdf78" opacity=".55" d="M8 8h5v2h3v5h-3v2H7v-3H5v-4h3z"/>
      </g>
      <g className="station-firefly-wings">
        <path fill="#49354d" d="M8 8H5V6H3V3h4v2h2v3zm3 0h3V6h2V3h-4v2h-2v3z"/>
        <path fill="#a8dce5" d="M5 4h2v2h1v1H6V6H4V4zm8 1h1V4h2v2h-2v1h-2z"/>
        <path fill="#e5f5e8" d="M5 4h2v1H5zm9 0h1v2h-1z"/>
      </g>
      <path fill="#39263b" d="M8 6h4v2h2v5h-1v3h-2v1H9v-1H7v-3H6V9h2z"/>
      <path fill="#c98948" d="M8 9h4v3H8z"/>
      <path fill="#fff3a6" d="M8 12h4v3h-1v1H9v-1H8z"/>
      <path fill="#fffbd7" d="M9 12h2v2H9z"/>
      <path fill="#49354d" d="M7 5h1v2H6V6h1zm5 0h1v1h1v1h-2z"/>
    </svg>
  </div>;
});

function rescueFlight(target, width, height) {
  const flies = Array.from({ length: rescueCount }, (_, i) => {
    const angle = i / rescueCount * Math.PI * 2;
    const radius = 18 + Math.random() * 28;
    const start = offscreenPoint(width, height);
    return {
      position: start,
      offset: { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius },
      phase: -Math.round(Math.random() * 1200),
      size: 19 + Math.round(Math.random() * 12),
      response: 110 + Math.random() * 120
    };
  });
  return { kind: "rescue", target, flies, exit: null, started: performance.now() };
}

export default function Firefly() {
  const [sprites, setSprites] = useState([]);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let idleTimer = 0;
    let frame = 0;
    let lastPoint = null;
    let flight = null;
    let current = null;
    let interceptedClick = null;
    let held = null;
    let holdTimer = 0;
    let lastFrame = 0;

    const enabled = () => finePointer.matches && !reducedMotion.matches && !document.hidden;
    const width = () => window.innerWidth;
    const height = () => window.innerHeight;

    function clear() {
      window.clearTimeout(idleTimer);
      window.cancelAnimationFrame(frame);
      window.clearTimeout(holdTimer);
      holdTimer = 0;
      held = null;
      lastFrame = 0;
      idleTimer = 0;
      frame = 0;
      flight = null;
      current = null;
    }

    function dismiss() {
      clear();
      lastPoint = null;
      setSprites([]);
    }

    function draw(time) {
      if (!flight || !enabled()) { dismiss(); return; }
      const elapsed = time - flight.started;
      const delta = lastFrame ? Math.min(50, time - lastFrame) : 16;
      lastFrame = time;
      if (flight.kind === "held") {
        current = followPoint(current, perchPoint(lastPoint, width(), height()), delta, 95);
        setSprites([{ ...current, size: 40, phase: 0 }]);
      } else if (flight.kind === "rescue") {
        const progress = Math.max(0, elapsed / RESCUE_MS);
        if (progress >= 1) {
          flight = null;
          current = null;
          setSprites([]);
          return;
        }
        // Follow the live pointer throughout the escort, even after release.
        const target = perchPoint(lastPoint || flight.target, width(), height());
        if (elapsed < RESCUE_FOLLOW_MS) {
          current = followPoint(current, target, delta, 75);
          for (const fly of flight.flies) {
            const goal = { x: target.x + fly.offset.x, y: target.y + fly.offset.y };
            fly.position = followPoint(fly.position, goal, delta, fly.response);
          }
        } else {
          // Snapshot the escort positions once, then depart together.
          if (!flight.exit) {
            const exit = offscreenPoint(width(), height());
            flight.exit = exit;
            flight.departure = current;
            for (const fly of flight.flies) fly.departure = fly.position;
          }
          const retreat = (elapsed - RESCUE_FOLLOW_MS) / (RESCUE_MS - RESCUE_FOLLOW_MS);
          current = flightPoint(flight.departure, flight.exit, retreat, 20);
          for (const fly of flight.flies) {
            const exit = { x: flight.exit.x + fly.offset.x, y: flight.exit.y + fly.offset.y };
            fly.position = flightPoint(fly.departure, exit, retreat, 12);
          }
        }
        setSprites([
          ...flight.flies.map(fly => ({ ...fly.position, size: fly.size, phase: fly.phase })),
          { ...current, size: 34, phase: 0 }
        ]);
      } else if (flight.kind === "perched") {
        current = flight.to;
        setSprites([{ ...current, size: 40, phase: 0 }]);
        return;
      } else {
        const duration = flight.kind === "landing" ? LANDING_MS : FLEE_MS;
        const progress = Math.max(0, elapsed / duration);
        current = flightPoint(flight.from, flight.to, progress, flight.bend);
        setSprites([{ ...current, size: 40, phase: 0 }]);
        if (progress >= 1) {
          if (flight.kind === "landing") {
            flight = { kind: "perched", to: flight.to };
          } else {
            flight = null;
            current = null;
            setSprites([]);
          }
          return;
        }
      }
      frame = window.requestAnimationFrame(draw);
    }

    function animate(next) {
      window.cancelAnimationFrame(frame);
      flight = next;
      frame = window.requestAnimationFrame(draw);
    }

    function schedule(point) {
      window.clearTimeout(idleTimer);
      if (!enabled()) return;
      idleTimer = window.setTimeout(() => {
        if (!enabled() || !lastPoint) return;
        const from = offscreenPoint(width(), height());
        current = from;
        animate({ kind: "landing", from, to: perchPoint(point, width(), height()), bend: (Math.random() - .5) * 110, started: performance.now() });
      }, FIREFLY_IDLE_MS);
    }

    function onMove(event) {
      if (!enabled() || event.pointerType === "touch") return;
      const point = { x: event.clientX, y: event.clientY };
      if (held || flight?.kind === "rescue") {
        lastPoint = point;
        return;
      }
      if (lastPoint && Math.hypot(point.x - lastPoint.x, point.y - lastPoint.y) < 3) return;
      lastPoint = point;
      if (flight && (flight.kind === "landing" || flight.kind === "perched") && current) {
        animate({
          kind: "flee", from: current, to: offscreenPoint(width(), height()),
          bend: (Math.random() - .5) * 140, started: performance.now()
        });
      }
      schedule(point);
    }

    function onDown(event) {
      if (held) return;
      interceptedClick = null;
      window.clearTimeout(idleTimer);
      if (!enabled() || event.pointerType === "touch") return;
      const point = { x: event.clientX, y: event.clientY };
      if (event.button === 0 && flight?.kind === "perched" && hitsFirefly(point, current)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        lastPoint = point;
        held = { pointerId: event.pointerId };
        animate({ kind: "held", started: performance.now() });
        holdTimer = window.setTimeout(() => {
          if (!held || !enabled() || !current) return;
          holdTimer = 0;
          animate(rescueFlight(current, width(), height()));
        }, HOLD_MS);
        return;
      }
      if (flight?.kind !== "rescue") {
        clear();
        setSprites([]);
        lastPoint = point;
        schedule(point);
      }
    }

    function onUp(event) {
      if (!held || event.pointerId !== held.pointerId) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      interceptedClick = { x: event.clientX, y: event.clientY, time: performance.now() };
      window.clearTimeout(holdTimer);
      holdTimer = 0;
      held = null;
      if (flight?.kind === "held" && current) {
        animate({
          kind: "flee", from: current, to: offscreenPoint(width(), height()),
          bend: (Math.random() - .5) * 140, started: performance.now()
        });
      }
    }

    function onCancel(event) {
      if (held && event.pointerId === held.pointerId) dismiss();
    }

    function onClick(event) {
      if (!interceptedClick || event.detail === 0) return;
      const click = interceptedClick;
      interceptedClick = null;
      if (performance.now() - click.time < 1000 && Math.hypot(event.clientX - click.x, event.clientY - click.y) <= 20) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }

    function onOut(event) { if (!event.relatedTarget) dismiss(); }
    function onVisibility() { if (document.hidden) dismiss(); }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { capture: true });
    window.addEventListener("pointerup", onUp, { capture: true });
    window.addEventListener("pointercancel", onCancel, { capture: true });
    window.addEventListener("click", onClick, { capture: true });
    window.addEventListener("pointerout", onOut, { passive: true });
    window.addEventListener("blur", dismiss);
    window.addEventListener("resize", dismiss);
    document.addEventListener("visibilitychange", onVisibility);
    finePointer.addEventListener("change", dismiss);
    reducedMotion.addEventListener("change", dismiss);
    return () => {
      clear();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onCancel, true);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("pointerout", onOut);
      window.removeEventListener("blur", dismiss);
      window.removeEventListener("resize", dismiss);
      document.removeEventListener("visibilitychange", onVisibility);
      finePointer.removeEventListener("change", dismiss);
      reducedMotion.removeEventListener("change", dismiss);
    };
  }, []);

  return <div className="station-fireflies" aria-hidden="true">
    {sprites.map((sprite, index) => <FireflySprite key={index} {...sprite}/>)}
  </div>;
}
