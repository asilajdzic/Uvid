import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "playground/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reportsDirectory: "./coverage",
      reporter: ["text", "text-summary", "json-summary", "html"],
      include: [
        "src/components/**/*.{ts,tsx}",
        "playground/**/*.{ts,tsx}",
        "src/lib/**/*.{ts,tsx}",
      ],
      exclude: [
        "**/*.test.*",
        "src/components/ui/button.tsx",
        "src/components/ui/dialog.tsx",
        "src/components/ui/tabs.tsx",
      ],
    },
  },
});
