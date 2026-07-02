/// <reference types="vite/client" />

// Dart Sass is imported from a remote URL at runtime; declare a minimal shape.
declare module "https://esm.sh/sass@1.77.8" {
  export function compileString(
    source: string,
    options?: { style?: "expanded" | "compressed" }
  ): { css: string };
  const _default: { compileString: typeof compileString };
  export default _default;
}
