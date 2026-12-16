export const apps = {
  about: { label: "Welcome", file: "welcome.txt", width: 500, height: 440 },
  projects: { label: "Project archive", file: "archive.folder", width: 730, height: 610 },
  research: { label: "Research lab", file: "research.lab", width: 610, height: 510 },
  contact: { label: "Contact", file: "contact.mail", width: 480, height: 380 },
  terminal: { label: "Terminal", file: "terminal.exe", width: 560, height: 390 }
};
export const studyNames = ["Torus knot", "Wave ring", "Orbital shell"];
export const appOrder = Object.keys(apps);
export const clamp = (n, min, max) => Math.max(min, Math.min(n, Math.max(min, max)));

export function makeWindow(id, area, offset = 0) {
  const config = apps[id];
  const usableHeight = Math.max(190, area.height - 102);
  const preferredWidth = id === "about" && area.width > 700 && area.width <= 1000
    ? Math.min(400, Math.max(350, area.width * 0.43))
    : config.width;
  const width = Math.min(preferredWidth, Math.max(280, area.width - 24));
  const height = Math.min(config.height, usableHeight - 16);
  const x = id === "about" ? Math.min(area.width * 0.155, 260) : area.width * 0.22 + offset * 26;
  const y = id === "about" ? area.height * 0.17 : area.height * 0.09 + offset * 22;
  return { id, width: preferredWidth, height: config.height, x: clamp(x, 12, area.width - width - 12),
    y: clamp(y, 10, usableHeight - height), z: 0, minimized: false, maximized: false };
}

