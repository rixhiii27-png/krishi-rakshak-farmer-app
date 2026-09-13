const CROP_CACHE_KEY = 'croplens-offline-crop-guides';
const DISEASE_CACHE_KEY = 'croplens-offline-disease-guides';
const SCAN_RESULTS_KEY = 'croplens-offline-scan-results';

export type SavedScanResult = {
  id: string;
  title: string;
  confidence: number;
  savedAt: number;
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

  saveScanResult(result: SavedScanResult) {
    const previous = read<SavedScanResult[]>(SCAN_RESULTS_KEY, []);
    write(SCAN_RESULTS_KEY, [result, ...previous.filter((item) => item.id !== result.id)].slice(0, 20));
  },

  getScanResults() {
    return read<SavedScanResult[]>(SCAN_RESULTS_KEY, []);
  },
};
