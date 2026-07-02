import { useState } from "react";
import {
  X,
  KeyRound,
  Plus,
  Trash2,
  Link2,
  FolderOpen,
  Eye,
  EyeOff,
  ExternalLink,
} from "lucide-react";
import { usePenStore } from "../store/usePenStore";

type Tab = "ai" | "resources" | "library";

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("ai");
  const {
    apiKey,
    setApiKey,
    current,
    addResource,
    removeResource,
    toggleResource,
    saved,
    loadPen,
    deletePen,
  } = usePenStore();

  const [showKey, setShowKey] = useState(false);
  const [resUrl, setResUrl] = useState("");
  const [resType, setResType] = useState<"css" | "js">("css");

  function addRes() {
    const url = resUrl.trim();
    if (!url) return;
    addResource(url, resType);
    setResUrl("");
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-tabs">
            <button className={`tab ${tab === "ai" ? "on" : ""}`} onClick={() => setTab("ai")}>
              <KeyRound size={14} /> Assistant
            </button>
            <button
              className={`tab ${tab === "resources" ? "on" : ""}`}
              onClick={() => setTab("resources")}
            >
              <Link2 size={14} /> Resources
            </button>
            <button
              className={`tab ${tab === "library" ? "on" : ""}`}
              onClick={() => setTab("library")}
            >
              <FolderOpen size={14} /> Library
            </button>
          </div>
          <button className="icon-btn" onClick={onClose} title="Close">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {tab === "ai" && (
            <div className="settings-section">
              <label className="field-label">Anthropic API key</label>
              <div className="key-row">
                <input
                  className="text"
                  type={showKey ? "text" : "password"}
                  placeholder="sk-ant-…"
                  value={apiKey}
                  spellCheck={false}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                <button
                  className="icon-btn"
                  onClick={() => setShowKey((v) => !v)}
                  title={showKey ? "Hide" : "Show"}
                >
                  {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="field-help">
                Stored only in this browser (localStorage) and sent straight to Anthropic — it never
                touches any other server. Get a key from the{" "}
                <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">
                  Anthropic Console <ExternalLink size={11} />
                </a>
                .
              </p>
            </div>
          )}

          {tab === "resources" && (
            <div className="settings-section">
              <label className="field-label">Add a CDN stylesheet or script</label>
              <div className="res-add">
                <select
                  className="select res-type"
                  value={resType}
                  onChange={(e) => setResType(e.target.value as "css" | "js")}
                >
                  <option value="css">CSS</option>
                  <option value="js">JS</option>
                </select>
                <input
                  className="text"
                  placeholder="https://cdn… .css or .js"
                  value={resUrl}
                  spellCheck={false}
                  onChange={(e) => setResUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addRes()}
                />
                <button className="btn btn-primary" onClick={addRes}>
                  <Plus size={15} /> Add
                </button>
              </div>
              <p className="field-help">
                For npm packages, you don't need this — just <code>import pkg from "pkg"</code> in the
                JS pane and it resolves through esm.sh automatically.
              </p>

              <div className="res-list">
                {current.resources.length === 0 ? (
                  <div className="empty-hint">No external resources yet.</div>
                ) : (
                  current.resources.map((r) => (
                    <div key={r.id} className={`res-item ${r.enabled ? "" : "off"}`}>
                      <label className="res-toggle">
                        <input
                          type="checkbox"
                          checked={r.enabled}
                          onChange={() => toggleResource(r.id)}
                        />
                      </label>
                      <span className={`res-tag ${r.type}`}>{r.type.toUpperCase()}</span>
                      <span className="res-url" title={r.url}>
                        {r.url}
                      </span>
                      <button
                        className="icon-btn small"
                        onClick={() => removeResource(r.id)}
                        title="Remove"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === "library" && (
            <div className="settings-section">
              <label className="field-label">Saved pens</label>
              {saved.length === 0 ? (
                <div className="empty-hint">
                  Nothing saved yet. Hit <strong>Save</strong> in the toolbar to keep a pen here.
                </div>
              ) : (
                <div className="lib-list">
                  {saved.map((p) => (
                    <div key={p.id} className="lib-item">
                      <button
                        className="lib-open"
                        onClick={() => {
                          loadPen(p.id);
                          onClose();
                        }}
                      >
                        <span className="lib-title">{p.title || "Untitled"}</span>
                        <span className="lib-meta">
                          {new Date(p.updatedAt).toLocaleDateString()} ·{" "}
                          {p.scriptLang}/{p.styleLang}
                        </span>
                      </button>
                      <button
                        className="icon-btn small"
                        onClick={() => deletePen(p.id)}
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
