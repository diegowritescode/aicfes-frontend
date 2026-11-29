import { defineConfig } from 'vitest/config';

/**
 * Tests run on Node, not in a browser.
 *
 * Copied from `movil/vitest.config.mts` on purpose: that project
 * proved the trade works. What gets tested is the logic that has no
 * business knowing where it runs — the client, the schemas, the
 * design rules. Rendering components is a separate concern with a
 * separate cost, and this project had zero tests before today; the
 * cheap net goes up first.
 *
 * `vitest@3`, not `5`, because `vitest@5` requires `vite@>=6` and
 * this app builds on `vite@5.4`. Pinning the test runner is cheaper
 * than moving the production build.
 */
export default defineConfig({
  resolve: {
    alias: { '@': new URL('./src', import.meta.url).pathname },
  },
  test: {
    /* Node by default, and deliberately. Most tests here are pure —
       schemas, pure models, source-reading guards — and booting
       jsdom for each of those files costs seconds for nothing. The
       few that render declare `@vitest-environment jsdom` on their
       own first line. */
    environment: 'node',
    /* `.tsx` as well as `.ts`. A component test has to be `.tsx` to
       write JSX, and with only `.ts` here vitest reported «No test
       files found» for a file that existed — a test that does not
       run is worse than no test, because the suite stays green. */
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
