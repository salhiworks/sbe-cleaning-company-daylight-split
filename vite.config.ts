import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { serviceBusinessEngine } from '@profitstudio/service-business-engine/vite';

/**
 * Preload the two fonts every page needs above the fold (Lexend for the
 * headline, Figtree for the text, latin subsets), so text does not reflow
 * when they arrive. The engine writes every page from index.html, so the
 * links reach them all.
 */
function preloadFonts(): Plugin {
  let base = '/';
  return {
    name: 'clearday-preload-fonts',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).filter((f) => /(lexend|figtree)-latin-wght-normal-[\w-]+\.woff2$/.test(f));
        return { html, tags: files.map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: base + f, crossorigin: '' }, injectTo: 'head' as const })) };
      },
    },
  };
}

// The website's address and whether search engines may index it come from
// .env (SITE_URL, SITE_INDEXING) — never a VITE_ variable, so they stay out
// of the browser bundle. See CUSTOMIZE.md → "In the code".
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [
      react(),
      preloadFonts(),
      serviceBusinessEngine({
        siteUrl: env.SITE_URL || 'https://www.clearday-cleaning.example/',
        niche: './src/site/niche.ts',
        content: './src/site/content.ts',
        demo: './src/site/demo.ts',
        templates: './src/site/templates.tsx',
        seo: { headline: 'home.headline', intro: 'seo.description' },
        requestLink: '/quote/',
        // SITE_INDEXING=off: a staging or rehearsal build (noindex everywhere,
        // no sitemap). Not access control — protect a private address itself.
        indexing: env.SITE_INDEXING !== 'off',
      }),
    ],
    build: { target: 'es2022', cssMinify: true },
  };
});
