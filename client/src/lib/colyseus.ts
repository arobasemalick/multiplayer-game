import { Client } from "@colyseus/sdk";

/**
 * Single Colyseus client instance for the whole app.
 *
 * The game server is reached through the same address as the page, under
 * "/colyseus" (Vite proxy in dev, Nginx in production). So the URL is computed
 * at runtime instead of being baked into the build: the same build works on
 * any domain, and an https page automatically gets a secure wss connection.
 */
export const colyseus = new Client(`${window.location.origin}/colyseus`);
