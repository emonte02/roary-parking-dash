import { defineConfig } from 'vite'
export default defineConfig({
  server: { port: 5197 },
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
          if (id.endsWith('/data/roads.json')) return 'roads'
          if (/\/data\/(walks|water|stalls)\.json/.test(id)) return 'terrain'
          if (id.endsWith('/three/build/three.core.js')) return 'geometry'
          if (id.includes('/node_modules/three/')) return 'engine'
        },
      },
    },
  },
})
