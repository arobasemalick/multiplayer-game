import { Client } from "@colyseus/sdk";

/**
 * Single Colyseus client instance for the whole app.
 * The URL comes from VITE_SERVER_URL (.env): only VITE_-prefixed variables are exposed to the browser, so never put a secret there.
 */
export const colyseus = new Client(import.meta.env.VITE_SERVER_URL ?? "ws://localhost:2567");
