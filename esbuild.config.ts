import { build } from "esbuild";

await build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  outfile: "dist/content.js",
  format: "iife",
  target: ["es2020"],
  minify: false
});
