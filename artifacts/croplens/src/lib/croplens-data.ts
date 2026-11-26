import { PLANT_DATABASE, type PlantRecord } from './plant-database';
import { searchPlantDatabase } from './plant-search';

import { languageOptions, type LanguageOption } from './i18n';

export type Language = LanguageOption;

export const languages: Language[] = languageOptions;

export interface DetailedCropKnowledge {
  id: string;
  name: string;
  scientificName: string;
  family: string;
  category: string;
  local: string;
  regionalNames: Record<string, string | undefined>;
  season: string;
  climate: string;
  soil: string;
  preferredPh: string;
  temperature: string;
  water: string;
  rainfall: string;
  growthDuration: string;
  fertilizer: string;
  irrigation: string;
  commonDiseases: string[];
  commonPests: string[];
  prevention: string[];
  harvesting: string;
  storage: string;
  farmerTips: string[];
  icon: string;
}

// Map PlantRecord into DetailedCropKnowledge for backwards and cross-component compatibility
export function plantRecordToCropGuide(plant: PlantRecord): DetailedCropKnowledge {
  return {
    id: plant.id,
    name: plant.commonName,
    scientificName: plant.scientificName,
    family: plant.family,
    category: plant.category,
    local: plant.localNames?.hindi || plant.localNames?.kannada || plant.commonName,
    regionalNames: plant.localNames || {},
    season: plant.season,
    climate: plant.climate || 'Tropical / Subtropical',
    soil: plant.soil || plant.soilRequirements || 'Well-drained fertile loam',
    preferredPh: plant.preferredPh || '6.0 - 7.5',
    temperature: plant.temperature || plant.temperatureRange || '18°C - 35°C',
    water: plant.waterRequirements || 'Moderate',
    rainfall: plant.rainfall || '600 - 1500 mm',
    growthDuration: plant.growthDuration || 'Standard seasonal cycle',
    fertilizer: plant.nutrientRequirements || 'Balanced organic manure & NPK',
    irrigation: plant.waterRequirements || 'Regular scheduled irrigation',
    commonDiseases: (plant.commonDiseases || []).map((d) => d.name),
    commonPests: plant.commonPests || [],
    prevention: plant.prevention || [],
    harvesting: plant.harvestingInformation || 'Harvest at physiological maturity',
    storage: `Store under cool, dry, well-ventilated conditions protected from direct sunlight and pest vectors.`,
    farmerTips: plant.farmerTips || ['Monitor crops regularly for early pest and disease symptoms.'],
    icon: plant.iconType === 'fruit' ? 'fruit' : plant.iconType === 'grain' ? 'grain' : plant.iconType === 'flower' ? 'flower' : plant.iconType === 'tree' ? 'tree' : 'sprout',
  };
}

export const cropGuides: DetailedCropKnowledge[] = PLANT_DATABASE.map(plantRecordToCropGuide);

/**
 * Botanical Dynamic Search linking visual and textual queries to agricultural agronomy profiles.
 * Never defaults to hardcoded Tomato!
 */
export function findCropKnowledge(
  scientificName?: string,
  commonName?: string,
): DetailedCropKnowledge | null {
  const query = (scientificName || commonName || '').trim();
  if (!query) return null;

  const searchRes = searchPlantDatabase(query, { maxResults: 1 });
  if (searchRes.bestMatch) {
    return plantRecordToCropGuide(searchRes.bestMatch.plant);
  }

  // Fallback to direct search if common name provided
  if (commonName && commonName !== scientificName) {
    const fallbackRes = searchPlantDatabase(commonName, { maxResults: 1 });
    if (fallbackRes.bestMatch) {
      return plantRecordToCropGuide(fallbackRes.bestMatch.plant);
    }
  }

  return null;
}

export const newsItems = [
  { id: 1, tag: 'Weather watch', title: 'Light rain likely across northern Karnataka & Maharashtra', body: 'A short shower is expected late tomorrow. Keep harvested produce covered and avoid chemical sprays before rain.', time: 'Today · 06:40' },
  { id: 2, tag: 'Market', title: 'Tur dal & Cotton prices steady at key yard centers', body: 'Arrivals are normal this week. Compare at least two buyers before accepting a rate.', time: 'Yesterday · 17:20' },
  { id: 3, tag: 'Field note', title: 'Check mango panicles and vegetable leaves after morning dew', body: 'Look under leaves for tiny pale spots or hoppers. Early checking makes treatment simpler and cheaper.', time: 'Yesterday · 09:15' },
  { id: 4, tag: 'Government', title: 'PM-KISAN instalment status can be verified online', body: 'Keep your registered mobile number ready when checking the latest instalment update on the portal.', time: '18 Jun · 11:00' },
];

export const marketListings = [
  { id: 'market-1', crop: 'Tur dal', quantity: '18 quintals', price: '₹7,420 / quintal', location: 'Kalaburagi, Karnataka', seller: 'Ramesh P.', fresh: 'Listed 2h ago' },
  { id: 'market-2', crop: 'Onion', quantity: '32 quintals', price: '₹2,680 / quintal', location: 'Nashik, Maharashtra', seller: 'Sushila K.', fresh: 'Listed 5h ago' },
  { id: 'market-3', crop: 'Cotton', quantity: '11 quintals', price: '₹7,180 / quintal', location: 'Dharwad, Karnataka', seller: 'Mahesh G.', fresh: 'Listed yesterday' },
  { id: 'market-4', crop: 'Groundnut', quantity: '9 quintals', price: '₹5,940 / quintal', location: 'Anantapur, Andhra Pradesh', seller: 'Lakshmi N.', fresh: 'Listed yesterday' },
  { id: 'market-5', crop: 'Mango (Alphonso)', quantity: '40 crates', price: '₹1,850 / crate', location: 'Ratnagiri, Maharashtra', seller: 'Anand R.', fresh: 'Listed 4h ago' },
  { id: 'market-6', crop: 'Rice (Sona Masoori)', quantity: '50 quintals', price: '₹3,400 / quintal', location: 'Raichur, Karnataka', seller: 'Basavaraj K.', fresh: 'Listed today' },
];

export const copy = {
  en: {
    greeting: 'Good morning, farmer',
    nextStep: 'Your next good decision',
    hero: 'Look closely. Grow with confidence.',
    heroBody: 'A simple field companion for checking crops, weather, botanical diagnosis, and fair market choices.',
    scan: 'Scan my crop',
    weather: 'Weather today',
    market: 'Market prices',
    news: 'Field news',
    voice: 'Ask CropLens',
    offline: 'Ready offline',
    offlineBody: 'Crop guides, plant database, and your saved listings work without internet.',
    seeAll: 'See all',
    cropGuides: 'Crop guides',
    language: 'Language',
    settings: 'Settings',
    home: 'Home',
  },
  hi: {
    greeting: 'सुप्रभात, किसान',
    nextStep: 'आपका अगला सही फैसला',
    hero: 'ध्यान से देखें। भरोसे से उगाएँ।',
    heroBody: 'फसल, मौसम, रोग निदान और सही बाजार भाव समझने वाला आपका आसान साथी।',
    scan: 'फसल की जाँच करें',
    weather: 'आज का मौसम',
    market: 'बाजार भाव',
    news: 'खेती की खबर',
    voice: 'CropLens से पूछें',
    offline: 'ऑफलाइन तैयार',
    offlineBody: 'फसल गाइड और आपकी सहेजी हुई लिस्टिंग बिना इंटरनेट काम करती हैं।',
    seeAll: 'सभी देखें',
    cropGuides: 'फसल गाइड',
    language: 'भाषा',
    settings: 'सेटिंग्स',
    home: 'होम',
  },
  kn: {
    greeting: 'ಶುಭೋದಯ, ರೈತರೆ',
    nextStep: 'ನಿಮ್ಮ ಮುಂದಿನ ಉತ್ತಮ ನಿರ್ಧಾರ',
    hero: 'ಸೂಕ್ಷ್ಮವಾಗಿ ನೋಡಿ. ವಿಶ್ವಾಸದಿಂದ ಬೆಳೆಯಿರಿ.',
    heroBody: 'ಬೆಳೆ, ಹವಾಮಾನ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಾಗಿ ನಿಮ್ಮ ಸರಳ ಸಹಾಯಕ.',
    scan: 'ನನ್ನ ಬೆಳೆಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
    weather: 'ಇಂದಿನ ಹವಾಮಾನ',
    market: 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆ',
    news: 'ಕೃಷಿ ಸುದ್ದಿ',
    voice: 'CropLens ಕೇಳಿ',
    offline: 'ಆಫ್‌ಲೈನ್ ಸಿದ್ಧ',
    offlineBody: 'ಬೆಳೆ ಮಾರ್ಗದರ್ಶಿಗಳು ಮತ್ತು ಉಳಿಸಿದ ಪಟ್ಟಿಗಳು ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆಯೂ ಕೆಲಸ ಮಾಡುತ್ತವೆ.',
    seeAll: 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ',
    cropGuides: 'ಬೆಳೆ ಮಾರ್ಗದರ್ಶಿಗಳು',
    language: 'ಭಾಷೆ',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    home: 'ಮುಖಪುಟ',
  },
} as const;

export type SupportedCopy = keyof typeof copy;
