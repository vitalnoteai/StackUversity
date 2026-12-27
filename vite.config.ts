import { defineConfig } from "vite";
export default defineConfig({
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 2600,
    rolldownOptions: {
      onwarn(warning, warn) {
        if (
          warning.code === "MODULE_LEVEL_DIRECTIVE" &&
          warning.message.includes("use client")
        )
          return;
        warn(warning);
      },
    },
  },
});
