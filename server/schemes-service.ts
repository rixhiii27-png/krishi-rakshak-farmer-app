/**
 * KRISHI RAKSHAK - Government Schemes Service Layer
 * Provides:
 * - Official scheme registry retrieval & querying
 * - Smart personalization & matching engine
 * - Admin update / create / archive with audit trail
 * - Persistence to local JSON store for live updates without rebuilds
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  OFFICIAL_GOVERNMENT_SCHEMES,
  type VerifiedScheme,
  type CanonicalCategory,
  type SchemeJurisdiction,
} from './schemes-data.ts';

export interface FarmerProfile {
  state?: string;
  district?: string;
  village?: string;
  crops?: string[];
  farmSizeAcres?: number;
  farmingType?: string;
  irrigationType?: string;
  landOwnership?: string;
  farmerCategory?: string;
  ageGroup?: string;
  gender?: string;
}

export interface SchemeMatchResult {
  scheme: VerifiedScheme;
  relevanceScore: number; // 0 to 100
  matchReasons: string[];
  eligibilityNote: string;
}

export interface SchemeAuditLogEntry {
  id: string;
  schemeId: string;
  schemeName: string;
  action: 'created' | 'updated' | 'status_changed' | 'archived';
  performedBy: string;
  timestamp: string;
  details: string;
  changes?: Record<string, { from: any; to: any }>;
}

const SCHEMES_STORE_FILE = path.resolve(process.cwd(), 'schemes-store.json');
const AUDIT_LOG_FILE = path.resolve(process.cwd(), 'schemes-audit.json');

class SchemesService {
  private schemes: VerifiedScheme[] = [];
  private auditLogs: SchemeAuditLogEntry[] = [];
  private initialized = false;

  constructor() {
    this.initialize();
  }

  private initialize() {
    if (this.initialized) return;

    // Load schemes from file if exists, else fallback to official built-in dataset
    try {
      if (fs.existsSync(SCHEMES_STORE_FILE)) {
        const data = fs.readFileSync(SCHEMES_STORE_FILE, 'utf-8');
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].scheme_id) {
          this.schemes = parsed;
        } else {
          this.schemes = [...OFFICIAL_GOVERNMENT_SCHEMES];
          this.persistSchemes();
        }
      } else {
        this.schemes = [...OFFICIAL_GOVERNMENT_SCHEMES];
        this.persistSchemes();
      }
    } catch (err) {
      console.error('[SchemesService] Error loading schemes store, using defaults:', err);
      this.schemes = [...OFFICIAL_GOVERNMENT_SCHEMES];
    }

    // Load audit logs if exists
    try {
      if (fs.existsSync(AUDIT_LOG_FILE)) {
        const data = fs.readFileSync(AUDIT_LOG_FILE, 'utf-8');
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          this.auditLogs = parsed;
        }
      }
    } catch (err) {
      console.error('[SchemesService] Error loading audit logs:', err);
    }

    // Initial audit log if empty
    if (this.auditLogs.length === 0) {
      this.auditLogs.push({
        id: `audit-${Date.now()}`,
        schemeId: 'system-init',
        schemeName: 'Krishi Rakshak Verified Schemes Registry',
        action: 'created',
        performedBy: 'Official Gazette Importer & Verification Officer',
        timestamp: new Date().toISOString(),
        details: 'Initial verified database populated from Ministry of Agriculture & Farmers Welfare, MNRE, and Karnataka State Gazettes.',
      });
      this.persistAudit();
    }

    this.initialized = true;
  }

  private persistSchemes() {
    try {
      fs.writeFileSync(SCHEMES_STORE_FILE, JSON.stringify(this.schemes, null, 2), 'utf-8');
    } catch (err) {
      console.error('[SchemesService] Error persisting schemes:', err);
    }
  }

  private persistAudit() {
    try {
      fs.writeFileSync(AUDIT_LOG_FILE, JSON.stringify(this.auditLogs, null, 2), 'utf-8');
    } catch (err) {
      console.error('[SchemesService] Error persisting audit logs:', err);
    }
  }

  public getAllSchemes(filters?: {
    state?: string;
    crop?: string;
    category?: string;
    level?: string;
    status?: string;
    search?: string;
    onlyActive?: boolean;
  }): VerifiedScheme[] {
    this.initialize();
    let list = [...this.schemes];

    if (!filters) return list;

    // Active status filter
    if (filters.onlyActive) {
      list = list.filter((s) => s.status !== 'archived' && (s as any).sourceStatus !== 'archived');
    }

    // Status filter
    if (filters.status && filters.status !== 'all') {
      const targetStatus = filters.status.toLowerCase();
      list = list.filter((s) =>
        s.status?.toLowerCase() === targetStatus ||
        (s as any).sourceStatus?.toLowerCase() === targetStatus
      );
    }

    // Jurisdiction / Level filter
    if (filters.level && filters.level !== 'all') {
      const reqLevel = filters.level.toLowerCase();
      list = list.filter((s) => s.jurisdiction?.toLowerCase() === reqLevel || s.level?.toLowerCase() === reqLevel);
    }

    // State filter:
    // When state is selected (e.g. Karnataka):
    // - If jurisdiction is central: returns central schemes applicable to that state (states contains 'All India' or the state)
    // - If jurisdiction is state: returns state schemes specifically for that state
    // - If jurisdiction is all: returns both central schemes applicable to the state and state-specific schemes
    if (filters.state && filters.state.trim().length > 0 && filters.state.toLowerCase() !== 'all') {
      const st = filters.state.trim().toLowerCase();
      list = list.filter((s) => {
        const statesList = (s.states || s.statesCovered || []).map((x) => x.toLowerCase());
        const isCentral = s.jurisdiction === 'central' || s.level === 'central';
        if (isCentral) {
          return statesList.includes('all india') || statesList.some((x) => x.includes(st) || st.includes(x));
        }
        return statesList.some((x) => x.includes(st) || st.includes(x));
      });
    }

    // Category filter:
    // Support canonical categories and synonyms
    if (filters.category && filters.category !== 'all') {
      const cat = filters.category.toLowerCase().replace(/[^a-z0-9]/g, '');
      list = list.filter((s) => {
        const schemeCategories = [
          s.category,
          ...(s.categories || []),
        ].filter(Boolean).map((c) => String(c).toLowerCase().replace(/[^a-z0-9]/g, ''));

        return schemeCategories.some((sc) => {
          if (sc === cat) return true;
          if (cat === 'financialsupport' || cat === 'financial') {
            return sc.includes('financial') || sc.includes('support') || sc.includes('credit');
          }
          if (cat === 'cropinsurance' || cat === 'insurance') {
            return sc.includes('insurance');
          }
          if (cat === 'equipment' || cat === 'machinery' || cat === 'subsidiesmachinery') {
            return sc.includes('equipment') || sc.includes('machinery');
          }
          if (cat === 'irrigation' || cat === 'solarirrigation') {
            return sc.includes('irrigation');
          }
          if (cat === 'seedsinput' || cat === 'inputs' || cat === 'seeds') {
            return sc.includes('seed') || sc.includes('input');
          }
          if (cat === 'credit' || cat === 'creditloan' || cat === 'loan') {
            return sc.includes('credit') || sc.includes('loan');
          }
          if (cat === 'marketing' || cat === 'market' || cat === 'infrastructure') {
            return sc.includes('market') || sc.includes('infra');
          }
          if (cat === 'other') {
            return sc.includes('other') || sc.includes('organic') || sc.includes('beekeeping');
          }
          return sc.includes(cat) || cat.includes(sc);
        });
      });
    }

    // Crop filter
    if (filters.crop && filters.crop.trim().length > 0 && filters.crop.toLowerCase() !== 'all') {
      const cr = filters.crop.trim().toLowerCase();
      list = list.filter((s) => {
        const crops = (s.targetCrops || []).map((c) => c.toLowerCase());
        if (crops.includes('all crops')) return true;
        return crops.some((tc) => tc.includes(cr) || cr.includes(tc));
      });
    }

    // Search filter
    if (filters.search && filters.search.trim().length > 0) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter((s) => {
        const textToSearch = [
          s.name,
          s.schemeName,
          s.officialShortName,
          s.short_description,
          s.full_description,
          s.purpose,
          s.benefits,
          s.department,
          s.scheme_id,
          s.id,
          s.category,
          ...(s.categories || []),
          ...(s.keywords || []),
          ...(s.states || []),
          ...(s.statesCovered || []),
          ...(s.targetCrops || []),
          ...(s.eligibility || []),
          ...(s.eligibilityCriteria || []),
        ].filter(Boolean).join(' ').toLowerCase();

        return textToSearch.includes(q);
      });
    }

    return list;
  }

  public getSchemeById(id: string): VerifiedScheme | undefined {
    this.initialize();
    return this.schemes.find((s) => s.id === id || s.scheme_id === id);
  }

  /**
   * Smart Recommendation & Personalization Engine
   * Evaluates farmer's profile against scheme eligibility criteria.
   * Returns sorted matches with explicit "Why this may be relevant" reasoning.
   */
  public matchSchemesForProfile(profile: FarmerProfile): SchemeMatchResult[] {
    this.initialize();
    const activeSchemes = this.schemes.filter((s) => s.status !== 'archived' && (s as any).sourceStatus !== 'archived');
    const results: SchemeMatchResult[] = [];

    const userState = (profile.state || '').trim().toLowerCase();
    const userCrops = (profile.crops || []).map((c) => c.trim().toLowerCase());
    const userFarmSize = typeof profile.farmSizeAcres === 'number' ? profile.farmSizeAcres : null;
    const userFarmingType = (profile.farmingType || '').toLowerCase();
    const userIrrigation = (profile.irrigationType || '').toLowerCase();
    const userOwnership = (profile.landOwnership || '').toLowerCase();
    const userCategory = (profile.farmerCategory || '').toLowerCase();

    for (const scheme of activeSchemes) {
      let score = 50; // Base score
      const reasons: string[] = [];

      // 1. State Coverage Evaluation
      const statesList = (scheme.states || scheme.statesCovered || []).map((sc) => sc.toLowerCase());
      const coversAllIndia = statesList.includes('all india');
      const matchesUserState = userState && statesList.some((sc) => sc.includes(userState) || userState.includes(sc));

      if (matchesUserState) {
        if (scheme.jurisdiction === 'state' || scheme.level === 'state') {
          score += 35;
          reasons.push(`Tailored specifically for ${profile.state} farmers by the State Agriculture Department.`);
        } else {
          score += 20;
          reasons.push(`Applicable throughout your state (${profile.state}) under Central Government guidelines.`);
        }
      } else if (coversAllIndia) {
        score += 15;
        reasons.push('Available nationwide to eligible farming households across all Indian states.');
      } else if (userState && !matchesUserState) {
        // State-specific scheme for a different state
        score -= 60;
      }

      // 2. Crop Matching Evaluation
      const targetCropsLower = (scheme.targetCrops || []).map((c) => c.toLowerCase());
      const coversAllCrops = targetCropsLower.includes('all crops');
      const cropMatches = userCrops.some((uc) =>
        targetCropsLower.some((tc) => tc.includes(uc) || uc.includes(tc)),
      );

      if (cropMatches) {
        score += 25;
        const matchedCrops = userCrops.filter((uc) =>
          targetCropsLower.some((tc) => tc.includes(uc) || uc.includes(tc)),
        );
        reasons.push(`Supports your cultivated crop: ${matchedCrops.join(', ')}.`);
      } else if (coversAllCrops) {
        score += 10;
        reasons.push('Universal scheme covering all major agricultural, horticultural, and food grain crops.');
      }

      // 3. Farm Size Evaluation
      if (userFarmSize !== null) {
        const isMarginalOrSmall = userFarmSize <= 5; // <= 5 acres / 2 ha
        if (isMarginalOrSmall) {
          if (scheme.id === 'pm-kisan' || scheme.id === 'pmksy-pdmc' || scheme.id === 'smam-mechanization' || scheme.id === 'ka-micro-irrigation') {
            score += 20;
            reasons.push(`Prioritized subsidy and direct support for Small & Marginal farmers (Your holding: ${userFarmSize} acres).`);
          }
        }
      }

      // 4. Irrigation Matching Evaluation
      if (userIrrigation) {
        const isIrrigationScheme = scheme.category === 'Irrigation' || scheme.categories?.includes('Irrigation');
        if (isIrrigationScheme) {
          if (userIrrigation.includes('rainfed') || userIrrigation.includes('dry')) {
            if (scheme.id === 'pm-kusum' || scheme.id === 'ganga-kalyana-ka' || scheme.id === 'krishi-bhagya-ka' || scheme.id === 'raitha-siri-ka') {
              score += 25;
              reasons.push('Provides water security, farm ponds, or subsidized borewells for rainfed farmland.');
            }
          } else if (userIrrigation.includes('drip') || userIrrigation.includes('borewell') || userIrrigation.includes('micro')) {
            if (scheme.id === 'pmksy-pdmc' || scheme.id === 'ka-micro-irrigation') {
              score += 25;
              reasons.push('Matches your irrigation profile for micro-irrigation, pipe network, and drip subsidy.');
            }
          }
        }
      }

      // 5. Farming Type Evaluation (Organic / Natural)
      if (userFarmingType) {
        if (userFarmingType.includes('organic') || userFarmingType.includes('natural')) {
          if (scheme.id === 'pkvy-organic') {
            score += 35;
            reasons.push('Provides direct input subsidy for your organic and chemical-free natural farming practice.');
          }
        }
      }

      // 6. Tenancy vs Land Ownership Evaluation
      if (userOwnership) {
        if (userOwnership.includes('tenant') || userOwnership.includes('sharecropper')) {
          if (scheme.id === 'pmfby' || scheme.id === 'kisan-credit-card' || scheme.id === 'rythu-bharosa-ap' || scheme.id === 'krishak-bandhu-wb') {
            score += 20;
            reasons.push('Officially extends coverage to recorded tenant farmers and sharecroppers.');
          } else if (scheme.id === 'pm-kisan') {
            score -= 10;
            reasons.push('Note: Central PM-KISAN guidelines require registered cultivable landownership in revenue records.');
          }
        }
      }

      // 7. Special Category / SC / ST Boost
      if (userCategory) {
        if (userCategory.includes('sc') || userCategory.includes('st') || userCategory.includes('women')) {
          if (scheme.id === 'ganga-kalyana-ka' || scheme.id === 'smam-mechanization' || scheme.id === 'ka-micro-irrigation' || scheme.id === 'krishi-bhagya-ka') {
            score += 20;
            reasons.push('Entitled to enhanced subsidy assistance (up to 90%-100% grants) under special category guidelines.');
          }
        }
      }

      // Score clamping
      score = Math.max(0, Math.min(100, score));

      if (score >= 35) {
        results.push({
          scheme,
          relevanceScore: score,
          matchReasons: reasons.length > 0 ? reasons : ['Your agricultural profile matches published guidelines.'],
          eligibilityNote: 'You may be eligible based on the published criteria. Please verify the official requirements before applying.',
        });
      }
    }

    results.sort((a, b) => b.relevanceScore - a.relevanceScore);
    return results;
  }

  public updateScheme(
    schemeId: string,
    updates: Partial<VerifiedScheme>,
    performedBy: string = 'Authorized Agronomist',
    auditReason: string = 'Periodic scheme parameter update from Ministry Gazette',
  ): { success: boolean; scheme?: VerifiedScheme; message: string } {
    this.initialize();
    const index = this.schemes.findIndex((s) => s.id === schemeId || s.scheme_id === schemeId);
    if (index === -1) {
      return { success: false, message: `Scheme with id '${schemeId}' not found.` };
    }

    const current = this.schemes[index];
    const changes: Record<string, { from: any; to: any }> = {};

    for (const key of Object.keys(updates) as (keyof VerifiedScheme)[]) {
      if (updates[key] !== undefined && updates[key] !== (current as any)[key]) {
        changes[key as string] = {
          from: (current as any)[key],
          to: updates[key],
        };
      }
    }

    const today = new Date().toISOString().split('T')[0];
    const updatedScheme: VerifiedScheme = {
      ...current,
      ...updates,
      last_updated: today,
      last_verified: updates.last_verified || current.last_verified || today,
      lastVerifiedDate: updates.last_verified || current.lastVerifiedDate || today,
    };

    this.schemes[index] = updatedScheme;
    this.persistSchemes();

    this.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      schemeId,
      schemeName: updatedScheme.name,
      action: updates.status === 'archived' ? 'archived' : 'updated',
      performedBy,
      timestamp: new Date().toISOString(),
      details: auditReason,
      changes,
    });
    this.persistAudit();

    return {
      success: true,
      scheme: updatedScheme,
      message: `Scheme '${updatedScheme.name}' updated successfully and logged in audit registry.`,
    };
  }

  public addScheme(
    scheme: VerifiedScheme,
    performedBy: string = 'Authorized Agronomist',
  ): { success: boolean; scheme?: VerifiedScheme; message: string } {
    this.initialize();
    const existing = this.schemes.find((s) => s.id === scheme.id || s.scheme_id === scheme.scheme_id);
    if (existing) {
      return { success: false, message: `Scheme with id '${scheme.id || scheme.scheme_id}' already exists.` };
    }

    this.schemes.push(scheme);
    this.persistSchemes();

    this.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      schemeId: scheme.scheme_id || scheme.id,
      schemeName: scheme.name,
      action: 'created',
      performedBy,
      timestamp: new Date().toISOString(),
      details: `New scheme '${scheme.name}' added to verified registry.`,
    });
    this.persistAudit();

    return {
      success: true,
      scheme,
      message: `Scheme '${scheme.name}' added successfully.`,
    };
  }

  public getAuditLogs(): SchemeAuditLogEntry[] {
    this.initialize();
    return [...this.auditLogs];
  }
}

export const schemesService = new SchemesService();
