/// <reference types="vitest/config" />
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/minhas-contas/',
  plugins: [
    react(),
    tailwindcss(),
    // Funciona sem internet e se atualiza sozinho. O manifesto é o de `public/`.
    VitePWA({
      registerType: 'autoUpdate',
      manifest: false,
      injectRegister: false,
      workbox: { globPatterns: ['**/*.{js,css,html,png,json,woff2}'] },
    }),
  ],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  test: { include: ['src/**/*.test.{ts,tsx}'] },
})
