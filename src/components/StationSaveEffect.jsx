import React, { useEffect, useState } from "react";
import { SAVE_EFFECT_MS } from "./useStationSaveEffect.js";
import "./StationSaveEffect.css";

function SaveBlink() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Also handles reduced motion, where there is no animationend event.
    const timer = window.setTimeout(() => setVisible(false), SAVE_EFFECT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return visible ? <div className="station-save-effect" style={{ "--save-effect-duration": `${SAVE_EFFECT_MS}ms` }} aria-hidden="true"/> : null;
}

// Changing the trigger remounts the effect so repeated saves restart it.
export default function StationSaveEffect({ trigger = 0 }) {
  return trigger > 0 ? <SaveBlink key={trigger}/> : null;
}
