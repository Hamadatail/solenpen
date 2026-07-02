import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { EditorPane } from "./EditorPane";
import { usePenStore } from "../store/usePenStore";
import type {
  MarkupLang,
  ScriptLang,
  StyleLang,
} from "../types";

const MARKUP_OPTS = [
  { value: "html", label: "HTML" },
  { value: "markdown", label: "Markdown" },
];
const STYLE_OPTS = [
  { value: "css", label: "CSS" },
  { value: "scss", label: "SCSS / Sass" },
];
const SCRIPT_OPTS = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "jsx", label: "JSX" },
  { value: "tsx", label: "TSX" },
];

export function EditorsGroup({
  onRun,
  direction = "vertical",
}: {
  onRun: () => void;
  direction?: "vertical" | "horizontal";
}) {
  const {
    current,
    setField,
    setMarkupLang,
    setStyleLang,
    setScriptLang,
  } = usePenStore();

  const handleClass = direction === "vertical" ? "handle-h" : "handle-v";

  return (
    <PanelGroup
      direction={direction}
      autoSaveId={`solenpen-editors-${direction}`}
    >
      <Panel minSize={8} defaultSize={34} collapsible>
        <EditorPane
          label="Markup"
          badge="HTML"
          language={current.markupLang}
          value={current.html}
          onChange={(v) => setField("html", v)}
          langOptions={MARKUP_OPTS}
          langValue={current.markupLang}
          onLangChange={(v) => setMarkupLang(v as MarkupLang)}
          onRun={onRun}
        />
      </Panel>
      <PanelResizeHandle className={handleClass} />
      <Panel minSize={8} defaultSize={33} collapsible>
        <EditorPane
          label="Style"
          badge="CSS"
          language={current.styleLang}
          value={current.css}
          onChange={(v) => setField("css", v)}
          langOptions={STYLE_OPTS}
          langValue={current.styleLang}
          onLangChange={(v) => setStyleLang(v as StyleLang)}
          onRun={onRun}
        />
      </Panel>
      <PanelResizeHandle className={handleClass} />
      <Panel minSize={8} defaultSize={33} collapsible>
        <EditorPane
          label="Script"
          badge="JS"
          language={current.scriptLang}
          value={current.js}
          onChange={(v) => setField("js", v)}
          langOptions={SCRIPT_OPTS}
          langValue={current.scriptLang}
          onLangChange={(v) => setScriptLang(v as ScriptLang)}
          onRun={onRun}
        />
      </Panel>
    </PanelGroup>
  );
}
