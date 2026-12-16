import React from "react";

// The 24 × 24 icon grid keeps every edge aligned to a pixel.
export default function DesktopIcon({ name, size = 40 }) {
  const art = {
    about: <>
      <path d="M3 5h8v1h2V5h8v14h-7v1h-4v-1H3z" fill="#35264f"/>
      <path d="M4 4h6v1h2v13h-2v-1H4z" fill="#c5a6ef"/>
      <path d="M13 5h2V4h5v13h-5v1h-2z" fill="#9975d1"/>
      <path d="M5 6h4v1h1v1H5zm0 4h5v1H5zm0 3h5v1H5zm10-6h4v1h-4zm0 3h4v1h-4zm0 3h4v1h-4z" fill="#664898"/>
      <path d="M11 6h1v12h-1z" fill="#eee0ff"/>
      <path d="M16 4h2v5h-1V8h-1z" fill="#f5ac73"/>
    </>,
    projects: <>
      <path d="M2 5h8v1h2v2h9v2h1v9h-1v2H2z" fill="#573427"/>
      <path d="M3 6h6v1h2v2h9v7H3z" fill="#c7773e"/>
      <path d="M5 8h13v8H5z" fill="#ffe2a3"/>
      <path d="M6 10h8v1H6zm0 2h5v1H6z" fill="#c3874d"/>
      <path d="M2 12h19v6h-1v2H3v-1H2z" fill="#e9a252"/>
      <path d="M3 12h17v2H3z" fill="#ffcf83"/>
      <path d="M4 18h15v1H4z" fill="#b96d36"/>
    </>,
    research: <>
      <path d="M8 3h8v3h-2v5h1v2h2v2h2v2h1v4h-2v1H6v-1H4v-4h1v-2h2v-2h2v-2h1V6H8z" fill="#183b47"/>
      <path d="M9 4h6v1h-2v7h1v2h2v2h2v3H6v-3h2v-2h2v-2h1V5H9z" fill="#91d9cc"/>
      <path d="M8 15h8v2h2v3H6v-3h2z" fill="#319eaa"/>
      <path d="M8 17h2v2H8zm5-2h1v1h-1zm1 3h2v1h-2z" fill="#c0f4dc"/>
      <path d="M9 4h6v1H9z" fill="#d2ffe9"/>
    </>,
    contact: <>
      <path d="M2 9h2V7h3V5h3V3h4v2h3v2h3v2h2v11H2z" fill="#60333e"/>
      <path d="M3 9h2V8h3V6h3V4h2v2h3v2h3v1h2v7H3z" fill="#ffb295"/>
      <path d="M3 10h2v1h2v1h2v1h2v1h2v-1h2v-1h2v-1h2v-1h2v9H3z" fill="#e48271"/>
      <path d="M3 17h2v-1h2v-1h2v-1h2v1H9v1H7v1H5v1H3zm10-2v-1h2v1h2v1h2v1h2v1h-2v-1h-2v-1h-2v-1z" fill="#ad514e"/>
      <path d="M11 13h2v3h-2z" fill="#ffd38a"/>
    </>,
    terminal: <>
      <path d="M2 4h20v16h-1v2H3v-1H2z" fill="#28213d"/>
      <path d="M3 5h18v14H3z" fill="#57516d"/>
      <path d="M4 9h16v9H4z" fill="#232334"/>
      <path d="M5 6h2v2H5z" fill="#ee907a"/>
      <path d="M8 6h2v2H8z" fill="#eab866"/>
      <path d="M11 6h2v2h-2z" fill="#8dcab4"/>
      <path d="M6 11h2v1h1v2H8v1H6v-1h1v-2H6zm5 3h5v1h-5z" fill="#a9e9cf"/>
    </>,
    launcher: <>
      {[0, 1, 2, 3].map(n => <g key={n} transform={`translate(${3 + (n % 2) * 10} ${3 + Math.floor(n / 2) * 10})`}>
        <path d="M0 1h8v7H7v1H0z" fill="#513244"/>
        <path d="M0 0h7v1h1v6H0z" fill={["#f3aa6e", "#c3a5ed", "#82cec5", "#ea8a78"][n]}/>
        <path d="M1 1h5v1H1z" fill="#fff" opacity=".4"/>
      </g>)}
    </>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" focusable="false">{art[name] || null}</svg>;
}
