import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  treeshake: true,
  // Recent tsdown defaults to .mjs/.cjs on node; keep the .js/.cjs names that package.json exports.
  fixedExtension: false,
});
