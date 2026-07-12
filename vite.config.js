import { existsSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// https://vitejs.dev/config/
const isFiveM = existsSync(fileURLToPath(new URL("../web", import.meta.url)));

export default defineConfig({
  plugins: [vue(), {
    name: "match-updated-swiper-css",
    enforce: "post",
    generateBundle(_, bundle) {
      const asset = Object.values(bundle).find((item) => item.type === "asset" && item.fileName === "style.css");
      if (!asset) return;
      let css = String(asset.source)
        .replace(/@font-face\{font-family:swiper-icons;[^}]+\}/, "")
        .replace(
          ".swiper:not(.swiper-watch-progress) .swiper-lazy-preloader,.swiper-watch-progress .swiper-slide-visible .swiper-lazy-preloader",
          ":is(.swiper:not(.swiper-watch-progress),.swiper-watch-progress .swiper-slide-visible) .swiper-lazy-preloader",
        )
        .replace(
          "mask-image:linear-gradient(to bottom,#0000,#000 calc(0% + 6rem),#000 calc(100% - 6rem),#0000)",
          "mask-image:linear-gradient(to bottom,#0000,#000 calc(0% + 6rem) calc(100% - 6rem),#0000)",
        );
      const horizontal = ".swiper-css-mode.swiper-horizontal>.swiper-wrapper>.swiper-slide:first-child{margin-inline-start:var(--swiper-slides-offset-before);scroll-margin-inline-start:var(--swiper-slides-offset-before)}.swiper-css-mode.swiper-horizontal>.swiper-wrapper>.swiper-slide:last-child{margin-inline-end:var(--swiper-slides-offset-after)}";
      const vertical = ".swiper-css-mode.swiper-vertical>.swiper-wrapper>.swiper-slide:first-child{margin-block-start:var(--swiper-slides-offset-before);scroll-margin-block-start:var(--swiper-slides-offset-before)}.swiper-css-mode.swiper-vertical>.swiper-wrapper>.swiper-slide:last-child{margin-block-end:var(--swiper-slides-offset-after)}";
      css = css.replace(horizontal, "").replace(vertical, "");
      css = css.replace(
        ".swiper-css-mode.swiper-horizontal>.swiper-wrapper{scroll-snap-type:x mandatory}",
        ".swiper-css-mode.swiper-horizontal>.swiper-wrapper{scroll-snap-type:x mandatory}" + horizontal,
      );
      css = css.replace(
        ".swiper-css-mode.swiper-vertical>.swiper-wrapper{scroll-snap-type:y mandatory}",
        ".swiper-css-mode.swiper-vertical>.swiper-wrapper{scroll-snap-type:y mandatory}" + vertical,
      );
      asset.source = css;
    },
  }],
  base: "./",
  resolve: {
    extensions: [".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".json", ".vue"],
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@components": fileURLToPath(
        new URL("./src/components", import.meta.url),
      ),
      "@composables": fileURLToPath(
        new URL("./src/composables", import.meta.url),
      ),
      "@directives": fileURLToPath(
        new URL("./src/directives", import.meta.url),
      ),
      "@icons": fileURLToPath(new URL("./src/icons", import.meta.url)),
      "@router": fileURLToPath(new URL("./src/router", import.meta.url)),
      "@stores": fileURLToPath(new URL("./src/stores", import.meta.url)),
      "@utils": fileURLToPath(new URL("./src/utils", import.meta.url)),
      "@views": fileURLToPath(new URL("./src/views", import.meta.url)),
    },
  },
  build: {
    outDir: isFiveM ? "../web" : "dist",
    emptyOutDir: true,
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    minify: "terser",
    terserOptions: {
      format: { comments: false },
    },
    rollupOptions: {
      output: {
        format: "iife",
        inlineDynamicImports: true,
        entryFileNames: "script.js",
        chunkFileNames: "[name].js",
        assetFileNames: (assetInfo) =>
          assetInfo.name && assetInfo.name.endsWith(".css")
            ? "style.css"
            : "[name].[ext]",
      },
    },
  },
});
