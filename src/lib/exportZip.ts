import type { Pen } from "../types";
import { buildPreviewDoc } from "./buildPreview";
import { compileMarkup, compileScript, compileStyle } from "./compile";

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slug(title: string) {
  return (title || "pen").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "pen";
}

// One self-contained .html file with everything inlined and compilers resolved.
export async function exportStandalone(pen: Pen) {
  const [html, css, js] = await Promise.all([
    compileMarkup(pen.html, pen.markupLang),
    compileStyle(pen.css, pen.styleLang),
    compileScript(pen.js, pen.scriptLang),
  ]);
  const doc = buildPreviewDoc({
    html: html.code,
    css: css.code,
    js: js.code,
    resources: pen.resources,
  });
  download(new Blob([doc], { type: "text/html" }), `${slug(pen.title)}.html`);
}

// A zip with separate source files plus the compiled preview, so the pen can be
// re-opened, edited, or dropped into another project.
export async function exportZip(pen: Pen) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();

  const styleExt = pen.styleLang === "scss" ? "scss" : "css";
  const scriptExt =
    pen.scriptLang === "typescript" ? "ts" :
    pen.scriptLang === "tsx" ? "tsx" :
    pen.scriptLang === "jsx" ? "jsx" : "js";
  const markupExt = pen.markupLang === "markdown" ? "md" : "html";

  zip.file(`source/markup.${markupExt}`, pen.html);
  zip.file(`source/style.${styleExt}`, pen.css);
  zip.file(`source/script.${scriptExt}`, pen.js);
  zip.file("pen.json", JSON.stringify(pen, null, 2));

  const [html, css, js] = await Promise.all([
    compileMarkup(pen.html, pen.markupLang),
    compileStyle(pen.css, pen.styleLang),
    compileScript(pen.js, pen.scriptLang),
  ]);
  zip.file(
    "index.html",
    buildPreviewDoc({ html: html.code, css: css.code, js: js.code, resources: pen.resources })
  );

  const blob = await zip.generateAsync({ type: "blob" });
  download(blob, `${slug(pen.title)}.zip`);
}

export function exportPenJson(pen: Pen) {
  download(
    new Blob([JSON.stringify(pen, null, 2)], { type: "application/json" }),
    `${slug(pen.title)}.solenpen.json`
  );
}
