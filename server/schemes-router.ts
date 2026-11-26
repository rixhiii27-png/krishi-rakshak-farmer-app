import type { IncomingMessage, ServerResponse } from 'node:http';
import { URL } from 'node:url';
import { schemesService, type FarmerProfile } from './schemes-service.ts';
import type { SchemeCategory, SchemeLevel, SourceVerificationStatus } from './schemes-data.ts';

async function parseJsonBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 2 * 1024 * 1024) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        if (!body || body.trim() === '') {
          resolve({});
        } else {
          resolve(JSON.parse(body));
        }
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, data: any) {
  const json = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(json);
}

export async function handleSchemesApiRoute(
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
): Promise<boolean> {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return true;
  }

  const host = req.headers.host || 'localhost';
  const url = new URL(req.url || '/', `http://${host}`);

  // 1. GET /api/schemes - list schemes with optional filters
  if ((pathname === '/api/schemes' || pathname === '/api/schemes/' || pathname === '/api/schemes/list') && req.method === 'GET') {
    const state = url.searchParams.get('state') || undefined;
    const crop = url.searchParams.get('crop') || undefined;
    const category = (url.searchParams.get('category') as SchemeCategory) || 'all';
    const level = (url.searchParams.get('level') as SchemeLevel) || 'all';
    const status = (url.searchParams.get('status') as SourceVerificationStatus) || 'all';
    const search = url.searchParams.get('search') || undefined;
    const onlyActive = url.searchParams.get('active') !== 'false';

    const schemes = schemesService.getAllSchemes({
      state,
      crop,
      category,
      level,
      status,
      search,
      onlyActive,
    });

    sendJson(res, 200, {
      total: schemes.length,
      timestamp: new Date().toISOString(),
      disclaimer: 'Information verified against official government portals. Please verify criteria before applying.',
      schemes,
    });
    return true;
  }

  // 2. GET /api/schemes/single?id=xxx or /api/schemes/:id
  if ((pathname === '/api/schemes/single' || pathname.startsWith('/api/schemes/')) && req.method === 'GET') {
    let schemeId = url.searchParams.get('id');
    if (!schemeId && pathname.startsWith('/api/schemes/')) {
      const parts = pathname.split('/');
      if (parts.length === 4 && parts[3] !== 'admin' && parts[3] !== 'match' && parts[3] !== 'list') {
        schemeId = decodeURIComponent(parts[3]);
      }
    }

    if (schemeId) {
      const scheme = schemesService.getSchemeById(schemeId);
      if (!scheme) {
        sendJson(res, 404, {
          error: 'Scheme not found',
          message: 'The requested scheme was not found in our verified government database.',
        });
        return true;
      }
      sendJson(res, 200, { scheme });
      return true;
    }
  }

  // 3. POST /api/schemes/match - smart matching based on farmer profile
  if (pathname === '/api/schemes/match' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const profile: FarmerProfile = {
        state: body.state,
        district: body.district,
        village: body.village,
        crops: Array.isArray(body.crops) ? body.crops : body.crop ? [body.crop] : [],
        farmSizeAcres: typeof body.farmSizeAcres === 'number' ? body.farmSizeAcres : undefined,
        farmingType: body.farmingType,
        irrigationType: body.irrigationType,
        landOwnership: body.landOwnership,
        farmerCategory: body.farmerCategory,
        ageGroup: body.ageGroup,
        gender: body.gender,
      };

      const matches = schemesService.matchSchemesForProfile(profile);

      sendJson(res, 200, {
        totalMatches: matches.length,
        profileUsed: profile,
        guidance: 'You may be eligible based on the published criteria. Please verify the official requirements before applying.',
        matches,
      });
      return true;
    } catch (err: any) {
      sendJson(res, 400, { error: 'Invalid profile data', details: err.message });
      return true;
    }
  }

  // 4. GET /api/schemes/admin/audit - audit trail
  if (pathname === '/api/schemes/admin/audit' && req.method === 'GET') {
    const limit = Number(url.searchParams.get('limit')) || 50;
    const logs = schemesService.getAuditTrail(limit);
    sendJson(res, 200, { logs });
    return true;
  }

  // 5. POST /api/schemes/admin/update - update scheme
  if (pathname === '/api/schemes/admin/update' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const { schemeId, updates, performedBy } = body;
      if (!schemeId || !updates) {
        sendJson(res, 400, { error: 'schemeId and updates are required' });
        return true;
      }

      const updated = schemesService.updateScheme(schemeId, updates, performedBy || 'Kisan Admin Portal');
      if (!updated) {
        sendJson(res, 404, { error: 'Scheme not found to update' });
        return true;
      }

      sendJson(res, 200, { success: true, updatedScheme: updated });
      return true;
    } catch (err: any) {
      sendJson(res, 500, { error: 'Failed to update scheme', details: err.message });
      return true;
    }
  }

  // 6. POST /api/schemes/admin/create - add new verified scheme
  if (pathname === '/api/schemes/admin/create' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const { scheme, performedBy } = body;
      if (!scheme || !scheme.schemeName || !scheme.department || !scheme.officialSourceUrl) {
        sendJson(res, 400, {
          error: 'schemeName, department, and officialSourceUrl are mandatory for verified schemes.',
        });
        return true;
      }

      const created = schemesService.createScheme(scheme, performedBy || 'Kisan Admin Portal');
      sendJson(res, 201, { success: true, createdScheme: created });
      return true;
    } catch (err: any) {
      sendJson(res, 500, { error: 'Failed to create scheme', details: err.message });
      return true;
    }
  }

  return false;
}
