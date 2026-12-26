import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: { portal: "index.html", game: "protocol-zero/index.html" },
    },
  },
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});
