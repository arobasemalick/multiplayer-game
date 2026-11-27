import { defineConfig, defaultClientConditions, loadEnv } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

// The .env file lives at the monorepo root (shared with the server and Docker).
const envDir = "..";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDir, "");
  const serverPort = env.SERVER_PORT ?? "2567";

  // Same routing as Nginx in production: "/colyseus/*" goes to the game
  // server (with the prefix stripped), everything else is the client.
  const proxy = {
    "/colyseus": {
      target: `http://localhost:${serverPort}`,
      ws: true,
      rewrite: (path: string) => path.replace(/^\/colyseus/, ""),
    },
  };

  return {
    plugins: [svelte()],
    envDir,
    resolve: {
      // Read @mg/shared from its TypeScript sources: Vite compiles them itself.
      conditions: ["@mg/source", ...defaultClientConditions],
    },
    server: { port: 5173, proxy },
    // `vite preview` serves the production build: same proxy to test it locally.
    preview: { port: 4173, proxy },
  };
});
