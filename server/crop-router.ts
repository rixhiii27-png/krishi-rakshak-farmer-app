/**
 * KRISHI RAKSHAK CROP KNOWLEDGE ENGINE
 * HTTP Router & API Handlers
 */

import http from 'node:http';
import {
  searchCropKnowledge,
  getCropDetailedRecord,
  getCropCategories,
  getCropEngineStats,
  initializeCropKnowledgeEngine,
} from './crop-engine.ts';

function sendJson(res: http.ServerResponse, status: number, data: any) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-user-id, x-role',
  });
  res.end(JSON.stringify(data));
}

export async function handleCropApiRoute(
  req: http.IncomingMessage,
  res: http.ServerResponse,
  pathname: string
): Promise<boolean> {
  // Ensure engine is primed
  initializeCropKnowledgeEngine();

  const host = req.headers.host || 'localhost';
  const url = new URL(req.url || '/', `http://${host}`);

  // 1. Search endpoint: /api/crop/search
  if (pathname === '/api/crop/search') {
    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'Method Not Allowed. Use GET.' });
      return true;
    }

    try {
      const q = url.searchParams.get('q') || '';
      const category = url.searchParams.get('category') || undefined;
      const cropStatus = url.searchParams.get('cropStatus') || undefined;
      const language = url.searchParams.get('language') || 'en';
      const limit = parseInt(url.searchParams.get('limit') || '20', 10);
      const offset = parseInt(url.searchParams.get('offset') || '0', 10);
      const onlyWithAgronomicData = url.searchParams.get('onlyWithAgronomicData') === 'true';

      const results = searchCropKnowledge({
        q,
        category,
        cropStatus,
        language,
        limit,
        offset,
        onlyWithAgronomicData,
      });

      sendJson(res, 200, results);
      return true;
    } catch (err: any) {
      console.error('[Crop Router] Search error:', err);
      sendJson(res, 500, { error: 'Search failed', message: err?.message });
      return true;
    }
  }

  // 2. Categories summary: /api/crop/categories
  if (pathname === '/api/crop/categories') {
    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'Method Not Allowed. Use GET.' });
      return true;
    }

    try {
      const categories = getCropCategories();
      sendJson(res, 200, { categories });
      return true;
    } catch (err: any) {
      console.error('[Crop Router] Categories error:', err);
      sendJson(res, 500, { error: 'Failed to fetch categories', message: err?.message });
      return true;
    }
  }

  // 3. Engine Stats & Health Report: /api/crop/stats
  if (pathname === '/api/crop/stats') {
    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'Method Not Allowed. Use GET.' });
      return true;
    }

    try {
      const stats = getCropEngineStats();
      sendJson(res, 200, stats);
      return true;
    } catch (err: any) {
      console.error('[Crop Router] Stats error:', err);
      sendJson(res, 500, { error: 'Failed to generate stats', message: err?.message });
      return true;
    }
  }

  // 4. Detailed crop record: /api/crop/details/:id
  if (pathname.startsWith('/api/crop/details/')) {
    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'Method Not Allowed. Use GET.' });
      return true;
    }

    try {
      const id = decodeURIComponent(pathname.replace('/api/crop/details/', ''));
      if (!id) {
        sendJson(res, 400, { error: 'Missing crop ID' });
        return true;
      }

      const record = getCropDetailedRecord(id);
      if (!record) {
        sendJson(res, 404, { error: 'Crop record not found' });
        return true;
      }

      sendJson(res, 200, { record });
      return true;
    } catch (err: any) {
      console.error('[Crop Router] Details error:', err);
      sendJson(res, 500, { error: 'Failed to fetch record details', message: err?.message });
      return true;
    }
  }

  // 5. Admin Re-indexing: /api/crop/admin/reindex
  if (pathname === '/api/crop/admin/reindex') {
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method Not Allowed. Use POST.' });
      return true;
    }

    try {
      initializeCropKnowledgeEngine();
      const stats = getCropEngineStats();
      sendJson(res, 200, { message: 'Re-indexing completed successfully', stats });
      return true;
    } catch (err: any) {
      console.error('[Crop Router] Re-index error:', err);
      sendJson(res, 500, { error: 'Re-indexing failed', message: err?.message });
      return true;
    }
  }

  return false;
}
