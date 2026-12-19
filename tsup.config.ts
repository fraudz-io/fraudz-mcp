import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/bridge.ts"],
  format: ["esm"],
  dts: { entry: "src/bridge.ts" },
  sourcemap: true,
  clean: true,
  target: "node18",
});
