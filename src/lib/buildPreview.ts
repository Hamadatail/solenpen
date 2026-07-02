import type { Resource } from "../types";

// Channel id so the parent only listens to messages from our own previews.
export const PREVIEW_CHANNEL = "solenpen-preview";

/**
 * Scan compiled JS for bare module specifiers (e.g. `gsap`, `three`,
 * `react/jsx-runtime`) and map each to an esm.sh URL. Relative paths and full
 * URLs are left untouched. This is what makes `import x from "pkg"` just work.
 */
export function buildImportMap(js: string): Record<string, string> {
  const map: Record<string, string> = {};
  const re = /(?:import|export)\s+(?:[^"']*?\s+from\s+)?["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(js))) {
    const spec = m[1] || m[2];
    if (!spec) continue;
    if (spec.startsWith(".") || spec.startsWith("/") || spec.startsWith("http")) continue;
    if (!map[spec]) map[spec] = `https://esm.sh/${spec}`;
  }
  return map;
}

const CONSOLE_SHIM = `
(function () {
  var CH = ${JSON.stringify(PREVIEW_CHANNEL)};
  function send(payload) {
    try { parent.postMessage(Object.assign({ __solenpen: CH }, payload), "*"); } catch (e) {}
  }
  function fmt(a) {
    if (a instanceof Error) return a.stack || (a.name + ": " + a.message);
    if (typeof a === "string") return a;
    try { return JSON.stringify(a, function (k, v) {
      if (typeof v === "function") return "ƒ " + (v.name || "anonymous") + "()";
      if (typeof v === "undefined") return "undefined";
      if (typeof v === "bigint") return v.toString() + "n";
      return v;
    }, 2); } catch (e) { return String(a); }
  }
  ["log", "info", "warn", "error", "debug"].forEach(function (level) {
    var orig = console[level];
    console[level] = function () {
      var parts = [].slice.call(arguments).map(fmt);
      send({ type: "console", level: level, parts: parts });
      try { orig.apply(console, arguments); } catch (e) {}
    };
  });
  window.addEventListener("error", function (e) {
    send({ type: "error", message: e.message, line: e.lineno, col: e.colno });
  });
  window.addEventListener("unhandledrejection", function (e) {
    var r = e.reason;
    send({ type: "error", message: "Unhandled rejection: " + (r && r.message ? r.message : r) });
  });
})();
`;

export interface PreviewInputs {
  html: string;
  css: string;
  js: string;
  resources: Resource[];
}

export function buildPreviewDoc({ html, css, js, resources }: PreviewInputs): string {
  const cssLinks = resources
    .filter((r) => r.enabled && r.type === "css" && r.url)
    .map((r) => `<link rel="stylesheet" href="${escapeAttr(r.url)}">`)
    .join("\n");

  const jsLinks = resources
    .filter((r) => r.enabled && r.type === "js" && r.url)
    .map((r) => `<script src="${escapeAttr(r.url)}"></script>`)
    .join("\n");

  const importMap = buildImportMap(js);
  const importMapTag =
    Object.keys(importMap).length > 0
      ? `<script type="importmap">${JSON.stringify({ imports: importMap })}</script>`
      : "";

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>${CONSOLE_SHIM}</script>
${cssLinks}
${importMapTag}
<style>${css}</style>
</head>
<body>
${html}
${jsLinks}
<script type="module">
try {
${js}
} catch (err) {
  parent.postMessage({ __solenpen: ${JSON.stringify(PREVIEW_CHANNEL)}, type: "error", message: (err && err.stack) || String(err) }, "*");
}
</script>
</body>
</html>`;
}

function escapeAttr(s: string): string {
  return s.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
