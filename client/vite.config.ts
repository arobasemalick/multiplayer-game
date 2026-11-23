import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  plugins: [svelte()],
  // The .env file lives at the monorepo root (shared with the server and Docker).
  envDir: "..",
  server: { port: 5173 },
});
