import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const srcDir = fileURLToPath(new URL("./src/", import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^#service\//, replacement: `${srcDir}service/` },
      { find: /^#utils\//, replacement: `${srcDir}utils/` },
      { find: /^#tasks\//, replacement: `${srcDir}tasks/` },
      { find: /^#cron\//, replacement: `${srcDir}cron/` },
      { find: /^#channel\//, replacement: `${srcDir}channel/` },
    ],
  },
  build: {
    target: "node18",
    outDir: "dist",
    emptyOutDir: true,
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "index.js",
    },
    rollupOptions: {
      external: [
        "@yandex-cloud/function-types",
        "node-fetch",
        "graphql",
        "graphql-playground-html",
        /^@ydbjs\//,
      ],
    },
  },
});
