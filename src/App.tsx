import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { FileCode2, FileArchive, FileJson, X } from "lucide-react";
import { Header, DEVICES } from "./components/Header";
import { EditorsGroup } from "./components/EditorsGroup";
import { Preview } from "./components/Preview";
import { Console } from "./components/Console";
import { AIPanel } from "./components/AIPanel";
import { SettingsModal } from "./components/SettingsModal";
import { usePenStore } from "./store/usePenStore";
import { compileMarkup, compileScript, compileStyle } from "./lib/compile";
import { buildPreviewDoc, PREVIEW_CHANNEL } from "./lib/buildPreview";
import { exportStandalone, exportZip, exportPenJson } from "./lib/exportZip";
import type { ConsoleEntry, DevicePreset } from "./types";
import "./components.css";

export default function App() {
  const { current, layout, autoRun } = usePenStore();
  const [doc, setDoc] = useState("");
  const [compileError, setCompileError] = useState<string | null>(null);
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [device, setDevice] = useState<DevicePreset>(DEVICES[0]);
  const [aiOpen, setAiOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [runKey, setRunKey] = useState(0);

  const debounceRef = useRef<number | null>(null);

  // ---- compile + assemble the preview document ----
  const rebuild = useCallback(async () => {
    const [markup, style, script] = await Promise.all([
      compileMarkup(current.html, current.markupLang),
      compileStyle(current.css, current.styleLang),
      compileScript(current.js, current.scriptLang),
    ]);
    const err = markup.error || style.error || script.error;
    setCompileError(err);
    if (err) return;
    setLogs([]);
    setDoc(
      buildPreviewDoc({
        html: markup.code,
        css: style.code,
        js: script.code,
        resources: current.resources,
      })
    );
  }, [
    current.html,
    current.css,
    current.js,
    current.markupLang,
    current.styleLang,
    current.scriptLang,
    current.resources,
  ]);

  // auto-run (debounced) — or manual run via runKey
  useEffect(() => {
    if (!autoRun && runKey === 0) {
      // initial render even if autoRun is off
      rebuild();
      return;
    }
    if (!autoRun) {
      rebuild();
      return;
    }
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(rebuild, 400);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rebuild, autoRun, runKey]);

  const runNow = useCallback(() => setRunKey((k) => k + 1), []);

  // ---- listen for console + errors from the preview iframe ----
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      const d = e.data;
      if (!d || d.__solenpen !== PREVIEW_CHANNEL) return;
      if (d.type === "console") {
        setLogs((prev) => {
          const last = prev[prev.length - 1];
          const sig = `${d.level}:${(d.parts || []).join("\u0001")}`;
          if (last && `${last.level}:${last.parts.join("\u0001")}` === sig) {
            return prev.map((x, i) =>
              i === prev.length - 1 ? { ...x, count: x.count + 1 } : x
            );
          }
          return [
            ...prev.slice(-199),
            {
              id: Math.random().toString(36).slice(2),
              level: d.level,
              parts: d.parts || [],
              count: 1,
            },
          ];
        });
      } else if (d.type === "error") {
        setLogs((prev) => [
          ...prev.slice(-199),
          {
            id: Math.random().toString(36).slice(2),
            level: "error",
            parts: [d.message + (d.line ? ` (line ${d.line})` : "")],
            count: 1,
          },
        ]);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // keyboard: Cmd/Ctrl+S saves, Cmd/Ctrl+Enter runs
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        usePenStore.getState().savePen();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        runNow();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [runNow]);

  const previewBlock = useMemo(
    () => (
      <PanelGroup direction="vertical" autoSaveId="solenpen-preview-col">
        <Panel minSize={20} defaultSize={70}>
          <Preview doc={doc} device={device} compileError={compileError} />
        </Panel>
        <PanelResizeHandle className="handle-h" />
        <Panel minSize={8} defaultSize={30} collapsible>
          <Console entries={logs} onClear={() => setLogs([])} />
        </Panel>
      </PanelGroup>
    ),
    [doc, device, compileError, logs]
  );

  const editorsBlock = (
    <EditorsGroup onRun={runNow} direction={layout === "top" ? "horizontal" : "vertical"} />
  );

  return (
    <div className="app">
      <Header
        device={device}
        onDevice={setDevice}
        onRun={runNow}
        onToggleAI={() => setAiOpen((v) => !v)}
        aiOpen={aiOpen}
        onSettings={() => setSettingsOpen(true)}
        onExport={() => setExportOpen((v) => !v)}
      />

      <div className="workspace">
        {layout === "top" ? (
          <PanelGroup direction="vertical" autoSaveId="solenpen-top">
            <Panel minSize={20} defaultSize={50}>
              {editorsBlock}
            </Panel>
            <PanelResizeHandle className="handle-h" />
            <Panel minSize={20} defaultSize={50}>
              {previewBlock}
            </Panel>
          </PanelGroup>
        ) : (
          <PanelGroup direction="horizontal" autoSaveId="solenpen-side">
            {layout === "left" ? (
              <>
                <Panel minSize={20} defaultSize={48}>
                  {editorsBlock}
                </Panel>
                <PanelResizeHandle className="handle-v" />
                <Panel minSize={20} defaultSize={52}>
                  {previewBlock}
                </Panel>
              </>
            ) : (
              <>
                <Panel minSize={20} defaultSize={52}>
                  {previewBlock}
                </Panel>
                <PanelResizeHandle className="handle-v" />
                <Panel minSize={20} defaultSize={48}>
                  {editorsBlock}
                </Panel>
              </>
            )}
          </PanelGroup>
        )}

        {exportOpen && (
          <div className="export-menu" role="menu">
            <div className="export-head">
              <span>Export</span>
              <button className="icon-btn small" onClick={() => setExportOpen(false)}>
                <X size={13} />
              </button>
            </div>
            <button
              className="export-item"
              onClick={() => {
                exportStandalone(current);
                setExportOpen(false);
              }}
            >
              <FileCode2 size={15} />
              <span>
                <strong>Standalone .html</strong>
                <small>One file, everything inlined</small>
              </span>
            </button>
            <button
              className="export-item"
              onClick={() => {
                exportZip(current);
                setExportOpen(false);
              }}
            >
              <FileArchive size={15} />
              <span>
                <strong>Zip with sources</strong>
                <small>Separate files + compiled index</small>
              </span>
            </button>
            <button
              className="export-item"
              onClick={() => {
                exportPenJson(current);
                setExportOpen(false);
              }}
            >
              <FileJson size={15} />
              <span>
                <strong>Pen JSON</strong>
                <small>Re-importable project file</small>
              </span>
            </button>
          </div>
        )}
      </div>

      <AIPanel
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        onOpenSettings={() => {
          setSettingsOpen(true);
        }}
      />

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
