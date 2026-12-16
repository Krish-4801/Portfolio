import React, { useEffect, useRef, useState } from "react";
import { runStationCommand } from "./stationCommands.js";

const welcome = ["FIELDSTATION // shell v1.0", 'Type "help" to get started.'];
const maxLines = 100;
const maxHistory = 50;

export default function StationTerminal({ openApp, resetDesktop, onSave }) {
  const [lines, setLines] = useState(welcome);
  const [command, setCommand] = useState("");
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [stationState, setStationState] = useState({});
  const output = useRef(null);
  const draft = useRef("");

  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [lines]);

  function run(event) {
    event.preventDefault();
    const value = command.trim().slice(0, 160);
    setCommand("");
    setHistoryIndex(-1);
    draft.current = "";
    if (!value) return;
    setHistory(previous => [...previous, value].slice(-maxHistory));
    const result = runStationCommand(value, stationState);
    if (result.state) setStationState(result.state);
    if (result.action === "clear") { setLines([]); return; }
    if (result.action === "reset") { resetDesktop?.(); return; }
    if (result.action === "open") openApp(result.target);
    if (result.action === "save") onSave?.();
    const reply = result.reply;
    setLines(previous => [...previous, `> ${value}`, reply].slice(-maxLines));
  }

  function navigateHistory(event) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    if (!history.length) return;
    if (historyIndex === -1) draft.current = command;
    const next = event.key === "ArrowUp"
      ? (historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1))
      : (historyIndex === -1 || historyIndex >= history.length - 1 ? -1 : historyIndex + 1);
    setHistoryIndex(next);
    setCommand(next === -1 ? draft.current : history[next]);
  }

  return (
    <div className="app-terminal">
      <div className="app-terminal-output" ref={output} role="log" aria-label="Terminal output" aria-live="polite">
        {lines.map((line, index) => <div key={index} className="terminal-line">{line}</div>)}
      </div>
      <form className="app-terminal-form" onSubmit={run}>
        <label htmlFor="terminal-command">&gt;</label>
        <input id="terminal-command" value={command} onChange={event => {
          setCommand(event.target.value);
          setHistoryIndex(-1);
        }} onKeyDown={navigateHistory} maxLength={160} autoComplete="off" spellCheck="false" aria-label="Terminal command"/>
      </form>
    </div>
  );
}
