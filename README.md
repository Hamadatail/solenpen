# ⚡ SolenPen

A live code playground — write HTML, CSS & JS and watch it run instantly. Like CodePen, but it lives on your machine, imports any npm package, runs preprocessors, and has a built-in AI assistant.

Built with Vite + React + TypeScript. Dark-luxury-futurism SolenVisuals theme throughout.

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173).

To make a production build:

```bash
npm run build
npm run preview
```

## What's inside

- **Three live editors** (Monaco) for markup, style and script with a custom `solen-night` theme.
- **Instant preview** in a sandboxed iframe, with console + runtime errors captured back into a built-in console panel.
- **npm / library imports** — just `import gsap from "gsap"` (or `three`, `d3`, `react`…) in the JS pane. Bare imports resolve automatically through [esm.sh](https://esm.sh), no install step.
- **Preprocessors** — Sass/SCSS for styles; TypeScript, JSX and TSX for scripts (Babel + Dart Sass, loaded on demand). Markdown for markup too.
- **External resources** — add any CDN `.css`/`.js` URL in Settings → Resources.
- **Save & export** — save pens to a local library, or export as a standalone `.html`, a `.zip` with source files, or a re-importable pen JSON.
- **Responsive preview** — Responsive / Phone / Tablet / Desktop device frames.
- **Layouts** — editors left, on top, or right; every panel is drag-resizable.
- **AI assistant** — generate, fix or explain code. It sees your current pen and returns code you can apply to a pane with one click.

## The AI assistant (bring your own key)

The assistant calls the Anthropic API directly from your browser, so you supply your own key:

1. Open **Settings** (gear icon) → **Assistant**.
2. Paste an Anthropic API key (`sk-ant-…`) from the [Anthropic Console](https://console.anthropic.com/settings/keys).
3. Open the **AI** panel and start chatting.

Your key is stored only in this browser's `localStorage` and is sent only to `api.anthropic.com`. Models: Sonnet 4.6 (default), Opus 4.8, Haiku 4.5.

## Notes & limitations

- **Internet is needed at runtime** for the Monaco editor (CDN), esm.sh imports, Sass, and the AI — the same way CodePen needs the network. The app shell itself is fully local.
- Sass uses `compileString`, so self-contained SCSS works; `@use`/`@import` of external partials won't resolve in-browser.
- Everything persists in `localStorage` under the `solenpen-store` key. Clearing site data resets your pens and key.

## Wrapping it in Tauri (optional)

Because it's a plain Vite app it drops straight into a Tauri v2 shell:

```bash
npm create tauri-app@latest   # or add Tauri to this project
# point tauri.conf.json frontendDist at the Vite build / devUrl at http://localhost:5173
```

For a fully offline desktop build you'd self-host Monaco (swap the `@monaco-editor/react` CDN loader for the bundled `monaco-editor` package) and vendor the esm.sh/Sass dependencies.

---

Made for SolenVisuals. ⚡
