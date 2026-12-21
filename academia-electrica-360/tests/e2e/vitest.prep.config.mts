import { defineConfig } from "vitest/config"; import path from "node:path";
const root = path.resolve(__dirname, "../..");
export default defineConfig({ root, test: { include: ["tests/e2e/prep-cert.test.ts"], setupFiles: ["tests/setup.ts"], testTimeout: 60000 }, resolve: { alias: { "@": root, "server-only": path.join(root, "tests/stubs/server-only.ts") } } });
