import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Forwards /api/wordle/YYYY-MM-DD.json to the NYT Wordle service so the browser
// never makes a cross-origin request while developing or previewing.
const wordleProxy = {
  "/api/wordle": {
    target: "https://www.nytimes.com",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/wordle/, "/svc/wordle/v2"),
  },
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { proxy: wordleProxy },
  preview: { proxy: wordleProxy },
});
