import { useEffect, useMemo, useRef, useState } from "react";
import { marked } from "marked";
import {
  Sparkles,
  Send,
  Square,
  Trash2,
  X,
  KeyRound,
  ArrowDownToLine,
  Cpu,
} from "lucide-react";
import { usePenStore, uid } from "../store/usePenStore";
import { streamChat } from "../lib/anthropic";
import type { ChatMessage } from "../types";

type Segment =
  | { kind: "text"; value: string }
  | { kind: "code"; lang: string; target: "html" | "css" | "js" | null; value: string };

function targetFor(lang: string): "html" | "css" | "js" | null {
  const l = lang.toLowerCase();
  if (l === "html") return "html";
  if (l === "css" || l === "scss") return "css";
  if (["js", "javascript", "jsx", "ts", "typescript", "tsx"].includes(l)) return "js";
  return null;
}

function splitSegments(content: string): Segment[] {
  const segs: Segment[] = [];
  const re = /```(\w*)\n([\s\S]*?)```/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content))) {
    if (m.index > last) segs.push({ kind: "text", value: content.slice(last, m.index) });
    segs.push({
      kind: "code",
      lang: m[1] || "text",
      target: targetFor(m[1] || ""),
      value: m[2].replace(/\n$/, ""),
    });
    last = re.lastIndex;
  }
  if (last < content.length) segs.push({ kind: "text", value: content.slice(last) });
  return segs;
}

const QUICK_PROMPTS = [
  "Make this responsive on mobile",
  "Add a smooth entrance animation",
  "Refactor the JS to be cleaner",
  "Explain what this code does",
];

const TARGET_LABEL = { html: "HTML", css: "CSS", js: "JS" } as const;

export function AIPanel({
  open,
  onClose,
  onOpenSettings,
}: {
  open: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
}) {
  const { apiKey, model, setModel, current, setField } = usePenStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const prompt = text.trim();
    if (!prompt || busy) return;
    if (!apiKey) {
      setError("Add your Anthropic API key in settings to use the assistant.");
      return;
    }
    setError(null);

    const userMsg: ChatMessage = { id: uid(), role: "user", content: prompt };
    const assistantMsg: ChatMessage = { id: uid(), role: "assistant", content: "", streaming: true };
    const history = [...messages, userMsg];
    setMessages([...history, assistantMsg]);
    setInput("");
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    let acc = "";
    await streamChat(
      {
        apiKey,
        model,
        history,
        pen: { html: current.html, css: current.css, js: current.js },
        signal: controller.signal,
      },
      {
        onText: (delta) => {
          acc += delta;
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantMsg.id ? { ...m, content: acc } : m))
          );
        },
        onDone: () => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantMsg.id ? { ...m, streaming: false } : m))
          );
          setBusy(false);
          abortRef.current = null;
        },
        onError: (msg) => {
          setError(msg);
          setMessages((prev) => prev.filter((m) => m.id !== assistantMsg.id || acc.length > 0));
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantMsg.id ? { ...m, streaming: false } : m))
          );
          setBusy(false);
          abortRef.current = null;
        },
      }
    );
  }

  function stop() {
    abortRef.current?.abort();
  }

  return (
    <aside className={`ai-panel ${open ? "open" : ""}`} aria-hidden={!open}>
      <div className="ai-head">
        <span className="ai-title">
          <Sparkles size={16} className="ai-title-icon" />
          Assistant
        </span>
        <div className="ai-head-right">
          <div className="model-pick" title="Model">
            <Cpu size={13} />
            <select className="select" value={model} onChange={(e) => setModel(e.target.value)}>
              <option value="claude-sonnet-4-6">Sonnet 4.6 · fast</option>
              <option value="claude-opus-4-8">Opus 4.8 · max</option>
              <option value="claude-haiku-4-5-20251001">Haiku 4.5 · light</option>
            </select>
          </div>
          {messages.length > 0 && (
            <button className="icon-btn" title="Clear chat" onClick={() => setMessages([])}>
              <Trash2 size={14} />
            </button>
          )}
          <button className="icon-btn" title="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="ai-body" ref={scrollRef}>
        {messages.length === 0 && (
          <div className="ai-welcome">
            <Sparkles size={22} className="ai-welcome-icon" />
            <h3>Build with the assistant</h3>
            <p>
              It sees your current HTML, CSS and JS. Ask it to generate, fix, or explain — then
              apply its code straight to the editors.
            </p>
            {!apiKey && (
              <button className="btn" onClick={onOpenSettings}>
                <KeyRound size={14} /> Add API key
              </button>
            )}
            <div className="ai-quick">
              {QUICK_PROMPTS.map((q) => (
                <button key={q} className="quick-chip" onClick={() => send(q)} disabled={!apiKey}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <Message key={m.id} msg={m} onApply={(target, code) => setField(target, code)} />
        ))}

        {error && (
          <div className="ai-error" role="alert">
            {error}
            {!apiKey && (
              <button className="link-btn" onClick={onOpenSettings}>
                Open settings
              </button>
            )}
          </div>
        )}
      </div>

      <div className="ai-input-wrap">
        <textarea
          className="ai-input"
          placeholder="Ask the assistant to build or fix something…"
          value={input}
          rows={1}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
        />
        {busy ? (
          <button className="icon-btn ai-send stop" title="Stop" onClick={stop}>
            <Square size={15} />
          </button>
        ) : (
          <button
            className="icon-btn ai-send"
            title="Send"
            onClick={() => send(input)}
            disabled={!input.trim()}
          >
            <Send size={15} />
          </button>
        )}
      </div>
    </aside>
  );
}

function Message({
  msg,
  onApply,
}: {
  msg: ChatMessage;
  onApply: (target: "html" | "css" | "js", code: string) => void;
}) {
  const segments = useMemo(() => splitSegments(msg.content), [msg.content]);

  if (msg.role === "user") {
    return (
      <div className="msg user">
        <div className="bubble">{msg.content}</div>
      </div>
    );
  }

  return (
    <div className="msg assistant">
      <div className="bubble">
        {msg.content === "" && msg.streaming ? (
          <span className="typing">
            <i /> <i /> <i />
          </span>
        ) : (
          segments.map((seg, i) =>
            seg.kind === "text" ? (
              <div
                key={i}
                className="prose"
                dangerouslySetInnerHTML={{ __html: marked.parse(seg.value) as string }}
              />
            ) : (
              <CodeCard key={i} lang={seg.lang} target={seg.target} code={seg.value} onApply={onApply} />
            )
          )
        )}
      </div>
    </div>
  );
}

function CodeCard({
  lang,
  target,
  code,
  onApply,
}: {
  lang: string;
  target: "html" | "css" | "js" | null;
  code: string;
  onApply: (target: "html" | "css" | "js", code: string) => void;
}) {
  const [applied, setApplied] = useState(false);
  return (
    <div className="code-card">
      <div className="code-card-bar">
        <span className="code-lang">{lang || "code"}</span>
        {target && (
          <button
            className="apply-btn"
            onClick={() => {
              onApply(target, code);
              setApplied(true);
              setTimeout(() => setApplied(false), 1400);
            }}
          >
            <ArrowDownToLine size={12} />
            {applied ? "Applied" : `Apply to ${TARGET_LABEL[target]}`}
          </button>
        )}
      </div>
      <pre className="code-card-body">
        <code>{code}</code>
      </pre>
    </div>
  );
}
