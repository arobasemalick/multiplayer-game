import { mount } from "svelte";
import App from "./App.svelte";
import "./app.css";
import { roomStore } from "./lib/roomStore.svelte.ts";

// If this tab was in a room before a reload, try to get back in. Called before mount so the home screen never flashes:
// `restoring` is already true when App first renders.
void roomStore.restore();

mount(App, { target: document.getElementById("app")! });
