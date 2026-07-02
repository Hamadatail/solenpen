import { marked } from "marked";
import type { MarkupLang, ScriptLang, StyleLang } from "../types";

// ---- lazy loaders so the heavy compilers only load when actually needed ----

let babelPromise: Promise<typeof import("@babel/standalone")> | null = null;
function loadBabel() {
  if (!babelPromise) babelPromise = import("@babel/standalone");
  return babelPromise;
}

// Dart Sass is pulled from esm.sh at runtime (keeps the bundle lean and avoids
// Node-only build issues). Cached after first load.
let sassPromise: Promise<any> | null = null;
function loadSass() {
  if (!sassPromise) {
    // @vite-ignore: this is a remote ESM module resolved in the browser.
    sassPromise = import(/* @vite-ignore */ "https://esm.sh/sass@1.77.8").then(
      (m: any) => m.default ?? m
    );
  }
  return sassPromise;
}

export interface CompileResult {
  code: string;
  error: string | null;
}

export async function compileStyle(
  source: string,
  lang: StyleLang
): Promise<CompileResult> {
  if (lang === "css") return { code: source, error: null };
  try {
    const sass = await loadSass();
    const result = sass.compileString(source, { style: "expanded" });
    return { code: result.css, error: null };
  } catch (err: any) {
    return { code: "", error: `Sass: ${err?.message ?? String(err)}` };
  }
}

export async function compileScript(
  source: string,
  lang: ScriptLang
): Promise<CompileResult> {
  if (lang === "javascript") return { code: source, error: null };
  try {
    const Babel = await loadBabel();
    const presets: any[] = [];
    if (lang === "typescript") presets.push(["typescript", { allExtensions: true, isTSX: false, onlyRemoveTypeImports: true }]);
    if (lang === "tsx") {
      presets.push(["typescript", { allExtensions: true, isTSX: true, onlyRemoveTypeImports: true }]);
      presets.push(["react", { runtime: "automatic" }]);
    }
    if (lang === "jsx") presets.push(["react", { runtime: "automatic" }]);

    const out = Babel.transform(source, {
      presets,
      // keep ES modules intact so import-maps resolve bare specifiers
      sourceType: "module",
      filename: `pen.${lang === "typescript" ? "ts" : lang}`,
    });
    return { code: out.code ?? "", error: null };
  } catch (err: any) {
    return { code: "", error: `${lang.toUpperCase()}: ${err?.message ?? String(err)}` };
  }
}

export async function compileMarkup(
  source: string,
  lang: MarkupLang
): Promise<CompileResult> {
  if (lang === "html") return { code: source, error: null };
  try {
    const html = await marked.parse(source, { async: true });
    return { code: html, error: null };
  } catch (err: any) {
    return { code: "", error: `Markdown: ${err?.message ?? String(err)}` };
  }
}
