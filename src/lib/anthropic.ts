import type { ChatMessage } from "../types";

const API_URL = "https://api.anthropic.com/v1/messages";
const API_VERSION = "2023-06-01";

const SYSTEM_PROMPT = `You are the coding assistant built into SolenPen, a live code playground.
The user is building a single web "pen" made of three files: HTML, CSS, and JavaScript.

Rules for your replies:
- Be concise. Explain only what's useful.
- When you write code the user should put into the pen, ALWAYS use fenced code blocks
  with one of these exact languages so the editor can offer an "Apply" button:
  \`\`\`html  for the HTML pane (body markup only — no <html>/<head>/<body> wrappers)
  \`\`\`css   for the CSS pane
  \`\`\`js    for the JavaScript pane
- If you modify existing code, return the COMPLETE new contents of that pane, not a diff.
- The JS pane supports ES module imports of npm packages by bare name
  (e.g. import gsap from "gsap") — they resolve automatically via esm.sh. Prefer that.
- Don't include <script> or <style> tags in your code blocks; just the raw contents.`;

export interface PenContext {
  html: string;
  css: string;
  js: string;
}

interface StreamHandlers {
  onText: (delta: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export async function streamChat(
  opts: {
    apiKey: string;
    model: string;
    history: ChatMessage[];
    pen: PenContext;
    signal?: AbortSignal;
  },
  handlers: StreamHandlers
): Promise<void> {
  const { apiKey, model, history, pen, signal } = opts;

  const contextBlock = `Current pen contents:

[HTML]
${pen.html || "(empty)"}

[CSS]
${pen.css || "(empty)"}

[JS]
${pen.js || "(empty)"}`;

  const messages = history.map((m, i) => {
    // Prepend the live pen context to the most recent user turn so the model
    // always reasons over the current code.
    if (m.role === "user" && i === history.length - 1) {
      return { role: m.role, content: `${contextBlock}\n\n---\n\n${m.content}` };
    }
    return { role: m.role, content: m.content };
  });

  let res: Response;
  try {
    res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": API_VERSION,
        // Required to call the API directly from a browser context.
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        stream: true,
        messages,
      }),
      signal,
    });
  } catch (err: any) {
    handlers.onError(`Network error: ${err?.message ?? String(err)}`);
    return;
  }

  if (!res.ok || !res.body) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      const data = await res.json();
      if (data?.error?.message) detail = data.error.message;
    } catch {
      /* ignore */
    }
    handlers.onError(detail);
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";

      for (const evt of events) {
        const line = evt.split("\n").find((l) => l.startsWith("data:"));
        if (!line) continue;
        const json = line.slice(5).trim();
        if (!json || json === "[DONE]") continue;
        try {
          const parsed = JSON.parse(json);
          if (
            parsed.type === "content_block_delta" &&
            parsed.delta?.type === "text_delta"
          ) {
            handlers.onText(parsed.delta.text);
          } else if (parsed.type === "error") {
            handlers.onError(parsed.error?.message ?? "Stream error");
            return;
          }
        } catch {
          /* skip malformed chunk */
        }
      }
    }
    handlers.onDone();
  } catch (err: any) {
    if (err?.name === "AbortError") {
      handlers.onDone();
    } else {
      handlers.onError(err?.message ?? String(err));
    }
  }
}

// Pull fenced code blocks tagged html/css/js out of an assistant message so the
// UI can render "Apply" buttons.
export interface CodeBlock {
  target: "html" | "css" | "js";
  code: string;
}

export function extractCodeBlocks(text: string): CodeBlock[] {
  const blocks: CodeBlock[] = [];
  const re = /```(\w+)\n([\s\S]*?)```/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const lang = m[1].toLowerCase();
    const code = m[2].replace(/\n$/, "");
    if (lang === "html") blocks.push({ target: "html", code });
    else if (lang === "css" || lang === "scss") blocks.push({ target: "css", code });
    else if (["js", "javascript", "jsx", "ts", "typescript", "tsx"].includes(lang))
      blocks.push({ target: "js", code });
  }
  return blocks;
}
