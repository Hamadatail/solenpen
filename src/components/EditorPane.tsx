import { useRef } from "react";
import Editor, { type OnMount, type Monaco } from "@monaco-editor/react";
import { SOLEN_NIGHT } from "../lib/monacoTheme";

const MONACO_LANG: Record<string, string> = {
  html: "html",
  markdown: "markdown",
  css: "css",
  scss: "scss",
  javascript: "javascript",
  typescript: "typescript",
  jsx: "javascript",
  tsx: "typescript",
};

export interface LangOption {
  value: string;
  label: string;
}

export function EditorPane({
  label,
  badge,
  language,
  value,
  onChange,
  langOptions,
  langValue,
  onLangChange,
  onRun,
}: {
  label: string;
  badge: string;
  language: string;
  value: string;
  onChange: (v: string) => void;
  langOptions: LangOption[];
  langValue: string;
  onLangChange: (v: string) => void;
  onRun: () => void;
}) {
  const monacoRef = useRef<Monaco | null>(null);

  const handleMount: OnMount = (editor, monaco) => {
    monacoRef.current = monaco;
    monaco.editor.defineTheme("solen-night", SOLEN_NIGHT);
    monaco.editor.setTheme("solen-night");
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, onRun);
    // TS/JS: relax diagnostics so playground code (globals, no imports) isn't noisy.
    monaco.languages.typescript?.javascriptDefaults?.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: false,
    });
    monaco.languages.typescript?.typescriptDefaults?.setCompilerOptions({
      jsx: monaco.languages.typescript.JsxEmit.React,
      allowNonTsExtensions: true,
      target: monaco.languages.typescript.ScriptTarget.ESNext,
      moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
    });
  };

  return (
    <div className="pane">
      <div className="pane-bar">
        <span className="pane-label">
          <span className="pane-dot" />
          {label}
        </span>
        <div className="pane-bar-right">
          {langOptions.length > 1 ? (
            <select
              className="select"
              value={langValue}
              onChange={(e) => onLangChange(e.target.value)}
              aria-label={`${label} language`}
            >
              {langOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : (
            <span className="chip">{badge}</span>
          )}
        </div>
      </div>
      <div className="pane-editor">
        <Editor
          language={MONACO_LANG[language] ?? "plaintext"}
          theme="solen-night"
          value={value}
          onChange={(v) => onChange(v ?? "")}
          onMount={handleMount}
          options={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 13.5,
            lineHeight: 21,
            fontLigatures: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            padding: { top: 12, bottom: 12 },
            smoothScrolling: true,
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            renderLineHighlight: "all",
            roundedSelection: true,
            tabSize: 2,
            wordWrap: "on",
            automaticLayout: true,
            bracketPairColorization: { enabled: true },
            guides: { bracketPairs: true },
            scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
            suggestFontSize: 12,
            fixedOverflowWidgets: true,
          }}
        />
      </div>
    </div>
  );
}
