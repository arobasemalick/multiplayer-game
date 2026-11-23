import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

export default {
  // Lets us write TypeScript inside <script lang="ts"> tags.
  preprocess: vitePreprocess(),
};
