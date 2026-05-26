import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    cli: "src/cli.ts",
    index: "src/index.ts",
  },
  format: ["esm"],
  target: "es2022",
  clean: true,
  dts: true,
  sourcemap: false,
  banner: {
    js: "#!/usr/bin/env node",
  },
  outDir: "dist",
});
