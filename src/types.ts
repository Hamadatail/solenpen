export type MarkupLang = "html" | "markdown";
export type StyleLang = "css" | "scss";
export type ScriptLang = "javascript" | "typescript" | "jsx" | "tsx";

export type LayoutMode = "left" | "top" | "right";

export interface DevicePreset {
  id: string;
  label: string;
  width: number; // 0 means responsive / fill
  height: number; // 0 means fill
}

export interface Resource {
  id: string;
  url: string;
  type: "css" | "js";
  enabled: boolean;
}

export interface Pen {
  id: string;
  title: string;
  html: string;
  css: string;
  js: string;
  markupLang: MarkupLang;
  styleLang: StyleLang;
  scriptLang: ScriptLang;
  resources: Resource[];
  updatedAt: number;
}

export type ConsoleLevel = "log" | "info" | "warn" | "error" | "debug";

export interface ConsoleEntry {
  id: string;
  level: ConsoleLevel;
  parts: string[];
  count: number;
}

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  streaming?: boolean;
}

export type AIModel = string;
