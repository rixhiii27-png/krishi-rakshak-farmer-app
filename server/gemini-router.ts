import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  getAgricultureChatAdvice,
  streamAgricultureChatAdvice,
  getStructuredCropInfo,
  diagnosePlantDisease,
  analyzeCropLens,
  getWeatherAgriculturalAdvisory,
  getMarketSellingAdvice,
  translateAgriculturalText,
} from './gemini-service.ts';

async function parseJsonBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      // Safety limit: 10MB (to allow base64 images)
      if (body.length > 10 * 1024 * 1024) {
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
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(json);
}

export async function handleGeminiApiRoute(
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
): Promise<boolean> {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return true;
  }

  // Health check
  if (pathname === '/api/gemini/health' && req.method === 'GET') {
    const hasKey = Boolean(process.env.GEMINI_API_KEY);
    sendJson(res, 200, {
      status: 'ok',
      configured: hasKey,
      model: 'gemini-3.8-flash',
      version: '1.0.0',
    });
    return true;
  }

  if (req.method !== 'POST') {
    return false;
  }

  try {
    if (pathname === '/api/gemini/chat-stream') {
      const body = await parseJsonBody(req);
      if (!body.prompt || typeof body.prompt !== 'string' || body.prompt.trim().length === 0) {
        sendJson(res, 400, { error: 'Prompt is required and cannot be empty.' });
        return true;
      }

      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
      });

      try {
        const advice = await streamAgricultureChatAdvice(
          {
            prompt: body.prompt.trim(),
            history: Array.isArray(body.history) ? body.history : [],
            language: body.language || 'en',
            location: body.location,
            weatherContext: body.weatherContext,
            cropContext: body.cropContext,
            cropStage: body.cropStage,
            currentProblem: body.currentProblem,
            weatherData: body.weatherData,
            imageBase64: body.imageBase64,
            mimeType: body.mimeType,
          },
          (chunkText: string) => {
            res.write(`data: ${JSON.stringify({ chunk: chunkText })}\n\n`);
          },
        );

        res.write(`data: ${JSON.stringify({ done: true, advice })}\n\n`);
        res.end();
      } catch (err: any) {
        res.write(`data: ${JSON.stringify({ error: err?.message || 'Streaming failed' })}\n\n`);
        res.end();
      }
      return true;
    }

    if (pathname === '/api/gemini/chat') {
      const body = await parseJsonBody(req);
      if (!body.prompt || typeof body.prompt !== 'string' || body.prompt.trim().length === 0) {
        sendJson(res, 400, { error: 'Prompt is required and cannot be empty.' });
        return true;
      }

      const advice = await getAgricultureChatAdvice({
        prompt: body.prompt.trim(),
        history: Array.isArray(body.history) ? body.history : [],
        language: body.language || 'en',
        location: body.location,
        weatherContext: body.weatherContext,
        cropContext: body.cropContext,
        cropStage: body.cropStage,
        currentProblem: body.currentProblem,
        weatherData: body.weatherData,
        imageBase64: body.imageBase64,
        mimeType: body.mimeType,
      });

      sendJson(res, 200, advice);
      return true;
    }

    if (pathname === '/api/gemini/crop-info') {
      const body = await parseJsonBody(req);
      if (!body.cropName || typeof body.cropName !== 'string' || body.cropName.trim().length === 0) {
        sendJson(res, 400, { error: 'cropName is required.' });
        return true;
      }

      const cropData = await getStructuredCropInfo(
        body.cropName.trim(),
        body.category,
        body.location,
        body.language,
      );

      sendJson(res, 200, cropData);
      return true;
    }

    if (pathname === '/api/gemini/diagnose') {
      const body = await parseJsonBody(req);
      const diagnosis = await diagnosePlantDisease({
        imageBase64: body.imageBase64,
        mimeType: body.mimeType,
        cropName: body.cropName,
        symptoms: body.symptoms,
        location: body.location,
        language: body.language,
      });

      sendJson(res, 200, diagnosis);
      return true;
    }

    if (pathname === '/api/gemini/crop-lens') {
      const body = await parseJsonBody(req);
      const images = Array.isArray(body.images)
        ? body.images
        : body.imageBase64
        ? [{ data: body.imageBase64, mimeType: body.mimeType, tag: 'general' }]
        : [];

      const result = await analyzeCropLens({
        images,
        mode: body.mode || 'comprehensive',
        voiceQuestion: body.voiceQuestion,
        location: body.location,
        selectedCropContext: body.selectedCropContext || body.cropName,
        currentSeason: body.currentSeason,
        language: body.language,
        scanId: body.scanId,
      });

      sendJson(res, 200, result);
      return true;
    }

    if (pathname === '/api/gemini/weather-advisory') {
      const body = await parseJsonBody(req);
      if (!body.forecast || !body.forecast.current) {
        sendJson(res, 400, { error: 'Valid weather forecast object is required.' });
        return true;
      }

      const advisory = await getWeatherAgriculturalAdvisory({
        forecast: body.forecast,
        location: body.location,
        crops: body.crops,
        language: body.language,
      });

      sendJson(res, 200, advisory);
      return true;
    }

    if (pathname === '/api/gemini/market-analysis') {
      const body = await parseJsonBody(req);
      if (!body.cropName) {
        sendJson(res, 400, { error: 'cropName is required.' });
        return true;
      }

      const advice = await getMarketSellingAdvice({
        cropName: body.cropName,
        prices: body.prices,
        location: body.location,
        language: body.language,
      });

      sendJson(res, 200, advice);
      return true;
    }

    if (pathname === '/api/gemini/translate') {
      const body = await parseJsonBody(req);
      if (!body.text || typeof body.text !== 'string') {
        sendJson(res, 400, { error: 'text is required and must be a string.' });
        return true;
      }

      const result = await translateAgriculturalText({
        text: body.text,
        targetLanguage: body.targetLanguage || 'en',
        context: body.context,
      });

      sendJson(res, 200, result);
      return true;
    }
  } catch (error: any) {
    const errorMsg = error?.message || 'Gemini service encountered an issue';
    console.error('Gemini API Handler Error:', error);
    sendJson(res, 500, {
      error: errorMsg,
      fallbackMessage:
        'The agricultural intelligence service is temporarily experiencing high demand. Please consult local crop guidelines or retry in a moment.',
    });
    return true;
  }

  return false;
}
