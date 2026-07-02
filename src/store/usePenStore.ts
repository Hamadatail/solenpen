import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  LayoutMode,
  MarkupLang,
  Pen,
  Resource,
  ScriptLang,
  StyleLang,
} from "../types";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

const STARTER_HTML = `<div class="stage">
  <h1>SolenPen</h1>
  <p>Edit HTML, CSS &amp; JS — it runs live.</p>
  <button id="spark">Spark it ⚡</button>
</div>`;

const STARTER_CSS = `:root { color-scheme: dark; }
body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: system-ui, sans-serif;
  background: radial-gradient(circle at 50% 0%, #15154a, #050514 70%);
  color: #e8e9ff;
}
.stage { text-align: center; }
h1 {
  font-size: 3rem;
  margin: 0;
  background: linear-gradient(120deg, #6d7bff, #3333cc);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
button {
  margin-top: 1rem;
  padding: 0.7rem 1.4rem;
  border: 1px solid #4444ff;
  border-radius: 10px;
  background: #10103a;
  color: #e8e9ff;
  font-size: 1rem;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.1s;
}
button:hover { box-shadow: 0 0 24px #4444ff88; }
button:active { transform: translateY(1px); }`;

const STARTER_JS = `const btn = document.getElementById("spark");
let n = 0;
btn.addEventListener("click", () => {
  n += 1;
  console.log("spark", n);
  btn.textContent = \`Sparked \${n}× ⚡\`;
});`;

function makeStarterPen(): Pen {
  return {
    id: uid(),
    title: "Untitled pen",
    html: STARTER_HTML,
    css: STARTER_CSS,
    js: STARTER_JS,
    markupLang: "html",
    styleLang: "css",
    scriptLang: "javascript",
    resources: [],
    updatedAt: Date.now(),
  };
}

interface PenState {
  // active document
  current: Pen;
  // saved library
  saved: Pen[];

  // editor config
  autoRun: boolean;
  layout: LayoutMode;

  // settings (AI)
  apiKey: string;
  model: string;

  // mutations
  setField: (field: "html" | "css" | "js", value: string) => void;
  setTitle: (title: string) => void;
  setMarkupLang: (l: MarkupLang) => void;
  setStyleLang: (l: StyleLang) => void;
  setScriptLang: (l: ScriptLang) => void;

  addResource: (url: string, type: "css" | "js") => void;
  removeResource: (id: string) => void;
  toggleResource: (id: string) => void;

  setAutoRun: (v: boolean) => void;
  setLayout: (l: LayoutMode) => void;

  setApiKey: (k: string) => void;
  setModel: (m: string) => void;

  savePen: () => void;
  loadPen: (id: string) => void;
  deletePen: (id: string) => void;
  newPen: () => void;
  importPen: (pen: Pen) => void;
}

export const usePenStore = create<PenState>()(
  persist(
    (set) => ({
      current: makeStarterPen(),
      saved: [],
      autoRun: true,
      layout: "left",
      apiKey: "",
      model: "claude-sonnet-4-6",

      setField: (field, value) =>
        set((s) => ({ current: { ...s.current, [field]: value } })),
      setTitle: (title) => set((s) => ({ current: { ...s.current, title } })),
      setMarkupLang: (markupLang) =>
        set((s) => ({ current: { ...s.current, markupLang } })),
      setStyleLang: (styleLang) =>
        set((s) => ({ current: { ...s.current, styleLang } })),
      setScriptLang: (scriptLang) =>
        set((s) => ({ current: { ...s.current, scriptLang } })),

      addResource: (url, type) =>
        set((s) => {
          const r: Resource = { id: uid(), url: url.trim(), type, enabled: true };
          return { current: { ...s.current, resources: [...s.current.resources, r] } };
        }),
      removeResource: (id) =>
        set((s) => ({
          current: {
            ...s.current,
            resources: s.current.resources.filter((r) => r.id !== id),
          },
        })),
      toggleResource: (id) =>
        set((s) => ({
          current: {
            ...s.current,
            resources: s.current.resources.map((r) =>
              r.id === id ? { ...r, enabled: !r.enabled } : r
            ),
          },
        })),

      setAutoRun: (autoRun) => set({ autoRun }),
      setLayout: (layout) => set({ layout }),

      setApiKey: (apiKey) => set({ apiKey }),
      setModel: (model) => set({ model }),

      savePen: () =>
        set((s) => {
          const pen: Pen = { ...s.current, updatedAt: Date.now() };
          const exists = s.saved.some((p) => p.id === pen.id);
          const saved = exists
            ? s.saved.map((p) => (p.id === pen.id ? pen : p))
            : [pen, ...s.saved];
          return { current: pen, saved };
        }),
      loadPen: (id) =>
        set((s) => {
          const pen = s.saved.find((p) => p.id === id);
          return pen ? { current: { ...pen } } : {};
        }),
      deletePen: (id) =>
        set((s) => ({ saved: s.saved.filter((p) => p.id !== id) })),
      newPen: () => set({ current: makeStarterPen() }),
      importPen: (pen) => set({ current: { ...pen, id: uid(), updatedAt: Date.now() } }),
    }),
    {
      name: "solenpen-store",
      partialize: (s) => ({
        current: s.current,
        saved: s.saved,
        autoRun: s.autoRun,
        layout: s.layout,
        apiKey: s.apiKey,
        model: s.model,
      }),
    }
  )
);

export { uid };
