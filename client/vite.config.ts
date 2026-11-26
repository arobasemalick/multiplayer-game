import { defineConfig, defaultClientConditions } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  plugins: [svelte()],
  // The .env file lives at the monorepo root (shared with the server and Docker).
  envDir: "..",
  resolve: {
    // Read @mg/shared from its TypeScript sources: Vite compiles them itself.
    conditions: ["@mg/source", ...defaultClientConditions],
  },
  server: { port: 5173 },
});
