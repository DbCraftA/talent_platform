import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Sitemap from 'vite-plugin-sitemap';

export function portalDemoPreviewEnabled(env) {
  return env.CONTEXT === 'deploy-preview' && env.VITE_PORTAL_DEMO === 'true'
}

export default defineConfig({
  define: {
    'process.env': process.env,
    'import.meta.env.VITE_PORTAL_DEMO_PREVIEW': portalDemoPreviewEnabled(process.env),
  },
  plugins: [
      vue(),
    Sitemap({
      hostname: 'https://wenovat.com',  // Remplace par ton domaine
      generateRobotsTxt: false,
      // Optionnel : routes dynamiques si tu en as
      dynamicRoutes: ["/methode", "/nous-contacter" , "/a-propos"
        // Exemples : '/methode', '/articles/quelque-chose'
      ],
      outDir: 'dist', // par défaut
      extensions: ['html'], // par défaut ; ce qui est généré
      // autres options : changefreq, priority, etc. :contentReference[oaicite:1]{index=1}
    })],
  resolve: {
    alias: [
      {
        find: /^~.+/,
        replacement: (val) => {
          return val.replace(/^~/, "");
        },
      },
    ],
  },
})
