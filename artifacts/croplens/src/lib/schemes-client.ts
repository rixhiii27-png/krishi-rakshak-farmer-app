/**
 * KRISHI RAKSHAK - Government Schemes Client Layer
 * Handles:
 * - REST API queries with offline localStorage caching
 * - Instant offline fallback if device is disconnected
 * - Farmer profile storage & matching
 * - Voice read-out formatting
 */

export interface VerifiedScheme {
  // Specification canonical fields
  scheme_id: string;
  name: string;
  short_description: string;
  full_description: string;
  jurisdiction: 'central' | 'state';
  states: string[];
  department: string;
  category: string;
  benefits: string;
  eligibility: string[];
  documents: string[];
  application_method: string;
  official_application_url: string;
  official_source_url: string;
  status: 'verified';
  last_verified: string;
  last_updated: string;

  // Compatibility & UI fields
  id: string;
  schemeName: string;
  officialShortName: string;
  purpose: string;
  level: 'central' | 'state';
  statesCovered: string[];
  eligibilityCriteria: string[];
  documentsRequired: string[];
  applicationUrl: string;
  officialSourceUrl: string;
  lastVerifiedDate: string;
  sourceStatus: 'verified' | string;
  targetCrops: string[];
  categories?: string[];
  keywords?: string[];
  applicationProcess?: {
    mode: 'online' | 'offline' | 'both';
    portalName?: string;
    officialLink?: string;
    offlineSubmissionLocation?: string;
    steps: string[];
  };
  helplineNumber?: string;
  officialEmail?: string;
  financialAssistanceDetails?: {
    amountOrRate?: string;
    frequency?: string;
    mode?: string;
  };
}

export interface FarmerProfileData {
  state: string;
  district: string;
  village?: string;
  crops: string[];
  farmSizeAcres?: number;
  farmingType?: string;
  irrigationType?: string;
  landOwnership?: string;
  farmerCategory?: string;
  ageGroup?: string;
  gender?: string;
}

export interface MatchedSchemeItem {
  scheme: VerifiedScheme;
  relevanceScore: number;
  matchReasons: string[];
  eligibilityNote: string;
}

export interface SchemesFetchResult {
  schemes: VerifiedScheme[];
  isOffline: boolean;
  error?: string;
  cachedAt?: string;
}

const SCHEMES_CACHE_KEY = 'krishi_rakshak_schemes_cache';
const SCHEMES_CACHE_DATE_KEY = 'krishi_rakshak_schemes_cache_date';
const PROFILE_CACHE_KEY = 'krishi_rakshak_farmer_profile';

export function getSavedFarmerProfile(): FarmerProfileData | null {
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveFarmerProfile(profile: FarmerProfileData): void {
  try {
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.error('Failed to save farmer profile to localStorage', err);
  }
}

export async function fetchAllSchemesWithMeta(filters?: {
  state?: string;
  crop?: string;
  category?: string;
  level?: string;
  search?: string;
}): Promise<SchemesFetchResult> {
  const params = new URLSearchParams();
  if (filters?.state) params.set('state', filters.state);
  if (filters?.crop) params.set('crop', filters.crop);
  if (filters?.category && filters.category !== 'all') params.set('category', filters.category);
  if (filters?.level && filters.level !== 'all') params.set('level', filters.level);
  if (filters?.search) params.set('search', filters.search);

  try {
    const res = await fetch(`/api/schemes?${params.toString()}`);
    if (!res.ok) {
      throw new Error(`Server returned ${res.status}`);
    }
    const data = await res.json();
    if (Array.isArray(data.schemes)) {
      // Save to localStorage cache when fetching unfiltered base list
      if (!filters?.search && (!filters?.category || filters.category === 'all') && (!filters?.level || filters.level === 'all')) {
        try {
          localStorage.setItem(SCHEMES_CACHE_KEY, JSON.stringify(data.schemes));
          localStorage.setItem(SCHEMES_CACHE_DATE_KEY, new Date().toISOString());
        } catch {
          // ignore quota error
        }
      }
      return { schemes: data.schemes, isOffline: false };
    }
  } catch (err: any) {
    console.warn('[SchemesClient] Network fetch failed, reading from offline cache:', err);
    // Offline fallback from cache
    try {
      const cached = localStorage.getItem(SCHEMES_CACHE_KEY);
      const cacheDate = localStorage.getItem(SCHEMES_CACHE_DATE_KEY) || undefined;
      if (cached) {
        let list: VerifiedScheme[] = JSON.parse(cached);
        if (filters?.category && filters.category !== 'all') {
          const cat = filters.category.toLowerCase().replace(/[^a-z0-9]/g, '');
          list = list.filter((s) => {
            const sc = (s.category || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            return sc === cat || sc.includes(cat) || cat.includes(sc);
          });
        }
        if (filters?.level && filters.level !== 'all') {
          list = list.filter((s) => s.jurisdiction === filters.level || s.level === filters.level);
        }
        if (filters?.state && filters.state.toLowerCase() !== 'all') {
          const st = filters.state.toLowerCase();
          list = list.filter((s) => {
            const statesList = (s.states || s.statesCovered || []).map((x) => x.toLowerCase());
            const isCentral = s.jurisdiction === 'central' || s.level === 'central';
            if (isCentral) return statesList.includes('all india') || statesList.some((x) => x.includes(st) || st.includes(x));
            return statesList.some((x) => x.includes(st) || st.includes(x));
          });
        }
        if (filters?.search) {
          const q = filters.search.toLowerCase();
          list = list.filter(
            (s) =>
              (s.name || s.schemeName || '').toLowerCase().includes(q) ||
              (s.short_description || s.officialShortName || '').toLowerCase().includes(q) ||
              (s.department || '').toLowerCase().includes(q) ||
              (s.purpose || s.full_description || '').toLowerCase().includes(q) ||
              (s.benefits || '').toLowerCase().includes(q),
          );
        }
        return { schemes: list, isOffline: true, cachedAt: cacheDate };
      }
    } catch (cacheErr) {
      console.error('Failed to read offline schemes cache', cacheErr);
    }

    return {
      schemes: [],
      isOffline: true,
      error: 'Unable to load schemes. Please try again.',
    };
  }

  return { schemes: [], isOffline: false };
}

export async function fetchAllSchemes(filters?: {
  state?: string;
  crop?: string;
  category?: string;
  level?: string;
  search?: string;
}): Promise<VerifiedScheme[]> {
  const result = await fetchAllSchemesWithMeta(filters);
  return result.schemes;
}

export async function matchSchemesWithProfile(profile: FarmerProfileData): Promise<MatchedSchemeItem[]> {
  try {
    const res = await fetch('/api/schemes/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.matches)) {
        return data.matches;
      }
    }
  } catch (err) {
    console.warn('[SchemesClient] Profile matching API error, performing client-side matching:', err);
  }

  // Client-side fallback matching
  const allSchemes = await fetchAllSchemes();
  const userState = (profile.state || '').toLowerCase();
  const userCrops = (profile.crops || []).map((c) => c.toLowerCase());

  return allSchemes
    .map((scheme) => {
      let score = 50;
      const reasons: string[] = [];

      const statesList = (scheme.states || scheme.statesCovered || []).map((sc) => sc.toLowerCase());
      const coversAllIndia = statesList.includes('all india');
      const matchesState = userState && statesList.some((sc) => sc.includes(userState) || userState.includes(sc));

      if (matchesState) {
        score += (scheme.jurisdiction === 'state' || scheme.level === 'state') ? 35 : 20;
        reasons.push(`Tailored specifically for ${profile.state} farmers.`);
      } else if (coversAllIndia) {
        score += 15;
        reasons.push('Central Government scheme available nationwide.');
      } else if (userState) {
        score -= 50;
      }

      const targetCrops = (scheme.targetCrops || []).map((c) => c.toLowerCase());
      if (userCrops.some((uc) => targetCrops.some((tc) => tc.includes(uc) || uc.includes(tc)))) {
        score += 25;
        reasons.push('Directly supports your cultivated crops.');
      } else if (targetCrops.includes('all crops')) {
        score += 10;
        reasons.push('Universal agricultural coverage.');
      }

      score = Math.max(0, Math.min(100, score));

      return {
        scheme,
        relevanceScore: score,
        matchReasons: reasons.length > 0 ? reasons : ['Matches published eligibility criteria.'],
        eligibilityNote: 'You may be eligible based on the published criteria. Please verify the official requirements before applying.',
      };
    })
    .filter((m) => m.relevanceScore >= 35)
    .sort((a, b) => b.relevanceScore - a.relevanceScore);
}

export async function updateSchemeAdmin(schemeId: string, updates: Partial<VerifiedScheme>, auditReason?: string) {
  try {
    const res = await fetch(`/api/schemes/${schemeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ updates, auditReason, performedBy: 'Authorized Agronomist' }),
    });
    return await res.json();
  } catch (err) {
    console.error('Failed to update scheme admin:', err);
    return { success: false, message: 'Network error updating scheme' };
  }
}

export async function fetchAuditLogs() {
  try {
    const res = await fetch('/api/schemes/audit');
    if (res.ok) {
      const data = await res.json();
      return data.logs || [];
    }
  } catch (err) {
    console.error('Failed to fetch audit logs:', err);
  }
  return [];
}
