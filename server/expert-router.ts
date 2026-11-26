import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  analyzeExpertQuestionAI,
  matchExpertsToQuestionAI,
  summarizeExpertResponseAI,
  getExpertCategories,
  getVerifiedOrganizations,
  getExpertsList,
  getExpertById,
  registerExpert,
  createFarmerConsultation,
  getConsultationsList,
  getConsultationById,
  addConsultationMessage,
  updateConsultationStatus,
  submitConsultationFeedback,
  bookAppointment,
  updateAppointmentStatus,
  adminVerifyExpert,
  getDemoMode,
  setDemoMode,
  canUserAccessConsultation,
  normalizeStatus,
  type ExpertFilterParams,
  type ConsultationFilterParams,
  type ConsultationStatus,
} from './expert-service.ts';

async function parseJsonBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      // 15MB limit for base64 images/voice payloads
      if (body.length > 15 * 1024 * 1024) {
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
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-user-id, x-role, x-admin-key',
  });
  res.end(json);
}

export async function handleExpertApiRoute(
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
): Promise<boolean> {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-user-id, x-role, x-admin-key',
    });
    res.end();
    return true;
  }

  try {
    const url = new URL(req.url || '', 'http://localhost');
    const headerUserId = (req.headers['x-user-id'] as string) || url.searchParams.get('userId') || undefined;
    // Root & Stats endpoint
    if (pathname === '/api/expert' || pathname === '/api/expert/' || pathname === '/api/expert/stats') {
      const experts = getExpertsList({});
      const categories = getExpertCategories();
      const orgs = getVerifiedOrganizations();
      sendJson(res, 200, {
        success: true,
        service: 'Krishi Rakshak Expert Advisory Network',
        totalExperts: experts.length,
        categoriesCount: categories.length,
        categories,
        organizationsCount: orgs.length,
        demoMode: getDemoMode(),
      });
      return true;
    }

    // 0. GET/POST /api/expert/config (DEMO_MODE vs Production Real Data Toggle)
    if (pathname === '/api/expert/config') {
      if (req.method === 'GET') {
        sendJson(res, 200, { success: true, demoMode: getDemoMode() });
        return true;
      }
      if (req.method === 'POST') {
        const body = await parseJsonBody(req);
        if (typeof body.demoMode === 'boolean') {
          const updated = setDemoMode(body.demoMode);
          sendJson(res, 200, { success: true, demoMode: updated });
          return true;
        }
      }
    }

    // 1. GET /api/expert/categories
    if (pathname === '/api/expert/categories' && req.method === 'GET') {
      const categories = getExpertCategories();
      sendJson(res, 200, { success: true, categories });
      return true;
    }

    // 2. GET /api/expert/organizations
    if (pathname === '/api/expert/organizations' && req.method === 'GET') {
      const organizations = getVerifiedOrganizations();
      sendJson(res, 200, { success: true, organizations });
      return true;
    }

    // 3. GET /api/expert/list (with query filtering)
    if (pathname === '/api/expert/list' && req.method === 'GET') {
      const filters: ExpertFilterParams = {
        crop: url.searchParams.get('crop') || undefined,
        category: url.searchParams.get('category') || undefined,
        state: url.searchParams.get('state') || undefined,
        district: url.searchParams.get('district') || undefined,
        language: url.searchParams.get('language') || undefined,
        availability: (url.searchParams.get('availability') as any) || undefined,
        consultationType: (url.searchParams.get('consultationType') as any) || undefined,
        affiliation: (url.searchParams.get('affiliation') as any) || undefined,
        verificationStatus: (url.searchParams.get('verificationStatus') as any) || undefined,
        searchQuery: url.searchParams.get('q') || undefined,
      };

      const experts = getExpertsList(filters);
      sendJson(res, 200, { success: true, count: experts.length, experts, demoMode: getDemoMode() });
      return true;
    }

    // 4. GET /api/expert/profile/:id or /api/expert/:id
    if ((pathname.startsWith('/api/expert/profile/') || pathname.match(/^\/api\/expert\/exp-[^/]+$/)) && req.method === 'GET') {
      const expertId = pathname.startsWith('/api/expert/profile/')
        ? pathname.replace('/api/expert/profile/', '').trim()
        : pathname.replace('/api/expert/', '').trim();
      const expert = getExpertById(expertId);
      if (!expert) {
        sendJson(res, 404, { success: false, error: 'Expert profile not found.' });
        return true;
      }
      sendJson(res, 200, { success: true, expert });
      return true;
    }

    // 5. POST /api/expert/pre-analyze (AI Pre-Analysis of farmer query)
    if (pathname === '/api/expert/pre-analyze' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      if (!body.questionText && !body.voiceQuestion && (!body.images || body.images.length === 0)) {
        sendJson(res, 400, {
          success: false,
          error: 'Please provide a question, voice note, or crop image for analysis.',
        });
        return true;
      }

      const analysis = await analyzeExpertQuestionAI({
        questionText: body.questionText || '',
        voiceQuestion: body.voiceQuestion,
        cropHint: body.cropHint,
        categoryHint: body.categoryHint,
        images: Array.isArray(body.images) ? body.images : [],
        location: body.location,
        language: body.language || 'en',
      });

      sendJson(res, 200, { success: true, analysis });
      return true;
    }

    // 6. POST /api/expert/match (AI expert matching with transparent scoring)
    if (pathname === '/api/expert/match' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const matched = await matchExpertsToQuestionAI({
        questionText: body.questionText || '',
        aiAnalysis: body.aiAnalysis,
        cropName: body.cropName,
        category: body.category,
        location: body.location,
        language: body.language || 'en',
      });

      sendJson(res, 200, {
        success: true,
        matches: matched,
        count: matched.length,
        hasAvailableExperts: matched.some((m) => m.expert.availabilityStatus === 'available_now'),
        noExpertsReason:
          matched.length === 0
            ? 'No verified expert matching your problem is currently available in the system.'
            : undefined,
      });
      return true;
    }

    // 7. POST /api/expert/register (Expert onboarding)
    if (pathname === '/api/expert/register' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      if (!body.name || !body.specialization || (!body.qualifications && !body.education)) {
        sendJson(res, 400, {
          success: false,
          error: 'Name, specialization, and qualifications/education are mandatory for expert registration.',
        });
        return true;
      }
      if (!body.qualifications && body.education) {
        body.qualifications = [body.education];
      }

      const created = registerExpert(body);
      sendJson(res, 201, {
        success: true,
        message: 'Expert registration submitted. Pending verification by Krishi Rakshak administration.',
        expert: created,
      });
      return true;
    }

    // 8. POST /api/expert/consultation/create (Farmer submits question to expert)
    if (pathname === '/api/expert/consultation/create' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      if (!body.questionText && !body.voiceAudioUrl && (!body.images || body.images.length === 0)) {
        sendJson(res, 400, {
          success: false,
          error: 'Consultation must contain a question, voice recording, or crop photos.',
        });
        return true;
      }

      const result = await createFarmerConsultation(body);
      sendJson(res, 201, {
        success: true,
        message: result.duplicateDetected
          ? result.duplicateMessage
          : 'Question submitted to Expert Network successfully.',
        consultation: result.consultation,
        duplicateDetected: result.duplicateDetected,
      });
      return true;
    }

    // 9. GET /api/expert/consultation/list
    if (pathname === '/api/expert/consultation/list' && req.method === 'GET') {
      const rawStatus = url.searchParams.get('status');
      const filters: ConsultationFilterParams = {
        farmerId: url.searchParams.get('farmerId') || undefined,
        expertId: url.searchParams.get('expertId') || undefined,
        status: rawStatus ? normalizeStatus(rawStatus) : undefined,
        crop: url.searchParams.get('crop') || undefined,
      };

      const consultations = getConsultationsList(filters);
      // Filter consultations by authorization
      const authorized = consultations.filter((c) =>
        canUserAccessConsultation(c, headerUserId, headerRole),
      );

      sendJson(res, 200, { success: true, count: authorized.length, consultations: authorized });
      return true;
    }

    // 10. GET /api/expert/consultation/:id
    if (pathname.startsWith('/api/expert/consultation/') && req.method === 'GET') {
      const id = pathname.replace('/api/expert/consultation/', '').trim();
      const consultation = getConsultationById(id);
      if (!consultation) {
        sendJson(res, 404, { success: false, error: 'Consultation record not found.' });
        return true;
      }

      // Authorization check (Requirement 17)
      if (!canUserAccessConsultation(consultation, headerUserId, headerRole)) {
        sendJson(res, 403, { success: false, error: 'Unauthorized to view this private consultation.' });
        return true;
      }

      sendJson(res, 200, { success: true, consultation });
      return true;
    }

    // 11. POST /api/expert/consultation/:id/message
    if (pathname.match(/^\/api\/expert\/consultation\/[^/]+\/message$/) && req.method === 'POST') {
      const parts = pathname.split('/');
      const consultationId = parts[4];
      const body = await parseJsonBody(req);

      const consultation = getConsultationById(consultationId);
      if (!consultation) {
        sendJson(res, 404, { success: false, error: 'Consultation not found.' });
        return true;
      }

      // Authorization check
      if (!canUserAccessConsultation(consultation, headerUserId, headerRole)) {
        sendJson(res, 403, { success: false, error: 'Unauthorized to participate in this consultation.' });
        return true;
      }

      const message = await addConsultationMessage(consultationId, body);
      if (!message) {
        sendJson(res, 400, {
          success: false,
          error: 'Consultation has concluded or is unable to accept further messages.',
        });
        return true;
      }

      sendJson(res, 200, { success: true, message });
      return true;
    }

    // 12. POST /api/expert/consultation/:id/status
    if (pathname.match(/^\/api\/expert\/consultation\/[^/]+\/status$/) && req.method === 'POST') {
      const parts = pathname.split('/');
      const consultationId = parts[4];
      const body = await parseJsonBody(req);

      const targetStatus = normalizeStatus(body.status);
      const result = updateConsultationStatus(consultationId, targetStatus, body.expertId, body.note);

      if (!result.success) {
        sendJson(res, 400, { success: false, error: result.error });
        return true;
      }

      sendJson(res, 200, { success: true, consultation: result.consultation });
      return true;
    }

    // 13. POST /api/expert/consultation/:id/rate or /feedback
    if (pathname.match(/^\/api\/expert\/consultation\/[^/]+\/(rate|feedback)$/) && req.method === 'POST') {
      const parts = pathname.split('/');
      const consultationId = parts[4];
      const body = await parseJsonBody(req);

      const updated = submitConsultationFeedback(consultationId, {
        helpfulness: Number(body.helpfulness) || 5,
        communication: Number(body.communication) || 5,
        relevance: Number(body.relevance) || 5,
        comment: body.comment || '',
        farmerName: body.farmerName,
      });

      if (!updated) {
        sendJson(res, 404, { success: false, error: 'Consultation not found.' });
        return true;
      }

      sendJson(res, 200, { success: true, feedback: updated.feedback });
      return true;
    }

    // 14. POST /api/expert/appointment/book
    if (pathname === '/api/expert/appointment/book' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const appt = bookAppointment(body);
      if (!appt) {
        sendJson(res, 400, { success: false, error: 'Unable to book appointment with selected slot.' });
        return true;
      }
      sendJson(res, 201, { success: true, appointment: appt });
      return true;
    }

    // 15. POST /api/expert/appointment/status
    if (pathname === '/api/expert/appointment/status' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const appt = updateAppointmentStatus(body.appointmentId, body.status, body.note);
      if (!appt) {
        sendJson(res, 404, { success: false, error: 'Appointment not found.' });
        return true;
      }
      sendJson(res, 200, { success: true, appointment: appt });
      return true;
    }

    // 16. POST /api/expert/admin/verify (Strict Admin Control)
    if (pathname === '/api/expert/admin/verify' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      // Requirement 17: Normal users/farmers cannot verify themselves; check explicit admin authorization
      const adminKey = req.headers['x-admin-key'] as string | undefined;
      const isAdmin =
        headerRole === 'admin' ||
        (Boolean(process.env.ADMIN_SECRET_KEY) && adminKey === process.env.ADMIN_SECRET_KEY);

      if (!isAdmin) {
        sendJson(res, 403, {
          success: false,
          error: 'Administrator permissions required to modify verification credentials.',
        });
        return true;
      }

      const updated = adminVerifyExpert(body.expertId, body.status, body.notes, body.verifiedBy);
      if (!updated) {
        sendJson(res, 404, { success: false, error: 'Expert record not found.' });
        return true;
      }
      sendJson(res, 200, { success: true, expert: updated });
      return true;
    }

    // 17. POST /api/expert/summarize-response
    if (pathname === '/api/expert/summarize-response' && req.method === 'POST') {
      const body = await parseJsonBody(req);
      const summary = await summarizeExpertResponseAI({
        expertResponse: body.expertResponse,
        questionText: body.questionText,
        farmerLanguage: body.farmerLanguage || 'en',
      });
      sendJson(res, 200, { success: true, summary });
      return true;
    }
  } catch (err: any) {
    console.error('[Expert API Error]', err);
    sendJson(res, 500, { success: false, error: err?.message || 'Expert service error' });
    return true;
  }

  return false;
}
