import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import { projects } from "../shared/projects.js";

let server;
let App;
let portfolio;
let DesktopWindow;
let mobileWelcomeTop;
const originalWindow = globalThis.window;
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

before(async () => {
  globalThis.window = {
    innerWidth: 1440,
    innerHeight: 900,
    matchMedia: () => ({ matches: false })
  };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: () => null } });
  server = await createServer({
    configFile: false,
    plugins: [react()],
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom"
  });
  ({ default: App } = await server.ssrLoadModule("/src/App.jsx"));
  portfolio = await server.ssrLoadModule("/src/components/PortfolioApps.jsx");
  ({ default: DesktopWindow, mobileWelcomeTop } = await server.ssrLoadModule("/src/components/DesktopWindow.jsx"));
});

after(async () => {
  await server?.close();
  if (originalWindow === undefined) delete globalThis.window;
  else globalThis.window = originalWindow;
  if (originalStorage === undefined) delete globalThis.localStorage;
  else Object.defineProperty(globalThis, "localStorage", originalStorage);
});

test("desktop renders the welcome window and accessible controls", () => {
  const html = renderToStaticMarkup(React.createElement(App));
  for (const label of [
    "Fieldstation", "Krish", "View projects", "Get in touch",
    "Play station music", "Open application launcher", "Next wallpaper study",
    "Desktop shortcuts", "Application dock"
  ]) assert.ok(html.includes(label), `Missing ${label}`);
  assert.ok(!html.includes('aria-pressed="true"'), "Music must start muted");
});

test("portfolio records have unique slugs and usable descriptions", () => {
  assert.ok(projects.length > 0);
  assert.equal(new Set(projects.map(project => project.slug)).size, projects.length);
  for (const project of projects) {
    assert.ok(project.title && project.description && project.category);
    assert.ok(Array.isArray(project.tags));
  }
});

test("resume and contact destinations are available", () => {
  const resume = readFileSync(new URL("../public/resume.pdf", import.meta.url));
  assert.equal(resume.toString("ascii", 0, 5), "%PDF-");
  const about = renderToStaticMarkup(React.createElement(portfolio.AboutApp));
  const contact = renderToStaticMarkup(React.createElement(portfolio.ContactApp));
  assert.ok(about.includes('href="/resume.pdf"'));
  assert.ok(contact.includes("mailto:krish29das@gmail.com"));
  assert.ok(contact.includes("https://www.linkedin.com/in/krish-das-mnnit/"));
  assert.ok(contact.includes('href="https://www.instagram.com/weeb_ginger/"'));
  assert.ok(contact.includes("@weeb_ginger"));
});

test("each project exposes its GitHub destination", () => {
  const archive = renderToStaticMarkup(React.createElement(portfolio.ProjectsApp, { projects }));
  for (const project of projects) {
    assert.equal(new URL(project.link).hostname, "github.com");
    assert.ok(archive.includes(project.link.replaceAll("&", "&amp;")));
  }
});

test("welcome stays capped on desktop and within the mobile workspace", () => {
  const item = { id: "about", x: 100, y: 100, width: 500, height: 900 };
  const config = { label: "Welcome", file: "welcome.txt", height: 440 };
  const render = area => renderToStaticMarkup(React.createElement(DesktopWindow, { item, config, area }));
  assert.match(render({ width: 1440, height: 800 }), /height:440px;max-height:440px/);
  const previousWidth = globalThis.window.innerWidth;
  try {
    globalThis.window.innerWidth = 390;
    const area = { width: 390, height: 600 };
    const top = mobileWelcomeTop(area);
    const limit = area.height - top - 102;
    const html = render(area);
    assert.ok(html.includes(`top:${top}px`));
    assert.ok(html.includes(`max-height:${limit}px`));
  } finally {
    globalThis.window.innerWidth = previousWidth;
  }
});

test("terminal uses a viewport-bounded window instead of growing with its output", () => {
  const item = { id: "terminal", x: 80, y: 60, width: 560, height: 1200 };
  const config = { label: "Terminal", file: "terminal.exe", height: 390 };
  const area = { width: 1440, height: 800 };
  const html = renderToStaticMarkup(React.createElement(DesktopWindow, { item, config, area }, "Long output"));
  assert.ok(html.includes("window-terminal"));
  assert.ok(!html.includes("is-content-fit"));
  assert.match(html, /height:688px/);
});
