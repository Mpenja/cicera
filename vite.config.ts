import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
// where the app is served from: '/cicera/' on GitHub Pages, '/' locally
// (PAGE=1 builds a plain web page with relative paths and no service worker)
const page = !!process.env.PAGE, base = page ? './' : (process.env.BASE_PATH ?? '/').replace(/\/?$/, '/');
export default defineConfig({
  base,
  define: { __BUILT__: JSON.stringify(process.env.BUILT ?? new Date().toISOString()), 'import.meta.env.VITE_PAGE': JSON.stringify(page ? '1' : '') },
  build: { target: 'es2020' },
  server: { host: '127.0.0.1' }, preview: { host: '127.0.0.1', port: 4173 },
  plugins: page ? [] : [VitePWA({
    registerType: 'autoUpdate', injectRegister: null,
    manifest: {
      name: 'Cicera', short_name: 'Cicera', description: 'The card game of Brescia, offline.',
      start_url: base, scope: base, display: 'standalone', orientation: 'portrait', background_color: '#0b3f4d', theme_color: '#0b3f4d',
      icons: [{ src: `${base}icons/cicera-192.png`, sizes: '192x192', type: 'image/png' }, { src: `${base}icons/cicera-512.png`, sizes: '512x512', type: 'image/png' }, { src: `${base}icons/cicera-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    },
    workbox: { globPatterns: ['**/*.{js,css,html,png,webp,woff2,webmanifest,wav}'], navigateFallback: `${base}index.html` },
  })],
});
