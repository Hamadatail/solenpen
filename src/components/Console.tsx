import { useEffect, useRef } from "react";
import { Trash2, Terminal } from "lucide-react";
import type { ConsoleEntry } from "../types";

const LEVEL_LABEL: Record<string, string> = {
  log: "›",
  info: "i",
  warn: "▲",
  error: "✕",
  debug: "·",
};

export function Console({
  entries,
  onClear,
}: {
  entries: ConsoleEntry[];
  onClear: () => void;
}) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [entries]);

  return (
    <div className="console">
      <div className="console-bar">
        <span className="pane-label">
          <Terminal size={13} />
          Console
          {entries.length > 0 && <span className="console-count">{entries.length}</span>}
        </span>
        <button className="icon-btn console-clear" title="Clear console" onClick={onClear}>
          <Trash2 size={14} />
        </button>
      </div>
      <div className="console-body">
        {entries.length === 0 ? (
          <div className="console-empty">Console output appears here.</div>
        ) : (
          entries.map((e) => (
            <div key={e.id} className={`console-line lvl-${e.level}`}>
              <span className="console-glyph">{LEVEL_LABEL[e.level] ?? "›"}</span>
              <span className="console-parts">
                {e.parts.map((p, i) => (
                  <span key={i} className="console-part">
                    {p}
                  </span>
                ))}
              </span>
              {e.count > 1 && <span className="console-badge">{e.count}</span>}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
