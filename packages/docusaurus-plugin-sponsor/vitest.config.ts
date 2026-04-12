import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@theme/Layout": path.resolve(import.meta.dirname, "src/__mocks__/@theme/Layout.tsx"),
    },
  },
  test: {
    coverage: {
      exclude: ["src/**/*.test.{ts,tsx}", "src/test/**", "src/types.ts", "src/docusaurus.d.ts"],
      include: ["src/**/*.{ts,tsx}"],
      provider: "v8",
      reporter: ["text", "json", "html"],
    },
    environment: "happy-dom",
    globals: true,
    pool: "threads",
    setupFiles: "./test/setup.ts",
  },
});
