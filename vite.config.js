import { defineConfig } from 'vite'
export default defineConfig({
  // Keep the built game portable between a domain root and a GitHub Pages project path.
  base: './',
  server: {
    port: 5197,
    // Retain Vite's default exclusions and keep local floor plans off the dev server.
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/plans/**'] },
    watch: { ignored: ['**/plans/**'] },
  },
  optimizeDeps: {
    include: [
      'three',
      'three/addons/geometries/RoundedBoxGeometry.js',
      'three/addons/utils/BufferGeometryUtils.js',
    ],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/\/data\/(corridors|lanes|ways|buildings|zones)\.json/.test(id)) return 'survey'
          if (id.endsWith('/data/roads.json')) return 'roads'
          if (/\/data\/(walks|water|stalls)\.json/.test(id)) return 'terrain'
          if (id.endsWith('/three/build/three.core.js')) return 'geometry'
          if (id.includes('/node_modules/three/')) return 'engine'
        },
      },
    },
  },
})
