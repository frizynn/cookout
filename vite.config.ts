import { defineConfig, loadEnv } from "vite";
import type { Plugin } from "vite";
import { String as Str } from "effect";
import tailwindcss from "@tailwindcss/vite";

const WRITTEN_BY_OTHER_CHECKS = [
  "**/coverage/**",
  "**/dist/**",
  "**/lint/fixers-run/**",
  "**/playwright-report/**",
  "**/.vitest/**",
];
const ROOT_TAG = '<html lang="en">';
const BUILD_VARIABLE = "COOKOUT_BUILD";
const ANY_MODE = "";
const UNKNOWN = "unknown";

function buildOr(given: string): string {
  if (given === "") {
    return UNKNOWN;
  }
  return given;
}

function buildStamp(): Plugin {
  const build = buildOr(loadEnv(ANY_MODE, import.meta.dirname, BUILD_VARIABLE)[BUILD_VARIABLE] ?? "");
  return {
    generateBundle() {
      this.emitFile({ fileName: "assets/build.txt", source: `${build}\n`, type: "asset" });
    },
    name: "cookout-build-stamp",
    transformIndexHtml: Str.replace(ROOT_TAG, `<html lang="en" data-build="${build}">`),
  };
}

const XTERM = "/@xterm/xterm/lib/xterm.mjs";
const XTERM_INLINE_STYLE = `_addStyle(t,e){t.setAttribute("style",\`\${t.getAttribute("style")||""}\${e};\`)}`;
const XTERM_CSSOM_STYLE = `_addStyle(t,e){t.style.cssText+=\`\${e};\`}`;
const toCssom = Str.replace(XTERM_INLINE_STYLE, XTERM_CSSOM_STYLE);

function xtermWithoutInlineStyles(): Plugin {
  return {
    name: "cookout-xterm-cssom-styles",
    transform(code, id) {
      if (!Str.endsWith(XTERM)(id)) {
        return null;
      }
      if (!Str.includes(XTERM_INLINE_STYLE)(code)) {
        this.error("xterm.js changed: update xtermWithoutInlineStyles in vite.config.ts");
      }
      return toCssom(code);
    },
  };
}

export default defineConfig({
  build: { emptyOutDir: true, outDir: "dist/web" },
  clearScreen: false,
  logLevel: "warn",
  plugins: [tailwindcss(), buildStamp(), xtermWithoutInlineStyles()],
  server: { watch: { ignored: WRITTEN_BY_OTHER_CHECKS } },
});
