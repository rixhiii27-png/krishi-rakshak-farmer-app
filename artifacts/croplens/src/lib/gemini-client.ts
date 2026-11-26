export interface AgricultureAdvice {
  directAnswer: string;
  whyHappening?: string;
  whatToDo: string[];
  whatToAvoid: string[];
  prevention?: string[];
  importantWarning: string;
  additionalInfo: string;
  detectedCrop?: string;
  detectedIntent?: string;
  scientificName?: string;
  isOfflineFallback?: boolean;
  weatherGuidance?: {
    temperature?: number;
    humidity?: number;
    rainProbability?: number;
    condition?: string;
    windSpeed?: number;
    sprayingWindow?: string;
    irrigationNote?: string;
  };
}

export interface StructuredCropInfo {
  name: string;
  category: string;
  scientificName: string;
  season: string;
  climate: string;
  soil: string;
  temperature: string;
  waterRequirement: string;
  sowingTime: string;
  harvestingTime: string;
  fertilizer: string;
  irrigation: string;
  commonDiseases: string[];
  commonPests: string[];
  prevention: string[];
  basicCare: string[];
  additionalNotes: string;
}

export interface PlantDiagnosis {
  plantName: string;
  likelyCondition: string;
  confidenceStatus: 'likely' | 'possible' | 'uncertain';
  symptoms: string[];
  causes: string[];
  preventiveMeasures: string[];
  treatmentSteps: string[];
  safetyPrecautions: string;
  disclaimer: string;
}

export interface CropLensInputImage {
  data: string;
  mimeType?: string;
  tag?: 'full_plant' | 'leaf' | 'stem' | 'flower' | 'fruit' | 'seed' | 'affected_area' | 'general';
}

export interface CropLensPlantIdentity {
  commonName: string;
  scientificName: string;
  family: string;
  genus: string;
  species: string;
  category: string;
  variety?: string;
  growthStage?: string;
  countriesRegions?: string[];
  regionalNames: {
    hindi?: string;
    kannada?: string;
    tamil?: string;
    telugu?: string;
    marathi?: string;
    bengali?: string;
    other?: string;
  };
}

export interface CropLensVisualEvidence {
  feature: string;
  observation: string;
}

export interface CropLensCandidate {
  commonName: string;
  scientificName: string;
  distinguishingFeatures: string;
  relativeLikelihood: 'primary' | 'alternative';
}

export interface CropLensDiseaseAnalysis {
  hasIssue: boolean;
  issueType: 'healthy' | 'fungal' | 'bacterial' | 'viral' | 'nematode' | 'pest_damage' | 'nutrient_deficiency' | 'abiotic_stress' | 'physical_damage' | 'uncertain';
  conditionName: string;
  pathogenOrCause: string;
  affectedPart: string;
  severity: 'none' | 'mild' | 'moderate' | 'severe';
  confidenceStatus: 'very_high' | 'high' | 'moderate' | 'low' | 'uncertain';
  symptoms: string[];
  alternativeCauses: string[];
  immediateAction: string[];
  preventiveMeasures: string[];
  safetyWarning: string;
}

export interface CropLensCultivationGuide {
  suitableClimate: string;
  temperatureRange: string;
  soilRequirements: string;
  soilPh?: string;
  waterRequirements: string;
  sunlightRequirements?: string;
  approximateDuration?: string;
  sowingInformation: string;
  fertilizerRequirements: string;
  irrigationGuidance: string;
  majorPests: string[];
  majorDiseases: string[];
  prevention: string[];
  treatmentManagement: string[];
  harvestingGuidance: string;
  storageGuidance: string;
  safetyWarnings: string;
}

export interface CropLensAnalysisResponse {
  status: 'identified' | 'partially_identified' | 'unusable_image' | 'non_plant' | 'multiple_plants' | 'unidentified';
  imageQuality: {
    acceptable: boolean;
    issues: string[];
    recommendation: string;
  };
  plant?: CropLensPlantIdentity;
  confidence?: {
    level: 'very_high' | 'high' | 'moderate' | 'low' | 'unidentified';
    scoreText: string;
    justification: string;
  };
  visualEvidence?: CropLensVisualEvidence[];
  candidateComparison?: CropLensCandidate[];
  disease?: CropLensDiseaseAnalysis;
  cultivationGuide?: CropLensCultivationGuide;
  databaseCropId?: string;
  nextImageRecommendation?: string;
  userFacingExplanation: string;
  rejectionReason?: string;
  unclearReason?: string;
  disclaimer: string;
}

export interface WeatherAdvisory {
  summary: string;
  irrigationGuidance: string;
  rainPrecautions: string;
  pestDiseaseRisk: string;
  fieldWorkTiming: string;
  cropCareTips: string[];
  safetyAlert: string;
}

export interface MarketSellingAdvice {
  cropName: string;
  priceTrendInsight: string;
  sellingStrategy: string;
  postHarvestCare: string;
  negotiationTips: string[];
  disclaimer: string;
}

export interface ChatHistoryItem {
  id: string;
  timestamp: number;
  prompt: string;
  response: AgricultureAdvice;
  topic?: string;
  language?: string;
}

const HISTORY_STORAGE_KEY = 'croplens-gemini-history';

export const geminiClient = {
  // History persistence
  getHistory(): ChatHistoryItem[] {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  saveHistoryItem(item: Omit<ChatHistoryItem, 'id' | 'timestamp'>): ChatHistoryItem {
    const fullItem: ChatHistoryItem = {
      ...item,
      id: `gemini-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    const current = this.getHistory();
    const updated = [fullItem, ...current.slice(0, 29)]; // keep latest 30
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // safe fallback
    }
    return fullItem;
  },

  clearHistory(): void {
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // safe fallback
    }
  },

  // 1. Agriculture Chat
  async askAgricultureAssistant(params: {
    prompt: string;
    history?: Array<{ role: 'user' | 'model'; text: string }>;
    language?: string;
    location?: { state?: string; district?: string; placeName?: string };
    weatherContext?: string;
    cropContext?: string;
    cropStage?: string;
    currentProblem?: string;
    weatherData?: any;
    imageBase64?: string;
    mimeType?: string;
  }): Promise<AgricultureAdvice> {
    const res = await fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `Server responded with status ${res.status}`);
    }

    const data: AgricultureAdvice = await res.json();
    this.saveHistoryItem({
      prompt: params.prompt,
      response: data,
      topic: params.cropContext || 'General Farming',
      language: params.language,
    });

    return data;
  },

  // 1b. Real-Time Streaming Agriculture Chat
  async askAgricultureAssistantStream(
    params: {
      prompt: string;
      history?: Array<{ role: 'user' | 'model'; text: string }>;
      language?: string;
      location?: { state?: string; district?: string; placeName?: string };
      weatherContext?: string;
      cropContext?: string;
      cropStage?: string;
      currentProblem?: string;
      weatherData?: any;
      imageBase64?: string;
      mimeType?: string;
    },
    onChunk: (chunkText: string) => void,
  ): Promise<AgricultureAdvice> {
    const res = await fetch('/api/gemini/chat-stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `Server responded with status ${res.status}`);
    }

    if (!res.body) {
      throw new Error('ReadableStream not supported by response');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let finalAdvice: AgricultureAdvice | null = null;
    let accumulatedText = '';
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data: ')) continue;
        const jsonStr = trimmed.slice(6);
        try {
          const parsed = JSON.parse(jsonStr);
          if (parsed.chunk) {
            accumulatedText += parsed.chunk;
            onChunk(parsed.chunk);
          }
          if (parsed.done && parsed.advice) {
            finalAdvice = parsed.advice;
          }
          if (parsed.error) {
            throw new Error(parsed.error);
          }
        } catch (e) {
          // ignore incomplete chunk json parse errors
        }
      }
    }

    if (!finalAdvice) {
      finalAdvice = {
        directAnswer: accumulatedText || 'Agricultural advice generated.',
        whatToDo: [],
        whatToAvoid: [],
        importantWarning: 'Always verify product labels and consult local agricultural extension officers before applying chemical treatments.',
        additionalInfo: accumulatedText,
      };
    }

    this.saveHistoryItem({
      prompt: params.prompt,
      response: finalAdvice,
      topic: params.cropContext || 'General Farming',
      language: params.language,
    });

    return finalAdvice;
  },

  // 2. Structured Crop Details (Optimized with 4000ms max timeout and AbortSignal)
  async getCropInfo(
    cropName: string,
    category?: string,
    location?: string,
    language?: string,
    signal?: AbortSignal,
    timeoutMs = 4000
  ): Promise<StructuredCropInfo> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    // Merge external signal if passed
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timeoutId);
        controller.abort();
      } else {
        signal.addEventListener('abort', () => {
          clearTimeout(timeoutId);
          controller.abort();
        }, { once: true });
      }
    }

    try {
      const res = await fetch('/api/gemini/crop-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cropName, category, location, language }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to fetch crop data for ${cropName}`);
      }

      return await res.json();
    } finally {
      clearTimeout(timeoutId);
    }
  },

  // 3. Plant Leaf/Specimen Diagnosis
  async diagnosePlant(params: {
    imageBase64?: string;
    mimeType?: string;
    cropName?: string;
    symptoms?: string;
    location?: string;
    language?: string;
  }): Promise<PlantDiagnosis> {
    const res = await fetch('/api/gemini/diagnose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || 'Diagnostic evaluation failed.');
    }

    return res.json();
  },

  // 3.5 Primary Crop Lens Vision & Pathology Engine
  async analyzeCropLens(params: {
    images: CropLensInputImage[];
    mode?: 'identification' | 'disease' | 'comprehensive';
    voiceQuestion?: string;
    location?: { state?: string; district?: string; placeName?: string };
    selectedCropContext?: string;
    currentSeason?: string;
    language?: string;
    scanId?: string;
  }): Promise<CropLensAnalysisResponse> {
    const scanId = params.scanId || `scan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const startTime = Date.now();

    console.info(`[LENS] Gemini request started | Scan ID: ${scanId} | Images: ${params.images.length} | Mode: ${params.mode || 'comprehensive'} | Lang: ${params.language || 'en'}`);
    params.images.forEach((img, idx) => {
      console.info(`[LENS] Image ${idx + 1} | Tag: ${img.tag || 'unspecified'} | MIME: ${img.mimeType || 'image/jpeg'} | Data length: ${img.data?.length || 0}`);
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 35000);

    let res: Response;
    try {
      res = await fetch(`/api/gemini/crop-lens?_t=${Date.now()}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
        },
        body: JSON.stringify({ ...params, scanId }),
        signal: controller.signal,
      });
    } catch (networkErr: any) {
      if (networkErr?.name === 'AbortError') {
        console.error('KRISHI LENS ERROR: Request timed out after 35 seconds');
        throw new Error('Analysis request timed out after 35 seconds. Please check your network connection and try again.');
      }
      console.error('KRISHI LENS ERROR: Network failure communicating with Crop Lens API', networkErr);
      throw new Error(`Network error connecting to Crop Lens server: ${networkErr?.message || 'Unknown network error'}`);
    } finally {
      clearTimeout(timeoutId);
    }

    const elapsed = Date.now() - startTime;
    console.info(`[LENS] Gemini request completed | HTTP Status: ${res.status} | Duration: ${elapsed}ms`);

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      console.error('KRISHI LENS ERROR:', {
        name: 'CropLensApiError',
        message: errorData.error || `HTTP ${res.status} Error`,
        status: res.status,
        responseBody: errorData,
        scanId,
        imageCount: params.images.length,
        model: 'gemini-3.8-flash',
      });
      throw new Error(errorData.error || `Server returned error status ${res.status}`);
    }

    console.info('[LENS] Response received');
    console.info('[LENS] Response parsing started');
    const data: CropLensAnalysisResponse = await res.json();
    console.info(`[LENS] Response parsing completed | Status: ${data.status} | Plant: "${data.plant?.commonName || 'N/A'}" (${data.plant?.scientificName || 'N/A'}) | Disease: "${data.disease?.conditionName || 'N/A'}"`);

    return data;
  },

  // 4. Weather Advisory
  async getWeatherAdvisory(params: {
    forecast: any;
    location?: { placeName?: string; district?: string; state?: string };
    crops?: string[];
    language?: string;
  }): Promise<WeatherAdvisory> {
    const res = await fetch('/api/gemini/weather-advisory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || 'Weather advisory generation failed.');
    }

    return res.json();
  },

  // 5. Market Selling Advice
  async getMarketAdvice(params: {
    cropName: string;
    prices?: any[];
    location?: string;
    language?: string;
  }): Promise<MarketSellingAdvice> {
    const res = await fetch('/api/gemini/market-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || 'Market analysis generation failed.');
    }

    return res.json();
  },

  // 6. Dynamic Agricultural Translation
  async translateAIResponse(
    text: string,
    targetLanguage: string,
    context?: string
  ): Promise<string> {
    if (!text || targetLanguage === 'en') return text;
    try {
      const res = await fetch('/api/gemini/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLanguage, context }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.translatedText || text;
      }
    } catch {}
    return text;
  },
};

