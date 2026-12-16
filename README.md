# Fieldstation

An interactive pixel-art portfolio desktop for Krish Das, built with React and Vite. Explore projects and research through movable windows, a dock and an application launcher. The wallpaper renders mathematical studies in Canvas.

## Local development

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open the Vite URL printed in the terminal, usually [http://127.0.0.1:5173](http://127.0.0.1:5173).

## Desktop controls

- Open apps from desktop shortcuts, the dock or the launcher.
- Drag a window by its title bar and resize it from its lower-right corner.
- Use the title bar controls to close, minimize or maximize a window. Double-click the title bar to maximize or restore it.
- Press **Cmd+K** or **Ctrl+K** to open the launcher and **Esc** to dismiss it.
- Switch between three wallpaper studies using the arrows. Use the motion control in the top bar to pause or resume animation.
- Open Terminal and type `help` for available commands.
- Try `coffee`, `duck` and `secret` in the terminal for a hidden night-shift story.
- Use the music button to start or mute the quiet chiptune loop with a modulated humming layer. Music starts only after a click and pauses when the tab is hidden.
- Focus a desktop window's title bar and use arrow keys to move it. Hold Shift to resize and Alt for larger steps.

## Verification

```sh
npm test
npm run build
npm run preview
```

The original Field Pixel typeface can be regenerated with `python3 scripts/build-pixel-font.py`.

The music WAV can be regenerated with `python3 scripts/build-station-music.py`.

## Deploy to Render

Connect the Git repository to Render and create a **Blueprint** from `render.yaml`. Render will build the Vite app and publish `dist` as a static site. The Blueprint also applies basic response security headers. This portfolio has no server, database, environment variables or client-side routes.

| Setting | Value |
| --- | --- |
| Build command | `npm ci && npm run build` |
| Publish directory | `dist` |
| Runtime | Static |

Use Node.js 22 or newer in the build environment. For a dashboard-created site, choose **Static Site**, connect the repository, and use the same build command and publish directory. No rewrite rule is needed.

## Customization

- `shared/projects.js` contains project descriptions, tags and repository links.
- `public/resume.pdf` is the portfolio résumé.
- `public/audio/fieldstation-loop.wav` contains the music loop.
- `src/components/PortfolioApps.jsx` contains the welcome, research, contact and archive content.
- `src/components/StationTerminal.jsx` contains the terminal.
- `src/components/FieldWallpaper.jsx` contains the mathematical wallpaper renderers.
- `src/App.jsx` defines the desktop apps and window defaults.
- `styles.css` contains the desktop and application styling.
