import { PLANT_DATABASE, type PlantRecord } from './plant-database';
import { searchPlantDatabase, type SearchResponse } from './plant-search';

const CROP_CACHE_KEY = 'croplens-offline-crop-guides';
const DISEASE_CACHE_KEY = 'croplens-offline-disease-guides';
const SCAN_RESULTS_KEY = 'croplens-offline-scan-results';
const USER_FEEDBACK_KEY = 'croplens-user-feedback';

export type SavedScanResult = {
  id: string;
  title: string;
  scientificName?: string;
  conditionName?: string;
  confidence: number | string;
  savedAt: number;
  imageThumbnail?: string;
  userCorrection?: string;
  feedback?: 'correct' | 'incorrect';
  category?: string;
  symptoms?: string[];
  immediateAction?: string[];
};

export type UserFeedback = {
  scanId: string;
  predictedPlant: string;
  predictedScientificName?: string;
  isCorrect: boolean;
  userCorrection?: string;
  comment?: string;
  timestamp: number;
};

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Offline support should never block the main flow.
  }
}

function read<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const offlineStore = {
  cacheCropGuides(crops: unknown) {
    write(CROP_CACHE_KEY, crops);
  },

  cacheDiseaseGuides(diseases: unknown) {
    write(DISEASE_CACHE_KEY, diseases);
  },

  // Offline Plant Database Search
  searchOfflinePlants(query: string, category?: string): SearchResponse {
    return searchPlantDatabase(query, { category });
  },

  getAllPlants(): PlantRecord[] {
    return PLANT_DATABASE;
  },

  getPlantRecord(id: string): PlantRecord | undefined {
    return PLANT_DATABASE.find((p) => p.id === id || p.id.toLowerCase() === id.toLowerCase());
  },

  saveScanResult(result: SavedScanResult) {
    const raw = read<SavedScanResult[]>(SCAN_RESULTS_KEY, []);
    const previous = Array.isArray(raw) ? raw : [];
    write(SCAN_RESULTS_KEY, [result, ...previous.filter((item) => item?.id !== result.id)].slice(0, 50));
  },

  getScanResults(): SavedScanResult[] {
    const raw = read<SavedScanResult[]>(SCAN_RESULTS_KEY, []);
    return Array.isArray(raw) ? raw : [];
  },

  deleteScanResult(id: string) {
    const raw = read<SavedScanResult[]>(SCAN_RESULTS_KEY, []);
    const filtered = (Array.isArray(raw) ? raw : []).filter((s) => s.id !== id);
    write(SCAN_RESULTS_KEY, filtered);
  },

  clearAllScans() {
    write(SCAN_RESULTS_KEY, []);
  },

  recordUserFeedback(feedback: UserFeedback) {
    const raw = read<UserFeedback[]>(USER_FEEDBACK_KEY, []);
    const previous = Array.isArray(raw) ? raw : [];
    write(USER_FEEDBACK_KEY, [feedback, ...previous].slice(0, 50));

    // Also update any matching saved scan record
    const scans = this.getScanResults();
    const updated = scans.map((s) => {
      if (s.id === feedback.scanId) {
        return {
          ...s,
          feedback: feedback.isCorrect ? ('correct' as const) : ('incorrect' as const),
          userCorrection: feedback.userCorrection,
        };
      }
      return s;
    });
    write(SCAN_RESULTS_KEY, updated);
  },

  getUserFeedbacks(): UserFeedback[] {
    const raw = read<UserFeedback[]>(USER_FEEDBACK_KEY, []);
    return Array.isArray(raw) ? raw : [];
  },
};
