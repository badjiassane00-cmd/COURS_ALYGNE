import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'


export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  build: {
  
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('/node_modules/')) return
          if (id.includes('/@livekit/components-react/')) return 'livekit-ui'
          if (id.includes('/livekit-client/')) return 'livekit-client'
          if (id.includes('/@livekit/')) return 'livekit-shared'
        },
      },
    },
  },
})
