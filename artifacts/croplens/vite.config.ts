import fs from 'fs';
import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { handleGeminiApiRoute } from '../../server/gemini-router';
import { handleMarketApiRoute } from '../../server/market-router';
import { handleSchemesApiRoute } from '../../server/schemes-router';
import { handleExpertApiRoute } from '../../server/expert-router';
import { handleSatelliteApiRoute } from '../../server/satellite-router';
import { handleCropApiRoute } from '../../server/crop-router';

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'api-middleware',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = new URL(req.url || '/', 'http://localhost');
          if (url.pathname === '/health' || url.pathname === '/api/health' || url.pathname === '/ping') {
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ status: 'ok', app: 'KRISHI RAKSHAK', timestamp: new Date().toISOString() }));
            return;
          }
          if (url.pathname.startsWith('/api/gemini')) {
            try {
              const handled = await handleGeminiApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Gemini API middleware error:', err);
            }
          }
          if (url.pathname.startsWith('/api/market')) {
            try {
              const handled = await handleMarketApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Market API middleware error:', err);
            }
          }
          if (url.pathname.startsWith('/api/schemes')) {
            try {
              const handled = await handleSchemesApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Schemes API middleware error:', err);
            }
          }
          if (url.pathname.startsWith('/api/expert')) {
            try {
              const handled = await handleExpertApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Expert API middleware error:', err);
            }
          }
          if (url.pathname.startsWith('/api/satellite')) {
            try {
              const handled = await handleSatelliteApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Satellite API middleware error:', err);
            }
          }
          if (url.pathname.startsWith('/api/crop')) {
            try {
              const handled = await handleCropApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Crop API middleware error:', err);
            }
          }
          if (url.pathname === '/api/news' || url.pathname === '/api/news/') {
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({
              success: true,
              total: 4,
              news: [
                { id: 1, tag: 'Weather watch', title: 'Light rain likely across northern Karnataka & Maharashtra', body: 'A short shower is expected late tomorrow. Keep harvested produce covered and avoid chemical sprays before rain.', time: 'Today · 06:40' },
                { id: 2, tag: 'Market', title: 'Tur dal & Cotton prices steady at key yard centers', body: 'Arrivals are normal this week. Compare at least two buyers before accepting a rate.', time: 'Yesterday · 17:20' },
                { id: 3, tag: 'Field note', title: 'Check mango panicles and vegetable leaves after morning dew', body: 'Look under leaves for tiny pale spots or hoppers. Early checking makes treatment simpler and cheaper.', time: 'Yesterday · 09:15' },
                { id: 4, tag: 'Government', title: 'PM-KISAN instalment status can be verified online', body: 'Keep your registered mobile number ready when checking the latest instalment update on the portal.', time: '18 Jun · 11:00' },
              ]
            }));
            return;
          }
          next();
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = new URL(req.url || '/', 'http://localhost');
          if (url.pathname === '/health' || url.pathname === '/api/health' || url.pathname === '/ping') {
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ status: 'ok', app: 'KRISHI RAKSHAK', timestamp: new Date().toISOString() }));
            return;
          }
          if (url.pathname.startsWith('/api/gemini')) {
            try {
              const handled = await handleGeminiApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Gemini API preview middleware error:', err);
            }
          }
          if (url.pathname.startsWith('/api/market')) {
            try {
              const handled = await handleMarketApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Market API preview middleware error:', err);
            }
          }
          if (url.pathname.startsWith('/api/schemes')) {
            try {
              const handled = await handleSchemesApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Schemes API preview middleware error:', err);
            }
          }
          if (url.pathname.startsWith('/api/expert')) {
            try {
              const handled = await handleExpertApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Expert API preview middleware error:', err);
            }
          }
          if (url.pathname.startsWith('/api/satellite')) {
            try {
              const handled = await handleSatelliteApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Satellite API preview middleware error:', err);
            }
          }
          if (url.pathname.startsWith('/api/crop')) {
            try {
              const handled = await handleCropApiRoute(req, res, url.pathname);
              if (handled) return;
            } catch (err) {
              console.error('Crop API preview middleware error:', err);
            }
          }
          if (url.pathname === '/api/news' || url.pathname === '/api/news/') {
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({
              success: true,
              total: 4,
              news: [
                { id: 1, tag: 'Weather watch', title: 'Light rain likely across northern Karnataka & Maharashtra', body: 'A short shower is expected late tomorrow. Keep harvested produce covered and avoid chemical sprays before rain.', time: 'Today · 06:40' },
                { id: 2, tag: 'Market', title: 'Tur dal & Cotton prices steady at key yard centers', body: 'Arrivals are normal this week. Compare at least two buyers before accepting a rate.', time: 'Yesterday · 17:20' },
                { id: 3, tag: 'Field note', title: 'Check mango panicles and vegetable leaves after morning dew', body: 'Look under leaves for tiny pale spots or hoppers. Early checking makes treatment simpler and cheaper.', time: 'Yesterday · 09:15' },
                { id: 4, tag: 'Government', title: 'PM-KISAN instalment status can be verified online', body: 'Keep your registered mobile number ready when checking the latest instalment update on the portal.', time: '18 Jun · 11:00' },
              ]
            }));
            return;
          }
          next();
        });
      },
    },
    {
      name: 'sync-dist-to-replit',
      closeBundle() {
        const rootDist = path.resolve(import.meta.dirname, '../../dist');
        const croplensDist = path.resolve(import.meta.dirname, 'dist');
        const replitDist = path.resolve(import.meta.dirname, 'dist/public');
        if (fs.existsSync(rootDist)) {
          fs.mkdirSync(replitDist, { recursive: true });
          fs.cpSync(rootDist, replitDist, { recursive: true });
          fs.cpSync(rootDist, croplensDist, { recursive: true });
        }
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@assets': path.resolve(
        import.meta.dirname,
        '..',
        '..',
        'attached_assets',
      ),
    },
    dedupe: ['react', 'react-dom'],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, '../../dist'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/lucide-react/')) {
            return 'vendor-icons';
          }
          if (id.includes('node_modules/framer-motion/')) {
            return 'vendor-motion';
          }
          if (id.includes('node_modules/leaflet/')) {
            return 'vendor-leaflet';
          }
        },
      },
    },
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true,
    fs: {
      allow: [path.resolve(import.meta.dirname, '../..')],
    },
  },
  preview: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
