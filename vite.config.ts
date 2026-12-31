import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const BASE_PATH = process.env.GITHUB_ACTIONS ? '/MealPlanner/' : '/';

const CONTENT_SECURITY_POLICY_TAG = /\s*<meta\s+http-equiv="Content-Security-Policy"[^>]*>/;

function cspOnlyInBuild(): Plugin {
  return {
    name: 'csp-only-in-build',
    apply: 'serve',
    transformIndexHtml: (html) => html.replace(CONTENT_SECURITY_POLICY_TAG, ''),
  };
}

export default defineConfig({
  base: BASE_PATH,
  plugins: [
    react(),
    cspOnlyInBuild(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon-week-plates.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'MealPlanner',
        short_name: 'MealPlanner',
        description: 'Plan your meals week by week and share the plan as an image.',
        theme_color: '#2e7d32',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: BASE_PATH,
        scope: BASE_PATH,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/**', 'src/main.tsx'],
    },
  },
});
