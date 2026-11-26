import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleGeminiApiRoute } from './gemini-router.ts';
import { handleMarketApiRoute } from './market-router.ts';
import { handleSchemesApiRoute } from './schemes-router.ts';
import { handleExpertApiRoute } from './expert-router.ts';
import { handleSatelliteApiRoute } from './satellite-router.ts';
import { handleCropApiRoute } from './crop-router.ts';

// AI Studio / Cloud Run architecture:
// - Cloud Run injects process.env.PORT (typically 8080) and sends startup/liveness health probes to that port.
// - In local/preview development, default to 3000 if PORT is not set.
// - Listen strictly on process.env.PORT || 3000 on 0.0.0.0 (single authoritative listener).

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const HOST = '0.0.0.0';

const getDirname = () => {
  if (typeof __dirname !== 'undefined') {
    return __dirname;
  }
  try {
    if (import.meta && import.meta.url) {
      return path.dirname(fileURLToPath(import.meta.url));
    }
  } catch {
    // ignore
  }
  return process.cwd();
};

const currentDir = getDirname();

// Load environment variables if available in local config files
const envPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(currentDir, '.env'),
  path.resolve(process.cwd(), '.dev.env.json'),
  '/app/.dev.env.json',
];
for (const ep of envPaths) {
  try {
    if (fs.existsSync(ep)) {
      if (ep.endsWith('.json')) {
        const parsed = JSON.parse(fs.readFileSync(ep, 'utf-8'));
        for (const [k, v] of Object.entries(parsed)) {
          if (!process.env[k] && typeof v === 'string') {
            process.env[k] = v;
          }
        }
      } else {
        const lines = fs.readFileSync(ep, 'utf-8').split('\n');
        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
            const [k, ...v] = trimmed.split('=');
            const key = k.trim();
            const val = v.join('=').trim().replace(/^["']|["']$/g, '');
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        }
      }
    }
  } catch {
    // ignore
  }
}

const possibleDistDirs = [
  path.resolve(process.cwd(), 'dist'),
  path.resolve(currentDir, 'dist'),
  path.resolve(currentDir, '../dist'),
  '/app/applet/dist',
  path.resolve(process.cwd(), 'artifacts/croplens/dist'),
  path.resolve(currentDir, 'artifacts/croplens/dist'),
  currentDir,
  process.cwd(),
];

const findDistDir = (): string => {
  for (const dir of possibleDistDirs) {
    try {
      if (fs.existsSync(path.join(dir, 'index.html'))) {
        return dir;
      }
    } catch {
      // ignore
    }
  }
  return path.resolve(process.cwd(), 'dist');
};

const DIST_DIR = findDistDir();
console.log(`[Krishi Rakshak Server] Static assets root resolved to: ${DIST_DIR} (index.html exists: ${fs.existsSync(path.join(DIST_DIR, 'index.html'))})`);

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

// Global exception safety to prevent Cloud Run container crashes on uncaught errors
process.on('uncaughtException', (err) => {
  console.error('[Krishi Rakshak Server] Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[Krishi Rakshak Server] Unhandled Rejection at:', promise, 'reason:', reason);
});

const requestHandler = async (req: http.IncomingMessage, res: http.ServerResponse) => {
  try {
    const host = req.headers.host || 'localhost';
    const url = new URL(req.url || '/', `http://${host}`);
    const pathname = url.pathname;

    // 0. Global OPTIONS preflight handling
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, HEAD',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-user-id, x-role, x-admin-key, idempotency-key',
      });
      res.end();
      return;
    }

    // 1. Universal Health check endpoints for Cloud Run monitoring & load balancing
    if (
      pathname === '/api/health' ||
      pathname === '/health' ||
      pathname === '/_health' ||
      pathname === '/_ah/health' ||
      pathname === '/ping'
    ) {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
      });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      res.end(
        JSON.stringify({
          status: 'ok',
          app: 'Krishi Rakshak - CropLens',
          version: '1.0.0',
          geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
          timestamp: new Date().toISOString(),
        }),
      );
      return;
    }

    // 2. API routes
    if (pathname.startsWith('/api/gemini')) {
      const handled = await handleGeminiApiRoute(req, res, pathname);
      if (handled) return;
    }
    if (pathname.startsWith('/api/market')) {
      const handled = await handleMarketApiRoute(req, res, pathname);
      if (handled) return;
    }
    if (pathname.startsWith('/api/schemes')) {
      const handled = await handleSchemesApiRoute(req, res, pathname);
      if (handled) return;
    }
    if (pathname.startsWith('/api/expert')) {
      const handled = await handleExpertApiRoute(req, res, pathname);
      if (handled) return;
    }
    if (pathname.startsWith('/api/satellite')) {
      const handled = await handleSatelliteApiRoute(req, res, pathname);
      if (handled) return;
    }
    if (pathname.startsWith('/api/crop')) {
      const handled = await handleCropApiRoute(req, res, pathname);
      if (handled) return;
    }
    if (pathname === '/api/news' || pathname === '/api/news/') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(
        JSON.stringify({
          success: true,
          total: 4,
          news: [
            { id: 1, tag: 'Weather watch', title: 'Light rain likely across northern Karnataka & Maharashtra', body: 'A short shower is expected late tomorrow. Keep harvested produce covered and avoid chemical sprays before rain.', time: 'Today · 06:40' },
            { id: 2, tag: 'Market', title: 'Tur dal & Cotton prices steady at key yard centers', body: 'Arrivals are normal this week. Compare at least two buyers before accepting a rate.', time: 'Yesterday · 17:20' },
            { id: 3, tag: 'Field note', title: 'Check mango panicles and vegetable leaves after morning dew', body: 'Look under leaves for tiny pale spots or hoppers. Early checking makes treatment simpler and cheaper.', time: 'Yesterday · 09:15' },
            { id: 4, tag: 'Government', title: 'PM-KISAN instalment status can be verified online', body: 'Keep your registered mobile number ready when checking the latest instalment update on the portal.', time: '18 Jun · 11:00' },
          ],
        }),
      );
      return;
    }

    // 3. Static file serving (production SPA)
    let decodedPath = pathname;
    try {
      decodedPath = decodeURIComponent(pathname);
    } catch {
      decodedPath = pathname;
    }

    const safePath = path.normalize(path.join(DIST_DIR, decodedPath));

    // Security check: ensure path is within DIST_DIR
    if (safePath.startsWith(DIST_DIR)) {
      try {
        if (fs.existsSync(safePath) && fs.statSync(safePath).isFile()) {
          const ext = path.extname(safePath).toLowerCase();
          const contentType = MIME_TYPES[ext] || 'application/octet-stream';
          res.writeHead(200, { 'Content-Type': contentType });
          if (req.method === 'HEAD') {
            res.end();
            return;
          }
          fs.createReadStream(safePath).pipe(res);
          return;
        }
      } catch {
        // fall through to index.html
      }
    }

    // 4. Fallback to index.html for client-side SPA routing
    const indexHtml = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(indexHtml)) {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(indexHtml).pipe(res);
      return;
    }

    // 5. Resilience fallback if dist/index.html is being prepared
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(
      '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>KRISHI RAKSHAK</title><style>body{margin:0;padding:24px;background:#063b2c;color:white;font-family:sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;text-align:center;box-sizing:border-box;}h1{margin:0 0 8px;letter-spacing:1px;font-size:24px;}p{color:#6ee7b7;margin:0 0 20px;}button{background:#10b981;color:#022c22;border:none;border-radius:12px;padding:12px 24px;font-weight:bold;cursor:pointer;font-size:14px;}</style></head><body><h1>KRISHI RAKSHAK</h1><p>Smart Agriculture &bull; AI Kisan Companion</p><button onclick="window.location.reload()">Reload Application</button><script>setTimeout(function(){window.location.reload();},2000);</script></body></html>',
    );
  } catch (err: any) {
    console.error('[Krishi Rakshak Server] Request handler error:', err);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal Server Error', message: err?.message }));
    }
  }
};

const server = http.createServer(requestHandler);

server.on('error', (err: any) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[Krishi Rakshak Server] Fatal: Port ${PORT} is already in use.`);
  } else {
    console.error(`[Krishi Rakshak Server] Server error on port ${PORT}:`, err);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[Krishi Rakshak Server] Running on http://${HOST}:${PORT} (PORT=${PORT})`);
});

// Graceful shutdown signals for Cloud Run container lifecycle
const handleShutdown = (signal: string) => {
  console.log(`[Krishi Rakshak Server] ${signal} signal received. Closing HTTP server...`);
  server.close(() => {
    console.log('[Krishi Rakshak Server] HTTP server successfully closed.');
    process.exit(0);
  });
  // Force process exit if close hangs
  setTimeout(() => {
    console.warn('[Krishi Rakshak Server] Forceful termination timeout reached.');
    process.exit(0);
  }, 5000).unref();
};

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));

export default server;
