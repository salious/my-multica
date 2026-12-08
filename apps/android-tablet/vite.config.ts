import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  root: "renderer",
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("../desktop/src/renderer/src", import.meta.url)) },
    dedupe: ["react", "react-dom", "@tanstack/react-query"],
  },
  build: { outDir: "../build/renderer", emptyOutDir: true, target: "chrome107" },
});
