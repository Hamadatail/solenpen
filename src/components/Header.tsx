import { useState } from "react";
import {
  Columns2,
  Rows2,
  PanelRight,
  Smartphone,
  Tablet,
  Monitor,
  Play,
  Sparkles,
  Settings2,
  Save,
  Download,
  Plus,
  Check,
} from "lucide-react";
import { Logo } from "./Logo";
import { usePenStore } from "../store/usePenStore";
import type { DevicePreset, LayoutMode } from "../types";

const DEVICES: DevicePreset[] = [
  { id: "responsive", label: "Responsive", width: 0, height: 0 },
  { id: "phone", label: "Phone", width: 390, height: 844 },
  { id: "tablet", label: "Tablet", width: 834, height: 1112 },
  { id: "desktop", label: "Desktop", width: 1280, height: 800 },
];

const LAYOUTS: { mode: LayoutMode; icon: typeof Columns2; label: string }[] = [
  { mode: "left", icon: Columns2, label: "Editors left" },
  { mode: "top", icon: Rows2, label: "Editors top" },
  { mode: "right", icon: PanelRight, label: "Editors right" },
];

const DEVICE_ICON: Record<string, typeof Monitor> = {
  responsive: Monitor,
  phone: Smartphone,
  tablet: Tablet,
  desktop: Monitor,
};

export function Header({
  device,
  onDevice,
  onRun,
  onToggleAI,
  aiOpen,
  onSettings,
  onExport,
}: {
  device: DevicePreset;
  onDevice: (d: DevicePreset) => void;
  onRun: () => void;
  onToggleAI: () => void;
  aiOpen: boolean;
  onSettings: () => void;
  onExport: () => void;
}) {
  const { current, setTitle, layout, setLayout, autoRun, setAutoRun, savePen, newPen } =
    usePenStore();
  const [justSaved, setJustSaved] = useState(false);

  function handleSave() {
    savePen();
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1400);
  }

  return (
    <header className="header">
      <div className="header-left">
        <Logo />
        <span className="brand">
          Solen<span className="brand-accent">Pen</span>
        </span>
        <div className="divider" />
        <input
          className="title-input"
          value={current.title}
          spellCheck={false}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Pen title"
        />
      </div>

      <div className="header-right">
        <div className="segmented" role="group" aria-label="Layout">
          {LAYOUTS.map(({ mode, icon: Icon, label }) => (
            <button
              key={mode}
              className={`seg ${layout === mode ? "active" : ""}`}
              title={label}
              aria-pressed={layout === mode}
              onClick={() => setLayout(mode)}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>

        <div className="device-wrap">
          {(() => {
            const Icon = DEVICE_ICON[device.id] ?? Monitor;
            return <Icon size={15} className="device-icon" />;
          })()}
          <select
            className="select"
            value={device.id}
            onChange={(e) =>
              onDevice(DEVICES.find((d) => d.id === e.target.value) ?? DEVICES[0])
            }
            aria-label="Preview device"
          >
            {DEVICES.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
                {d.width ? ` · ${d.width}×${d.height}` : ""}
              </option>
            ))}
          </select>
        </div>

        <label className="autorun" title="Re-run automatically as you type">
          <input
            type="checkbox"
            checked={autoRun}
            onChange={(e) => setAutoRun(e.target.checked)}
          />
          <span>Auto</span>
        </label>

        <button className="icon-btn" title="Run (Ctrl/Cmd+Enter)" onClick={onRun}>
          <Play size={16} />
        </button>

        <div className="divider" />

        <button className="icon-btn" title="New pen" onClick={newPen}>
          <Plus size={17} />
        </button>
        <button className="btn" onClick={handleSave} title="Save to library">
          {justSaved ? <Check size={15} /> : <Save size={15} />}
          {justSaved ? "Saved" : "Save"}
        </button>
        <button className="icon-btn" title="Export" onClick={onExport}>
          <Download size={16} />
        </button>
        <button className="icon-btn" title="Settings & resources" onClick={onSettings}>
          <Settings2 size={16} />
        </button>
        <button
          className={`btn btn-primary ${aiOpen ? "ai-on" : ""}`}
          onClick={onToggleAI}
          title="AI assistant"
        >
          <Sparkles size={15} />
          AI
        </button>
      </div>
    </header>
  );
}

export { DEVICES };
