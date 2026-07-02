import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// SolenPen runs entirely client-side. esm.sh / Sass / Monaco / the Anthropic API
// are all reached at runtime from the browser, so there is no backend to configure.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
  build: {
    target: "esnext",
    chunkSizeWarningLimit: 4000,
  },
});
