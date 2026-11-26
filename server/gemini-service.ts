import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { PLANT_DATABASE, type PlantRecord } from '../artifacts/croplens/src/lib/plant-database.ts';
import { searchPlantDatabase } from '../artifacts/croplens/src/lib/plant-search.ts';
import { schemesService } from './schemes-service.ts';

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Resilient helper with multi-model cascade, retry, and backoff
async function generateWithRetry(contents: any, config?: any, maxAttempts = 2): Promise<string> {
  const ai = getGeminiClient();
  const models = ['gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
  let lastError: any = null;

  const mergedConfig = {
    ...config,
    thinkingConfig: config?.thinkingConfig ?? { thinkingLevel: ThinkingLevel.LOW },
  };

  for (const model of models) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: mergedConfig,
        });

        const text = response.text;
        if (text && text.trim().length > 0) {
          return text;
        }
        throw new Error(`Empty response received from Gemini model ${model}`);
      } catch (error: any) {
        lastError = error;
        const errorMessage = error?.message || String(error);
        const is404 = errorMessage.includes('404') || errorMessage.includes('NOT_FOUND') || errorMessage.includes('no longer available');
        if (is404) {
          break; // Model not available, immediately switch to next model
        }
        const isOverloadedOrRateLimit =
          errorMessage.includes('503') ||
          errorMessage.includes('429') ||
          errorMessage.includes('overloaded') ||
          errorMessage.includes('RESOURCE_EXHAUSTED') ||
          errorMessage.includes('high demand') ||
          errorMessage.includes('quota');

        const isHardQuotaLimit = errorMessage.includes('limit: 0') || errorMessage.includes('Quota exceeded');
        if (isHardQuotaLimit) {
          break; // Daily quota reached on this model, switch immediately
        }

        if (attempt < maxAttempts && isOverloadedOrRateLimit) {
          await new Promise((resolve) => setTimeout(resolve, attempt * 600));
          continue;
        }
        // Move to the next fallback model in the cascade
        break;
      }
    }
  }

  throw lastError || new Error('Failed to generate content from Gemini');
}

export interface AgricultureAdviceResponse {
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

export interface PlantDiagnosisResponse {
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
  plant: CropLensPlantIdentity;
  confidence: {
    level: 'very_high' | 'high' | 'moderate' | 'low' | 'unidentified';
    scoreText: string;
    justification: string;
  };
  visualEvidence: CropLensVisualEvidence[];
  candidateComparison: CropLensCandidate[];
  disease: CropLensDiseaseAnalysis;
  cultivationGuide?: CropLensCultivationGuide;
  databaseCropId?: string;
  nextImageRecommendation?: string;
  userFacingExplanation: string;
  rejectionReason?: string;
  unclearReason?: string;
  disclaimer: string;
}

export interface WeatherAdvisoryResponse {
  summary: string;
  irrigationGuidance: string;
  rainPrecautions: string;
  pestDiseaseRisk: string;
  fieldWorkTiming: string;
  cropCareTips: string[];
  safetyAlert: string;
}

export interface MarketAnalysisResponse {
  cropName: string;
  priceTrendInsight: string;
  sellingStrategy: string;
  postHarvestCare: string;
  negotiationTips: string[];
  disclaimer: string;
}

const BASE_AGRICULTURE_SYSTEM_PROMPT = `You are Krishi Rakshak Agriculture Intelligence, a knowledgeable, scientific, and practical agricultural expert assistant for Indian and global farming.
Your mission is to provide reliable, clear, actionable, and structured information to farmers, agronomists, and students.

CORE RULES:
1. Cover crops, vegetables, fruits, cereals, pulses, oilseeds, spices, flowers, medicinal plants, trees, weeds, pests, diseases, soil, irrigation, fertilizers, manure, sowing, harvesting, organic farming, and post-harvest economics.
2. NEVER invent pesticide names, hazardous chemical formulations, fake dosages, or fake market prices.
3. For any chemical or pesticide, always instruct the farmer to read the product label and consult the local Krishi Vigyan Kendra (KVK), agriculture officer, or university extension service.
4. Distinguish clearly between "likely", "possible", and "confirmed" conditions.
5. If information is uncertain or varies by region/micro-climate, explicitly state that instead of guessing.
6. When answering in Indian scheduled languages, use natural, farmer-friendly terms alongside common agricultural names. Do not translate numerical values, metric units, scientific names, URLs or technical codes awkwardly.`;

export const SCHEDULED_LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi (हिन्दी)',
  bn: 'Bengali (বাংলা)',
  te: 'Telugu (తెలుగు)',
  mr: 'Marathi (मराठी)',
  ta: 'Tamil (தமிழ்)',
  ur: 'Urdu (اردو)',
  gu: 'Gujarati (ગુજરાતી)',
  kn: 'Kannada (ಕನ್ನಡ)',
  ml: 'Malayalam (മലയാളം)',
  or: 'Odia (ଓଡ଼ିଆ)',
  pa: 'Punjabi (ਪੰਜਾਬੀ)',
  as: 'Assamese (অসমীয়া)',
  mai: 'Maithili (मैथिली)',
  sa: 'Sanskrit (संस्कृतम्)',
  kok: 'Konkani (कोंकणी)',
  ne: 'Nepali (नेपाली)',
  sd: 'Sindhi (سنڌي)',
  doi: 'Dogri (डोगरी)',
  mni: 'Meitei / Manipuri (মৈতৈলোন / ꯃꯩꯇꯩꯂꯣꯟ)',
  brx: 'Bodo (बर\' / बड़ो)',
  sat: 'Santali (ᱥᱟᱱᱛᱟᱲᱤ)',
  ks: 'Kashmiri (کٲشُر / कश्मीरी)',
};

export const SCHEDULED_LANGUAGE_PROMPTS: Record<string, string> = {
  en: 'Provide the response in clear, practical English.',
  hi: 'Provide the response in Hindi (हिन्दी) in standard Devanagari script, using simple farmer-friendly vocabulary.',
  bn: 'Provide the response in Bengali (বাংলা) script, using farmer-friendly agricultural vocabulary.',
  te: 'Provide the response in Telugu (తెలుగు) script, using practical rural and farmer-friendly terms.',
  mr: 'Provide the response in Marathi (मराठी) in Devanagari script, using local agricultural terminology.',
  ta: 'Provide the response in Tamil (தமிழ்) script, using authentic farmer-friendly vocabulary.',
  ur: 'Provide the response in Urdu (اردو) in Perso-Arabic script, using clear terminology.',
  gu: 'Provide the response in Gujarati (ગુજરાતી) script, using practical farmer-friendly words.',
  kn: 'Provide the response in Kannada (ಕನ್ನಡ) script, using simple farmer-friendly vocabulary.',
  ml: 'Provide the response in Malayalam (മലയാളം) script, using authentic farmer-friendly agricultural terms.',
  or: 'Provide the response in Odia (ଓଡ଼ିଆ) script, using clear agricultural terminology.',
  pa: 'Provide the response in Punjabi (ਪੰਜਾਬੀ) in Gurmukhi script, using authentic farming vocabulary.',
  as: 'Provide the response in Assamese (অসমীয়া) script, using local agricultural terms.',
  mai: 'Provide the response in Maithili (मैथिली) in Devanagari script, using authentic local terms.',
  sa: 'Provide the response in Sanskrit (संस्कृतम्) in Devanagari script, with lucid and accessible agricultural phrasing.',
  kok: 'Provide the response in Konkani (कोंकणी) in Devanagari script, using local farming vocabulary.',
  ne: 'Provide the response in Nepali (नेपाली) in Devanagari script, using standard agricultural terms.',
  sd: 'Provide the response in Sindhi (سنڌي) in Arabic script, using clear terminology.',
  doi: 'Provide the response in Dogri (डोगरी) in Devanagari script, using authentic local agricultural terms.',
  mni: 'Provide the response in Manipuri (মৈতৈলোন / ꯃꯩꯇꯩꯂꯣꯟ), using clear terms.',
  brx: 'Provide the response in Bodo (बर\' / बड़ो) in Devanagari script, using authentic agricultural terminology.',
  sat: 'Provide the response in Santali (ᱥᱟᱱᱛᱟᱲᱤ / Ol Chiki or Latin script), using practical terminology.',
  ks: 'Provide the response in Kashmiri (کٲشُر) in Perso-Arabic script, using clear farmer-friendly terms.',
};

export function getLanguageInstruction(lang?: string): string {
  const languageKey = lang || 'en';
  if (languageKey === 'en') return SCHEDULED_LANGUAGE_PROMPTS.en;
  const langName = SCHEDULED_LANGUAGE_NAMES[languageKey] || languageKey;
  const scriptPrompt = SCHEDULED_LANGUAGE_PROMPTS[languageKey] || `Provide the response in ${langName}.`;

  return `MANDATORY LANGUAGE DIRECTIVE:
Respond completely in ${langName}. ${scriptPrompt}
Use natural, farmer-friendly vernacular language. Do not switch to English unless a technical term, scientific botanical name (e.g. Mangifera indica, Solanum lycopersicum), proper noun, or unavailable chemical formulation genuinely requires it. All user-facing explanations, diagnoses, symptoms, treatments, prevention steps, advice, and instructions must be presented directly in ${langName}.`;
}

// Comprehensive Global Crop & Agricultural Plant Taxonomy (18 Categories, Worldwide Coverage)
export interface CropTaxonomyEntry {
  id: string;
  name: string;
  category: string;
  scientificName: string;
  matchers: string[];
}

export const GLOBAL_CROP_TAXONOMY: CropTaxonomyEntry[] = [
  // 1. CEREALS
  { id: 'rice', name: 'Rice (Paddy)', category: 'Cereals', scientificName: 'Oryza sativa', matchers: ['rice', 'paddy', 'dhan', 'bhatta', 'chawal', 'oryza', 'धान', 'चावल', 'ಭತ್ತ', 'ಅಕ್ಕಿ', 'அரிசி', 'వరి', 'तांदूळ', 'ধান'] },
  { id: 'wheat', name: 'Wheat', category: 'Cereals', scientificName: 'Triticum aestivum', matchers: ['wheat', 'gehun', 'godhi', 'triticum', 'गेहूं', 'गो wheat', 'ಗೋಧಿ', 'கோதுமை', 'గోధుమలు', 'गहू', 'গম'] },
  { id: 'maize', name: 'Maize (Corn)', category: 'Cereals', scientificName: 'Zea mays', matchers: ['maize', 'corn', 'makka', 'makai', 'mekkejola', 'jola', 'zea mays', 'मक्का', 'ಮೆಕ್ಕೆಜೋಳ', 'மக்காச்சோளம்', 'మొక్కజొన్న', 'मका', 'ভুট্টা'] },
  { id: 'barley', name: 'Barley', category: 'Cereals', scientificName: 'Hordeum vulgare', matchers: ['barley', 'jau', 'javegodhi', 'hordeum', 'जौ', 'ಜವೆಗೋಧಿ', 'பார்லி', 'బార్లీ', 'जव'] },
  { id: 'oats', name: 'Oats', category: 'Cereals', scientificName: 'Avena sativa', matchers: ['oats', 'oat', 'avena', 'ओट्स', 'जई', 'ಓಟ್ಸ್', 'காடைக்கண்ணி'] },
  { id: 'sorghum', name: 'Sorghum (Jowar)', category: 'Cereals', scientificName: 'Sorghum bicolor', matchers: ['sorghum', 'jowar', 'jola', 'cholam', 'jonnalu', 'bicolor', 'ज्वार', 'ಜೋಳ', 'சோளம்', 'జొన్నలు', 'ज್ವಾರಿ', 'জয়ার'] },
  { id: 'rye', name: 'Rye', category: 'Cereals', scientificName: 'Secale cereale', matchers: ['rye', 'secale', 'राई अनाज'] },
  { id: 'triticale', name: 'Triticale', category: 'Cereals', scientificName: 'Triticosecale', matchers: ['triticale', 'triticosecale'] },
  { id: 'quinoa', name: 'Quinoa', category: 'Cereals', scientificName: 'Chenopodium quinoa', matchers: ['quinoa', 'किनोआ', 'ಕ್ವಿನೋವಾ'] },
  { id: 'teff', name: 'Teff', category: 'Cereals', scientificName: 'Eragrostis tef', matchers: ['teff', 'eragrostis'] },

  // 2. MILLETS
  { id: 'pearl-millet', name: 'Pearl Millet (Bajra)', category: 'Millets', scientificName: 'Pennisetum glaucum', matchers: ['bajra', 'pearl millet', 'sajje', 'kambu', 'sajjalu', 'pennisetum', 'बाजरा', 'ಸಜ್ಜೆ', 'கம்பு', 'సజ్జలు', 'बाजरी'] },
  { id: 'ragi', name: 'Finger Millet (Ragi)', category: 'Millets', scientificName: 'Eleusine coracana', matchers: ['ragi', 'finger millet', 'eleusine', 'mandua', 'nachni', 'kezhvaragu', 'ragulu', 'रागी', 'ರಾಗಿ', 'கேழ்வரகு', 'రాగులు', 'नाचणी'] },
  { id: 'foxtail-millet', name: 'Foxtail Millet (Kangni / Navane)', category: 'Millets', scientificName: 'Setaria italica', matchers: ['foxtail millet', 'kangni', 'navane', 'tenai', 'korra', 'setaria', 'कंगनी', 'ನವಣೆ', 'தினை', 'కొర్రలు'] },
  { id: 'proso-millet', name: 'Proso Millet (Chena / Baragu)', category: 'Millets', scientificName: 'Panicum miliaceum', matchers: ['proso millet', 'chena', 'baragu', 'panivaragu', 'varigalu', 'चेना', 'ಬರಗು', 'பனிவரகு'] },
  { id: 'barnyard-millet', name: 'Barnyard Millet (Sanwa / Oodalu)', category: 'Millets', scientificName: 'Echinochloa frumentacea', matchers: ['barnyard millet', 'sanwa', 'samvat', 'oodalu', 'kuthiraivali', 'udalu', 'सांवा', 'ಊದಲು', 'குதிரைவாலி'] },
  { id: 'kodo-millet', name: 'Kodo Millet (Kodon / Haraka)', category: 'Millets', scientificName: 'Paspalum scrobiculatum', matchers: ['kodo millet', 'kodon', 'haraka', 'varagu', 'arikelu', 'कोदों', 'ಹಾರಕ', 'வரகு', 'అరికెలు'] },
  { id: 'little-millet', name: 'Little Millet (Kutki / Saame)', category: 'Millets', scientificName: 'Panicum sumatrense', matchers: ['little millet', 'kutki', 'saame', 'samai', 'samalu', 'कुटकी', 'ಸಾಮೆ', 'சாமை', 'ಸಾಮೆಗಳು'] },
  { id: 'browntop-millet', name: 'Browntop Millet (Korle)', category: 'Millets', scientificName: 'Brachiaria ramosa', matchers: ['browntop millet', 'korle', 'kula', 'muranji', 'ಬ್ರೌನ್‌ಟಾಪ್', 'ಕೊರಲೆ'] },

  // 3. PULSES & LEGUMES
  { id: 'chickpea', name: 'Chickpea (Gram / Chana / Garbanzo)', category: 'Pulses', scientificName: 'Cicer arietinum', matchers: ['chickpea', 'gram', 'chana', 'kadalai', 'kadale', 'sanagalu', 'cicer', 'garbanzo', 'चना', 'ಕಡಲೆ', 'கொண்டைக்கடலை', 'శనగలు', 'हरभरा', 'ছোলা'] },
  { id: 'pigeon-pea', name: 'Pigeon Pea (Arhar / Tur)', category: 'Pulses', scientificName: 'Cajanus cajan', matchers: ['pigeon pea', 'arhar', 'tur', 'togari', 'thuvaram', 'kandi', 'red gram', 'cajanus', 'अरहर', 'तूर', 'ತೊಗರಿ', 'துவரை', 'కందులు', 'तूर डाळ'] },
  { id: 'lentil', name: 'Lentil (Masoor)', category: 'Pulses', scientificName: 'Lens culinaris', matchers: ['lentil', 'masoor', 'masur', 'lens culinaris', 'मसूर', 'ಮಸೂರ್', 'மசூர் பருப்பு'] },
  { id: 'black-gram', name: 'Black Gram (Urad)', category: 'Pulses', scientificName: 'Vigna mungo', matchers: ['black gram', 'urad', 'uddu', 'ulunthu', 'minumulu', 'vigna mungo', 'उड़द', 'ಉದ್ದು', 'உளுந்து', 'మినుములు'] },
  { id: 'green-gram', name: 'Green Gram (Moong)', category: 'Pulses', scientificName: 'Vigna radiata', matchers: ['green gram', 'moong', 'mung', 'hesaru', 'pasi payaru', 'pesalu', 'vigna radiata', 'मूंग', 'ಹೆಸರು ಕಾಳು', 'பாசிப்பயறு', 'పెసలు', 'मूग'] },
  { id: 'cowpea', name: 'Cowpea (Lobia / Alasande)', category: 'Pulses', scientificName: 'Vigna unguiculata', matchers: ['cowpea', 'lobia', 'alasande', 'karamani', 'bobbarlu', 'black eyed pea', 'लोबिया', 'ಅಲಸಂದೆ', 'காராமணி', 'బొబ్బర్లు'] },
  { id: 'kidney-bean', name: 'Kidney Bean (Rajma)', category: 'Pulses', scientificName: 'Phaseolus vulgaris', matchers: ['kidney bean', 'rajma', 'rajmah', 'phaseolus', 'राजमा', 'ರಾಜ್ಮಾ'] },
  { id: 'field-pea', name: 'Field Pea (Matar)', category: 'Pulses', scientificName: 'Pisum sativum', matchers: ['field pea', 'matar', 'mattar', 'batani', 'pattani', 'pisum', 'मटर', 'ಬಟಾಣಿ', 'பட்டாணி', 'బఠానీ'] },
  { id: 'horse-gram', name: 'Horse Gram (Kulthi / Huruli)', category: 'Pulses', scientificName: 'Macrotyloma uniflorum', matchers: ['horse gram', 'kulthi', 'huruli', 'kollu', 'ulavalu', 'कुलथी', 'ಹುರುಳಿ', 'கொள்ளு', 'ఉలవలు'] },
  { id: 'soybean', name: 'Soybean', category: 'Pulses', scientificName: 'Glycine max', matchers: ['soybean', 'soya', 'soy', 'glycine max', 'सोयाबीन', 'ಸೋಯಾಬೀನ್', 'சோயா'] },

  // 4. OILSEEDS
  { id: 'groundnut', name: 'Groundnut (Peanut)', category: 'Oilseeds', scientificName: 'Arachis hypogaea', matchers: ['groundnut', 'peanut', 'mungfali', 'kadalekayi', 'verkadalai', 'verusenaga', 'arachis', 'मूंगफली', 'ಕಡಲೆಕಾಯಿ', 'வேர்க்கடலை', 'వేరుశనగ', 'भुईमूग', 'চীনাবাদাম'] },
  { id: 'mustard', name: 'Mustard & Rapeseed', category: 'Oilseeds', scientificName: 'Brassica juncea', matchers: ['mustard', 'rapeseed', 'canola', 'sarson', 'rai', 'sasive', 'kadugu', 'avalu', 'brassica', 'सरसों', 'राई', 'ಸಾಸಿವೆ', 'கடுகு', 'ఆవాలు', 'मोहरी', 'সরিষা'] },
  { id: 'sunflower', name: 'Sunflower', category: 'Oilseeds', scientificName: 'Helianthus annuus', matchers: ['sunflower', 'surajmukhi', 'suryakanti', 'suryakanthi', 'helianthus', 'सूरजमुखी', 'ಸೂರ್ಯಕಾಂತಿ', 'சூரியகாந்தி', 'సూర్యకాంతి', 'सूर्यफूल'] },
  { id: 'sesame', name: 'Sesame (Til / Gingelly)', category: 'Oilseeds', scientificName: 'Sesamum indicum', matchers: ['sesame', 'til', 'ellu', 'gingelly', 'nuvvulu', 'sesamum', 'तिल', 'ಎಳ್ಳು', 'எள்', 'నువ్వులు'] },
  { id: 'safflower', name: 'Safflower (Kusum / Kusube)', category: 'Oilseeds', scientificName: 'Carthamus tinctorius', matchers: ['safflower', 'kusum', 'kusube', 'carthamus', 'कुसुम', 'ಕುಸುಬೆ', 'करडई'] },
  { id: 'castor', name: 'Castor', category: 'Oilseeds', scientificName: 'Ricinus communis', matchers: ['castor', 'arandi', 'haralu', 'aamanakku', 'amudamu', 'ricinus', 'अरंडी', 'ಹರಳು', 'ஆமணக்கு', 'ఆముదం', 'एरंड'] },
  { id: 'linseed', name: 'Linseed (Flaxseed)', category: 'Oilseeds', scientificName: 'Linum usitatissimum', matchers: ['linseed', 'flaxseed', 'flax', 'alsi', 'agase', 'linum', 'अलसी', 'ಅಗಸೆ'] },
  { id: 'oil-palm', name: 'Oil Palm', category: 'Oilseeds', scientificName: 'Elaeis guineensis', matchers: ['oil palm', 'palm oil', 'elaeis', 'ताड़ का तेल', 'ಆಯಿಲ್ ಪಾಮ್'] },

  // 5. VEGETABLES
  { id: 'tomato', name: 'Tomato', category: 'Vegetables', scientificName: 'Solanum lycopersicum', matchers: ['tomato', 'tamatar', 'tamate', 'thakkali', 'tamata', 'lycopersicum', 'टमाटर', 'ಟೊಮೇಟೊ', 'ಟೊಮಾಟೊ', 'தக்காளி', 'టమోటా', 'टोमॅटो', 'টমেটো'] },
  { id: 'potato', name: 'Potato', category: 'Vegetables', scientificName: 'Solanum tuberosum', matchers: ['potato', 'aaloo', 'alu', 'alugadde', 'urulaikizhangu', 'bangaladumpa', 'tuberosum', 'आलू', 'ಆಲೂಗಡ್ಡೆ', 'உருளைக்கிழங்கு', 'బంగాళాదుంప', 'बटाटा', 'আলু'] },
  { id: 'onion', name: 'Onion', category: 'Vegetables', scientificName: 'Allium cepa', matchers: ['onion', 'pyaz', 'eerulli', 'irulli', 'vengayam', 'ullipayalu', 'allium cepa', 'प्याज', 'ಈರುಳ್ಳಿ', 'வெங்காயம்', 'ఉల్లిపాయ', 'कांदा', 'পেঁয়াজ'] },
  { id: 'garlic', name: 'Garlic', category: 'Vegetables', scientificName: 'Allium sativum', matchers: ['garlic', 'lahsun', 'bellulli', 'poondu', 'vellulli', 'allium sativum', 'लहसुन', 'ಬೆಳ್ಳುಳ್ಳಿ', 'பூண்டு', 'వెల్లుల్లి', 'लसूण'] },
  { id: 'chilli', name: 'Chilli (Hot Pepper)', category: 'Vegetables', scientificName: 'Capsicum annuum', matchers: ['chilli', 'chili', 'mirch', 'menasinakayi', 'milagai', 'mirapakaya', 'capsicum', 'pepper', 'मिर्च', 'ಮೆಣಸಿನಕಾಯಿ', 'மிளகாய்', 'మిరపకాయ', 'मिरची', 'মরিচ'] },
  { id: 'capsicum', name: 'Bell Pepper (Capsicum / Shimla Mirch)', category: 'Vegetables', scientificName: 'Capsicum annuum var. grossum', matchers: ['capsicum', 'bell pepper', 'shimla mirch', 'dodda menasinakayi', 'குடைமிளகாய்', 'शिमला मिर्च', 'ದೊಡ್ಡ ಮೆಣಸಿನಕಾಯಿ'] },
  { id: 'brinjal', name: 'Brinjal (Eggplant / Aubergine)', category: 'Vegetables', scientificName: 'Solanum melongena', matchers: ['brinjal', 'eggplant', 'aubergine', 'baingan', 'badanekayi', 'katharikai', 'vankaya', 'melongena', 'बैंगन', 'ಬದನೆಕಾಯಿ', 'கத்தரிக்காய்', 'వంకాయ', 'वांगी', 'বেগুন'] },
  { id: 'okra', name: 'Okra (Bhindi / Lady\'s Finger)', category: 'Vegetables', scientificName: 'Abelmoschus esculentus', matchers: ['okra', 'bhindi', 'bendekayi', 'vendakkai', 'bendakaya', 'ladyfinger', 'esculentus', 'भिंडी', 'ಬೆಂಡೆಕಾಯಿ', 'வெண்டைக்காய்', 'బెండకాయ', 'भेंडी', 'ঢ্যাঁড়শ'] },
  { id: 'cabbage', name: 'Cabbage', category: 'Vegetables', scientificName: 'Brassica oleracea var. capitata', matchers: ['cabbage', 'patta gobhi', 'band gobhi', 'yele kosu', 'muttakose', 'brassica oleracea', 'पत्ता गोभी', 'ಎಲೆಕೋಸು', 'முட்டைக்கோஸ்', 'కోసు'] },
  { id: 'cauliflower', name: 'Cauliflower', category: 'Vegetables', scientificName: 'Brassica oleracea var. botrytis', matchers: ['cauliflower', 'phool gobhi', 'hookosu', 'kallikkose', 'फूल गोभी', 'ಹೂಕೋಸು', 'காலிஃபிளவர்'] },
  { id: 'broccoli', name: 'Broccoli', category: 'Vegetables', scientificName: 'Brassica oleracea var. italica', matchers: ['broccoli', 'ब्रोकोली', 'ಬ್ರೊಕೊಲಿ'] },
  { id: 'carrot', name: 'Carrot', category: 'Vegetables', scientificName: 'Daucus carota', matchers: ['carrot', 'gajar', 'క్యారెట్', 'गाजर', 'ಕ್ಯಾರೆಟ್', 'கேரட்'] },
  { id: 'radish', name: 'Radish', category: 'Vegetables', scientificName: 'Raphanus sativus', matchers: ['radish', 'mooli', 'moolangi', 'mullangi', 'raphanus', 'मौली', 'मूली', 'ಮೂಲಂಗಿ', 'முள்ளங்கி', 'ముల్లంగి'] },
  { id: 'beetroot', name: 'Beetroot', category: 'Vegetables', scientificName: 'Beta vulgaris', matchers: ['beetroot', 'beet', 'chukandar', 'चुकंदर', 'ಬೀಟ್ರೂಟ್', 'பீட்ரூட்'] },
  { id: 'spinach', name: 'Spinach (Palak)', category: 'Vegetables', scientificName: 'Spinacia oleracea', matchers: ['spinach', 'palak', 'palya soppu', 'pasalai', 'palakura', 'spinacia', 'पालक', 'ಪಾಲಕ್', 'பசலைக்கீரை', 'పాలకూర'] },
  { id: 'fenugreek-leaves', name: 'Fenugreek Leaves (Methi)', category: 'Vegetables', scientificName: 'Trigonella foenum-graecum', matchers: ['methi leaves', 'methi', 'menthya soppu', 'vendhaya keerai', 'menthi kura', 'मेथी', 'ಮೆಂತೆ ಸೊಪ್ಪು'] },
  { id: 'cucumber', name: 'Cucumber', category: 'Vegetables', scientificName: 'Cucumis sativus', matchers: ['cucumber', 'kheera', 'kakdi', 'southekayi', 'vellarikkai', 'dosakaya', 'cucumis', 'खीरा', 'ಸೌತೆಕಾಯಿ', 'வெள்ளரிக்காய்', 'దోసకాయ', 'काकडी'] },
  { id: 'bitter-gourd', name: 'Bitter Gourd (Karela)', category: 'Vegetables', scientificName: 'Momordica charantia', matchers: ['bitter gourd', 'karela', 'hagalakayi', 'pavakkai', 'kakarakaya', 'momordica', 'करेला', 'ಹಾಗಲಕಾಯಿ', 'பாகற்காய்', 'కాకరకాయ', 'कारले'] },
  { id: 'bottle-gourd', name: 'Bottle Gourd (Lauki)', category: 'Vegetables', scientificName: 'Lagenaria siceraria', matchers: ['bottle gourd', 'lauki', 'ghiya', 'sorekayi', 'surakkai', 'sorakaya', 'lagenaria', 'लौकी', 'ಸೋರೆಕಾಯಿ', 'சுரைக்காய்', 'సొరకాయ', 'दुधी'] },
  { id: 'ridge-gourd', name: 'Ridge Gourd (Turai / Heerekai)', category: 'Vegetables', scientificName: 'Luffa acutangula', matchers: ['ridge gourd', 'turai', 'torai', 'heerekai', 'peerkangai', 'beerakaya', 'luffa', 'तोरई', 'ಹೀರೆಕಾಯಿ', 'பீர்க்கங்காய்', 'బీరకాయ'] },
  { id: 'pumpkin', name: 'Pumpkin', category: 'Vegetables', scientificName: 'Cucurbita moschata', matchers: ['pumpkin', 'kaddu', 'kumbalakayi', 'parangikkai', 'gummadikaya', 'cucurbita', 'कद्दू', 'ಕುಂಬಳಕಾಯಿ', 'பரங்கிக்காய்', 'గుమ్మడికాయ'] },
  { id: 'drumstick', name: 'Drumstick (Moringa)', category: 'Vegetables', scientificName: 'Moringa oleifera', matchers: ['drumstick', 'moringa', 'sahjan', 'nuggekayi', 'murungakkai', 'munagakaya', 'सहजन', 'ನುಗ್ಗೆಕಾಯಿ', 'முருங்கைக்காய்', 'మునగకాయ'] },

  // 6. FRUITS
  { id: 'banana', name: 'Banana', category: 'Fruits', scientificName: 'Musa acuminata', matchers: ['banana', 'plantain', 'kela', 'bale', 'baale', 'valai', 'arati', 'musa', 'केला', 'ಬಾಳೆ', 'ಬಾಳೆಹಣ್ಣು', 'வாழைப்பழம்', 'అరటిపండు', 'केळी', 'কলা'] },
  { id: 'mango', name: 'Mango', category: 'Fruits', scientificName: 'Mangifera indica', matchers: ['mango', 'aam', 'mavu', 'maavu', 'maangai', 'mamidi', 'mangifera', 'आम', 'ಮಾವಿನ', 'ಮಾವು', 'மாம்பழம்', 'మామిడి', 'आंबा', 'আম'] },
  { id: 'apple', name: 'Apple', category: 'Fruits', scientificName: 'Malus domestica', matchers: ['apple', 'seb', 'sebu', 'aappil', 'malus', 'सेब', 'ಸೇಬು', 'ஆப்பிள்', 'ఆపిల్', 'सफरचंद', 'আপেল'] },
  { id: 'grape', name: 'Grape', category: 'Fruits', scientificName: 'Vitis vinifera', matchers: ['grape', 'grapes', 'angoor', 'drakshi', 'thiratchai', 'dhraksha', 'vitis', 'अंगूर', 'ದ್ರಾಕ್ಷಿ', 'திராட்சை', 'ద్రాక్ష', 'द्राक्षे', 'আঙ্গুর'] },
  { id: 'papaya', name: 'Papaya', category: 'Fruits', scientificName: 'Carica papaya', matchers: ['papaya', 'papita', 'pappayi', 'pappali', 'boppayi', 'carica', 'पपीता', 'ಪಪ್ಪಾಯಿ', 'பப்பாளி', 'బొప్పాయి', 'पपई', 'পেঁপে'] },
  { id: 'guava', name: 'Guava', category: 'Fruits', scientificName: 'Psidium guajava', matchers: ['guava', 'amrood', 'seebe', 'seebehannu', 'koyyapazham', 'jama', 'psidium', 'अमरूद', 'ಸೀಬೆಹಣ್ಣು', 'ಪೇರಲ', 'கொய்யா', 'జామ', 'पेरू', 'পিয়ারা'] },
  { id: 'pomegranate', name: 'Pomegranate', category: 'Fruits', scientificName: 'Punica granatum', matchers: ['pomegranate', 'anar', 'dalimbe', 'mathulai', 'danimma', 'punica', 'अनार', 'ದಾಳಿಂಬೆ', 'மாதுளை', 'దానిమ్మ', 'डाळಿಂಬ'] },
  { id: 'citrus-orange', name: 'Orange & Citrus', category: 'Fruits', scientificName: 'Citrus sinensis', matchers: ['orange', 'santra', 'kithale', 'naratham', 'orange citrus', 'संतरा', 'ಕಿತ್ತಳೆ', 'ஆரஞ்சு', 'నారింజ', 'संत्रे'] },
  { id: 'lemon', name: 'Lemon & Lime', category: 'Fruits', scientificName: 'Citrus limon', matchers: ['lemon', 'lime', 'nimbu', 'nimbe', 'elumichai', 'nimmakaya', 'नींबू', 'ನಿಂಬೆ', 'எலுமிச்சை', 'నిమ్మకాయ', 'लिंबू', 'লেবু'] },
  { id: 'pineapple', name: 'Pineapple', category: 'Fruits', scientificName: 'Ananas comosus', matchers: ['pineapple', 'ananas', 'ananas hannu', 'annasi', 'anasa', 'अनानास', 'ಅನಾನಸ್', 'அன்னாசி', 'అనాస'] },
  { id: 'watermelon', name: 'Watermelon', category: 'Fruits', scientificName: 'Citrullus lanatus', matchers: ['watermelon', 'tarbooj', 'kallangadi', 'tharpoosani', 'puchakaya', 'tarbuj', 'तरबूज', 'ಕಲ್ಲಂಗಡಿ', 'தர்பூசணி', 'పుచ్చకాయ', 'कलिंगड'] },
  { id: 'dragon-fruit', name: 'Dragon Fruit (Pitaya)', category: 'Fruits', scientificName: 'Selenicereus undatus', matchers: ['dragon fruit', 'pitaya', 'ड्रैगन फ्रूट', 'ಡ್ರ್ಯಾಗನ್ ಹಣ್ಣು'] },
  { id: 'avocado', name: 'Avocado (Butter Fruit)', category: 'Fruits', scientificName: 'Persea americana', matchers: ['avocado', 'butter fruit', 'persea', 'एवोकैडो', 'ಬೆಣ್ಣೆ ಹಣ್ಣು'] },
  { id: 'strawberry', name: 'Strawberry', category: 'Fruits', scientificName: 'Fragaria ananassa', matchers: ['strawberry', 'स्ट्रॉबेरी', 'ಸ್ಟ್ರಾಬೆರಿ'] },
  { id: 'blueberry', name: 'Blueberry', category: 'Fruits', scientificName: 'Vaccinium corymbosum', matchers: ['blueberry', 'ब्लूबेरी', 'ಬ್ಲೂಬೆರ್ರಿ'] },
  { id: 'peach', name: 'Peach', category: 'Fruits', scientificName: 'Prunus persica', matchers: ['peach', 'aadoo', 'आड़ू', 'ಪೀಚ್'] },
  { id: 'pear', name: 'Pear', category: 'Fruits', scientificName: 'Pyrus communis', matchers: ['pear', 'nashpati', 'नाशपाती', 'ಪೇರಳೆ'] },
  { id: 'plum', name: 'Plum', category: 'Fruits', scientificName: 'Prunus domestica', matchers: ['plum', 'aaloo bukhara', 'आलूबुखारा', 'ಪ್ಲಮ್'] },
  { id: 'cherry', name: 'Cherry', category: 'Fruits', scientificName: 'Prunus avium', matchers: ['cherry', 'चेरी', 'ಚೆರ್ರಿ'] },
  { id: 'kiwi', name: 'Kiwi', category: 'Fruits', scientificName: 'Actinidia deliciosa', matchers: ['kiwi', 'कीवी', 'ಕಿವಿ ಹಣ್ಣು'] },
  { id: 'jackfruit', name: 'Jackfruit', category: 'Fruits', scientificName: 'Artocarpus heterophyllus', matchers: ['jackfruit', 'kathal', 'halasina hannu', 'pala pazham', 'panasa', 'कटहल', 'ಹಲಸಿನ ಹಣ್ಣು', 'பலாப்பழம்', 'పనసపండు', 'फणस'] },
  { id: 'sapota', name: 'Sapota (Chikoo)', category: 'Fruits', scientificName: 'Manilkara zapota', matchers: ['sapota', 'chikoo', 'chiku', 'sapota hannu', 'chikoo fruit', 'चीकू', 'ಸಪೋಟ', 'சப்போட்டா', 'సపోటా', 'चिकू'] },
  { id: 'custard-apple', name: 'Custard Apple (Sitaphal)', category: 'Fruits', scientificName: 'Annona squamosa', matchers: ['custard apple', 'sitaphal', 'seethaphala', 'seetha pazham', 'sitaphalam', 'annona', 'सीताफल', 'ಸೀತಾಫಲ', 'சீத்தாப்பழம்', 'సీతాఫలం'] },
  { id: 'coconut', name: 'Coconut', category: 'Plantation Crops', scientificName: 'Cocos nucifera', matchers: ['coconut', 'nariyal', 'thengu', 'thengina', 'thengai', 'kobbari', 'cocos', 'नारियल', 'ತೆಂಗು', 'ತೆಂಗಿನಕಾಯಿ', 'தேங்காய்', 'కొబ్బరి', 'নারকেল'] },

  // 7. SPICES & CONDIMENTS
  { id: 'black-pepper', name: 'Black Pepper', category: 'Spices', scientificName: 'Piper nigrum', matchers: ['black pepper', 'pepper', 'kali mirch', 'kari menasu', 'kurumilagu', 'miriyalu', 'piper nigrum', 'काली मिर्च', 'ಕರಿಮೆಣಸು', 'மிளகு', 'మిరియాలు', 'काळी मिरी', 'গোলমরিচ'] },
  { id: 'cardamom', name: 'Cardamom', category: 'Spices', scientificName: 'Elettaria cardamomum', matchers: ['cardamom', 'elaichi', 'yelakki', 'elakkai', 'yelakulu', 'elettaria', 'इलायची', 'ಏಲಕ್ಕಿ', 'ஏலக்காய்', 'ఏలకులు', 'वेलची'] },
  { id: 'turmeric', name: 'Turmeric', category: 'Spices', scientificName: 'Curcuma longa', matchers: ['turmeric', 'haldi', 'arishina', 'arisina', 'manjal', 'pasupu', 'curcuma', 'हल्दी', 'ಅರಿಶಿನ', 'மஞ்சள்', 'పసుపు', 'हळद', 'হলুদ'] },
  { id: 'ginger', name: 'Ginger', category: 'Spices', scientificName: 'Zingiber officinale', matchers: ['ginger', 'adrak', 'shunti', 'inji', 'allam', 'zingiber', 'अदरक', 'ಶುಂಠಿ', 'இஞ்சி', 'అల్లం', 'आले', 'আদা'] },
  { id: 'clove', name: 'Clove', category: 'Spices', scientificName: 'Syzygium aromaticum', matchers: ['clove', 'laung', 'lavanga', 'krambu', 'lavangalu', 'syzygium', 'लौंग', 'ಲವಂಗ', 'கிராம்பு', 'లవంగాలు', 'लवंग'] },
  { id: 'cinnamon', name: 'Cinnamon', category: 'Spices', scientificName: 'Cinnamomum verum', matchers: ['cinnamon', 'dalchini', 'lavangapatte', 'pattai', 'dalchina chekka', 'cinnamomum', 'दालचीनी', 'ದಾಲ್ಚಿನಿ', 'லவங்கப்பட்டை', 'దాల్చిన చెక్క'] },
  { id: 'cumin', name: 'Cumin (Jeera)', category: 'Spices', scientificName: 'Cuminum cyminum', matchers: ['cumin', 'jeera', 'jira', 'jeerige', 'seeragam', 'jeelakarra', 'cuminum', 'जीरा', 'ಜೀರಿಗೆ', 'சீரகம்', 'జీలకర్ర', 'जिरे'] },
  { id: 'coriander', name: 'Coriander (Dhania)', category: 'Spices', scientificName: 'Coriandrum sativum', matchers: ['coriander', 'dhania', 'kothambari', 'kothamalli', 'dhaniyalu', 'coriandrum', 'धनिया', 'ಕೊತ್ತಂಬರಿ', 'கொத்தமல்லி', 'ధనియాలు', 'धने'] },
  { id: 'saffron', name: 'Saffron (Kesar)', category: 'Spices', scientificName: 'Crocus sativus', matchers: ['saffron', 'kesar', 'kumkumakesari', 'crocus', 'केसर', 'ಕೇಸರಿ', 'குங்குமப்பூ'] },
  { id: 'vanilla', name: 'Vanilla', category: 'Spices', scientificName: 'Vanilla planifolia', matchers: ['vanilla', 'वैनिला', 'ವ್ಯಾನಿಲಾ'] },

  // 8. PLANTATION & COMMERCIAL CROPS
  { id: 'coffee', name: 'Coffee', category: 'Plantation Crops', scientificName: 'Coffea arabica / canephora', matchers: ['coffee', 'kaafi', 'kaapi', 'coffea', 'कॉफ़ी', 'ಕಾಫಿ', 'காபி', 'కాఫీ', 'কফি'] },
  { id: 'tea', name: 'Tea', category: 'Plantation Crops', scientificName: 'Camellia sinensis', matchers: ['tea', 'chai', 'chaha', 'theyle', 'camellia', 'चाय', 'ಚಹಾ', 'தேயிலை', 'టీ', 'চা'] },
  { id: 'cocoa', name: 'Cocoa (Cacao)', category: 'Plantation Crops', scientificName: 'Theobroma cacao', matchers: ['cocoa', 'cacao', 'theobroma', 'कोको', 'ಕೋಕೋ'] },
  { id: 'rubber', name: 'Natural Rubber', category: 'Plantation Crops', scientificName: 'Hevea brasiliensis', matchers: ['rubber', 'natural rubber', 'hevea', 'रबर', 'ರಬ್ಬರ್', 'ரப்பர்'] },
  { id: 'arecanut', name: 'Arecanut (Betel Nut / Supari)', category: 'Plantation Crops', scientificName: 'Areca catechu', matchers: ['arecanut', 'betel nut', 'supari', 'adike', 'paakku', 'vakka', 'areca', 'सुपारी', 'ಅಡಿಕೆ', 'பாக்கு', 'పోక చెక్క'] },
  { id: 'cashew', name: 'Cashew Nut', category: 'Plantation Crops', scientificName: 'Anacardium occidentale', matchers: ['cashew', 'kaju', 'geru', 'godambi', 'mundhiri', 'jeedipappu', 'anacardium', 'काजू', 'ಗೇರು ಬೀಜ', 'ಗೋಡಂಬಿ', 'முந்திரி', 'జీడిపప్పు'] },

  // 9. FIBER CROPS
  { id: 'cotton', name: 'Cotton', category: 'Fiber Crops', scientificName: 'Gossypium hirsutum', matchers: ['cotton', 'kapas', 'hatti', 'paruthi', 'pratti', 'gossypium', 'कपास', 'रूई', 'ಹತ್ತಿ', 'பருத்தி', 'పత్తి', 'कापूस', 'তুলা'] },
  { id: 'jute', name: 'Jute', category: 'Fiber Crops', scientificName: 'Corchorus olitorius', matchers: ['jute', 'pat', 'sanabu', 'sanubu', 'sanapalu', 'corchorus', 'जूट', 'पटसन', 'ಸೆಣಬು', 'சணல்', 'జనుము', 'পাট'] },
  { id: 'hemp', name: 'Industrial Hemp', category: 'Fiber Crops', scientificName: 'Cannabis sativa', matchers: ['hemp', 'bhang', 'bhanga', 'भांग', 'ಭಂಗಿ'] },

  // 10. SUGAR CROPS
  { id: 'sugarcane', name: 'Sugarcane', category: 'Sugar Crops', scientificName: 'Saccharum officinarum', matchers: ['sugarcane', 'ganna', 'kabbu', 'karumbu', 'cheruku', 'saccharum', 'गन्ना', 'ಕಬ್ಬು', 'கரும்பு', 'చెరకు', 'ऊस', 'আখ'] },
  { id: 'sugar-beet', name: 'Sugar Beet', category: 'Sugar Crops', scientificName: 'Beta vulgaris subsp. vulgaris', matchers: ['sugar beet', 'sugarbeet', 'चुकंदर शर्करा'] },

  // 11. ROOT & TUBER CROPS
  { id: 'sweet-potato', name: 'Sweet Potato', category: 'Root & Tuber Crops', scientificName: 'Ipomoea batatas', matchers: ['sweet potato', 'shakarkand', 'sihi genasu', 'sakkaravalli', 'chilagada dumpa', 'ipomoea batatas', 'शकरकंद', 'ಸಿಹಿ ಗೆಣಸು', 'சர்க்கரைவள்ளிக்கிழங்கு', 'చిలగడదుంప', 'रताळे'] },
  { id: 'cassava', name: 'Cassava (Tapioca / Yuca)', category: 'Root & Tuber Crops', scientificName: 'Manihot esculenta', matchers: ['cassava', 'tapioca', 'yuca', 'sabudana crop', 'maravalli kizhangu', 'manihot', 'कसावा', 'மரவள்ளிக்கிழங்கு', 'కసావా'] },
  { id: 'yam', name: 'Yam', category: 'Root & Tuber Crops', scientificName: 'Dioscorea alata', matchers: ['yam', 'jimikand', 'dioscorea', 'सूरन', 'ಜಮೀಕಂದ'] },
  { id: 'taro', name: 'Taro (Colocasia / Arbi)', category: 'Root & Tuber Crops', scientificName: 'Colocasia esculenta', matchers: ['taro', 'colocasia', 'arbi', 'keshavina gadde', 'seppankizhangu', 'chembu', 'अरबी', 'ಕೇಸವಿನ ಗಡ್ಡೆ', 'சேப்பங்கிழங்கு'] },

  // 12. MEDICINAL & AROMATIC CROPS
  { id: 'ashwagandha', name: 'Ashwagandha (Indian Ginseng)', category: 'Medicinal & Aromatic', scientificName: 'Withania somnifera', matchers: ['ashwagandha', 'withania', 'asgandh', 'अश्वगंधा', 'ಅಶ್ವಗಂಧ', 'அமுக்கிரா'] },
  { id: 'tulsi', name: 'Tulsi (Holy Basil)', category: 'Medicinal & Aromatic', scientificName: 'Ocimum sanctum / tenuiflorum', matchers: ['tulsi', 'holy basil', 'basil', 'ocimum', 'तुलसी', 'ತುಳಸಿ', 'துளசி', 'తులసి'] },
  { id: 'neem', name: 'Neem', category: 'Medicinal & Aromatic', scientificName: 'Azadirachta indica', matchers: ['neem', 'bevu', 'veppam', 'vepa', 'azadirachta', 'नीम', 'ಬೇವು', 'வேம்பு', 'వేప', 'कडुनिंब', 'নিম'] },
  { id: 'aloe-vera', name: 'Aloe Vera', category: 'Medicinal & Aromatic', scientificName: 'Aloe barbadensis miller', matchers: ['aloe vera', 'aloe', 'ghritkumari', 'lolesara', 'kattralai', 'kalabanda', 'घृतकुमारी', 'एलोवेरा', 'ಲೋಳೆಸರ', 'கற்றாழை', 'కలబంద'] },
  { id: 'stevia', name: 'Stevia (Sweet Leaf)', category: 'Medicinal & Aromatic', scientificName: 'Stevia rebaudiana', matchers: ['stevia', 'sweet leaf', 'स्टीविया', 'ಸ್ಟೀವಿಯಾ'] },
  { id: 'lemongrass', name: 'Lemongrass', category: 'Medicinal & Aromatic', scientificName: 'Cymbopogon flexuosus', matchers: ['lemongrass', 'cymbopogon', 'लेमनग्रास', 'ಲೆಮನ್‌ಗ್ರಾಸ್'] },

  // 13. FORAGE & FODDER CROPS
  { id: 'alfalfa', name: 'Alfalfa (Lucerne)', category: 'Forage Crops', scientificName: 'Medicago sativa', matchers: ['alfalfa', 'lucerne', 'medicago', 'रिजका', 'ಕುದುರೆ ಮೇವು'] },
  { id: 'berseem', name: 'Berseem (Egyptian Clover)', category: 'Forage Crops', scientificName: 'Trifolium alexandrinum', matchers: ['berseem', 'egyptian clover', 'trifolium', 'बरसीम'] },
  { id: 'napier-grass', name: 'Hybrid Napier Grass', category: 'Forage Crops', scientificName: 'Pennisetum purpureum', matchers: ['napier', 'napier grass', 'elephant grass', 'नेपियर घास', 'ನೇಪಿಯರ್ ಹುಲ್ಲು'] },

  // 14. TREE CROPS
  { id: 'teak', name: 'Teak', category: 'Tree Crops', scientificName: 'Tectona grandis', matchers: ['teak', 'sagwan', 'thega', 'sagwani', 'tectona', 'सागवान', 'ತೇಗದ ಮರ', 'தேக்கு', 'తేకు'] },
  { id: 'sandalwood', name: 'Sandalwood', category: 'Tree Crops', scientificName: 'Santalum album', matchers: ['sandalwood', 'chandan', 'shrigandha', 'sandal', 'santalum', 'चंदन', 'ಶ್ರೀಗಂಧ', 'சந்தன மரம்'] },
  { id: 'bamboo', name: 'Bamboo', category: 'Tree Crops', scientificName: 'Bambusoideae', matchers: ['bamboo', 'baans', 'bidiru', 'mungil', 'veduru', 'बांस', 'ಬಿದಿರು', 'மூங்கில்', 'వెదురు', 'বাঁশ'] },
  { id: 'eucalyptus', name: 'Eucalyptus (Nilgiri)', category: 'Tree Crops', scientificName: 'Eucalyptus globulus', matchers: ['eucalyptus', 'nilgiri', 'eucalypt', 'नीलगिरी', 'ನೀಲಗಿರಿ'] },

  // 15. FLOWER & ORNAMENTAL CROPS
  { id: 'rose', name: 'Rose', category: 'Flowers', scientificName: 'Rosa', matchers: ['rose', 'gulab', 'gulabi', 'roja', 'rosa', 'गुलाब', 'ಗುಲಾಬಿ', 'ரோஜா', 'గులాబీ', 'গোলাপ'] },
  { id: 'jasmine', name: 'Jasmine (Mallige / Mogra)', category: 'Flowers', scientificName: 'Jasminum sambac', matchers: ['jasmine', 'chameli', 'mogra', 'mallige', 'malli', 'mallepuvu', 'jasminum', 'चमेली', 'मोगरा', 'ಮಲ್ಲಿಗೆ', 'மல்லிகை', 'మల్లెపూవు', 'मोगरा'] },
  { id: 'marigold', name: 'Marigold (Genda)', category: 'Flowers', scientificName: 'Tagetes erecta', matchers: ['marigold', 'genda', 'chendu hoovu', 'samandhi', 'banthi puvvu', 'tagetes', 'गेंदा', 'ಚೆಂಡು ಹೂ', 'சாமந்தி', 'బంతిపూలు', 'झेंडू', 'গাঁদা'] },
  { id: 'chrysanthemum', name: 'Chrysanthemum (Sevanti)', category: 'Flowers', scientificName: 'Chrysanthemum morifolium', matchers: ['chrysanthemum', 'sevanti', 'sevanthige', 'chandramallika', 'सेवंती', 'ಸೇವಂತಿಗೆ'] },
  { id: 'orchid', name: 'Orchid', category: 'Flowers', scientificName: 'Orchidaceae', matchers: ['orchid', 'orchids', 'ऑर्किड', 'ಆರ್ಕಿಡ್'] },
  { id: 'anthurium', name: 'Anthurium', category: 'Flowers', scientificName: 'Anthurium andraeanum', matchers: ['anthurium', 'एंथ्यूरियम'] },
  { id: 'carnation', name: 'Carnation', category: 'Flowers', scientificName: 'Dianthus caryophyllus', matchers: ['carnation', 'कार्नेशन'] },
  { id: 'gerbera', name: 'Gerbera', category: 'Flowers', scientificName: 'Gerbera jamesonii', matchers: ['gerbera', 'जरबेरा', 'ಜರ್ಬೆರಾ'] },

  // 16. COMMON AGRICULTURAL WEEDS & ASSOCIATED PLANTS
  { id: 'parthenium', name: 'Parthenium Weed (Gajar Ghas)', category: 'Weeds', scientificName: 'Parthenium hysterophorus', matchers: ['parthenium', 'gajar ghas', 'congress grass', 'गाजर घास', 'ಕಾಂಗ್ರೆಸ್ ಹುಲ್ಲು'] },
  { id: 'nut-grass', name: 'Nut Grass (Motha / Cyperus)', category: 'Weeds', scientificName: 'Cyperus rotundus', matchers: ['nut grass', 'motha', 'cyperus', 'korai', 'tunga', 'मोथा', 'ಜೇಕಿನ ಹುಲ್ಲು'] },
  { id: 'bermuda-grass', name: 'Bermuda Grass (Doob / Hariali)', category: 'Weeds', scientificName: 'Cynodon dactylon', matchers: ['bermuda grass', 'doob', 'durva', 'garike', 'hariali', 'cynodon', 'दूब घास', 'ಗರಿಕೆಯ ಹುಲ್ಲು', 'దూర్వా'] },
  { id: 'water-hyacinth', name: 'Water Hyacinth (Jalkumbhi)', category: 'Weeds', scientificName: 'Eichhornia crassipes', matchers: ['water hyacinth', 'jalkumbhi', 'eichhornia', 'जलकुंभी'] },
  { id: 'barnyard-grass-weed', name: 'Barnyard Grass (Echinochloa Weed)', category: 'Weeds', scientificName: 'Echinochloa colona', matchers: ['echinochloa', 'shama grass', 'sawan grass', 'सांवा घास'] },
];

// Helper to detect crop entity and intent from query across 200+ global crops & NLP extraction
export function detectAgriculturalIntent(
  prompt: string,
  fallbackCrop?: string,
  fallbackLocation?: any,
  fallbackProblem?: string,
) {
  const p = prompt.toLowerCase();

  // 1. Exact or keyword match against GLOBAL_CROP_TAXONOMY
  let detectedCropId: string | null = null;
  let detectedCropName: string | null = null;

  for (const crop of GLOBAL_CROP_TAXONOMY) {
    if (crop.matchers.some((m) => p.includes(m.toLowerCase()))) {
      detectedCropId = crop.id;
      detectedCropName = crop.name;
      break;
    }
  }

  // 2. Dynamic NLP Entity Extractor for novel/unlisted global plants or phrase patterns
  if (!detectedCropName) {
    const cropPatterns = [
      /(?:grow|plant|cultivat\w+|fertiliz\w+|pesticide\w+|disease\w+|leaves of|prun\w+|sow\w+|harvest\w+)\s+(?:in|for|of|the|my)?\s*([a-zA-Z]{3,20}(?:\s+[a-zA-Z]{3,15})?)/i,
      /(?:about|guide on|tips for|information on|care for)\s+([a-zA-Z]{3,20}(?:\s+[a-zA-Z]{3,15})?)\s+(?:crop|plant|tree|field)/i,
      /([a-zA-Z]{3,20})\s+(?:crop|tree|plant|seed|leaves|disease|farming|cultivation|yield|fertilizer|pest)/i,
    ];

    for (const pattern of cropPatterns) {
      const match = prompt.match(pattern);
      if (match && match[1]) {
        const candidate = match[1].trim();
        const stopWords = ['how', 'what', 'when', 'which', 'where', 'why', 'can', 'should', 'the', 'my', 'our', 'this', 'that', 'good', 'best', 'organic', 'soil', 'water', 'weather', 'rain', 'spray', 'chemical'];
        if (!stopWords.includes(candidate.toLowerCase()) && candidate.length >= 3) {
          detectedCropName = candidate.charAt(0).toUpperCase() + candidate.slice(1);
          detectedCropId = candidate.toLowerCase().replace(/\s+/g, '-');
          break;
        }
      }
    }
  }

  // 3. If prompt has no crop, preserve context from active session
  if (!detectedCropName && fallbackCrop) {
    detectedCropName = fallbackCrop;
    const match = GLOBAL_CROP_TAXONOMY.find(
      (c) => c.name.toLowerCase() === fallbackCrop.toLowerCase() || c.id === fallbackCrop.toLowerCase(),
    );
    if (match) {
      detectedCropId = match.id;
    } else {
      detectedCropId = fallbackCrop.toLowerCase().replace(/\s+/g, '-');
    }
  }

  // Intent classification
  let detectedIntent = 'general_agronomy';
  if (
    p.includes('weather') ||
    p.includes('rain') ||
    p.includes('rainfall') ||
    p.includes('temperature') ||
    p.includes('forecast') ||
    p.includes('humidity') ||
    p.includes('wind') ||
    p.includes('हवा') ||
    p.includes('मौसम') ||
    p.includes('बारिश') ||
    p.includes('तापमान') ||
    p.includes('ಹವಾಮಾನ') ||
    p.includes('ಮಳೆ') ||
    p.includes('ತಾಪಮಾನ')
  ) {
    detectedIntent = 'weather_inquiry';
  } else if (
    p.includes('pest') ||
    p.includes('pests') ||
    p.includes('thrip') ||
    p.includes('aphid') ||
    p.includes('borer') ||
    p.includes('caterpillar') ||
    p.includes('whitefly') ||
    p.includes('mite') ||
    p.includes('insect') ||
    p.includes('spray') ||
    p.includes('pesticide') ||
    p.includes('insecticide') ||
    p.includes('कीट') ||
    p.includes('दवा') ||
    p.includes('छिड़काव') ||
    p.includes('ಕೀಟ') ||
    p.includes('ನುಸಿ') ||
    p.includes('ಹುಳು') ||
    p.includes('ಸಿಂಪಡಣೆ')
  ) {
    detectedIntent = 'pest_management';
  } else if (
    p.includes('yellow') ||
    p.includes('spot') ||
    p.includes('blight') ||
    p.includes('wilt') ||
    p.includes('disease') ||
    p.includes('fungal') ||
    p.includes('bacterial') ||
    p.includes('virus') ||
    p.includes('rot') ||
    p.includes('rust') ||
    p.includes('curl') ||
    p.includes('mildew') ||
    p.includes('chlorosis') ||
    p.includes('dying') ||
    p.includes('पीले') ||
    p.includes('रोग') ||
    p.includes('फफूंद') ||
    p.includes('ರೋಗ') ||
    p.includes('ಹಳದಿ') ||
    p.includes('ಚುಕ್ಕೆ') ||
    p.includes('ಬಾಡುವಿಕೆ')
  ) {
    detectedIntent = 'crop_health_disease';
  } else if (
    p.includes('soil') ||
    p.includes('ph') ||
    p.includes('black soil') ||
    p.includes('red soil') ||
    p.includes('sandy') ||
    p.includes('clay') ||
    p.includes('loam') ||
    p.includes('fertile') ||
    p.includes('fertility') ||
    p.includes('improve soil') ||
    p.includes('compost') ||
    p.includes('jeevamrut') ||
    p.includes('fym') ||
    p.includes('मृदा') ||
    p.includes('मिट्टी') ||
    p.includes('खाद') ||
    p.includes('जीवामृत') ||
    p.includes('ಮಣ್ಣು') ||
    p.includes('ಫಲವತ್ತತೆ') ||
    p.includes('ಕಾಂಪೋಸ್ಟ್')
  ) {
    detectedIntent = 'soil_soil_health';
  } else if (
    p.includes('irrigate') ||
    p.includes('irrigation') ||
    p.includes('water') ||
    p.includes('watering') ||
    p.includes('moisture') ||
    p.includes('drip') ||
    p.includes('how often') ||
    p.includes('पानी') ||
    p.includes('सिंचाई') ||
    p.includes('ನೀರಾವರಿ') ||
    p.includes('ನೀರು')
  ) {
    detectedIntent = 'irrigation_water';
  } else if (
    p.includes('fertilizer') ||
    p.includes('urea') ||
    p.includes('dap') ||
    p.includes('mop') ||
    p.includes('npk') ||
    p.includes('micronutrient') ||
    p.includes('nitrogen') ||
    p.includes('phosphorus') ||
    p.includes('potash') ||
    p.includes('zinc') ||
    p.includes('उर्वरक') ||
    p.includes('यूरिया') ||
    p.includes('ಗೊಬ್ಬರ') ||
    p.includes('ಯೂರಿಯಾ')
  ) {
    detectedIntent = 'fertilizer_nutrition';
  } else if (
    p.includes('cultivation') ||
    p.includes('sowing') ||
    p.includes('seed rate') ||
    p.includes('spacing') ||
    p.includes('how to grow') ||
    p.includes('nursery') ||
    p.includes('season') ||
    p.includes('variety') ||
    p.includes('खेती') ||
    p.includes('बुवाई') ||
    p.includes('ಬೆಳೆ') ||
    p.includes('ಬಿತ್ತನೆ')
  ) {
    detectedIntent = 'sowing_cultivation';
  } else if (
    p.includes('harvest') ||
    p.includes('harvesting') ||
    p.includes('storage') ||
    p.includes('post harvest') ||
    p.includes('maturity') ||
    p.includes('कटाई') ||
    p.includes('भंडारण') ||
    p.includes('ಕೊಯ್ಲು') ||
    p.includes('ಸಂಗ್ರಹಣೆ')
  ) {
    detectedIntent = 'harvesting_storage';
  } else if (
    p.includes('organic') ||
    p.includes('natural') ||
    p.includes('panchagavya') ||
    p.includes('neem oil') ||
    p.includes('जैविक') ||
    p.includes('प्राकृतिक') ||
    p.includes('ಬೇವಿನ ಎಣ್ಣೆ') ||
    p.includes('ಸಾವಯವ')
  ) {
    detectedIntent = 'organic_farming';
  } else if (
    p.includes('market') ||
    p.includes('price') ||
    p.includes('mandi') ||
    p.includes('sell') ||
    p.includes('bhav') ||
    p.includes('rate') ||
    p.includes('मंडी') ||
    p.includes('भाव') ||
    p.includes('ಮಾರುಕಟ್ಟೆ') ||
    p.includes('ದರ')
  ) {
    detectedIntent = 'market_economics';
  } else if (
    p.includes('which crop') ||
    p.includes('what to grow') ||
    p.includes('suitable crop') ||
    p.includes('best crop') ||
    p.includes('कौन सी फसल') ||
    p.includes('ಯಾವ ಬೆಳೆ')
  ) {
    detectedIntent = 'crop_selection';
  } else if (
    p.includes('scheme') ||
    p.includes('schemes') ||
    p.includes('government') ||
    p.includes('subsidy') ||
    p.includes('subsidies') ||
    p.includes('yojana') ||
    p.includes('pm-kisan') ||
    p.includes('pm kisan') ||
    p.includes('fasal bima') ||
    p.includes('pmfby') ||
    p.includes('kusum') ||
    p.includes('kcc') ||
    p.includes('kisan credit') ||
    p.includes('raitha siri') ||
    p.includes('rythu bharosa') ||
    p.includes('shetkari') ||
    p.includes('ganga kalyana') ||
    p.includes('beej anudan') ||
    p.includes('krishak bandhu') ||
    p.includes('योजना') ||
    p.includes('सब्सिडी') ||
    p.includes('सरकारी') ||
    p.includes('अनुदान') ||
    p.includes('ಯೋಜನೆ') ||
    p.includes('ಸಹಾಯಧನ') ||
    p.includes('ಸರ್ಕಾರಿ')
  ) {
    detectedIntent = 'government_schemes';
  }

  return {
    detectedCropId,
    detectedCropName,
    detectedIntent,
  };
}

// Generate an intelligent, authentic, and dynamically specialized agronomic answer
// Grounded strictly in plant database knowledge and ICAR agronomic rules
export function generateDynamicAgronomyResponse(params: {
  prompt: string;
  detectedCropId?: string | null;
  detectedCropName?: string | null;
  detectedIntent: string;
  language: string;
  location?: { state?: string; district?: string; placeName?: string };
  weatherContext?: string;
  weatherData?: any;
}): AgricultureAdviceResponse {
  const { prompt, detectedCropId, detectedCropName, detectedIntent, language, location, weatherData } = params;
  const isHi = language === 'hi';
  const isKn = language === 'kn';

  const plant = detectedCropId
    ? PLANT_DATABASE.find((p) => p.id === detectedCropId)
    : PLANT_DATABASE.find((p) => p.commonName.toLowerCase() === (detectedCropName || '').toLowerCase());

  const cropTitle = plant ? plant.commonName : (detectedCropName || (isHi ? 'आपकी फसल' : isKn ? 'ನಿಮ್ಮ ಬೆಳೆ' : 'Your Crop'));
  const sciName = plant?.scientificName || '';

  // 1. WEATHER INQUIRY
  if (detectedIntent === 'weather_inquiry') {
    const locName = location?.placeName || location?.district || location?.state || (isHi ? 'आपके क्षेत्र' : isKn ? 'ನಿಮ್ಮ ಪ್ರದೇಶ' : 'your area');
    const temp = weatherData?.current?.temperature ?? 28;
    const rainProb = weatherData?.days?.[0]?.rainProbability ?? weatherData?.current?.rainProbability ?? 15;
    const rainAmount = weatherData?.days?.[0]?.rainfall ?? 0;
    const windSpeed = weatherData?.current?.windSpeed ?? 12;
    const condition = weatherData?.current?.condition ?? (rainProb > 50 ? 'Rain / Overcast' : 'Partly Cloudy');

    const directAnswer = isHi
      ? `${locName} के लिए वर्तमान मौसम: तापमान ${temp}°C, आर्द्रता और बारिश की संभावना ${rainProb}% (${condition}) है। ${
          rainProb >= 50
            ? 'बारिश की उच्च संभावना को देखते हुए कीटनाशक या पर्णीय खाद का छिड़काव तुरंत स्थगित करें।'
            : 'मौसम अनुकूल है; सामान्य कृषि कार्य और हल्की सिंचाई जारी रखी जा सकती है।'
        }`
      : isKn
      ? `${locName} ಭಾಗದ ಪ್ರಸ್ತುತ ಹವಾಮಾನ: ಉಷ್ಣಾಂಶ ${temp}°C ಮತ್ತು ಮಳೆಯ ಸಂಭವನೀಯತೆ ${rainProb}% (${condition}) ಇದೆ. ${
          rainProb >= 50
            ? 'ಮಳೆ ಬರುವ ಹೆಚ್ಚಿನ ಸಾಧ್ಯತೆಯಿರುವುದರಿಂದ ಕೀಟನಾಶಕ ಅಥವಾ ರಸಗೊಬ್ಬರ ಸಿಂಪಡಣೆಯನ್ನು ಮುಂದೂಡಿ.'
            : 'ಹವಾಮಾನವು ಕೃಷಿ ಕಾರ್ಯಗಳಿಗೆ ಅನುಕೂಲಕರವಾಗಿದೆ; ಸಾಮಾನ್ಯ ನೀರಾವರಿ ಮುಂದುವರಿಸಬಹುದು.'
        }`
      : `Current meteorological forecast for ${locName}: Temperature is ${temp}°C with a ${rainProb}% probability of rainfall (${condition}) and wind speeds at ${windSpeed} km/h. ${
          rainProb >= 50
            ? 'With high precipitation likelihood, immediately postpone foliar pesticide/fertilizer spraying to prevent chemical wash-off and runoff loss.'
            : 'Favorable field conditions prevail for scheduled inter-cultivation, weeding, and regulated irrigation.'
        }`;

    const whatToDo = isHi
      ? [
          rainProb >= 50 ? 'खेत में जल निकास नालियों (Drainage channels) को साफ रखें ताकि जलभराव न हो।' : 'मृदा की नमी की जांच के बाद ही आवश्यकतानुसार ड्रिप या थाला सिंचाई करें।',
          'तेज हवा (>20 किमी/घंटा) या बारिश के दौरान रासायनिक छिड़काव न करें।',
          'कटी हुई फसल को तिरपाल या सुरक्षित भंडार गृह में रखें।',
        ]
      : isKn
      ? [
          rainProb >= 50 ? 'ಜಮೀನಿನಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ಬಸಿಗಾಲುವೆಗಳನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ.' : 'ಮಣ್ಣಿನ ತೇವಾಂಶ ಪರೀಕ್ಷಿಸಿ ಅಗತ್ಯವಿದ್ದಷ್ಟೇ ಹನಿ ನೀರಾವರಿ ನೀಡಿ.',
          'ಬಿರುಗಾಳಿ ಅಥವಾ ಮಳೆಯ ಸಮಯದಲ್ಲಿ ಯಾವುದೇ ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ ಮಾಡಬೇಡಿ.',
          'ಕೊಯ್ಲು ಮಾಡಿದ ಫಸಲನ್ನು ಸುರಕ್ಷಿತ ಒಣ ಜಾಗದಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ.',
        ]
      : [
          rainProb >= 50
            ? 'Ensure field drainage channels and furrows are cleared to prevent root-zone waterlogging.'
            : 'Check soil moisture at 5–10 cm root depth before initiating drip irrigation.',
          'Avoid all foliar pesticide applications when wind speed exceeds 20 km/h or relative humidity exceeds 90%.',
          'Safeguard harvested produce in elevated dry storage yards covered with water-resistant tarpaulins.',
        ];

    const whatToAvoid = isHi
      ? ['बारिश के ठीक पहले या तेज धूप में कीटनाशकों का प्रयोग न करें।', 'खेत में पानी खड़ा न रहने दें जिससे जड़ सड़न रोग हो।']
      : isKn
      ? ['ಮಳೆ ಬರುವ ಮುನ್ನ ಅಥವಾ ಮಧ್ಯಾಹ್ನದ ಬಿಸಿಲಿನಲ್ಲಿ ಔಷಧ ಸಿಂಪಡಿಸಬೇಡಿ.', 'ಜಮೀನಿನಲ್ಲಿ ನೀರು ನಿಲ್ಲಲು ಬಿಡಬೇಡಿ.']
      : ['Never spray agro-chemicals right before rain or in scorching afternoon sun.', 'Do not allow standing water around plant stems to prevent phytophthora collar rot.'];

    return {
      directAnswer,
      whyHappening: isHi
        ? 'स्थानीय वायुमंडलीय दबाव और आर्द्रता के आधार पर कृषि-मौसम विज्ञान मार्गदर्शन।'
        : isKn
        ? 'ಸ್ಥಳೀಯ ವಾಯುಗುಣ ಹಾಗೂ ಆರ್ದ್ರತೆ ಆಧಾರಿತ ಕೃಷಿ ಹವಾಮಾನ ಮಾರ್ಗದರ್ಶನ.'
        : 'Micro-climatic weather dynamics directly dictate pesticide efficacy, fertilizer uptake, and fungal spore germination.',
      whatToDo,
      whatToAvoid,
      prevention: isHi
        ? ['दैनिक मौसम पूर्वानुमान देखकर ही बुवाई और कटाई का समय निर्धारित करें।']
        : isKn
        ? ['ದೈನಂದಿನ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಗಮನಿಸಿ ಕೃಷಿ ಕಾರ್ಯಗಳನ್ನು ಯೋಜಿಸಿ.']
        : ['Align major field operations (sowing, spraying, harvesting) with 3-day weather forecast windows.'],
      importantWarning: isHi
        ? 'कृषि परामर्श: अचानक आंधी या भारी वर्षा की स्थिति में खुले खेत में बिजली के खंभों या पेड़ों के नीचे शरण न लें।'
        : isKn
        ? 'ಎಚ್ಚರಿಕೆ: ಭಾರೀ ಮಳೆ ಅಥವಾ ಸಿಡಿಲು ಬರುವ ಸಮಯದಲ್ಲಿ ಮರಗಳ ಕೆಳಗೆ ನಿಲ್ಲಬೇಡಿ.'
        : 'Safety Alert: During thunderstorms or heavy downpours, vacate open fields and disconnect electric pump starters.',
      additionalInfo: isHi
        ? 'तापमान और नमी में अचानक बदलाव से कीटों (जैसे थ्रिप्स और एफिड्स) का प्रकोप बढ़ सकता है।'
        : isKn
        ? 'ತಾಪಮಾನ ಬದಲಾವಣೆಯಿಂದ ಕೀಟ ಮತ್ತು ರೋಗಗಳ ಬಾಧೆ ಹೆಚ್ಚಾಗುವ ಸಾಧ್ಯತೆ ಇರುತ್ತದೆ.'
        : 'Rapid humidity shifts frequently trigger fungal sporulation (mildew, blight); scout crops 24 hours post-rain.',
      detectedIntent,
      isOfflineFallback: true,
      weatherGuidance: {
        temperature: temp,
        rainProbability: rainProb,
        condition,
        windSpeed,
        sprayingWindow: rainProb >= 50 ? 'Unfavorable (Postpone Spray)' : 'Favorable (Early Morning 6:30-9:00 AM)',
        irrigationNote: rainProb >= 50 ? 'Delay irrigation' : 'Normal schedule',
      },
    };
  }

  // 1.5. GOVERNMENT SCHEMES & BENEFIT INQUIRIES
  if (detectedIntent === 'government_schemes') {
    const locState = location?.state;
    const schemes = schemesService.getAllSchemes({
      state: locState,
      crop: plant ? plant.commonName : (detectedCropName || undefined),
      onlyActive: true,
    });

    const topSchemes = schemes.slice(0, 3);
    const schemeTitles = topSchemes.map((s) => `${s.schemeName} (${s.officialShortName})`).join(', ');

    const directAnswer = isHi
      ? `आपके कृषि विवरण और क्षेत्र के आधार पर प्रमुख सरकारी योजनाएं: ${schemeTitles || 'PM-KISAN, PMFBY फसल बीमा और PM-KUSUM सौर पंप'}. इन योजनाओं के तहत प्रत्यक्ष वित्तीय सहायता, फसल सुरक्षा और कृषि उपकरणों पर 40-80% तक की सब्सिडी मिलती है।`
      : isKn
      ? `ನಿಮ್ಮ ಬೆಳೆ ಮತ್ತು ಕೃಷಿ ವಿವರಗಳಿಗೆ ಲಭ್ಯವಿರುವ ಪ್ರಮುಖ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು: ${schemeTitles || 'PM-KISAN, PMFBY ಬೆಳೆ ವಿಮೆ ಮತ್ತು PM-KUSUM ಸೌರ ಪಂಪ್'}. ಈ ಯೋಜನೆಗಳ ಮೂಲಕ ನೇರ ಆರ್ಥಿಕ ನೆರವು ಮತ್ತು ಶೇ 40 ರಿಂದ 80 ರವರೆಗೆ ಸಹಾಯಧನ ಲಭ್ಯವಿದೆ.`
      : `Based on your profile and region, key verified government schemes include: ${schemeTitles || 'PM-KISAN, PMFBY Crop Insurance, and PM-KUSUM Solar Pumps'}. These schemes provide direct income support, comprehensive risk coverage, and 40%–80% capital subsidies on farm mechanization and micro-irrigation.`;

    const whatToDo = isHi
      ? [
          '1. आवश्यक दस्तावेज तैयार रखें: आधार कार्ड, बैंक पासबुक (NPCI/DBT लिंक), अद्यतन खतौनी/भू-अभिलेख (ROR/Pahani).',
          '2. आवेदन प्रक्रिया: आधिकारिक सरकारी पोर्टल (जैसे pmkisan.gov.in / pmfby.gov.in) पर ऑनलाइन या नजदीकी कॉमन सर्विस सेंटर (CSC) / कृषि विभाग कार्यालय में जमा करें।',
          '3. ई-केवाईसी (e-KYC): अपने आधार से जुड़े मोबाइल नंबर पर बायोमेट्रिक या OTP सत्यापन समय पर पूरा करें।',
        ]
      : isKn
      ? [
          '1. ಅಗತ್ಯ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧವಾಗಿಟ್ಟುಕೊಳ್ಳಿ: ಆಧಾರ್ ಕಾರ್ಡ್, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ (NPCI ಲಿಂಕ್), ಇತ್ತೀಚಿನ ಪಹಣಿ (RTC/ಪಹಣಿ ಪತ್ರ).',
          '2. ಅರ್ಜಿ ಸಲ್ಲಿಕೆ ವಿಧಾನ: ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್ (ಉದಾ. FRUITS / pmkisan.gov.in) ಅಥವಾ ನಿಮ್ಮ ಹತ್ತಿರದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ / ಗ್ರಾಮ್ ಒನ್ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.',
          '3. ಇ-ಕೆವೈಸಿ (e-KYC): ಆಧಾರ್ ಆಧಾರಿತ ಒಟಿಪಿ ಅಥವಾ ಬಯೋಮೆಟ್ರಿಕ್ ಮೂಲಕ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳಿಸಿ.',
        ]
      : [
          '1. Keep verified documents ready: Aadhaar Card, active Bank Passbook (seeded with NPCI/DBT), and current Land Records (RTC / Pahani / Patta).',
          '2. Apply through official channels: Visit official portals (e.g., pmkisan.gov.in, pmfby.gov.in, or your state farmer portal like FRUITS) or your local Common Service Centre (CSC) / Krishi Bhavan / Raitha Samparka Kendra.',
          '3. Complete mandatory e-KYC: Ensure mobile number is linked to Aadhaar for instant OTP validation and direct DBT bank transfer.',
        ];

    const whatToAvoid = isHi
      ? [
          'किसी भी अनधिकृत दलाल या अनौपचारिक वेबसाइट/व्हाट्सएप लिंक पर आधार या बैंक पिन साझा न करें।',
          'आवेदन में भूमि खसरा संख्या या बैंक खाता संख्या गलत दर्ज न करें।',
        ]
      : isKn
      ? [
          'ಯಾವುದೇ ಮಧ್ಯವರ್ತಿಗಳಿಗೆ ಹಣ ನೀಡಬೇಡಿ ಮತ್ತು ಅನಧಿಕೃತ ಲಿಂಕ್‌ಗಳಲ್ಲಿ ಆಧಾರ್ ಮಾಹಿತಿ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
          'ಅರ್ಜಿಯಲ್ಲಿ ಸರ್ವೆ ನಂಬರ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ತಪ್ಪಾಗಿ ನಮೂದಿಸಬೇಡಿ.',
        ]
      : [
          'Never pay fees to unauthorized intermediaries or share banking passwords/PINs on unverified links.',
          'Do not apply through duplicate or conflicting applications with differing land parcel survey numbers.',
        ];

    return {
      directAnswer,
      whyHappening: isHi
        ? 'कृषि एवं किसान कल्याण मंत्रालय एवं राज्य सरकारों द्वारा किसानों की आय सुरक्षा और तकनीकी आधुनिकीकरण के लिए संचालित।'
        : isKn
        ? 'ಕೇಂದ್ರ ಕೃಷಿ ಸಚಿವಾಲಯ ಹಾಗೂ ರಾಜ್ಯ ಸರ್ಕಾರದ ವತಿಯಿಂದ ರೈತರ ಆರ್ಥಿಕ ಭದ್ರತೆಗಾಗಿ ಜಾರಿಗೆ ತರಲಾದ ಯೋಜನೆಗಳು.'
        : 'Statutory welfare initiatives administered by the Ministry of Agriculture & Farmers Welfare and State Agriculture Departments to enhance farm profitability and risk resilience.',
      whatToDo,
      whatToAvoid,
      prevention: isHi
        ? ['हर वर्ष फसल बीमा की अंतिम तिथि (कट-ऑफ डेट) से पहले नामांकन कराएं।', 'बैंक खाते की NPCI आधार मैपिंग सक्रिय रखें।']
        : isKn
        ? ['ಪ್ರತಿ ಹಂಗಾಮಿನ ಬೆಳೆ ವಿಮೆ ಕಟ್-ಆಫ್ ದಿನಾಂಕದೊಳಗೆ ನೋಂದಾಯಿಸಿ.', 'ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಆಧಾರ್ ಡಿಬಿಟಿ ಸಕ್ರಿಯವಾಗಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.']
        : ['Verify that your Aadhaar-DBT mapping is active at your bank branch.', 'Enroll before statutory seasonal cut-off dates (e.g., PMFBY 31st July for Kharif, 31st Dec for Rabi).'],
      importantWarning: isHi
        ? 'सांविधिक सूचना: प्रकाशित मानदंडों के आधार पर आप पात्र हो सकते हैं। कृपया आवेदन करने से पहले आधिकारिक सरकारी पोर्टल पर पात्रता और शर्तों का सत्यापन करें।'
        : isKn
        ? 'ಶಾಸನಬದ್ಧ ಸೂಚನೆ: ಪ್ರಕಟಿತ ಮಾನದಂಡಗಳ ಆಧಾರದ ಮೇಲೆ ನೀವು ಅರ್ಹರಾಗಿರಬಹುದು. ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮುನ್ನ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನಿಯಮಗಳನ್ನು ದೃಢೀಕರಿಸಿ.'
        : 'Statutory Notice: You may be eligible based on published criteria. Please verify official requirements on official government portals before applying.',
      additionalInfo: isHi
        ? 'अधिक सहायता के लिए राष्ट्रीय किसान कॉल सेंटर टोल-फ्री नंबर 1800-180-1551 पर सुबह 6 से रात 10 बजे तक संपर्क करें।'
        : isKn
        ? 'ಹೆಚ್ಚಿನ ಮಾಹಿತಿಗಾಗಿ ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ ಉಚಿತ ಸಹಾಯವಾಣಿ 1800-180-1551 ಗೆ ಕರೆ ಮಾಡಿ.'
        : 'For nationwide assistance, call the Ministry Kisan Call Centre toll-free at 1800-180-1551 (6:00 AM to 10:00 PM all 7 days).',
      detectedIntent,
      isOfflineFallback: true,
    };
  }

  // 2. SOIL & NUTRITION / SOIL IMPROVEMENT / MANGO SOIL
  if (detectedIntent === 'soil_soil_health') {
    // Mango specific soil query
    if (plant?.id === 'mango' || prompt.toLowerCase().includes('mango') || prompt.toLowerCase().includes('aam') || prompt.toLowerCase().includes('mavu')) {
      const directAnswer = isHi
        ? `आम (${plant?.scientificName || 'Mangifera indica'}) की खेती के लिए गहरी, उपजाऊ और अच्छे जल निकास वाली बलुई दोमट या जलोढ़ मिट्टी (Sandy Loam / Alluvial Soil) सर्वोत्तम होती है, जिसका pH मान 5.5 से 7.5 के बीच हो।`
        : isKn
        ? `ಮಾವಿನ ಬೆಳೆ (${plant?.scientificName || 'Mangifera indica'})ಗೆ ಉತ್ತಮ ಬಸಿಗಾಲುವೆ ಇರುವ ಆಳವಾದ ಮರಳುಮಿಶ್ರಿತ ಕೆಂಪು ಗೋಡು ಮಣ್ಣು (Sandy Loam / Alluvial Soil) ಅತ್ಯುತ್ತಮ. ಮಣ್ಣಿನ pH ಮೌಲ್ಯ 5.5 ರಿಂದ 7.5 ಇರಬೇಕು.`
        : `Mango (${plant?.scientificName || 'Mangifera indica'}) thrives best in deep, well-drained fertile alluvial, loam, or red sandy loam soils with an optimal pH range of 5.5 to 7.5. Soils must have a minimum effective rooting depth of 2 to 2.5 meters without any impermeable hardpan layer.`;

      const whyHappening = isHi
        ? 'आम की मूसला जड़ (Taproot) 2 से 3 मीटर गहरी जाती है। भारी चिकनी या जलभराव वाली मिट्टी में जड़ों में हवा नहीं मिलती और जड़ सड़न (Root Rot) हो जाती है।'
        : isKn
        ? 'ಮಾವಿನ ಬೇರುಗಳು 2-3 ಮೀಟರ್ ಆಳಕ್ಕೆ ಇಳಿಯುತ್ತವೆ. ಜೇಡಿ ಮಣ್ಣಿನಲ್ಲಿ ನೀರು ನಿಂತರೆ ಬೇರು ಕೊಳೆತು ಗಿಡ ಒಣಗುತ್ತದೆ.'
        : 'Mango develops an extensive, deep taproot system. Compacted heavy clay or poorly drained soils cause rhizosphere hypoxia (root suffocation), poor blossom retention, and dieback.';

      const whatToDo = isHi
        ? [
            '1m x 1m x 1m आकार के गड्ढे खोदकर 15-20 दिनों के लिए धूप में खुला छोड़ें (सौर शोधन)।',
            'गड्ढे भरते समय 20-25 किग्रा अच्छी सड़ी गोबर की खाद (FYM), 1 किग्रा सिंगल सुपर फॉस्फेट (SSP) और 100 ग्राम नीम खली ऊपरी मिट्टी में मिलाकर भरें।',
            'पौधों के थाले में जल निकास का ढलान रखें ताकि तने के पास पानी जमा न हो।',
          ]
      : isKn
      ? [
          '1 x 1 x 1 ಮೀಟರ್ ಅಳತೆಯ ಗುಂಡಿಗಳನ್ನು ತೆಗೆದು 15 ದಿನ ಬಿಸಿಲಿಗೆ ಒಣಗಲು ಬಿಡಿ.',
          'ಗುಂಡಿ ತುಂಬುವಾಗ ಮೇಲ್ಮಣ್ಣಿನೊಂದಿಗೆ 20-25 ಕೆ.ಜಿ ಕಳಿತ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ, 1 ಕೆ.ಜಿ ಸಿಂಗಲ್ ಸೂಪರ್ ಫಾಸ್ಫೇಟ್ (SSP) ಮತ್ತು 100 ಗ್ರಾಂ ಬೇವಿನ ಹಿಂಡಿ ಮಿಶ್ರಣ ಮಾಡಿ.',
          'ಬುಡದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ರಿಂಗ್ ಬೇಸಿನ್ (Ring basin) ಮಾದರಿಯಲ್ಲಿ ಮಣ್ಣು ಏರಿಸಿ.',
        ]
      : [
          'Excavate planting pits of 1m x 1m x 1m and solarize under direct sunlight for 15-20 days before planting.',
          'Backfill pits with topsoil thoroughly blended with 20-25 kg well-decomposed Farmyard Manure (FYM), 1 kg Single Super Phosphate (SSP), and 250 g neem cake.',
          'Construct an elevated ring basin system around the root collar to ensure irrigation water never stagnates directly against the trunk bark.',
        ];

      const whatToAvoid = isHi
        ? ['अत्यधिक क्षारीय (pH > 8.5) या दलदली मिट्टी में आम का बाग न लगाएं।', 'कच्चे या बिना सड़े गोबर का प्रयोग न करें क्योंकि इससे दीमक लगती है।']
        : isKn
        ? ['ಅತಿಯಾದ ಕ್ಷಾರಯುಕ್ತ ಅಥವಾ ನೀರು ನಿಲ್ಲುವ ತಗ್ಗು ಜಮೀನಿನಲ್ಲಿ ಮಾವು ನೆಡಬೇಡಿ.', 'ಹಸಿ ಸಗಣಿ ಹಾಕಬೇಡಿ, ಇದು ಗೆದ್ದಲು ಹಾವಳಿಗೆ ಕಾರಣವಾಗುತ್ತದೆ.']
        : ['Avoid heavy sticky clay soils with shallow hardpans or saline/alkaline soils (pH > 8.5).', 'Never use raw, un-composted manure which attracts white grubs and subterranean termites.'];

      return {
        directAnswer,
        whyHappening,
        whatToDo,
        whatToAvoid,
        prevention: isHi
          ? ['रोपाई से पहले मिट्टी की जांच (Soil Test) अवश्य करवाएं।', 'तने के चारों ओर 10 सेमी छोड़कर सूखी घास या पत्तियों की मल्चिंग करें।']
          : isKn
          ? ['ಸಸಿ ನೆಡುವ ಮುನ್ನ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ.', 'ಗಿಡದ ಬುಡದಿಂದ 10 ಸೆಂ.ಮೀ ಬಿಟ್ಟು ಒಣ ಹುಲ್ಲಿನ ಹೊದಿಕೆ (Mulching) ಹಾಕಿ.']
          : ['Conduct a comprehensive 3-depth soil profile test (0-30cm, 30-60cm, 60-90cm) before layout.', 'Maintain 10 cm clearance from the trunk when applying organic straw mulch.'],
        importantWarning: isHi
          ? 'चेतावनी: यदि मिट्टी में चूने (Free Calcium Carbonate) की मात्रा 5% से अधिक है, तो आम में जिंक और आयरन की भारी कमी हो सकती है।'
          : isKn
          ? 'ಎಚ್ಚರಿಕೆ: ಸುಣ್ಣದ ಅಂಶ ಹೆಚ್ಚಿರುವ ಮಣ್ಣಿನಲ್ಲಿ ಕಬ್ಬಿಣ ಮತ್ತು ಸತುವಿನ ಕೊರತೆ ಉಂಟಾಗುತ್ತದೆ.'
          : 'Caution: Soils containing >5% free calcium carbonate induce severe iron and zinc chlorosis in mango orchards.',
        additionalInfo: isHi
          ? 'अल्फांसो, दशहरी, लंगड़ा और केसर जैसी प्रमुख किस्में बलुई दोमट मिट्टी में उत्कृष्ट स्वाद और मिठास देती हैं।'
          : isKn
          ? 'ಬಾದಾಮಿ (ಅಲ್ಫಾನ್ಸೋ), ಮಲ್ಲಿಕಾ, ತೋತಾಪುರಿ ಮತ್ತು ರಸಪುರಿ ತಳಿಗಳು ಕೆಂಪು ಮರಳು ಮಿಶ್ರಿತ ಮಣ್ಣಿನಲ್ಲಿ ಉತ್ತಮ ಇಳುವರಿ ನೀಡುತ್ತವೆ.'
          : 'Varieties like Alphonso, Dasheri, Kesar, and Mallika produce optimal brix sweetness and canopy health in red loam terrains.',
        detectedCrop: 'Mango',
        detectedIntent,
        scientificName: plant?.scientificName || 'Mangifera indica',
        isOfflineFallback: true,
      };
    }

    // General Soil Improvement Query
    if (prompt.toLowerCase().includes('improve') || prompt.toLowerCase().includes('natural') || prompt.toLowerCase().includes('सुधार') || prompt.toLowerCase().includes('ಫಲವತ್ತತೆ')) {
      const directAnswer = isHi
        ? `मिट्टी की प्राकृतिक उर्वरता और सेहत में सुधार के लिए हरी खाद (Green Manuring), गोबर की सड़ी खाद (FYM/Vermicompost), दलहनी फसलों के साथ फसल चक्र और जैव-उर्वरकों (Bio-fertilizers) का नियमित उपयोग सबसे प्रभावी वैज्ञानिक उपाय है।`
        : isKn
        ? `ಮಣ್ಣಿನ ಫಲವತ್ತತೆಯನ್ನು ನೈಸರ್ಗಿಕವಾಗಿ ಹೆಚ್ಚಿಸಲು ಹಸಿರೆಲೆ ಗೊಬ್ಬರ (Green Manure), ಎರೆಹುಳು ಗೊಬ್ಬರ (Vermicompost), ದ್ವಿದಳ ಧಾನ್ಯಗಳ ಬೆಳೆ ಪರಿವರ್ತನೆ ಮತ್ತು ಜೈವಿಕ ಗೊಬ್ಬರಗಳ (Bio-fertilizers) ಬಳಕೆ ಅತ್ಯುತ್ತಮ ಮಾರ್ಗವಾಗಿದೆ.`
        : `Natural soil improvement is achieved by restoring Soil Organic Carbon (SOC), enhancing beneficial microbial biodiversity, integrating green manuring crops (Dhaincha/Sunn hemp), crop rotation with nitrogen-fixing legumes, and incorporating bio-fertilizers.`;

      const whatToDo = isHi
        ? [
            '1. हरी खाद: बुवाई से पहले सनई (Sunn hemp) या ढैंचा (Dhaincha) बोएं और 45-50 दिन बाद फूल आने पर मिट्टी में पलट दें।',
            '2. जैविक खाद: प्रति एकड़ 4-6 टन अच्छी सड़ी गोबर की खाद या 2 टन केंचुआ खाद (वर्मीकम्पोस्ट) डालें।',
            '3. जैव-उर्वरक: राइजोबियम, पीएसबी (फॉस्फोरस सोलुबिलाइजिंग बैक्टीरिया) और एजोटोबैक्टर को 2 किग्रा/एकड़ की दर से खेत में मिलाएं।',
            '4. जीवामृत: 200 लीटर पानी में 10 किग्रा देसी गाय का गोबर, 10 लीटर गोमूत्र, 2 किग्रा गुड़, 2 किग्रा बेसन मिलाकर 48 घंटे फर्मेंट कर सिंचाई के साथ दें।',
          ]
      : isKn
      ? [
          '1. ಹಸಿರೆಲೆ ಗೊಬ್ಬರ: ಸಣಬು ಅಥವಾ ಡೈಂಚಾ ಬೆಳೆದು 45 ದಿನಗಳಲ್ಲಿ ಹೂವಾಡುವ ಮುನ್ನ ಮಣ್ಣಿಗೆ ಉಳುಮೆ ಮಾಡಿ ಸೇರಿಸಿ.',
          '2. ಸಾವಯವ ಗೊಬ್ಬರ: ಎಕರೆಗೆ 4-5 ಟನ್ ಕಳಿತ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಅಥವಾ 2 ಟನ್ ಎರೆಹುಳು ಗೊಬ್ಬರ ನೀಡಿ.',
          '3. ಜೈವಿಕ ಗೊಬ್ಬರಗಳು: ರೈಜೋಬಿಯಂ, ಪಿಎಸ್‌ಬಿ (PSB) ಮತ್ತು ಅಜಟೋಬ್ಯಾಕ್ಟರ್ ಗಳನ್ನು 2 ಕೆಜಿ/ಎಕರೆಗೆ ಮಣ್ಣಿಗೆ ಸೇರಿಸಿ.',
          '4. ಜೀವಾಮೃತ: 200 ಲೀಟರ್ ನೀರಿಗೆ 10 ಕೆಜಿ ದೇಶಿ ಹಸುವಿನ ಸಗಣಿ, 10 ಲೀಟರ್ ಗೋಮೂತ್ರ, 2 ಕೆಜಿ ಬೆಲ್ಲ, 2 ಕೆಜಿ ಕಡಲೆಹಿಟ್ಟು ಮಿಶ್ರಣ ಮಾಡಿ 48 ಗಂಟೆಗಳ ನಂತರ ನೀರಾವರಿಯೊಂದಿಗೆ ಹಾಯಿಸಿ.',
        ]
      : [
          '1. Green Manuring: Sow Sunn hemp (Crotalaria juncea) or Dhaincha (Sesbania aculeata) and incorporate into soil at 45–50 days (flowering stage) to add 15–20 tonnes of green biomass and 60–80 kg N/ha.',
          '2. Organic Carbon: Apply 8–10 tonnes/ha well-decomposed Farmyard Manure (FYM) or 3–4 tonnes/ha vermicompost before final land preparation.',
          '3. Bio-inoculants: Broadcast bio-fertilizers like Phosphate Solubilizing Bacteria (PSB), Azotobacter/Azospirillum, and VAM mycorrhiza @ 5 kg/ha mixed in moist FYM.',
          '4. Crop Residue Management: Incorporate crop stubble with Trichoderma/cellulose-decomposing microbial consortia rather than burning field residues.',
        ];

      const whatToAvoid = isHi
        ? ['फसल अवशेषों (पराली) को कभी न जलाएं; यह लाभदायक सूक्ष्मजीवों और केंचुओं को नष्ट कर देता है।', 'बिना मिट्टी जांच के केवल यूरिया का अत्यधिक उपयोग न करें।']
        : isKn
        ? ['ಬೆಳೆ ಕಡ್ಡಿಯನ್ನು ಜಮೀನಿನಲ್ಲಿ ಸುಡಬೇಡಿ; ಇದರಿಂದ ಉಪಯುಕ್ತ ಸೂಕ್ಷ್ಮಾಣುಜೀವಿಗಳು ನಾಶವಾಗುತ್ತವೆ.', 'ಕೇವಲ ಯೂರಿಯಾ ರಸಗೊಬ್ಬರವನ್ನು ಅತಿಯಾಗಿ ಬಳಸಬೇಡಿ.']
        : ['Never burn crop stubble or field residue; in-situ incorporation recycles essential potassium, silica, and organic humus.', 'Avoid excessive unbalanced synthetic nitrogen (Urea) without replenishing organic matter.'];

      return {
        directAnswer,
        whyHappening: isHi
          ? 'लगातार रासायनिक खादों के असंतुलित प्रयोग से मिट्टी की जैविक संरचना और जल धारण क्षमता कमजोर हो जाती है।'
          : isKn
          ? 'ಕೇವಲ ರಾಸಾಯನಿಕ ಗೊಬ್ಬರ ಬಳಸುವುದರಿಂದ ಮಣ್ಣಿನ ಫಲವತ್ತತೆ ಮತ್ತು ನೀರು ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಸಾಮರ್ಥ್ಯ ಕುಂಠಿತವಾಗುತ್ತದೆ.'
          : 'Continuous mono-cropping and intensive synthetic inputs deplete Soil Organic Matter (<0.5%), leading to soil compaction and micro-nutrient fixation.',
        whatToDo,
        whatToAvoid,
        prevention: isHi
          ? ['हर 2 वर्ष में एक बार मृदा स्वास्थ्य कार्ड (Soil Health Card) बनवाएं।', 'फसलों के साथ दलहन (मटर, चना, मूंग) की सह-फसली खेती करें।']
          : isKn
          ? ['ಪ್ರತಿ 2 ವರ್ಷಕ್ಕೊಮ್ಮೆ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ.', 'ಏಕದಳ ಬೆಳೆಗಳ ನಂತರ ದ್ವಿದಳ ಧಾನ್ಯಗಳನ್ನು ಬೆಳೆಯಿರಿ.']
          : ['Maintain crop rotation alternating deep-rooted with shallow-rooted crops and taproot legumes.', 'Retain 30% soil surface cover with organic mulch to prevent erosion and moisture evaporation.'],
        importantWarning: isHi
          ? 'सावधानी: ताजा कच्चा गोबर डालने से दीमक और फफूंद जनित रोग पनपते हैं; हमेशा पूरी तरह सड़ा हुआ कम्पोस्ट ही उपयोग करें।'
          : isKn
          ? 'ಎಚ್ಚರಿಕೆ: ಹಸಿ ಸಗಣಿ ಹಾಕಬೇಡಿ, ಕಳಿತ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರವನ್ನು ಮಾತ್ರ ಬಳಸಿ.'
          : 'Safety Caution: Never apply un-rotted wet manure as anaerobic pathogens and weed seeds proliferate rapidly.',
        additionalInfo: isHi
          ? 'मिट्टी में 0.75% से अधिक ऑर्गेनिक कार्बन होने पर पौधों की रोग प्रतिरोधक क्षमता 40% तक बढ़ जाती है।'
          : isKn
          ? 'ಮಣ್ಣಿನಲ್ಲಿ ಶೇ 0.75 ಕ್ಕಿಂತ ಹೆಚ್ಚು ಜೈವಿಕ ಇಂಗಾಲವಿದ್ದರೆ ಬೆಳೆಗಳಿಗೆ ರೋಗ ನಿರೋಧಕ ಶಕ್ತಿ ಹೆಚ್ಚುತ್ತದೆ.'
          : 'Targeting a Soil Organic Carbon (SOC) level above 0.75%–1.0% significantly enhances cation exchange capacity (CEC) and drought resilience.',
        detectedIntent,
        isOfflineFallback: true,
      };
    }
  }

  // 3. CROP HEALTH & DISEASE (e.g. Tomato Yellow Leaves, Banana Diseases)
  if (detectedIntent === 'crop_health_disease') {
    // Tomato yellow leaves query
    if (plant?.id === 'tomato' || prompt.toLowerCase().includes('tomato') || prompt.toLowerCase().includes('tamatar') || prompt.toLowerCase().includes('tamate')) {
      const directAnswer = isHi
        ? `टमाटर (${plant?.scientificName || 'Solanum lycopersicum'}) की पत्तियों का पीला पड़ना मुख्य रूप से अर्ली ब्लाइट (अगेती झुलसा फफूंद), नाइट्रोजन/मैग्नीशियम पोषक तत्व की कमी, या अधिक सिंचाई (जड़ में हवा की कमी) के कारण होता है।`
        : isKn
        ? `ಟೊಮೇಟೊ (${plant?.scientificName || 'Solanum lycopersicum'}) ಎಲೆಗಳು ಹಳದಿಯಾಗಲು ಮುಖ್ಯ ಕಾರಣ: ಮುಂಚಿತ ರೋಗ (Early Blight ಶಿಲೀಂಧ್ರ), ಸಾರಜನಕ/ಮೆಗ್ನೀಸಿಯಮ್ ಪೋಷಕಾಂಶದ ಕೊರತೆ ಅಥವಾ ಅತಿಯಾದ ನೀರು ನಿಲ್ಲುವಿಕೆ.`
        : `Yellowing of tomato (${plant?.scientificName || 'Solanum lycopersicum'}) leaves is most commonly caused by Early Blight fungal infection (Alternaria solani), nitrogen or magnesium nutrient deficiencies, or root asphyxiation from excessive irrigation/poor drainage.`;

      const whyHappening = isHi
        ? 'यदि निचली पुरानी पत्तियों पर पीले छल्ले और गहरे भूरे गोल धब्बे हैं, तो यह अर्ली ब्लाइट फफूंद है। यदि पूरी पत्तियां बिना धब्बों के हल्की पीली हैं, तो यह नाइट्रोजन की कमी या जलभराव है।'
        : isKn
        ? 'ಕೆಳಗಿನ ಹಳೆಯ ಎಲೆಗಳ ಮೇಲೆ ಕಪ್ಪು ವೃತ್ತಾಕಾರದ ಚುಕ್ಕೆಗಳೊಂದಿಗೆ ಹಳದಿಯಾಗಿದ್ದರೆ ಅದು ಅರ್ಲಿ ಬ್ಲೈಟ್ ರೋಗ. ಚುಕ್ಕೆಗಳಿಲ್ಲದೆ ಎಲೆ ಪೂರ್ತಿ ಹಳದಿಯಾಗಿದ್ದರೆ ಪೋಷಕಾಂಶದ ಕೊರತೆ ಅಥವಾ ಅತಿಯಾದ ನೀರು ಕಾರಣ.'
        : 'Symptom differentiation: Concentric dark target-board lesions with yellow chlorotic halos on lower older leaves indicate Early Blight (Alternaria solani). Uniform pale yellowing of older leaves without necrotic spots indicates nitrogen deficiency or waterlogged root rot.';

      const whatToDo = isHi
        ? [
            '1. स्वच्छता: पौधे के नीचे की पीली और संक्रमित पत्तियों को काटकर नष्ट करें ताकि फफूंद के बीजाणु ऊपर न फैलें।',
            '2. जैविक उपचार: ट्राइकोडर्मा विरिडी (Trichoderma viride @ 5 ग्राम/लीटर) या नीम तेल (5 मिली/लीटर) का प्रारंभिक छिड़काव करें।',
            '3. रासायनिक उपचार (यदि गंभीर हो): कॉपर ऑक्सीक्लोराइड 50% WP @ 2.5 ग्राम/लीटर या मैंकोजेब 75% WP @ 2 ग्राम/लीटर पानी में घोलकर 10-12 दिन के अंतराल पर छिड़कें।',
            '4. पोषण: 19:19:19 NPK (5 ग्राम/लीटर) और मैग्नीशियम सल्फेट (2 ग्राम/लीटर) का पर्णीय छिड़काव करें।',
          ]
      : isKn
      ? [
          '1. ಸ್ವಚ್ಛತೆ: ಕೆಳಗಿನ ಸೋಂಕಿತ ಹಳದಿ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ ತೆಗೆದು ನಾಶಪಡಿಸಿ.',
          '2. ಜೈವಿಕ ನಿಯಂತ್ರಣ: ಟ್ರೈಕೋಡರ್ಮಾ ವಿರಿಡಿ (5 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಬೇವಿನ ಎಣ್ಣೆ (5 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ.',
          '3. ರಾಸಾಯನಿಕ ಚಿಕಿತ್ಸೆ: ಕಾಪರ್ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ (2.5 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಮ್ಯಾಂಕೋಜೆಬ್ 75% ಡಬ್ಲ್ಯುಪಿ (2 ಗ್ರಾಂ/ಲೀ) ನೀರಿಗೆ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.',
          '4. ಪೋಷಕಾಂಶ: 19:19:19 ಕರಗುವ ಗೊಬ್ಬರ (5 ಗ್ರಾಂ/ಲೀ) ಮತ್ತು ಮೆಗ್ನೀಸಿಯಮ್ ಸಲ್ಫೇಟ್ (2 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ.',
        ]
      : [
          '1. Cultural Sanitation: Prune and safely incinerate heavily infected bottom leaves touching the soil surface to break fungal splash cycles.',
          '2. Biological Management: Apply foliar spray of Trichoderma viride or Pseudomonas fluorescens @ 5–10 g/L early in disease progression.',
          '3. Chemical Control (if threshold reached): Spray Mancozeb 75% WP @ 2.0 g/L or Copper Oxychloride 50% WP @ 2.5 g/L as protective coverage. For advanced blight, apply Azoxystrobin + Difenoconazole @ 1 ml/L.',
          '4. Micronutrient Supplement: Apply 19:19:19 foliar fertilizer (5 g/L) + Magnesium Sulphate (2 g/L) to reverse chlorosis.',
        ];

      const whatToAvoid = isHi
        ? ['ऊपर से फव्वारा विधि (Overhead sprinkler) से पानी न दें; पत्तियों पर नमी रहने से फफूंद तेजी से फैलती है।', 'टमाटर के खेत में सोलेनेसी कुल (आलू, बैंगन, मिर्च) के साथ लगातार फसल चक्र न अपनाएं।']
        : isKn
        ? ['ಎಲೆಗಳ ಮೇಲೆ ಬೀಳುವಂತೆ ನೀರು ಹಾಯಿಸಬೇಡಿ (ಹನಿ ನೀರಾವರಿ ಬಳಸಿ).', 'ಟೊಮೇಟೊ ನಂತರ ಆಲೂಗಡ್ಡೆ ಅಥವಾ ಬದನೆಕಾಯಿ ಬೆಳೆಯಬೇಡಿ (ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ).']
        : ['Do not use overhead sprinkler irrigation; wet foliage accelerates Alternaria spore germination exponentially.', 'Avoid continuous solanaceous crop rotation (tomato following potato/brinjal/chilli).'];

      return {
        directAnswer,
        whyHappening,
        whatToDo,
        whatToAvoid,
        prevention: isHi
          ? ['पौधों के बीच 60 x 45 सेमी की दूरी रखें ताकि हवा और धूप का आवागमन ठीक रहे।', 'जमीन पर पुआल या प्लास्टिक मल्चिंग बिछाएं।']
          : isKn
          ? ['ಗಿಡಗಳ ನಡುವೆ 60 x 45 ಸೆಂ.ಮೀ ಅಂತರ ಕಾಪಾಡಿ.', 'ಜಮೀನಿನಲ್ಲಿ ಒಣ ಹುಲ್ಲಿನ ಹೊದಿಕೆ (ಮಲ್ಚಿಂಗ್) ಮಾಡಿ.']
          : ['Maintain 60 x 45 cm plant spacing for canopy aeration and apply straw/plastic mulch to prevent soil spore splash.'],
        importantWarning: isHi
          ? 'सुरक्षा चेतावनी: किसी भी रासायनिक कीटनाशक/फफूंदनाशक का छिड़काव करते समय मास्क और दस्ताने पहनें और फल तोड़ने से कम से कम 5-7 दिन पहले रासायनिक छिड़काव बंद करें (PHI नियम)।'
          : isKn
          ? 'ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ: ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸುವಾಗ ಮಾಸ್ಕ್ ಮತ್ತು ಕೈಗವಸು ಧರಿಸಿ. ಕೊಯ್ಲಿಗೆ 7 ದಿನ ಮುಂಚೆ ಔಷಧ ಸಿಂಪಡಿಸಬೇಡಿ.'
          : 'Safety Warning: Wear protective equipment during spraying. Adhere strictly to a 7-day Pre-Harvest Interval (PHI) before picking fruit.',
        additionalInfo: isHi
          ? 'टमाटर की अर्का रक्षक और पूसा रूबी जैसी प्रतिरोधी किस्मों का चुनाव करें।'
          : isKn
          ? 'ಅರ್ಕಾ ರಕ್ಷಕ್ ಮತ್ತು ಅರ್ಕಾ ಸಾಮ್ರಾಟ್ ರೋಗ ನಿರೋಧಕ ತಳಿಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.'
          : 'Opt for disease-resistant hybrid cultivars like Arka Rakshak or Arka Samrat with triple resistance to leaf curl, blight, and wilt.',
        detectedCrop: 'Tomato',
        detectedIntent,
        scientificName: plant?.scientificName || 'Solanum lycopersicum',
        isOfflineFallback: true,
      };
    }

    // Banana diseases query
    if (plant?.id === 'banana' || prompt.toLowerCase().includes('banana') || prompt.toLowerCase().includes('kela') || prompt.toLowerCase().includes('bale')) {
      const directAnswer = isHi
        ? `केले (${plant?.scientificName || 'Musa acuminata'}) में मुख्य रूप से 3 प्रमुख बीमारियां होती हैं: 1. पनामा विल्ट (Panama Wilt - फ्यूजेरियम फफूंद), 2. सिगाटोका लीफ स्पॉट (Sigatoka Leaf Spot), और 3. बंची टॉप वायरस (Banana Bunchy Top Virus)।`
        : isKn
        ? `ಬಾಳೆ ಬೆಳೆ (${plant?.scientificName || 'Musa acuminata'})ಯಲ್ಲಿ 3 ಪ್ರಮುಖ ರೋಗಗಳು ಕಾಣಿಸಿಕೊಳ್ಳುತ್ತವೆ: 1. ಪನಾಮಾ ಸೊರಗು ರೋಗ (Panama Wilt), 2. ಸಿಗಾಟೋಕಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ (Sigatoka Leaf Spot), ಮತ್ತು 3. ಗೊಂಚಲು ತುದಿ ವೈರಸ್ ರೋಗ (Bunchy Top Virus).`
        : `The most economically critical banana (${plant?.scientificName || 'Musa'}) diseases in India are: 1. Panama Wilt (Fusarium oxysporum f. sp. cubense), 2. Sigatoka Leaf Spot (Pseudocercospora musae), and 3. Banana Bunchy Top Virus (BBTV) vectored by the banana aphid.`;

      const whatToDo = isHi
        ? [
            '1. पनामा विल्ट: संक्रमित पौधों को जड़ सहित उखाड़कर नष्ट करें और गड्ढे में चूना (500 ग्राम) व ट्राइकोडर्मा विरिडी (50 ग्राम/पौधा गोबर के साथ) डालें।',
            '2. सिगाटोका लीफ स्पॉट: संक्रमित पत्तियों को काटकर जलाएं। कार्बेन्डाजिम 50% WP @ 1 ग्राम/लीटर या प्रोपिकोनाजोल 25% EC @ 1 मिली/लीटर खनिज तेल (10 मिली/लीटर) के साथ छिड़कें।',
            '3. बंची टॉप: माहू (Aphid) कीट को नियंत्रित करने के लिए इमिडाक्लोप्रिड 17.8% SL @ 0.3 मिली/लीटर का छिड़काव करें।',
          ]
      : isKn
      ? [
          '1. ಪನಾಮಾ ರೋಗ: ರೋಗಪೀಡಿತ ಗಿಡಗಳನ್ನು ಬುಡಸಮೇತ ಕಿತ್ತು ಸುಟ್ಟು ಹಾಕಿ, ಗುಂಡಿಗೆ ಸುಣ್ಣ ಮತ್ತು ಟ್ರೈಕೋಡರ್ಮಾ (50 ಗ್ರಾಂ) ಹಾಕಿ.',
          '2. ಸಿಗಾಟೋಕಾ ರೋಗ: ಸೋಂಕಿತ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ, ಕಾರ್ಬೆಂಡಾಜಿಮ್ (1 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಪ್ರೊಪಿಕೊನಜೋಲ್ (1 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ.',
          '3. ಬಂಚಿ ಟಾಪ್: ರೋಗ ಹರಡುವ ಹೇನುಗಳ ನಿಯಂತ್ರಣಕ್ಕೆ ಇಮಿಡಾಕ್ಲೋಪ್ರಿಡ್ (0.3 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ.',
        ]
      : [
          '1. Panama Wilt Management: Uproot and incinerate infected mats; drench planting pit with 2% Bleaching powder solution and incorporate Trichoderma viride @ 50 g/mat fortified in FYM.',
          '2. Sigatoka Leaf Spot Control: Deleaf and burn drying leaves; spray Propiconazole 25% EC @ 1 ml/L or Mineral Oil (10 ml/L) mixed with Carbendazim 12% + Mancozeb 63% WP @ 2 g/L.',
          '3. Bunchy Top Vector Eradication: Inject or spray Imidacloprid 17.8% SL @ 0.3 ml/L to eradicate the banana aphid (Pentalonia nigronervosa).',
        ];

      const whatToAvoid = isHi
        ? ['संक्रमित खेत से कभी भी नए रोपण के लिए सकर्स (पुत्ती/कंद) न लें।', 'खेत में पानी का भराव न होने दें क्योंकि जलजमाव से विल्ट तेजी से फैलता है।']
        : isKn
        ? ['ರೋಗವಿರುವ ಜಮೀನಿನಿಂದ ಹೊಸ ಕಂದುಗಳನ್ನು (Suckers) ತಂದು ನೆಡಬೇಡಿ.', 'ಜಮೀನಿನಲ್ಲಿ ನೀರು ನಿಲ್ಲಲು ಬಿಡಬೇಡಿ.']
        : ['Never procure planting suckers from orchards showing wilt or bunchy top symptoms.', 'Avoid continuous flood irrigation without rapid drainage channels.'];

      return {
        directAnswer,
        whyHappening: isHi
          ? 'पनामा विल्ट मिट्टी जनित फफूंद से और बंची टॉप माहू कीट द्वारा फैलता है। गर्म और आर्द्र मौसम में सिगाटोका तेजी से बढ़ता है।'
          : isKn
          ? 'ಪನಾಮಾ ರೋಗ ಮಣ್ಣಿನಲ್ಲಿರುವ ಶಿಲೀಂಧ್ರದಿಂದ ಮತ್ತು ಬಂಚಿ ಟಾಪ್ ರೋಗ ಹೇನು ಕೀಟಗಳ ಮೂಲಕ ಹರಡುತ್ತದೆ.'
          : 'Fusarium chlamydospores survive in soil for decades, while high humidity (>85%) and temperature (25–30°C) drive Sigatoka ascospore germination.',
        whatToDo,
        whatToAvoid,
        prevention: isHi
          ? ['केवल प्रमाणित टिशू कल्चर (Tissue Culture) रोग-मुक्त पौधों का ही रोपण करें।', 'रोपाई से पहले कंदों को 50°C गर्म पानी में 20 मिनट या ट्राइकोडर्मा घोल में उपचारित करें।']
          : isKn
          ? ['ರೋಗಮುಕ್ತ ಟಿಶ್ಯೂ ಕಲ್ಚರ್ (Tissue Culture) ಬಾಳೆ ಸಸಿಗಳನ್ನು ಮಾತ್ರ ನಾಟಿ ಮಾಡಿ.', 'ನಾಟಿ ಮಾಡುವ ಮುನ್ನ ಕಂದುಗಳಿಗೆ ಜೈವಿಕ ಬೀಜೋಪಚಾರ ಮಾಡಿ.']
          : ['Use certified disease-free micro-propagated tissue culture plantlets (G9 variety).', 'Dip planting suckers in hot water (50°C for 20 mins) or Pseudomonas fluorescens slurry before planting.'],
        importantWarning: isHi
          ? 'सलाह: यदि पनामा विल्ट की पुष्टि हो जाए तो उस खेत में 3 से 4 वर्षों तक केले की खेती न करें, धान या गन्ने के साथ फसल चक्र अपनाएं।'
          : isKn
          ? 'ಸಲಹೆ: ಪನಾಮಾ ರೋಗ ಕಂಡುಬಂದ ಜಮೀನಿನಲ್ಲಿ 3 ವರ್ಷ ಬಾಳೆ ಬೆಳೆಯದೆ ಭತ್ತ ಅಥವಾ ಕಬ್ಬು ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ.'
          : 'Warning: If Fusarium wilt is confirmed, observe strict quarantine and rotate with flooded wetland paddy or sugarcane for 3–4 seasons.',
        additionalInfo: isHi
          ? 'ग्रैंड नैने (G-9), रोबस्टा और नेन्द्रन किस्में व्यावसायिक खेती के लिए अत्यधिक लोकप्रिय हैं।'
          : isKn
          ? 'ಗ್ರ್ಯಾಂಡ್ ನೈನ್ (G9), ಏಲಕ್ಕಿ ಬಾಳೆ ಮತ್ತು ನೇಂದ್ರನ್ ತಳಿಗಳು ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಹೆಚ್ಚು ಬೇಡಿಕೆ ಹೊಂದಿವೆ.'
          : 'Grand Naine (G-9), Robusta, and Nendran are high-yielding commercial varieties requiring balanced potash fertilization (300 g K2O/plant).',
        detectedCrop: 'Banana',
        detectedIntent,
        scientificName: plant?.scientificName || 'Musa acuminata',
        isOfflineFallback: true,
      };
    }
  }

  // 4. PEST MANAGEMENT (e.g. Chilli Pests / Thrips / Mites)
  if (detectedIntent === 'pest_management') {
    if (plant?.id === 'chilli' || prompt.toLowerCase().includes('chilli') || prompt.toLowerCase().includes('chili') || prompt.toLowerCase().includes('mirch') || prompt.toLowerCase().includes('menasinakayi')) {
      const directAnswer = isHi
        ? `मिर्च (${plant?.scientificName || 'Capsicum annuum'}) में मुख्य कीट थ्रिप्स (Thrips - पत्ती मरोड़/चुर्रा-मुर्रा), पीली माइट (Mites - नीचे की ओर मुड़ना), और फल छेदक (Fruit Borer) हैं। एकीकृत कीट प्रबंधन (IPM) से इनका सर्वोत्तम नियंत्रण होता है।`
        : isKn
        ? `ಮೆಣಸಿನಕಾಯಿ (${plant?.scientificName || 'Capsicum annuum'}) ಬೆಳೆಯ ಮುಖ್ಯ ಕೀಟಗಳು: ನುಸಿ/ತ್ರಿಪ್ಸ್ (Thrips - ಎಲೆ ಮೇಲ್ಮುಖ ಮುದುಡುವಿಕೆ), ಕೆಂಪು ಜೇಡ ನುಸಿ (Mites - ಎಲೆ ಕೆಳಮುಖ ಮುದುಡುವಿಕೆ) ಮತ್ತು ಕಾಯಿ ಕೊರೆಯುವ ಹುಳು.`
        : `Chilli (${plant?.scientificName || 'Capsicum annuum'}) pest complexes primarily consist of Chilli Thrips (Scirtothrips dorsalis), Yellow Mites (Polyphagotarsonemus latus), and Fruit Borer (Helicoverpa armigera). Integrated Pest Management (IPM) provides the most sustainable control.`;

      const whyHappening = isHi
        ? 'थ्रिप्स पत्तियों का रस चूसते हैं जिससे पत्तियां ऊपर नाव की तरह मुड़ जाती हैं। माइट्स से पत्तियां नीचे मुड़कर मोटी और खुरदरी हो जाती हैं। शुष्क और गर्म मौसम में कीट तेजी से बढ़ते हैं।'
        : isKn
        ? 'ನುಸಿ ಕೀಟಗಳು ಎಲೆಗಳ ರಸ ಹೀರುವುದರಿಂದ ಎಲೆಗಳು ದೋಣಿಯಂತೆ ಮೇಲ್ಮುಖವಾಗಿ ಮುದುಡಿಕೊಳ್ಳುತ್ತವೆ. ಬಿಸಿ ಮತ್ತು ಒಣ ಹವೆ ಇವುಗಳ ಹೆಚ್ಚಳಕ್ಕೆ ಕಾರಣ.'
        : 'Thrips rasp tender foliage and suck sap causing upward leaf curling and bronzing. Yellow mites feed on leaf undersides causing downward curling and inverted boat shape.';

      const whatToDo = isHi
        ? [
            '1. चिपचिपे ट्रैप: खेत में प्रति एकड़ 15-20 नीले और पीले स्टिकी ट्रैप (Blue & Yellow Sticky Traps) फसल की ऊंचाई पर लगाएं।',
            '2. जैविक छिड़काव: 5% नीम बीज अर्क (NSKE) या कोल्ड-प्रेस्ड नीम तेल (10,000 PPM @ 3 मिली/लीटर) का छिड़काव पत्तियों के नीचे करें।',
            '3. जैव कीटनाशक: ब्यूवेरिया बैसियाना (Beauveria bassiana @ 5 ग्राम/लीटर) शाम के समय छिड़कें।',
            '4. रासायनिक नियंत्रण (आवश्यक होने पर): थ्रिप्स के लिए स्पिनोसैड 45% SC @ 0.3 मिली/लीटर या फिप्रोनिल 5% SC @ 1.5 मिली/लीटर का छिड़काव करें। माइट्स के लिए फेनाज़ाक्विन 10% EC @ 2 मिली/लीटर का प्रयोग करें।',
          ]
      : isKn
      ? [
          '1. ಬಲೆಗಳು: ಎಕರೆಗೆ 15-20 ನೀಲಿ ಮತ್ತು ಹಳದಿ ಜಿಗುಟು ಬಲೆಗಳನ್ನು (Sticky traps) ಗಿಡದ ಎತ್ತರಕ್ಕೆ ಕಟ್ಟಿ.',
          '2. ಸಾವಯವ ಸಿಂಪಡಣೆ: 5% ಬೇವಿನ ಬೀಜದ ಕಷಾಯ (NSKE) ಅಥವಾ ಬೇವಿನ ಎಣ್ಣೆ (3-5 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ.',
          '3. ಜೈವಿಕ ಔಷಧ: ಬ್ಯುವೇರಿಯಾ ಬ್ಯಾಸಿಯಾನಾ (5 ಗ್ರಾಂ/ಲೀ) ಸಂಜೆ ಸಮಯದಲ್ಲಿ ಸಿಂಪಡಿಸಿ.',
          '4. ರಾಸಾಯನಿಕ ನಿಯಂತ್ರಣ: ತ್ರಿಪ್ಸ್ ಕೀಟಕ್ಕೆ ಸ್ಪೈನೋಸ್ಯಾಡ್ (0.3 ಮಿಲಿ/ಲೀ) ಅಥವಾ ಫಿಪ್ರೋನಿಲ್ (1.5 ಮಿಲಿ/ಲೀ) ಸಿಂಪಡಿಸಿ. ನುಸಿಗೆ ಡೈಕೋಫಾಲ್ ಅಥವಾ ಫೆನಾಜಾಕ್ವಿನ್ (2 ಮಿಲಿ/ಲೀ) ಬಳಸಿ.',
        ]
      : [
          '1. Monitoring & Mass Trapping: Install 15–20 Blue Sticky Traps (for thrips) and Yellow Sticky Traps (for whiteflies/aphids) per acre at crop canopy height.',
          '2. Botanical Spray: Spray cold-pressed Neem Oil 10,000 PPM @ 3 ml/L or 5% Neem Seed Kernel Extract (NSKE) to disrupt egg laying and nymph feeding.',
          '3. Entomopathogenic Bio-agent: Apply Beauveria bassiana or Lecanicillium lecanii @ 5 g/L during humid evening hours.',
          '4. Targeted Chemical IPM: For severe thrips, spray Spinosad 45% SC @ 0.3 ml/L or Fipronil 5% SC @ 1.5 ml/L. For yellow mites, spray Fenpyroximate 5% EC @ 1.0 ml/L or Wettable Sulphur 80% WDG @ 3 g/L.',
        ];

      const whatToAvoid = isHi
        ? ['अत्यधिक यूरिया (नाइट्रोजन) न डालें, इससे कोमल शाखाएं बढ़ती हैं और कीट आकर्षित होते हैं।', 'लगातार एक ही रासायनिक कीटनाशक का छिड़काव न करें, दवाएं बदल-बदल कर इस्तेमाल करें।']
        : isKn
        ? ['ಅತಿಯಾಗಿ ಯೂರಿಯಾ ಗೊಬ್ಬರ ಹಾಕಬೇಡಿ (ಇದು ಕೀಟಗಳನ್ನು ಆಕರ್ಷಿಸುತ್ತದೆ).', 'ಒಂದೇ ಔಷಧಿಯನ್ನು ಪದೇ ಪದೇ ಬಳಸಬೇಡಿ (ಕೀಟಗಳಲ್ಲಿ ರೋಗ ನಿರೋಧಕ ಶಕ್ತಿ ಬರುತ್ತದೆ).']
        : ['Avoid excessive synthetic nitrogenous fertilizers which stimulate succulent flush susceptible to sap-feeders.', 'Never apply the same insecticide class consecutively to prevent chemical resistance buildup.'];

      return {
        directAnswer,
        whyHappening,
        whatToDo,
        whatToAvoid,
        prevention: isHi
          ? ['खेत की मेड़ों पर मक्का या ज्वार की 2-3 कतारें बॉर्डर क्रॉप (Windbreak Barrier) के रूप में लगाएं।', 'गर्मियों में खेत की गहरी जुताई करें ताकि प्यूपा नष्ट हो जाएं।']
          : isKn
          ? ['ಜಮೀನಿನ ಸುತ್ತಲೂ 2-3 ಸಾಲು ಮೆಕ್ಕೆಜೋಳ ಅಥವಾ ಜೋಳವನ್ನು ತಡೆ ಬೆಳೆಯಾಗಿ (Border crop) ಬೆಳೆಯಿರಿ.', 'ಬೇಸಿಗೆಯಲ್ಲಿ ಆಳವಾದ ಉಳುಮೆ ಮಾಡಿ.']
          : ['Plant 2–3 border rows of maize, sorghum, or pearl millet as a live windbreak barrier to intercept flying thrips.', 'Conduct deep summer ploughing to expose pupating larvae to predatory birds and solar heat.'],
        importantWarning: isHi
          ? 'सुरक्षा चेतावनी: मिर्च पर कभी भी अत्यधिक विषैले गैर-अनुशंसित कीटनाशकों का छिड़काव न करें। दवा छिड़कते समय हवा की दिशा का ध्यान रखें।'
          : isKn
          ? 'ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ: ಶಿಫಾರಸು ಮಾಡದ ತೀವ್ರ ವಿಷಕಾರಿ ಔಷಧಿಗಳನ್ನು ಬಳಸಬೇಡಿ. ಸಿಂಪಡಿಸುವಾಗ ಮುಖಗವಸು ಧರಿಸಿ.'
          : 'Safety Alert: Always calibrate spray equipment, wear respirators, and strictly observe Pre-Harvest Intervals (PHI) before picking fresh green chillies.',
        additionalInfo: isHi
          ? 'गुंटूर, ब्याडगी और पूसा ज्वाला मिर्च की प्रमुख किस्में हैं।'
          : isKn
          ? 'ಬ್ಯಾಡಗಿ ಡಬ್ಬಿ, ಬ್ಯಾಡಗಿ ಕಡ್ಡಿ ಮತ್ತು ಅರ್ಕಾ ಖ್ಯಾತಿ ತಳಿಗಳು ಅತ್ಯುತ್ತಮ ಮಾರುಕಟ್ಟೆ ಮೌಲ್ಯ ಹೊಂದಿವೆ.'
          : 'Cultivars like Byadagi Kaddi, Guntur Sanam, and Arka Khyati have distinct capsaicin and oleoresin profiles.',
        detectedCrop: 'Chilli',
        detectedIntent,
        scientificName: plant?.scientificName || 'Capsicum annuum',
        isOfflineFallback: true,
      };
    }
  }

  // 5. IRRIGATION & WATER MANAGEMENT (e.g. Rice Irrigation / AWD)
  if (detectedIntent === 'irrigation_water') {
    if (plant?.id === 'rice' || prompt.toLowerCase().includes('rice') || prompt.toLowerCase().includes('paddy') || prompt.toLowerCase().includes('dhan') || prompt.toLowerCase().includes('bhatta')) {
      const directAnswer = isHi
        ? `धान/चावल (${plant?.scientificName || 'Oryza sativa'}) में लगातार गहरा पानी भरकर रखने के बजाय 'वैकल्पिक गीला और सूखा' (AWD - Alternate Wetting and Drying) सिंचाई विधि अपनाना सबसे वैज्ञानिक है। केवल कल्ले फूटने (Tillering) और बाली निकलने (Panicle Initiation/Flowering) के समय 2-5 सेमी पानी खड़ा रखें।`
        : isKn
        ? `ಭತ್ತ (${plant?.scientificName || 'Oryza sativa'}) ಬೆಳೆಗೆ ಸದಾ ಕಾಲ ನೀರು ನಿಲ್ಲಿಸುವ ಬದಲು 'ಆವರ್ತಕ ಒಣಗಿಸುವಿಕೆ ಮತ್ತು ನೆನೆಸುವಿಕೆ' (AWD - Alternate Wetting & Drying) ನೀರಾವರಿ ಪದ್ಧತಿ ಅತ್ಯಂತ ಸೂಕ್ತ. ಕವಲೊಡೆಯುವ ಹಾಗೂ ತೆನೆ ಹೊರಬರುವ ಹಂತಗಳಲ್ಲಿ ಮಾತ್ರ 2-5 ಸೆಂ.ಮೀ ನೀರು ನಿಲ್ಲಿಸಿ.`
        : `Rice/Paddy (${plant?.scientificName || 'Oryza sativa'}) does not require continuous deep submergence. Modern ICAR agronomic research proves Alternate Wetting and Drying (AWD) saves 30–35% water without yield reduction. Maintain 2–5 cm shallow water standing strictly during critical tillering and panicle initiation/flowering stages.`;

      const whyHappening = isHi
        ? 'लगातार 10-15 सेमी पानी भरे रहने से मीथेन गैस का उत्सर्जन बढ़ता है, जड़ें सड़ती हैं और पोषक तत्वों की बर्बादी होती है।'
        : isKn
        ? 'ಸದಾ ನೀರು ನಿಲ್ಲಿಸುವುದರಿಂದ ಬೇರುಗಳಿಗೆ ಗಾಳಿ ಸಿಗುವುದಿಲ್ಲ ಮತ್ತು ನೀರಿನ ಅಪವ್ಯಯವಾಗುತ್ತದೆ. AWD ಪದ್ಧತಿಯಿಂದ ಬೇರುಗಳು ಗಟ್ಟಿಯಾಗುತ್ತವೆ.'
        : 'Continuous stagnant flooding induces anaerobic root suffocation, reduces root oxidative power, and increases greenhouse methane emissions without contributing to grain filling.';

      const whatToDo = isHi
        ? [
            '1. रोपाई के बाद: शुरुआती 10-15 दिनों तक केवल 2-3 सेमी उथला पानी रखें ताकि पौधे अच्छी तरह जड़ पकड़ लें।',
            '2. AWD पाइप का उपयोग: 30 सेमी लंबा छिद्रित पीवीसी पाइप खेत में लगाएं; जब पानी पाइप में जमीन से 15 सेमी नीचे चला जाए, तब पुनः 5 सेमी पानी भरें।',
            '3. क्रांतिक अवस्थाएं: फूल आने और दाना भरते समय खेत में नमी की कमी बिल्कुल न होने दें।',
            '4. कटाई पूर्व जल निकास: फसल पकने और कटाई से 10-14 दिन पहले खेत का सारा पानी निकाल दें ताकि दाने समान रूप से पकें।',
          ]
      : isKn
      ? [
          '1. ನಾಟಿ ನಂತರ: ಮೊದಲ 10-15 ದಿನ 2-3 ಸೆಂ.ಮೀ ಆಳದ ನೀರು ನಿಲ್ಲಿಸಿ ಬೇರು ಹಿಡಿಯಲು ಅನುಕೂಲ ಮಾಡಿ.',
          '2. ಎಡಬ್ಲ್ಯುಡಿ (AWD) ಪೈಪ್ ಬಳಕೆ: ಜಮೀನಿನಲ್ಲಿ 30 ಸೆಂ.ಮೀ ರಂಧ್ರವಿರುವ ಪೈಪ್ ಇರಿಸಿ; ನೀರು ಮಣ್ಣಿನಿಂದ 15 ಸೆಂ.ಮೀ ಕೆಳಗೆ ಹೋದಾಗ ಮತ್ತೆ 5 ಸೆಂ.ಮೀ ನೀರು ಹಾಯಿಸಿ.',
          '3. ಹೂವಾಡುವ ಹಂತ: ತೆನೆ ಮೂಡುವ ಮತ್ತು ಹಾಲು ತುಂಬುವ ಹಂತದಲ್ಲಿ ನೀರಿನ ಕೊರತೆಯಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.',
          '4. ಕೊಯ್ಲಿಗೆ ಮುನ್ನ: ಕೊಯ್ಲು ಮಾಡುವ 10-12 ದಿನ ಮುಂಚಿತವಾಗಿ ಜಮೀನಿನಿಂದ ಸಂಪೂರ್ಣ ನೀರನ್ನು ಬಸಿದು ತೆಗೆಯಿರಿ.',
        ]
      : [
          '1. Post-Transplanting Establishment: Maintain 2–3 cm shallow standing water for 10–14 days to suppress initial weed emergence and allow root establishment.',
          '2. Field Water Tube Monitoring: Install a 30-cm perforated PVC Pani Pipe (10 cm above ground, 20 cm in root zone). Irrigate to 5 cm depth only when the water level inside drops 15 cm below soil surface.',
          '3. Critical Stage Safeguards: Keep a continuous 3–5 cm water layer during active tillering, panicle primordium initiation, and flowering/milking.',
          '4. Terminal Drainage: Drain all standing water 10–14 days before harvest to ensure uniform grain ripening and support mechanized harvesting.',
        ];

      const whatToAvoid = isHi
        ? ['फूल आने और दूधिया अवस्था (Milking stage) में खेत में दरारें न पड़ने दें।', 'नाइट्रोजन खाद (यूरिया) डालने के तुरंत बाद खेत से पानी बाहर न बहाएं।']
        : isKn
        ? ['ಹಾಲು ತುಂಬುವ ಹಂತದಲ್ಲಿ ಮಣ್ಣು ಒಣಗಿ ಬಿರುಕು ಬಿಡಲು ಬಿಡಬೇಡಿ.', 'ಯೂರಿಯಾ ಗೊಬ್ಬರ ಹಾಕಿದ ತಕ್ಷಣ ನೀರನ್ನು ಹೊರಗೆ ಹರಿಸಬೇಡಿ.']
        : ['Never allow the soil to dry to cracking stage during flowering or grain-filling.', 'Never drain field water immediately after urea top-dressing to prevent nitrogen runoff.'];

      return {
        directAnswer,
        whyHappening,
        whatToDo,
        whatToAvoid,
        prevention: isHi
          ? ['मेड़ों को मजबूत और रिसाव-रहित बनाएं ताकि पानी बर्बाद न हो।', 'सीधी बुवाई धान (DSR) या श्री विधि (SRI) अपनाकर पानी बचाएं।']
          : isKn
          ? ['ಬದುಗಳನ್ನು ಗಟ್ಟಿಗೊಳಿಸಿ ನೀರು ಪೋಲಾಗುವುದನ್ನು ತಡೆಯಿರಿ.', 'ಶ್ರೀ ಪದ್ಧತಿ (SRI) ಅಥವಾ ನೇರ ಬಿತ್ತನೆ (DSR) ವಿಧಾನಗಳನ್ನು ಅಳವಡಿಸಿ.']
          : ['Maintain well-compacted, leak-proof field bunds to eliminate seepage losses.', 'Adopt Direct Seeded Rice (DSR) or System of Rice Intensification (SRI) to economize water.'],
        importantWarning: isHi
          ? 'चेतावनी: यदि भूजल खारा है तो लगातार नलकूप से सिंचाई न करें; खेत में जिप्सम का प्रयोग करें।'
          : isKn
          ? 'ಎಚ್ಚರಿಕೆ: ಉಪ್ಪು ನೀರಿನಿಂದ ಸತತ ನೀರಾವರಿ ಮಾಡಬೇಡಿ; ಜಿಪ್ಸಮ್ ಬಳಸಿ ಮಣ್ಣನ್ನು ಸುಧಾರಿಸಿ.'
          : 'Caution: Excessive continuous flooding on poorly drained clay soils promotes hydrogen sulfide and iron toxicity.',
        additionalInfo: isHi
          ? 'बासमती, पूसा 44, और बीपीटी 5204 (सांभा महसूरी) प्रमुख लोकप्रिय किस्में हैं।'
          : isKn
          ? 'ಸೋನಾ ಮಸೂರಿ (BPT 5204), ಜ್ಯೋತಿ ಮತ್ತು ತನು ತಳಿಗಳು ಹೆಚ್ಚು ಜನಪ್ರಿಯವಾಗಿವೆ.'
          : 'High-yielding cultivars like BPT 5204 (Samba Mahsuri), Jaya, and Pusa Basmati 1121 achieve high water-use efficiency under regulated AWD.',
        detectedCrop: 'Rice (Paddy)',
        detectedIntent,
        scientificName: plant?.scientificName || 'Oryza sativa',
        isOfflineFallback: true,
      };
    }
  }

  // 6. SOWING & CULTIVATION (e.g. Ragi Cultivation Guide)
  if (detectedIntent === 'sowing_cultivation' || prompt.toLowerCase().includes('ragi') || prompt.toLowerCase().includes('cultivation')) {
    if (plant?.id === 'ragi' || prompt.toLowerCase().includes('ragi') || prompt.toLowerCase().includes('finger millet')) {
      const directAnswer = isHi
        ? `रागी/मंडुआ (${plant?.scientificName || 'Eleusine coracana'}) एक अत्यंत पौष्टिक और सूखा-सहनशील पोषक अनाज (मिलेट) है। खरीफ में इसकी बुवाई जून से अगस्त के बीच की जाती है। यह हल्की लाल, दोमट और बलुई मिट्टी में 450-650 मिमी वर्षा में बहुत अच्छी उपज देती है।`
        : isKn
        ? `ರಾಗಿ (${plant?.scientificName || 'Eleusine coracana'}) ಅತ್ಯಂತ ಪೌಷ್ಟಿಕ ಹಾಗೂ ಬರ ನಿರೋಧಕ ಸಿರಿಧಾನ್ಯ. ಮುಂಗಾರು (ಖಾರಿಫ್) ಹಂಗಾಮಿನಲ್ಲಿ ಜುಲೈ-ಆಗಸ್ಟ್ ತಿಂಗಳು ಬಿತ್ತನೆಗೆ ಅತ್ಯಂತ ಸೂಕ್ತ. ಕೆಂಪು ಗೋಡು ಮತ್ತು ಮರಳು ಮಿಶ್ರಿತ ಮಣ್ಣಿನಲ್ಲಿ 450-650 ಮಿ.ಮೀ ಮಳೆಯಲ್ಲಿ ಉತ್ತಮ ಇಳುವರಿ ನೀಡುತ್ತದೆ.`
        : `Finger Millet / Ragi (${plant?.scientificName || 'Eleusine coracana'}) is a climate-resilient, nutrient-dense super millet requiring 450–650 mm rainfall. Sown primarily during Kharif (June–August), it thrives in well-drained red, sandy loam, or light black soils with pH 5.5–7.5.`;

      const whatToDo = isHi
        ? [
            '1. बीज दर व उपचार: कतार बुवाई के लिए 4-5 किग्रा/एकड़ या नर्सरी रोपाई के लिए 2-3 किग्रा/एकड़ बीज लें। बीज को एजोस्पिरिलम और पीएसबी (50 ग्राम/किग्रा) से उपचारित करें।',
            '2. कतारों की दूरी: कतार से कतार 22.5 से 30 सेमी और पौधे से पौधे 10 सेमी की दूरी रखें।',
            '3. खाद एवं पोषण: बुवाई के समय 4 टन गोबर की खाद + 50:40:25 किग्रा N:P2O5:K2O प्रति हेक्टेयर दें। 50% नाइट्रोजन 25-30 दिन बाद टॉप-ड्रेसिंग में दें।',
            '4. खरपतवार नियंत्रण: बुवाई के 20-25 दिन बाद गुड़ाई (Inter-cultivation) करें।',
          ]
      : isKn
      ? [
          '1. ಬೀಜ ಪ್ರಮಾಣ ಮತ್ತು ಉಪಚಾರ: ಸಾಲು ಬಿತ್ತನೆಗೆ ಎಕರೆಗೆ 4-5 ಕೆಜಿ ಅಥವಾ ಸಸಿ ನಾಟಿಗೆ 2-3 ಕೆಜಿ ಬೀಜ ಸಾಕು. ಬೀಜಕ್ಕೆ ಅಜೋಸ್ಪೈರಿಲಮ್ ಮತ್ತು ಪಿಎಸ್ಬಿ (50 ಗ್ರಾಂ/ಕೆಜಿ) ಬೀಜೋಪಚಾರ ಮಾಡಿ.',
          '2. ಅಂತರ: ಸಾಲಿನಿಂದ ಸಾಲಿಗೆ 30 ಸೆಂ.ಮೀ ಮತ್ತು ಗಿಡದಿಂದ ಗಿಡಕ್ಕೆ 10 ಸೆಂ.ಮೀ ಅಂತರವಿರಲಿ.',
          '3. ರಸಗೊಬ್ಬರ: ಹೆಕ್ಟೇರಿಗೆ 50:40:25 ಕೆಜಿ ಸಾರಜನಕ, ರಂಜಕ, ಪೊಟ್ಯಾಷ್ ನೀಡಿ. ಅರ್ಧ ಸಾರಜನಕವನ್ನು ಬಿತ್ತಿದ 30 ದಿನಗಳ ನಂತರ ಮೇಲುಗೊಬ್ಬರವಾಗಿ ಕೊಡಿ.',
          '4. ಕಳೆ ನಿರ್ವಹಣೆ: ಬಿತ್ತಿದ 20-25 ದಿನಗಳಲ್ಲಿ ಎಡೆಕುಂಟೆ ಹೊಡೆದು ಕಳೆ ನಿಯಂತ್ರಿಸಿ.',
        ]
      : [
          '1. Seed Rate & Inoculation: Use 4–5 kg/acre for line drilling or 2–3 kg/acre for nursery transplanting. Inoculate seed with Azospirillum brasilense and PSB @ 50 g/kg seed.',
          '2. Spacing & Depth: Maintain 22.5–30 cm row spacing and 10 cm plant-to-plant spacing at a shallow sowing depth of 2–3 cm.',
          '3. Balanced Fertilization: Apply FYM @ 5–7.5 t/ha + Recommended N:P:K @ 50:40:25 kg/ha. Apply 50% N + full P & K as basal dose, and top-dress remaining 50% N at 25–30 days (tillering).',
          '4. Blast Disease Management: Seed treatment with Tricyclazole 75% WP @ 2 g/kg seed to prevent seedling and neck blast (Pyricularia grisea).',
        ];

      const whatToAvoid = isHi
        ? ['बीज को 3 सेमी से अधिक गहरा न बोएं, अन्यथा अंकुरण प्रभावित होगा।', 'खेत में जलभराव न होने दें।']
        : isKn
        ? ['ಬೀಜವನ್ನು 3 ಸೆಂ.ಮೀ ಗಿಂತ ಹೆಚ್ಚು ಆಳಕ್ಕೆ ಬಿತ್ತಬೇಡಿ.', 'ಜಮೀನಿನಲ್ಲಿ ನೀರು ನಿಲ್ಲಲು ಬಿಡಬೇಡಿ.']
        : ['Do not sow seeds deeper than 2.5–3.0 cm as small millet seeds exhaust cotyledon energy.', 'Avoid water stagnation as finger millet requires aerated rhizosphere.'];

      return {
        directAnswer,
        whyHappening: isHi
          ? 'रागी सी4 (C4) पौधा है जो कम पानी और उच्च तापमान में भी प्रकाश संश्लेषण की उच्च क्षमता रखता है।'
          : isKn
          ? 'ರಾಗಿ ಸಿ4 (C4) ಸಸ್ಯವಾಗಿದ್ದು, ಕಡಿಮೆ ನೀರಿನಲ್ಲೂ ಸಮೃದ್ಧ ಇಳುವರಿ ಕೊಡುವ ಸಾಮರ್ಥ್ಯ ಹೊಂದಿದೆ.'
          : 'Eleusine coracana possesses C4 photosynthetic machinery, ensuring maximum water-use efficiency and drought hardiness.',
        whatToDo,
        whatToAvoid,
        prevention: isHi
          ? ['ब्लास्ट प्रतिरोधी किस्में जैसे GPU-28, ML-365, KMR-301 या MR-1 चुनें।', 'कटाई तब करें जब 80% बालियां भूरी हो जाएं।']
          : isKn
          ? ['ಜಿಪಿಯು-28 (GPU-28), ಎಂಎಲ್-365 (ML-365) ಮತ್ತು ಕೆಎಂಆರ್-301 ರೋಗ ನಿರೋಧಕ ತಳಿಗಳನ್ನು ಬೆಳೆಯಿರಿ.', 'ಶೇ 80 ರಷ್ಟು ತೆನೆಗಳು ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿದಾಗ ಕೊಯ್ಲು ಮಾಡಿ.']
          : ['Sow blast-resistant varieties such as GPU-28, ML-365, KMR-301, or MR-1.', 'Harvest when 80% of earheads turn characteristic golden-brown to prevent grain shattering.'],
        importantWarning: isHi
          ? 'चेतावनी: रागी के दानों को गहाई के बाद 10-12% नमी तक सुखाकर ही भंडारित करें।'
          : isKn
          ? 'ಎಚ್ಚರಿಕೆ: ಒಕ್ಕಣೆ ಮಾಡಿದ ನಂತರ ಧಾನ್ಯದಲ್ಲಿ ಶೇ 10-12 ಕ್ಕಿಂತ ಕಡಿಮೆ ತೇವಾಂಶವಿರುವಂತೆ ಬಿಸಿಲಿನಲ್ಲಿ ಒಣಗಿಸಿ ಸಂಗ್ರಹಿಸಿ.'
          : 'Safety Alert: Sun-dry threshed grains to <12% moisture before hermetic gunny storage to prevent Sitophilus weevil infestation.',
        additionalInfo: isHi
          ? 'रागी कैल्शियम, आयरन, फाइबर और अमीनो एसिड का भंडार है; यह मधुमेह रोगियों के लिए अत्यंत लाभकारी है।'
          : isKn
          ? 'ರಾಗಿಯಲ್ಲಿ ಅಧಿಕ ಕ್ಯಾಲ್ಸಿಯಂ (344 mg/100g) ಮತ್ತು ನಾರಿನಂಶವಿದ್ದು ಆರೋಗ್ಯಕ್ಕೆ ಅತ್ಯಂತ ಹಿತಕಾರಿ.'
          : 'Finger millet delivers 344 mg calcium/100g (3x higher than milk) with high dietary fiber and low glycemic index.',
        detectedCrop: 'Ragi (Finger Millet)',
        detectedIntent,
        scientificName: plant?.scientificName || 'Eleusine coracana',
        isOfflineFallback: true,
      };
    }
  }

  // 7. DEFAULT / GENERIC CROP ADVICE GROUNDED IN MATCHED PLANT RECORD
  if (plant) {
    const directAnswer = isHi
      ? `${plant.commonName} (${plant.scientificName}) की खेती के लिए: यह ${plant.season} फसल है। इसके लिए ${plant.soil} मिट्टी और ${plant.temperature} तापमान उपयुक्त है।`
      : isKn
      ? `${plant.commonName} (${plant.scientificName}) ಬೆಳೆ: ಇದು ${plant.season} ಬೆಳೆಯಾಗಿದೆ. ${plant.soil} ಮಣ್ಣು ಮತ್ತು ${plant.temperature} ಉಷ್ಣಾಂಶ ಅತ್ಯಂತ ಸೂಕ್ತವಾಗಿದೆ.`
      : `${plant.commonName} (${plant.scientificName}) agronomic profile: Category: ${plant.category}. Best grown in ${plant.season} with ${plant.temperature} optimal temperature and ${plant.soil} (pH ${plant.preferredPh}).`;

    const whatToDo = isHi
      ? [
          `1. बुवाई एवं रोपाई: ${plant.sowingInformation}`,
          `2. पोषण प्रबंधन: ${plant.nutrientRequirements}`,
          `3. जल प्रबंधन: ${plant.waterRequirements}`,
        ]
      : isKn
      ? [
          `1. ಬಿತ್ತನೆ ಮತ್ತು ನಾಟಿ: ${plant.sowingInformation}`,
          `2. ಪೋಷಕಾಂಶ ನಿರ್ವಹಣೆ: ${plant.nutrientRequirements}`,
          `3. ನೀರಾವರಿ: ${plant.waterRequirements}`,
        ]
      : [
          `1. Sowing & Spacing: ${plant.sowingInformation}`,
          `2. Nutrient Management: ${plant.nutrientRequirements}`,
          `3. Irrigation Schedule: ${plant.waterRequirements}`,
        ];

    const whatToAvoid = isHi
      ? ['बिना सिफारिश के कीटनाशकों का अत्यधिक छिड़काव न करें।', 'खेत में पानी का भराव न होने दें।']
      : isKn
      ? ['ಅತಿಯಾಗಿ ರಾಸಾಯನಿಕ ಔಷಧಿ ಸಿಂಪಡಿಸಬೇಡಿ.', 'ಜಮೀನಿನಲ್ಲಿ ನೀರು ನಿಲ್ಲಲು ಬಿಡಬೇಡಿ.']
      : ['Avoid prophylactic chemical spraying without confirming economic threshold levels (ETL).', 'Do not allow standing water to cause root-zone asphyxiation.'];

    return {
      directAnswer,
      whyHappening: isHi ? `${plant.commonName} के लिए वैज्ञानिक ICAR कृषि-क्रियाएं।` : isKn ? `${plant.commonName} ಬೆಳೆಯ ವೈಜ್ಞಾನಿಕ ಕೃಷಿ ಪದ್ಧತಿಗಳು.` : `Scientific agronomic recommendations from national agricultural research databases.`,
      whatToDo,
      whatToAvoid,
      prevention: plant.prevention.length > 0 ? plant.prevention.slice(0, 3) : ['Follow standard crop rotation and clean field sanitation.'],
      importantWarning: isHi
        ? 'किसी भी रासायनिक दवा के प्रयोग से पहले स्थानीय कृषि विज्ञान केंद्र (KVK) या कृषि अधिकारी से सलाह लें।'
        : isKn
        ? 'ಯಾವುದೇ ರಸಾಯನಿಕ ಬಳಸುವ ಮುನ್ನ ಕೃಷಿ ಅಧಿಕಾರಿ ಅಥವಾ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರದ (KVK) ಸಲಹೆ ಪಡೆಯಿರಿ.'
        : 'Always verify statutory product labels and consult local Krishi Vigyan Kendra (KVK) extension specialists.',
      additionalInfo: plant.farmerTips && plant.farmerTips.length > 0 ? plant.farmerTips[0] : (plant.growthDuration ? `Growth duration: ${plant.growthDuration}` : ''),
      detectedCrop: plant.commonName,
      detectedIntent,
      scientificName: plant.scientificName,
      isOfflineFallback: true,
    };
  }

  // 8. FINAL RESILIENT DEFAULT
  const directAnswer = isHi
    ? `आपकी कृषि पूछताछ के संबंध में: खेत में उचित नमी बनाए रखें, खरपतवारों को नियंत्रित करें और मिट्टी की जांच के आधार पर ही संतुलित पोषक तत्व दें।`
    : isKn
    ? `ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಗೆ ಸಂಬಂಧಿಸಿದಂತೆ: ಜಮೀನಿನಲ್ಲಿ ಸರಿಯಾದ ತೇವಾಂಶ ಕಾಪಾಡಿಕೊಳ್ಳಿ, ಕಳೆ ನಿಯಂತ್ರಿಸಿ ಮತ್ತು ಶಿಫಾರಸು ಮಾಡಿದ ಪೋಷಕಾಂಶಗಳನ್ನು ನೀಡಿ.`
    : `For optimal crop and farm health: maintain balanced soil moisture, scout foliage regularly for early pest or fungal signs, and apply fertilizers according to soil test recommendations.`;

  return {
    directAnswer,
    whatToDo: isHi
      ? ['खेत में जल निकास और हवा के आवागमन की उचित व्यवस्था रखें।', 'पत्तियों के नीचे और तने पर कीटों या फफूंद के लक्षणों की जांच करें।', 'जैविक उपचार जैसे नीम तेल (5 मिली/लीटर) का प्रारंभिक छिड़काव करें।']
      : isKn
      ? ['ಜಮೀನಿನಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ಸೂಕ್ತ ಬಸಿಗಾಲುವೆ ವ್ಯವಸ್ಥೆ ಮಾಡಿ.', 'ಎಲೆಗಳ ಅಡಿಯಲ್ಲಿ ಕೀಟ ಅಥವಾ ಶಿಲೀಂಧ್ರ ರೋಗ ಲಕ್ಷಣಗಳನ್ನು ಗಮನಿಸಿ.', 'ಪ್ರಾರಂಭಿಕ ಹಂತದಲ್ಲಿ ಸಾವಯವ ಬೇವಿನ ಎಣ್ಣೆ (5 ಮಿ.ಲೀ/ಲೀ) ಸಿಂಪಡಿಸಿ.']
      : ['Ensure proper field drainage and adequate plant spacing for canopy aeration.', 'Scout the undersides of leaves and stem nodes twice weekly for pest thresholds.', 'For initial pest defense, apply cold-pressed neem oil (3-5 ml per liter of water).'],
    whatToAvoid: isHi
      ? ['बिना सिफारिश के कीटनाशकों का अत्यधिक छिड़काव न करें।', 'दोपहर की तेज धूप में छिड़काव से बचें।']
      : isKn
      ? ['ಅತಿಯಾಗಿ ರಸಾಯನಿಕ ಕ್ರಿಮಿನಾಶಕಗಳನ್ನು ಅನಗತ್ಯವಾಗಿ ಬಳಸಬೇಡಿ.', 'ಮಧ್ಯಾಹ್ನದ ಬಿರುಬಿಸಿಲಿನಲ್ಲಿ ಸಿಂಪಡಣೆ ಮಾಡಬೇಡಿ.']
      : ['Avoid prophylactic chemical spraying without confirming pest thresholds.', 'Do not apply foliar sprays during peak mid-day heat.'],
    prevention: isHi
      ? ['फसल चक्र अपनाएं और प्रतिरोधी किस्मों के बीज का ही उपयोग करें।']
      : isKn
      ? ['ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ ಮತ್ತು ರೋಗ ನಿರೋಧಕ ಬೀಜಗಳನ್ನು ಬಳಸಿ.']
      : ['Practice regular crop rotation with legumes and select certified disease-free seeds.'],
    importantWarning: isHi
      ? 'किसी भी रासायनिक दवा के प्रयोग से पहले स्थानीय कृषि अधिकारी या नजदीकी कृषि विज्ञान केंद्र (KVK) से परामर्श अवश्य लें।'
      : isKn
      ? 'ಯಾವುದೇ ರಸಾಯನಿಕ ಬಳಸುವ ಮುನ್ನ ಕೃಷಿ ಇಲಾಖೆ ಅಥವಾ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರದ (KVK) ಸಲಹೆ ಪಡೆಯಿರಿ.'
      : 'Always consult your local Agriculture Extension Officer or Krishi Vigyan Kendra (KVK) before chemical applications.',
    additionalInfo: isHi
      ? 'मिट्टी की जांच हर दो वर्ष में अवश्य करवाएं ताकि सही खाद की मात्रा तय की जा सके।'
      : isKn
      ? 'ಎರಡು ವರ್ಷಕ್ಕೊಮ್ಮೆ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ ಶಿಫಾರಸು ಮಾಡಿದಷ್ಟೇ ಗೊಬ್ಬರ ನೀಡಿ.'
      : 'Conduct a soil nutrient analysis every two cropping cycles to avoid nutrient imbalances.',
    detectedIntent,
    isOfflineFallback: true,
  };
}

// 1. General Agriculture Chat with Deep Intent Analysis & Dynamic Grounding
export async function getAgricultureChatAdvice(params: {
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
}): Promise<AgricultureAdviceResponse> {
  const { prompt, history = [], language = 'en', location, weatherContext, cropContext, cropStage, currentProblem, weatherData, imageBase64, mimeType } = params;

  // 1. Analyze user intent & extract entities
  const queryAnalysis = detectAgriculturalIntent(prompt, cropContext, location, currentProblem);
  const activeCropName = queryAnalysis.detectedCropName || cropContext;
  const activeCropId = queryAnalysis.detectedCropId;
  const detectedIntent = queryAnalysis.detectedIntent;

  // Retrieve plant record if available
  const plantRecord = activeCropId
    ? PLANT_DATABASE.find((p) => p.id === activeCropId)
    : activeCropName
    ? PLANT_DATABASE.find((p) => p.commonName.toLowerCase() === activeCropName.toLowerCase())
    : null;

  let locationStr = '';
  if (location && (location.placeName || location.district || location.state)) {
    locationStr = `User Location: ${[location.placeName, location.district, location.state].filter(Boolean).join(', ')}. `;
  }

  const languageInstruction = getLanguageInstruction(language);

  // Grounding block from verified database
  let databaseGrounding = '';
  if (plantRecord) {
    databaseGrounding = `
VERIFIED AGRONOMIC DATABASE RECORD FOR ${plantRecord.commonName} (${plantRecord.scientificName}):
- Family & Category: ${plantRecord.family}, ${plantRecord.category} (${plantRecord.cropType})
- Soil & pH: ${plantRecord.soil} (Optimal pH: ${plantRecord.preferredPh})
- Climate & Temperature: ${plantRecord.climate}, Temp: ${plantRecord.temperature}, Rain: ${plantRecord.rainfall}
- Sowing & Spacing: ${plantRecord.sowingInformation}
- Harvesting & Duration: ${plantRecord.harvestingInformation} (Lifecycle: ${plantRecord.growthDuration})
- Nutrient & Fertilizer: ${plantRecord.nutrientRequirements}
- Common Diseases: ${plantRecord.commonDiseases.map((d) => `${d.name} (${d.scientificPathogen || 'Pathogen'})`).join(', ')}
- Common Pests: ${plantRecord.commonPests.join(', ')}
- Prevention & IPM: ${plantRecord.prevention.join('; ')}
- Farmer Field Tips: ${plantRecord.farmerTips.join('; ')}
`;
  }

  if (detectedIntent === 'government_schemes') {
    const relevantSchemes = schemesService.getAllSchemes({
      state: location?.state,
      crop: activeCropName || undefined,
      onlyActive: true,
    }).slice(0, 5);

    databaseGrounding += `
VERIFIED OFFICIAL GOVERNMENT SCHEMES REGISTRY DATA:
${relevantSchemes
  .map(
    (s) => `
- Scheme: ${s.schemeName} (${s.officialShortName})
  Department: ${s.department} (${s.level.toUpperCase()} LEVEL)
  Coverage: ${s.statesCovered.join(', ')}
  Target Crops: ${s.targetCrops.join(', ')}
  Benefits: ${s.benefits}
  Eligibility: ${s.eligibilityCriteria.join('; ')}
  Documents Required: ${s.documentsRequired.join('; ')}
  Application: ${s.applicationProcess.mode} via ${s.applicationProcess.portalName || s.applicationProcess.offlineSubmissionLocation} (${s.officialSourceUrl})
  Helpline: ${s.helplineNumber}
`,
  )
  .join('\n')}

CRITICAL GOVERNMENT SCHEME INSTRUCTION:
- Answer the farmer using ONLY the verified facts from the schemes above.
- NEVER invent or guess deadlines, subsidies, or unverified cash handouts.
- State: "You may be eligible based on published criteria. Please verify official requirements before applying."
`;
  }

  // System instruction
  const fullSystemInstruction = `${BASE_AGRICULTURE_SYSTEM_PROMPT}
${languageInstruction}

IMPORTANT CONVERSATION GROUNDING RULES:
1. Ground your advice in the farmer's question, detected intent (${detectedIntent}), attached image (if provided), and verified agronomic facts.
2. If the user provided an image, examine visual leaf/plant/pest/fruit symptoms carefully to identify the crop and the disease/pest/deficiency.
3. If the user asked a question about a specific crop (${activeCropName || 'General'}), focus strictly on that crop.
4. Structure farming advice clearly: Problem/Direct Answer, Cause (if applicable), What to do (actionable steps), How to prevent, Mistakes to avoid, and Statutory Safety Warnings.
5. If the user asked about weather, use the provided weather data (${weatherContext || 'Current area weather'}) and interpret it agriculturally.
6. Strictly output valid JSON matching this schema:
{
  "directAnswer": "Direct, clear, practical answer (2-4 sentences)",
  "whyHappening": "Why this may be happening (pathogen, nutrient, climate, soil cause)",
  "whatToDo": ["Actionable step 1", "Actionable step 2", "Actionable step 3"],
  "whatToAvoid": ["Mistake to avoid 1", "Mistake to avoid 2"],
  "prevention": ["How to prevent step 1", "How to prevent step 2"],
  "importantWarning": "Safety warning, label verification reminder, or weather/chemical note",
  "additionalInfo": "Brief helpful context (seasonality, soil note, variety, or economic tip)"
}`;

  const promptContents: any[] = [];

  // Add recent history
  const recentHistory = history.slice(-6);
  for (const turn of recentHistory) {
    promptContents.push({
      role: turn.role === 'user' ? 'user' : 'model',
      parts: [{ text: turn.text }],
    });
  }

  const userParts: any[] = [];
  if (imageBase64) {
    userParts.push({
      inlineData: {
        data: imageBase64.replace(/^data:[^;]+;base64,/, ''),
        mimeType: mimeType || 'image/jpeg',
      },
    });
  }

  const userQueryParts = [
    locationStr ? `${locationStr}\n` : '',
    weatherContext ? `Current Weather Context: ${weatherContext}\n` : '',
    activeCropName ? `Active Crop Focus: ${activeCropName} ${cropStage ? `(Stage: ${cropStage})` : ''}\n` : '',
    databaseGrounding ? `${databaseGrounding}\n` : '',
    imageBase64 ? 'Attached: Farmer plant/crop photo\n' : '',
    `Farmer's Question: ${prompt}`,
  ].filter(Boolean).join('');

  userParts.push({ text: userQueryParts });

  promptContents.push({
    role: 'user',
    parts: userParts,
  });

  let responseText: string;
  try {
    responseText = await generateWithRetry(promptContents, {
      systemInstruction: fullSystemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.4,
    });
  } catch (error) {
    console.warn('Gemini API unavailable or quota reached, activating dynamic agronomic intelligence engine:', error);
    return generateDynamicAgronomyResponse({
      prompt,
      detectedCropId: activeCropId,
      detectedCropName: activeCropName,
      detectedIntent,
      language,
      location,
      weatherContext,
      weatherData,
    });
  }

  try {
    const cleaned = responseText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
    const parsed = JSON.parse(cleaned);
    return {
      directAnswer: parsed.directAnswer || 'Here is the agricultural guidance for your question.',
      whyHappening: parsed.whyHappening || undefined,
      whatToDo: Array.isArray(parsed.whatToDo) ? parsed.whatToDo : [],
      whatToAvoid: Array.isArray(parsed.whatToAvoid) ? parsed.whatToAvoid : [],
      prevention: Array.isArray(parsed.prevention) ? parsed.prevention : [],
      importantWarning: parsed.importantWarning || 'Always verify with local agricultural extension officers before applying chemical treatments.',
      additionalInfo: parsed.additionalInfo || '',
      detectedCrop: activeCropName || undefined,
      detectedIntent,
      scientificName: plantRecord?.scientificName || undefined,
    };
  } catch {
    return generateDynamicAgronomyResponse({
      prompt,
      detectedCropId: activeCropId,
      detectedCropName: activeCropName,
      detectedIntent,
      language,
      location,
      weatherContext,
      weatherData,
    });
  }
}

// 1b. Real-Time Low-Latency Streaming Agriculture Chat Advice
export async function streamAgricultureChatAdvice(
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
): Promise<AgricultureAdviceResponse> {
  const { prompt, history = [], language = 'en', location, weatherContext, cropContext, cropStage, currentProblem, weatherData, imageBase64, mimeType } = params;

  const queryAnalysis = detectAgriculturalIntent(prompt, cropContext, location, currentProblem);
  const activeCropName = queryAnalysis.detectedCropName || cropContext;
  const activeCropId = queryAnalysis.detectedCropId;
  const detectedIntent = queryAnalysis.detectedIntent;

  const plantRecord = activeCropId
    ? PLANT_DATABASE.find((p) => p.id === activeCropId)
    : activeCropName
    ? PLANT_DATABASE.find((p) => p.commonName.toLowerCase() === activeCropName.toLowerCase())
    : null;

  let locationStr = '';
  if (location && (location.placeName || location.district || location.state)) {
    locationStr = `User Location: ${[location.placeName, location.district, location.state].filter(Boolean).join(', ')}. `;
  }

  const languageInstruction = getLanguageInstruction(language);

  let databaseGrounding = '';
  if (plantRecord) {
    databaseGrounding = `
VERIFIED AGRONOMIC DATABASE RECORD FOR ${plantRecord.commonName} (${plantRecord.scientificName}):
- Soil & Climate: ${plantRecord.soil}, Temp: ${plantRecord.temperature}
- Sowing & Harvesting: ${plantRecord.sowingInformation} | ${plantRecord.harvestingInformation}
- Fertilizers: ${plantRecord.nutrientRequirements}
- Diseases & IPM: ${plantRecord.commonDiseases.map((d) => d.name).join(', ')} | ${plantRecord.prevention.join('; ')}
`;
  }

  const streamSystemInstruction = `${BASE_AGRICULTURE_SYSTEM_PROMPT}
${languageInstruction}

IMPORTANT RESPONSE FORMAT & SPEED RULES:
1. Provide a direct, concise, practical agricultural answer.
2. Structure your response clearly using the following section headers:
🌾 Direct Answer:
[2-4 practical, direct sentences]

🔍 Agronomic Cause & Analysis:
[Why this happens - biological, climate, or nutrient cause]

✅ Recommended Action & Treatment:
• Step 1
• Step 2
• Step 3

❌ Mistakes to Avoid:
• Key mistake to avoid

⚠️ Safety Precaution:
[Statutory safety warning, product label verification reminder, or weather precaution]

3. Keep answers concise, highly accurate, and directly helpful for farmers.
4. Do NOT invent fake chemical dosages or non-existent pesticide names.`;

  const promptContents: any[] = [];
  const recentHistory = history.slice(-4);
  for (const turn of recentHistory) {
    promptContents.push({
      role: turn.role === 'user' ? 'user' : 'model',
      parts: [{ text: turn.text }],
    });
  }

  const userParts: any[] = [];
  if (imageBase64) {
    userParts.push({
      inlineData: {
        data: imageBase64.replace(/^data:[^;]+;base64,/, ''),
        mimeType: mimeType || 'image/jpeg',
      },
    });
  }

  const userQueryParts = [
    locationStr ? `${locationStr}\n` : '',
    weatherContext ? `Current Weather Context: ${weatherContext}\n` : '',
    activeCropName ? `Active Crop Focus: ${activeCropName} ${cropStage ? `(Stage: ${cropStage})` : ''}\n` : '',
    databaseGrounding ? `${databaseGrounding}\n` : '',
    imageBase64 ? 'Attached: Farmer plant/crop photo\n' : '',
    `Farmer's Question: ${prompt}`,
  ].filter(Boolean).join('');

  userParts.push({ text: userQueryParts });

  promptContents.push({
    role: 'user',
    parts: userParts,
  });

  const ai = getGeminiClient();
  const models = ['gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest'];

  let fullText = '';
  let streamSucceeded = false;

  for (const model of models) {
    try {
      const responseStream = await ai.models.generateContentStream({
        model,
        contents: promptContents,
        config: {
          systemInstruction: streamSystemInstruction,
          temperature: 0.4,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      for await (const chunk of responseStream) {
        const textChunk = chunk.text;
        if (textChunk) {
          fullText += textChunk;
          onChunk(textChunk);
        }
      }

      if (fullText.trim().length > 0) {
        streamSucceeded = true;
        break;
      }
    } catch (err) {
      console.warn(`Streaming attempt failed on model ${model}:`, err);
    }
  }

  if (!streamSucceeded || !fullText.trim()) {
    const fallback = generateDynamicAgronomyResponse({
      prompt,
      detectedCropId: activeCropId,
      detectedCropName: activeCropName,
      detectedIntent,
      language,
      location,
      weatherContext,
      weatherData,
    });

    const fallbackFormatted = `🌾 Direct Answer:\n${fallback.directAnswer}\n\n` +
      (fallback.whyHappening ? `🔍 Agronomic Cause & Analysis:\n${fallback.whyHappening}\n\n` : '') +
      `✅ Recommended Action & Treatment:\n${fallback.whatToDo.map(s => `• ${s}`).join('\n')}\n\n` +
      `❌ Mistakes to Avoid:\n${fallback.whatToAvoid.map(s => `• ${s}`).join('\n')}\n\n` +
      `⚠️ Safety Precaution:\n${fallback.importantWarning}`;

    onChunk(fallbackFormatted);
    return fallback;
  }

  return parseStreamedTextToAdvice(fullText, activeCropName, detectedIntent, plantRecord?.scientificName);
}

function parseStreamedTextToAdvice(
  fullText: string,
  detectedCrop?: string,
  detectedIntent?: string,
  scientificName?: string,
): AgricultureAdviceResponse {
  const directAnswerMatch = fullText.match(/🌾 Direct Answer:\s*([\s\S]*?)(?=\n\n🔍|\n\n✅|\n\n❌|\n\n⚠️|$)/i);
  const causeMatch = fullText.match(/🔍 Agronomic Cause & Analysis:\s*([\s\S]*?)(?=\n\n✅|\n\n❌|\n\n⚠️|$)/i);
  const actionMatch = fullText.match(/✅ Recommended Action & Treatment:\s*([\s\S]*?)(?=\n\n❌|\n\n⚠️|$)/i);
  const avoidMatch = fullText.match(/❌ Mistakes to Avoid:\s*([\s\S]*?)(?=\n\n⚠️|$)/i);
  const warningMatch = fullText.match(/⚠️ Safety Precaution:\s*([\s\S]*?)$/i);

  const parseList = (textMatch?: RegExpMatchArray | null): string[] => {
    if (!textMatch || !textMatch[1]) return [];
    return textMatch[1]
      .split('\n')
      .map((line) => line.replace(/^[•\-\*\d\.\s]+/, '').trim())
      .filter((line) => line.length > 0);
  };

  const directAnswer = directAnswerMatch?.[1]?.trim() || fullText.split('\n\n')[0] || fullText;
  const whyHappening = causeMatch?.[1]?.trim() || undefined;
  const whatToDo = parseList(actionMatch);
  const whatToAvoid = parseList(avoidMatch);
  const importantWarning = warningMatch?.[1]?.trim() || 'Always verify product labels and consult your local agricultural extension service before applying chemical treatments.';

  return {
    directAnswer,
    whyHappening,
    whatToDo,
    whatToAvoid,
    prevention: [],
    importantWarning,
    additionalInfo: '',
    detectedCrop,
    detectedIntent,
    scientificName,
  };
}

// Server-side crop info cache (in-memory)
const serverCropCache = new Map<string, { data: StructuredCropInfo; timestamp: number }>();
const CROP_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// 2. Structured Crop & Plant Information
export async function getStructuredCropInfo(
  cropName: string,
  category?: string,
  location?: string,
  language?: string,
): Promise<StructuredCropInfo> {
  const normalizedCrop = cropName.toLowerCase().trim();
  const cacheKey = `${normalizedCrop}:${language || 'en'}:${location || 'default'}`;

  // 1. Return from in-memory server cache if fresh (< 24h)
  const cached = serverCropCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CROP_CACHE_TTL_MS) {
    return cached.data;
  }

  // 2. Fast check in local ICAR plant database
  const searchRes = searchPlantDatabase(cropName, { maxResults: 1 });
  const matchedPlant = searchRes.bestMatch?.plant;

  // If we have a confident local match and no custom location override is needed, construct immediately (<5ms)
  const buildLocalCropInfo = (plant: typeof matchedPlant): StructuredCropInfo | null => {
    if (!plant) return null;
    return {
      name: plant.commonName,
      category: plant.category,
      scientificName: plant.scientificName,
      season: plant.season,
      climate: plant.climate || 'Tropical / Sub-tropical with adequate sunlight',
      soil: plant.soil || plant.soilRequirements || 'Well-drained fertile loam rich in organic matter',
      temperature: plant.temperature || plant.temperatureRange || '20°C - 35°C',
      waterRequirement: plant.waterRequirements || 'Moderate',
      sowingTime: plant.sowingInformation || 'According to regional seasonal calendar',
      harvestingTime: plant.harvestingInformation || 'At physiological maturity',
      fertilizer: plant.nutrientRequirements || 'Balanced NPK as per local Soil Health Card guidelines + organic compost',
      irrigation: plant.waterRequirements || 'Critical growth stage irrigation (flowering & pod/fruit development)',
      commonDiseases: (plant.commonDiseases || []).map((d) => d.name),
      commonPests: plant.commonPests || [],
      prevention: plant.prevention || ['Use certified disease-free seeds', 'Maintain field hygiene and proper crop spacing'],
      basicCare: plant.farmerTips || ['Monitor soil moisture regularly', 'Adopt integrated nutrient & pest management'],
      additionalNotes: `ICAR & SAU agronomic profile for ${plant.commonName} (${plant.scientificName}).`,
    };
  };

  const localInfo = buildLocalCropInfo(matchedPlant);

  // If local match is high confidence and no specific regional override, return immediately
  if (localInfo && (!location || location === 'default') && (!language || language === 'en')) {
    serverCropCache.set(cacheKey, { data: localInfo, timestamp: Date.now() });
    return localInfo;
  }

  const langInstruction = getLanguageInstruction(language);
  const systemInstruction = `${BASE_AGRICULTURE_SYSTEM_PROMPT}
${langInstruction}
Provide concise, structured agronomic data for the requested crop.
Strictly output a valid JSON object matching this schema:
{
  "name": "${cropName}",
  "category": "Cereals | Pulses | Vegetables | Fruits | Oilseeds | Spices | Cash Crop | Flowers | Medicinal",
  "scientificName": "Botanical name",
  "season": "Kharif / Rabi / Zaid / Perennial",
  "climate": "Optimal climate description",
  "soil": "Soil type, pH, drainage requirement",
  "temperature": "Optimal temperature range",
  "waterRequirement": "Water need details",
  "sowingTime": "Recommended sowing/planting timing",
  "harvestingTime": "Harvest timing and days to maturity",
  "fertilizer": "NPK or organic manure recommendation",
  "irrigation": "Irrigation frequency and critical stages",
  "commonDiseases": ["Disease 1", "Disease 2"],
  "commonPests": ["Pest 1", "Pest 2"],
  "prevention": ["Prevention tip 1", "Prevention tip 2"],
  "basicCare": ["Field care guideline 1", "Field care guideline 2"],
  "additionalNotes": "Practical post-harvest, storage, or intercropping note"
}`;

  const userPrompt = `Generate agronomic profile for crop: "${cropName}"${category ? ` (Category: ${category})` : ''}${location ? ` for region: ${location}` : ''}. Keep responses concise and factual.`;

  let parsed: any = {};
  try {
    // Enforce strict 3500ms timeout on Gemini call
    const geminiPromise = generateWithRetry(userPrompt, {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.2,
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API timeout exceeded 3500ms')), 3500)
    );

    const responseText = await Promise.race([geminiPromise, timeoutPromise]);
    const cleaned = responseText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
    parsed = JSON.parse(cleaned);
  } catch (error) {
    console.warn(`Gemini crop-info for "${cropName}" timed out or errored, using local ICAR database fallback:`, error);
    if (localInfo) {
      serverCropCache.set(cacheKey, { data: localInfo, timestamp: Date.now() });
      return localInfo;
    }
    parsed = {
      name: cropName,
      category: category || 'Agricultural Crop',
      scientificName: `${cropName} botanical variety`,
      season: 'Regional season dependent (Kharif / Rabi)',
      climate: 'Tropical / Sub-tropical with adequate sunlight',
      soil: 'Fertile, well-drained loamy soil rich in organic matter',
      temperature: '20°C - 32°C',
      waterRequirement: 'Moderate; avoid water stagnation',
      sowingTime: 'Align with local monsoon or irrigation calendar',
      harvestingTime: 'Based on physiological crop maturity',
      fertilizer: 'Balanced NPK as per local Soil Health Card guidelines + organic compost',
      irrigation: 'Critical at flowering, vegetative growth, and reproductive stages',
      commonDiseases: ['Foliar fungal leaf spots', 'Collar rot / damping off'],
      commonPests: ['Sucking pests (Aphids / Whiteflies)', 'Borers / Caterpillars'],
      prevention: ['Use certified disease-free seeds', 'Maintain recommended plant spacing for ventilation', 'Crop rotation'],
      basicCare: ['Timely weeding in early stages', 'Soil moisture monitoring', 'Balanced fertilization'],
      additionalNotes: 'Always consult your nearest Krishi Vigyan Kendra (KVK) for district-specific advisories.',
    };
  }

  const finalResult: StructuredCropInfo = {
    name: parsed.name || cropName,
    category: parsed.category || category || 'Crop',
    scientificName: parsed.scientificName || 'Botanical classification pending',
    season: parsed.season || 'Regional season dependent',
    climate: parsed.climate || 'Tropical / Sub-tropical',
    soil: parsed.soil || 'Well-drained fertile loam',
    temperature: parsed.temperature || '20°C - 32°C',
    waterRequirement: parsed.waterRequirement || 'Moderate',
    sowingTime: parsed.sowingTime || 'Season start',
    harvestingTime: parsed.harvestingTime || 'Maturity dependent',
    fertilizer: parsed.fertilizer || 'Balanced NPK as per soil test recommendation',
    irrigation: parsed.irrigation || 'Critical growth stage irrigation',
    commonDiseases: Array.isArray(parsed.commonDiseases) ? parsed.commonDiseases : [],
    commonPests: Array.isArray(parsed.commonPests) ? parsed.commonPests : [],
    prevention: Array.isArray(parsed.prevention) ? parsed.prevention : [],
    basicCare: Array.isArray(parsed.basicCare) ? parsed.basicCare : [],
    additionalNotes: parsed.additionalNotes || 'Always perform a local soil test for precise fertilizer requirements.',
  };

  serverCropCache.set(cacheKey, { data: finalResult, timestamp: Date.now() });
  return finalResult;
}

// 3. Plant Disease Diagnosis (Multimodal or Text Symptoms)
export async function diagnosePlantDisease(params: {
  imageBase64?: string;
  mimeType?: string;
  cropName?: string;
  symptoms?: string;
  location?: string;
  language?: string;
}): Promise<PlantDiagnosisResponse> {
  const { imageBase64, mimeType = 'image/jpeg', cropName, symptoms, location, language } = params;
  const langInstruction = getLanguageInstruction(language);

  const systemInstruction = `${BASE_AGRICULTURE_SYSTEM_PROMPT}
${langInstruction}
You are an expert plant pathologist and agricultural diagnostic specialist.
Inspect the leaf/plant image or described symptoms carefully.
IMPORTANT SAFETY DIRECTIVE:
1. Do NOT claim 100% certainty from a photograph or brief description alone.
2. Label confidence strictly as "likely", "possible", or "uncertain".
3. Provide symptoms, potential causes (fungal, bacterial, viral, nutrient deficiency, pest damage).
4. Provide immediate non-chemical cultural remedies and safe preventive measures.
5. For any chemical recommendations, state the active compound class generally, and mandate checking local approved lists and physical labels.

Strictly respond in JSON:
{
  "plantName": "Identified or provided plant name",
  "likelyCondition": "Most probable disease or deficiency",
  "confidenceStatus": "likely" | "possible" | "uncertain",
  "symptoms": ["Symptom 1", "Symptom 2"],
  "causes": ["Fungal pathogen or environmental factor"],
  "preventiveMeasures": ["Crop rotation", "Proper spacing", "Sanitation"],
  "treatmentSteps": ["Immediate action 1", "Follow-up action 2"],
  "safetyPrecautions": "Protective gear and label guidance instructions",
  "disclaimer": "Clear statement that image analysis is advisory and physical testing confirms diagnosis."
}`;

  const promptText = `Please analyze this agricultural specimen.
Crop context: ${cropName || 'Not specified'}.
Observed symptoms: ${symptoms || 'Visual inspection from image'}.
Location: ${location || 'India'}.
Provide diagnosis, certainty level, and farmer-safe management steps.`;

  let contents: any;

  if (imageBase64) {
    const base64Data = imageBase64.replace(/^data:[a-z/]+;base64,/, '');
    contents = [
      {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      },
      { text: promptText },
    ];
  } else {
    contents = promptText;
  }

  const responseText = await generateWithRetry(contents, {
    systemInstruction,
    responseMimeType: 'application/json',
    temperature: 0.2,
  });

  const cleaned = responseText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
  const parsed = JSON.parse(cleaned);

  return {
    plantName: parsed.plantName || cropName || 'Inspected crop',
    likelyCondition: parsed.likelyCondition || 'Suspected foliage stress',
    confidenceStatus: ['likely', 'possible', 'uncertain'].includes(parsed.confidenceStatus)
      ? parsed.confidenceStatus
      : 'possible',
    symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms : ['Leaf discoloration or spotting'],
    causes: Array.isArray(parsed.causes) ? parsed.causes : ['Pathogen or environmental stress'],
    preventiveMeasures: Array.isArray(parsed.preventiveMeasures) ? parsed.preventiveMeasures : ['Improve air circulation', 'Remove infected leaves'],
    treatmentSteps: Array.isArray(parsed.treatmentSteps) ? parsed.treatmentSteps : ['Isolate affected plants', 'Avoid overhead watering'],
    safetyPrecautions: parsed.safetyPrecautions || 'Wear protective gloves and always follow manufacturer safety data sheets.',
    disclaimer: parsed.disclaimer || 'Advisory estimation based on visual traits. For confirmed diagnosis, consult your district Krishi Vigyan Kendra.',
  };
}

// 3.5 PRIMARY CROP LENS BOTANICAL & PATHOLOGY VISION ENGINE
export async function analyzeCropLens(params: {
  images: CropLensInputImage[];
  mode?: 'identification' | 'disease' | 'comprehensive';
  voiceQuestion?: string;
  location?: { state?: string; district?: string; placeName?: string };
  selectedCropContext?: string;
  currentSeason?: string;
  language?: string;
  scanId?: string;
}): Promise<CropLensAnalysisResponse> {
  const {
    images = [],
    mode = 'comprehensive',
    voiceQuestion,
    location,
    selectedCropContext,
    currentSeason,
    language = 'en',
    scanId = `scan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  } = params;

  if (!images || images.length === 0 || !images.some((img) => img.data && img.data.trim().length > 0)) {
    throw new Error('No valid image provided for visual analysis. Please upload or capture a crop photo.');
  }

  const langInstruction = getLanguageInstruction(language);

  const systemInstruction = `You are KRISHI RAKSHAK Crop Lens, an agricultural AI image-analysis specialist.

Analyze ONLY the CURRENTLY PROVIDED IMAGE. Every scan is independent. Never copy, remember, or reuse a previous diagnosis.

First determine whether the image contains a plant, crop, tree, flower, fruit, vegetable, leaf, stem, or agricultural specimen.
- If unusable/blurry: set status to "unusable_image".
- If non-plant (human, vehicle, screen, object): set status to "non_plant".

Identify:
1. Plant/crop common name, scientific name, category
2. Disease/condition name, pathogen/cause, severity, confidence
3. Visible symptoms list
4. Recommended treatment (immediate action)
5. Organic alternative options
6. Long-term prevention methods
7. Concise farmer explanation (2 sentences)

${langInstruction}

Respond strictly in valid JSON matching this schema:
{
  "status": "identified" | "partially_identified" | "unusable_image" | "non_plant" | "multiple_plants" | "unidentified",
  "imageQuality": {
    "acceptable": true,
    "issues": [],
    "recommendation": "Brief guidance if image is unclear"
  },
  "plant": {
    "commonName": "English common name or 'Unidentified Plant'",
    "scientificName": "Latin binomial (e.g. Solanum lycopersicum)",
    "family": "Botanical family",
    "genus": "Botanical genus",
    "species": "Specific epithet",
    "category": "Cereal" | "Pulse" | "Vegetable" | "Fruit Tree" | "Spice" | "Plantation Crop" | "Medicinal Plant" | "Agricultural Plant"
  },
  "confidence": {
    "level": "very_high" | "high" | "moderate" | "low" | "unidentified",
    "scoreText": "e.g. High (~85%)",
    "justification": "Visual morphological justification"
  },
  "visualEvidence": [
    { "feature": "Leaf morphology", "observation": "Observed shape and venation" }
  ],
  "candidateComparison": [],
  "disease": {
    "hasIssue": true,
    "issueType": "healthy" | "fungal" | "bacterial" | "viral" | "nematode" | "pest_damage" | "nutrient_deficiency" | "abiotic_stress" | "physical_damage" | "uncertain",
    "conditionName": "Specific disease or condition name (e.g. Early Blight, Healthy)",
    "pathogenOrCause": "Pathogen species or cause",
    "affectedPart": "Leaf / Stem / Fruit",
    "severity": "none" | "mild" | "moderate" | "severe",
    "confidenceStatus": "high",
    "symptoms": ["Visible symptom 1", "Visible symptom 2"],
    "alternativeCauses": [],
    "immediateAction": ["Recommended treatment step 1", "Recommended treatment step 2"],
    "preventiveMeasures": ["Prevention method 1", "Organic treatment alternative"],
    "safetyWarning": "Follow product labels and local KVK guidelines."
  },
  "cultivationGuide": {
    "suitableClimate": "Optimal climate",
    "temperatureRange": "20°C - 32°C",
    "soilRequirements": "Well-drained soil",
    "waterRequirements": "Regular irrigation",
    "sowingInformation": "Sowing depth and spacing",
    "fertilizerRequirements": "Balanced NPK application",
    "irrigationGuidance": "Critical growth stages",
    "prevention": ["Prevention practice"]
  },
  "nextImageRecommendation": "Optional photo recommendation",
  "userFacingExplanation": "Concise 2-sentence summary for the farmer.",
  "disclaimer": "Advisory visual inspection. Consult local KVK or agriculture officer for lab confirmation."
}`;

  const promptText = `Analyze ONLY this currently provided image for KRISHI RAKSHAK Crop Lens.
Scan ID: ${scanId}
Analysis Mode: ${mode} (Priority: ${mode === 'disease' ? 'Evaluate health/disease problem after identifying plant' : 'Botanical plant identification'}).
${voiceQuestion ? `Farmer's spoken question: "${voiceQuestion}"` : ''}
${location?.state ? `Regional Indian Context: State: ${location.state}, District: ${location.district || 'Regional'}, Place: ${location.placeName || 'Field'}` : 'Region: India'}
${selectedCropContext ? `User Crop Context (Hint only; verify visually from image): ${selectedCropContext}` : ''}
${currentSeason ? `Agricultural Season: ${currentSeason}` : ''}
Number of provided images: ${images.length}
First check image quality, verify plant presence, identify the plant scientifically from the image pixels, provide morphological evidence, rank candidates, evaluate disease or nutrient symptoms, and return valid JSON.`;

  const contentsParts: any[] = [];

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    if (img.data) {
      const cleanData = img.data.replace(/^data:[a-z/]+;base64,/, '');
      contentsParts.push({
        inlineData: {
          mimeType: img.mimeType || 'image/jpeg',
          data: cleanData,
        },
      });
      contentsParts.push({
        text: `[Image ${i + 1} Perspective/Tag: ${img.tag || 'general view'}]`,
      });
    }
  }

  contentsParts.push({ text: promptText });

  console.info(`[CropLens Server] [Scan: ${scanId}] Calling Gemini Vision API with ${images.length} image(s)...`);

  const responseText = await generateWithRetry(
    contentsParts,
    {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.1, // High precision, zero hallucination
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  );

  const cleaned = responseText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
  let parsed: any;
  try {
    parsed = JSON.parse(cleaned);
  } catch (parseError: any) {
    console.error(`[CropLens Server] [Scan: ${scanId}] JSON Parse failed:`, parseError, 'Raw text:', responseText.slice(0, 200));
    throw new Error('Failed to parse visual analysis response from AI vision service.');
  }

  console.info(
    `[CropLens Server] [Scan: ${scanId}] Vision response parsed successfully | Status: ${parsed.status} | Common Name: "${parsed.plant?.commonName || 'N/A'}" | Scientific: "${parsed.plant?.scientificName || 'N/A'}"`
  );

  let matchedCropId: string | undefined = undefined;
  const isIdentifiedPlant =
    (parsed.status === 'identified' || parsed.status === 'partially_identified') &&
    parsed.plant &&
    parsed.plant.commonName !== 'Unidentified Plant' &&
    parsed.plant.commonName !== 'Unidentified' &&
    parsed.plant.scientificName !== 'Unidentified' &&
    parsed.plant.scientificName !== 'Plantae sp.';

  if (isIdentifiedPlant) {
    try {
      const sci = (parsed.plant.scientificName || '').toLowerCase().trim();
      const com = (parsed.plant.commonName || '').toLowerCase().trim();

      if (parsed.databaseCropId && PLANT_DATABASE.some((p) => p.id === parsed.databaseCropId)) {
        matchedCropId = parsed.databaseCropId;
      }

      if (!matchedCropId && sci && sci !== 'taxon undetermined') {
        const searchRes = searchPlantDatabase(sci, { maxResults: 1 });
        if (searchRes?.bestMatch?.plant?.id && searchRes.bestMatch.confidence > 0.6) {
          matchedCropId = searchRes.bestMatch.plant.id;
        }
      }

      if (!matchedCropId && com) {
        const comRes = searchPlantDatabase(com, { maxResults: 1 });
        if (comRes?.bestMatch?.plant?.id && comRes.bestMatch.confidence > 0.6) {
          matchedCropId = comRes.bestMatch.plant.id;
        }
      }
    } catch (e) {
      console.warn(`[CropLens Server] [Scan: ${scanId}] Plant DB match lookup:`, e);
    }
  }

  // Enforce standardized user-facing copy for non-plant and unusable images
  const NON_PLANT_LOCALIZED_MAP: Record<string, string> = {
    en: 'Please send the crop image.',
    hi: 'कृपया फसल की तस्वीर भेजें।',
    kn: 'ದಯವಿಟ್ಟು ಬೆಳೆಯ ಚಿತ್ರವನ್ನು ಕಳುಹಿಸಿ.',
    bn: 'অনুগ্রহ করে ফসলের ছবি পাঠান।',
    te: 'దయచేసి పంట చిత್ರಾన్ని పంపండి.',
    ta: 'தயவுசெய்து பயிரின் புகைப்படத்தை அனுப்பவும்.',
    mr: 'कृपया पिकाचा फोटो पाठवा.',
    gu: 'કૃપા કરીને પાકનો ફોટો મોકલો.',
    ml: 'ദയവായി വിളയുടെ ചിത്രം അയക്കുക.',
    or: 'ଦୟାକରି ଫସଲର ଫଟୋ ପଠାନ୍ତୁ।',
    pa: 'ਕਿਰਪਾ ਕਰਕੇ ਫਸਲ ਦੀ ਤਸਵੀਰ ਭੇਜੋ।',
    as: 'অনুগ্ৰহ কৰি শস্যৰ ছবি পঠিয়াওক।',
    mai: "कृपा क' क' फसलक चित्र पठाउ।",
    sa: 'कृपया सस्यस्य चित्रं प्रेषयतु।',
    kok: 'उपकार करून पिकाची तसवीर धाडा।',
    ne: 'कृपया बालीको तस्बिर पठाउनुहोस्।',
    sd: 'مهرباني ڪري فصل جي تصوير موڪليو.',
    doi: 'कृपा करियै फसल दी फोटो भेजो।',
    mni: 'চানবীদুনা পাম্বীগী ফোতো থারকউ।',
    brx: 'अननानै फसलनि सावगारि हर।',
    sat: 'ᱫᱟᱭᱟ ᱠᱟᱛᱮ ᱪᱟᱥ ᱨᱮᱱᱟᱜ ᱪᱤᱛᱟᱹᱨ ᱠᱩᱞ ᱢᱮ।',
    ks: 'مہربٲنی کٔرِتھ سوزیٚو فصلٕچ فوٹو۔',
    ur: 'براہ کرم فصل کی تصویر بھیجیں۔',
  };

  const selectedLang = language || 'en';
  const localizedNonPlantPrompt = NON_PLANT_LOCALIZED_MAP[selectedLang] || NON_PLANT_LOCALIZED_MAP.en;

  let defaultUserExplanation = parsed.userFacingExplanation || 'Analysis complete. Review botanical evidence and management tips below.';
  let defaultRejectionReason = parsed.rejectionReason;

  if (parsed.status === 'non_plant') {
    defaultUserExplanation = localizedNonPlantPrompt;
    defaultRejectionReason = localizedNonPlantPrompt;
  } else if (parsed.status === 'unusable_image') {
    defaultUserExplanation = parsed.userFacingExplanation || 'The image is not clear enough for reliable identification. Please upload a clearer crop photo.';
    defaultRejectionReason = parsed.rejectionReason || 'The photo is blurred or lacks sufficient visual detail for identification.';
  }

  return {
    status: parsed.status || 'identified',
    imageQuality: {
      acceptable: parsed.imageQuality?.acceptable ?? (parsed.status !== 'unusable_image'),
      issues: Array.isArray(parsed.imageQuality?.issues) ? parsed.imageQuality.issues : [],
      recommendation: parsed.imageQuality?.recommendation || 'Capture in diffused natural daylight with clear focus on leaf edges.',
    },
    plant: parsed.plant ? {
      commonName: parsed.plant.commonName || 'Plant specimen',
      scientificName: parsed.plant.scientificName || 'Plantae sp.',
      family: parsed.plant.family || 'Botanical Family',
      genus: parsed.plant.genus || 'Genus',
      species: parsed.plant.species || 'sp.',
      category: parsed.plant.category || 'Agricultural Plant',
      variety: parsed.plant.variety,
      growthStage: parsed.plant.growthStage,
      countriesRegions: Array.isArray(parsed.plant.countriesRegions) ? parsed.plant.countriesRegions : undefined,
      regionalNames: parsed.plant.regionalNames || {},
    } : undefined,
    confidence: {
      level: parsed.confidence?.level || 'moderate',
      scoreText: parsed.confidence?.scoreText || 'Moderate (~70%)',
      justification: parsed.confidence?.justification || 'Identification determined based on visible leaf morphology and growth habit.',
    },
    visualEvidence: Array.isArray(parsed.visualEvidence) ? parsed.visualEvidence : [
      { feature: 'Leaf structure', observation: 'Consistent with target botanical family' },
    ],
    candidateComparison: Array.isArray(parsed.candidateComparison) ? parsed.candidateComparison : [],
    disease: parsed.disease ? {
      hasIssue: parsed.disease.hasIssue ?? false,
      issueType: parsed.disease.issueType || 'healthy',
      conditionName: parsed.disease.conditionName || 'Healthy foliage',
      pathogenOrCause: parsed.disease.pathogenOrCause || 'None identified',
      affectedPart: parsed.disease.affectedPart || 'Foliage',
      severity: parsed.disease.severity || 'none',
      confidenceStatus: parsed.disease.confidenceStatus || 'moderate',
      symptoms: Array.isArray(parsed.disease.symptoms) ? parsed.disease.symptoms : [],
      alternativeCauses: Array.isArray(parsed.disease.alternativeCauses) ? parsed.disease.alternativeCauses : [],
      immediateAction: Array.isArray(parsed.disease.immediateAction) ? parsed.disease.immediateAction : [],
      preventiveMeasures: Array.isArray(parsed.disease.preventiveMeasures) ? parsed.disease.preventiveMeasures : [],
      safetyWarning: parsed.disease.safetyWarning || 'Consult your local agricultural extension or KVK agronomist for certified treatment.',
    } : undefined,
    cultivationGuide: parsed.cultivationGuide && parsed.status !== 'unidentified' && parsed.status !== 'non_plant' && parsed.status !== 'unusable_image' ? {
      suitableClimate: parsed.cultivationGuide.suitableClimate || 'Adaptable tropical / subtropical / temperate climate',
      temperatureRange: parsed.cultivationGuide.temperatureRange || '18°C - 32°C',
      soilRequirements: parsed.cultivationGuide.soilRequirements || 'Well-drained fertile loam rich in organic matter',
      soilPh: parsed.cultivationGuide.soilPh || '6.0 - 7.5',
      waterRequirements: parsed.cultivationGuide.waterRequirements || 'Moderate regular irrigation ensuring no root waterlogging',
      sunlightRequirements: parsed.cultivationGuide.sunlightRequirements || 'Full direct sunlight (6-8 hours daily)',
      approximateDuration: parsed.cultivationGuide.approximateDuration || '90 - 150 days',
      sowingInformation: parsed.cultivationGuide.sowingInformation || 'Sow at recommended spacing with certified disease-free seeds or saplings',
      fertilizerRequirements: parsed.cultivationGuide.fertilizerRequirements || 'Balanced NPK nutrition supplemented with well-decomposed FYM or compost',
      irrigationGuidance: parsed.cultivationGuide.irrigationGuidance || 'Maintain optimal root-zone moisture; irrigate at critical flowering and fruit set stages',
      majorPests: Array.isArray(parsed.cultivationGuide.majorPests) ? parsed.cultivationGuide.majorPests : ['Sucking pests', 'Borers / caterpillars'],
      majorDiseases: Array.isArray(parsed.cultivationGuide.majorDiseases) ? parsed.cultivationGuide.majorDiseases : ['Fungal leaf spot', 'Root rot / wilt'],
      prevention: Array.isArray(parsed.cultivationGuide.prevention) ? parsed.cultivationGuide.prevention : ['Crop rotation', 'Field sanitation', 'Use resistant varieties'],
      treatmentManagement: Array.isArray(parsed.cultivationGuide.treatmentManagement) ? parsed.cultivationGuide.treatmentManagement : ['Integrated pest management (IPM)', 'Need-based bio-pesticide application'],
      harvestingGuidance: parsed.cultivationGuide.harvestingGuidance || 'Harvest at physiological maturity in cool morning or evening hours',
      storageGuidance: parsed.cultivationGuide.storageGuidance || 'Dry adequately to safe storage moisture level and store in ventilated dry warehouses',
      safetyWarnings: parsed.cultivationGuide.safetyWarnings || 'Adhere strictly to waiting periods (PHI) before harvest following any plant protection spray',
    } : undefined,
    databaseCropId: matchedCropId,
    nextImageRecommendation: parsed.nextImageRecommendation || 'Include a clear photo of flowers or fruit if available.',
    userFacingExplanation: defaultUserExplanation,
    rejectionReason: defaultRejectionReason,
    disclaimer: parsed.disclaimer || 'Visual diagnostic analysis is advisory. Physical sample testing at your district agricultural extension or Krishi Vigyan Kendra confirms exact diagnosis.',
  };
}

// 4. Weather-Based Agricultural Advisory
export async function getWeatherAgriculturalAdvisory(params: {
  forecast: {
    current: { temperature?: number; humidity?: number; condition?: string; windSpeed?: number; precipitation?: number };
    days?: Array<{ date: string; maxTemperature?: number; minTemperature?: number; rainfall?: number; rainProbability?: number }>;
  };
  location?: { placeName?: string; district?: string; state?: string };
  crops?: string[];
  language?: string;
}): Promise<WeatherAdvisoryResponse> {
  const { forecast, location, crops = [], language } = params;
  const langInstruction = getLanguageInstruction(language);

  const systemInstruction = `${BASE_AGRICULTURE_SYSTEM_PROMPT}
${langInstruction}
You are interpreting verified real-time meteorological data for agricultural field operations.
Do NOT invent live weather values; use the provided metrics strictly.
Translate the forecast into practical farming instructions:
- Irrigation timing (hold vs proceed)
- Fertilizer / chemical spray timing (avoid spraying before rain or in strong winds)
- Pest and disease risk (e.g. high humidity + moderate temp increases fungal risk)
- Heat or cold stress management

Strictly respond in JSON:
{
  "summary": "1-2 sentence executive operational summary for today",
  "irrigationGuidance": "Specific advice on whether to irrigate or conserve water",
  "rainPrecautions": "Precautions regarding upcoming rain probability and harvested produce",
  "pestDiseaseRisk": "Potential pathogen or insect threats given current temp & humidity",
  "fieldWorkTiming": "Optimal times of day for weeding, spraying, or harvesting",
  "cropCareTips": ["Tip 1", "Tip 2", "Tip 3"],
  "safetyAlert": "Important weather hazard or field precaution"
}`;

  const userPrompt = `Current weather data:
Location: ${[location?.placeName, location?.district, location?.state].filter(Boolean).join(', ') || 'Local farm'}
Temperature: ${forecast.current?.temperature}°C (Humidity: ${forecast.current?.humidity}%, Wind: ${forecast.current?.windSpeed} km/h, Current Rain: ${forecast.current?.precipitation} mm)
5-day outlook: ${JSON.stringify(forecast.days?.slice(0, 5) || [])}
Active crops: ${crops.length ? crops.join(', ') : 'Paddy, Tomato, Pulses, Vegetables'}
Provide agricultural field directives based on this forecast.`;

  let parsed: any = {};
  try {
    const responseText = await generateWithRetry(userPrompt, {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.3,
    });

    const cleaned = responseText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
    parsed = JSON.parse(cleaned);
  } catch (error) {
    console.warn('Gemini weather advisory unavailable, using agrometeorological fallback:', error);
    const humidity = forecast.current?.humidity || 65;
    const temp = forecast.current?.temperature || 28;
    const wind = forecast.current?.windSpeed || 10;
    const highRainProb = (forecast.days || []).some((d) => (d.rainProbability || 0) > 40 || (d.rainfall || 0) > 5);

    parsed = {
      summary: highRainProb
        ? 'Rainfall expected across upcoming days: hold irrigation and suspend outdoor chemical spraying.'
        : `Favorable agricultural conditions with ${temp}°C and ${humidity}% humidity: suitable for field preparation and scheduled crop care.`,
      irrigationGuidance: highRainProb
        ? 'With precipitation in the near forecast, delay irrigation by 48 hours to conserve water and prevent root hypoxia.'
        : 'Maintain light furrow or drip irrigation early morning before ground temperature rises.',
      rainPrecautions: highRainProb
        ? 'Inspect field drainage bunds immediately to prevent water accumulation in standing pulse and vegetable crops.'
        : 'Ensure drains are kept unblocked as general monsoon preparation.',
      pestDiseaseRisk: humidity > 70
        ? 'Elevated relative humidity increases spore germination for Downy Mildew and bacterial leaf blight.'
        : 'Moderate pest pressure; scout for sucking pests like thrips and jassids on leaf undersides.',
      fieldWorkTiming: wind > 18
        ? 'Postpone foliar spraying due to excessive wind drift (>15 km/h); resume when wind calms early morning.'
        : 'Ideal window for field operations is between 6:30 AM – 10:00 AM or after 4:30 PM.',
      cropCareTips: [
        'Clear inter-row drainage channels to avoid standing water puddles',
        'Stir topsoil lightly to break crusting and enhance root aeration',
        'Cover any harvested grain or pulse bags kept in open threshing yards',
      ],
      safetyAlert: highRainProb
        ? 'DO NOT apply urea top-dressing right before heavy downpours to avoid nitrogen leaching into groundwater.'
        : 'Always wear protective respiratory mask and eye protection during any spray applications.',
    };
  }

  return {
    summary: parsed.summary || 'Maintain regular crop monitoring based on forecast conditions.',
    irrigationGuidance: parsed.irrigationGuidance || 'Inspect soil moisture depth before scheduling next irrigation cycle.',
    rainPrecautions: parsed.rainPrecautions || 'Ensure drainage channels are clear and cover any exposed produce.',
    pestDiseaseRisk: parsed.pestDiseaseRisk || 'Monitor for leaf spot and fungal symptoms if humidity remains elevated.',
    fieldWorkTiming: parsed.fieldWorkTiming || 'Perform foliar operations during early morning or late afternoon with low wind.',
    cropCareTips: Array.isArray(parsed.cropCareTips) ? parsed.cropCareTips : ['Check drainage', 'Inspect leaf undersides'],
    safetyAlert: parsed.safetyAlert || 'Avoid applying chemical sprays immediately before anticipated rain.',
  };
}

// 5. Market Price Guidance
export async function getMarketSellingAdvice(params: {
  cropName: string;
  prices?: Array<{ market: string; modalPrice: number; minimumPrice: number; maximumPrice: number; unit?: string }>;
  location?: string;
  language?: string;
}): Promise<MarketAnalysisResponse> {
  const { cropName, prices = [], location, language } = params;
  const langInstruction = getLanguageInstruction(language);

  const systemInstruction = `${BASE_AGRICULTURE_SYSTEM_PROMPT}
${langInstruction}
You analyze provided wholesale market data to help farmers make informed post-harvest and selling decisions.
DO NOT invent or fabricate current market prices. Only reference the supplied prices or discuss post-harvest economics conceptually.

Strictly respond in JSON:
{
  "cropName": "${cropName}",
  "priceTrendInsight": "Objective analysis of the provided market price spread (min, modal, max)",
  "sellingStrategy": "Practical advice: sell immediate, short-term hold, or grade separation",
  "postHarvestCare": "Drying, moisture control, sorting, or storage tip to preserve market value",
  "negotiationTips": ["Tip on quality certification", "Tip on moisture standards", "Tip on transportation pooling"],
  "disclaimer": "Market rates fluctuate daily. Confirm final prices directly at the APMC mandi before dispatching produce."
}`;

  const userPrompt = `Crop: ${cropName}
Region: ${location || 'Regional market'}
Available market prices: ${JSON.stringify(prices)}
Provide selling, grading, and post-harvest economic advice for the farmer.`;

  let parsed: any = {};
  try {
    const responseText = await generateWithRetry(userPrompt, {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.3,
    });

    const cleaned = responseText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
    parsed = JSON.parse(cleaned);
  } catch (error) {
    console.warn(`Gemini market analysis unavailable for ${cropName}, using mandi intelligence fallback:`, error);
    const hasPrices = prices.length > 0;
    const avgModal = hasPrices
      ? Math.round(prices.reduce((acc, p) => acc + (p.modalPrice || 0), 0) / prices.length)
      : 2200;

    parsed = {
      cropName,
      priceTrendInsight: hasPrices
        ? `Observed mandi rates show an average modal price of ₹${avgModal}/quintal across regional APMCs. Grade A produce commands up to 15-20% higher realization.`
        : `Regional wholesale mandi trading indicates firm seasonal demand for quality sorted ${cropName}.`,
      sellingStrategy: 'Grade harvest into Category A (uniform size, zero blemish) and Category B. Sell Category A at premium terminal markets, and sell Category B locally.',
      postHarvestCare: 'Sun-dry grains to under 12% moisture content (or cure vegetables in shaded ventilated sheds) to prevent post-harvest shrinkage and fungus.',
      negotiationTips: [
        'Insist on electronic weighbridge (Dharamkanta) weighing before auctioning.',
        'Obtain an official APMC auction slip detailing deductions, mandi fee, and net payable amount.',
        'Pool truck transport with neighboring farmers in your FPO to cut per-quintal freight expenses by 25-30%.',
      ],
      disclaimer: 'Wholesale prices fluctuate daily based on arrivals and truck movements. Reconfirm live APMC rates prior to transporting farm produce.',
    };
  }

  return {
    cropName: parsed.cropName || cropName,
    priceTrendInsight: parsed.priceTrendInsight || 'Price variation reflects grade and moisture differences across mandis.',
    sellingStrategy: parsed.sellingStrategy || 'Sort by size and remove damaged produce to achieve higher modal pricing.',
    postHarvestCare: parsed.postHarvestCare || 'Store in clean, dry gunny bags elevated on wooden pallets.',
    negotiationTips: Array.isArray(parsed.negotiationTips) ? parsed.negotiationTips : [
      'Clean and grade produce before arrival at the mandi.',
      'Check moisture percentage before bagging.',
      'Verify the mandi cess and weighbridge accuracy.',
    ],
    disclaimer: parsed.disclaimer || 'Prices fluctuate based on daily arrivals. Confirm current auction rates before transport.',
  };
}

// 6. Dynamic AI Agricultural Localization & Translation Engine
export async function translateAgriculturalText(params: {
  text: string;
  targetLanguage: string;
  context?: string;
}): Promise<{ translatedText: string; targetLanguage: string; originalText: string }> {
  const { text, targetLanguage, context } = params;

  if (!text || text.trim().length === 0 || targetLanguage === 'en') {
    return {
      translatedText: text || '',
      targetLanguage: targetLanguage || 'en',
      originalText: text || '',
    };
  }

  const langName = SCHEDULED_LANGUAGE_NAMES[targetLanguage] || targetLanguage;
  const scriptDirective = SCHEDULED_LANGUAGE_PROMPTS[targetLanguage] || `Provide output in ${langName}.`;

  const systemInstruction = `You are Krishi Rakshak Agricultural Localization Engine.
Your duty is to accurately localize agricultural guidance, crop information, diagnosis, or farmer query into ${langName}.
${scriptDirective}

MANDATORY RULES:
1. Preserve botanical / scientific Latin binomial names exactly (e.g. Mangifera indica, Solanum lycopersicum, Oryza sativa). Do NOT translate scientific names.
2. Preserve chemical formulation names and active ingredients (e.g. Copper Oxychloride, Mancozeb, Imidacloprid, Chlorpyrifos, NPK, Urea).
3. Preserve all numerical metrics and scientific units (°C, %, kg, quintal, acre, hectare, mm, km/h, pH).
4. Preserve official Government Scheme names and standard acronyms (e.g. PM-KISAN, PMFBY, KCC, e-NAM, AIF).
5. Preserve dates, times, and URLs verbatim.
6. Do NOT invent or hallucinate information.
7. Return ONLY the translated agricultural text without quotes, introductory text, or markdown code fences.`;

  const userPrompt = `${context ? `Agricultural Context: ${context}\n` : ''}Text to translate into ${langName}:
"""
${text}
"""`;

  try {
    const translated = await generateWithRetry(userPrompt, {
      systemInstruction,
      temperature: 0.2,
    });
    const cleaned = translated.replace(/^["']|["']$/g, '').trim();
    return {
      translatedText: cleaned || text,
      targetLanguage,
      originalText: text,
    };
  } catch (err) {
    console.warn(`Translation to ${targetLanguage} failed, falling back to original:`, err);
    return {
      translatedText: text,
      targetLanguage,
      originalText: text,
    };
  }
}

