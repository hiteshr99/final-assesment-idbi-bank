import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // ── Authentik Auth Server ──────────────────────────────────────────────
      '/proxy-auth': {
        target:      'https://idbi-auth-stage.isupay.in',
        changeOrigin: true,
        secure:       true,
        rewrite:      path => path.replace(/^\/proxy-auth/, ''),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            // Forward cookies so Authentik session works
            proxyReq.setHeader('Origin', 'https://idbi-auth-stage.isupay.in');
          });
        },
      },
      // ── IDBI Backend (auth-dev) ────────────────────────────────────────────
      '/proxy-api': {
        target:      'https://auth-dev-stage.iserveu.online',
        changeOrigin: true,
        secure:       true,
        rewrite:      path => path.replace(/^\/proxy-api/, ''),
      },
      // ── IDBI Report API ────────────────────────────────────────────────────
      '/proxy-report': {
        target:      'https://api-dev-stage.iserveu.online',
        changeOrigin: true,
        secure:       true,
        rewrite:      path => path.replace(/^\/proxy-report/, ''),
      },
    },
  },
  // Production build settings
  build: {
    outDir:     'dist',
    sourcemap:  false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          axios:  ['axios'],
        },
      },
    },
  },
})
