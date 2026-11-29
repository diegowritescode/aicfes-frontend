import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const isFastBuild = mode === "development" || mode === "fast";

  return {
    server: {
      host: "::",
      port: 8080,
      /* Proxies the API in development.

         Without it the dev server cannot talk to the deployed
         backend at all: it answers a preflight from
         `http://localhost:8081` with no `Access-Control-Allow-Origin`,
         so every request fails as CORS before it is sent. The
         alternative was widening the server's allowed origins to
         include localhost, which is a production change made to
         suit a laptop.

         Only active when `VITE_API_PROXY` names a target, so the
         default — a local backend on :3000 via `VITE_API_URL` —
         keeps working untouched. With it set, point `VITE_API_URL`
         at the empty string so requests go to this origin and land
         here.

         Development only. Vite does not serve `server.proxy` in a
         build, and production is served from the same origin as its
         API. */
      proxy: process.env.VITE_API_PROXY
        ? {
            "/api": {
              target: process.env.VITE_API_PROXY,
              changeOrigin: true,
              secure: true,
            },
          }
        : undefined,
    },
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    /* Vitest shares this config. The DOM is NOT the default
       environment: the 137 tests that existed before duels are pure
       node — schemas, pure models, source-reading guards — and
       booting jsdom for each of those files costs seconds for
       nothing. The handful of files that render a hook declare it
       themselves with a `@vitest-environment jsdom` comment on their
       first line. */
    test: {
      environment: "node",
    },
    build: {
      target: "es2018",
      sourcemap: false,
      reportCompressedSize: false,
      minify: isFastBuild ? false : "esbuild",
      cssMinify: isFastBuild ? false : "esbuild",
    },
  };
});
