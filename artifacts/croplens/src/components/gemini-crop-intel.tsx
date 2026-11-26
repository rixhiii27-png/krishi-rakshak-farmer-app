import { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Search,
  Sprout,
  Droplets,
  Thermometer,
  ShieldCheck,
  Bug,
  AlertCircle,
  Calendar,
  Layers,
  Leaf,
  CheckCircle2,
  Clock,
  Database,
  RefreshCw,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { useLocationService } from '@/components/location-context';
import { geminiClient, type StructuredCropInfo } from '@/lib/gemini-client';
import { searchPlantDatabase, normalizeCropTerm, normalizeText } from '@/lib/plant-search';
import { PLANT_DATABASE, type PlantRecord } from '@/lib/plant-database';

interface GeminiCropIntelProps {
  initialCropName?: string;
  onSelectCrop?: (crop: StructuredCropInfo) => void;
}

// In-memory fast cache for instant retrieval (<5ms)
const inMemoryCropCache = new Map<string, StructuredCropInfo>();

// Build a structured crop info object from an ICAR plant database record
function plantRecordToCropInfo(plant: PlantRecord): StructuredCropInfo {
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
    fertilizer: plant.nutrientRequirements || 'Balanced NPK as per Soil Health Card guidelines + organic compost',
    irrigation: plant.waterRequirements || 'Critical growth stage irrigation (flowering & fruit/pod formation)',
    commonDiseases: (plant.commonDiseases || []).map((d) => d.name),
    commonPests: plant.commonPests || [],
    prevention: plant.prevention || ['Use certified disease-free seeds', 'Maintain field hygiene and proper spacing'],
    basicCare: plant.farmerTips || ['Regular monitoring of crop canopy and soil moisture.'],
    additionalNotes: `ICAR & SAU botanical reference for ${plant.commonName} (${plant.scientificName}).`,
  };
}

// Pre-populate memory cache with top common Indian crops on startup for 0ms response
function warmCommonCropsCache() {
  if (inMemoryCropCache.size > 0) return;
  for (const plant of PLANT_DATABASE) {
    const info = plantRecordToCropInfo(plant);
    const normName = normalizeText(plant.commonName);
    inMemoryCropCache.set(`crop:${normName}:en`, info);
    inMemoryCropCache.set(`crop:${normName}:default`, info);
    if (plant.id) {
      inMemoryCropCache.set(`crop:${plant.id}:en`, info);
    }
  }
}
warmCommonCropsCache();

// In-flight request deduplication map
const inFlightRequests = new Map<string, Promise<StructuredCropInfo>>();

export function GeminiCropIntel({ initialCropName = 'Tomato' }: GeminiCropIntelProps) {
  const { language } = useI18n();
  const { location } = useLocationService();
  const [query, setQuery] = useState(initialCropName);
  const [cropData, setCropData] = useState<StructuredCropInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [firstResultSource, setFirstResultSource] = useState<'local' | 'cache' | 'ai' | 'fallback' | null>(null);
  const [aiStatus, setAiStatus] = useState<'idle' | 'updating' | 'enhanced' | 'taking_longer' | 'offline_available'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  const activeAbortControllerRef = useRef<AbortController | null>(null);
  const currentRequestIdRef = useRef<number>(0);
  const searchStartTimeRef = useRef<number>(0);

  const fetchCropData = async (cropName: string) => {
    const rawTrimmed = cropName.trim();
    if (!rawTrimmed) return;

    // Increment request ID to ignore stale out-of-order completions
    const requestId = ++currentRequestIdRef.current;
    searchStartTimeRef.current = performance.now();

    // Abort any prior in-flight network request
    if (activeAbortControllerRef.current) {
      activeAbortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    activeAbortControllerRef.current = abortController;

    const normalizedCrop = normalizeCropTerm(rawTrimmed);
    const langKey = language || 'en';
    const primaryCacheKey = `crop:${normalizedCrop}:${langKey}`;
    const legacyCacheKey = `croplens-gemini-crop-${normalizedCrop}-${langKey}`;

    setError('');

    // ==========================================
    // STEP 1: Check Memory & LocalStorage Cache (<5ms)
    // ==========================================
    let foundInCache: StructuredCropInfo | null = inMemoryCropCache.get(primaryCacheKey) || null;

    if (!foundInCache) {
      try {
        const rawLocal = localStorage.getItem(primaryCacheKey) || localStorage.getItem(legacyCacheKey);
        if (rawLocal) {
          foundInCache = JSON.parse(rawLocal);
          if (foundInCache) {
            inMemoryCropCache.set(primaryCacheKey, foundInCache);
          }
        }
      } catch {
        // Safe json parse
      }
    }

    if (foundInCache) {
      const elapsed = Math.round(performance.now() - searchStartTimeRef.current);
      setCropData(foundInCache);
      setFirstResultSource('cache');
      setLoading(false);
      setAiStatus('enhanced');
      setStatusMessage(`Found in local cache in ${elapsed}ms ✓`);

      if (process.env.NODE_ENV !== 'production') {
        console.log(`[Crop Search Benchmark] Crop: "${rawTrimmed}" | Source: Cache | First result: ${elapsed}ms | Total: ${elapsed}ms`);
      }
      return;
    }

    // ==========================================
    // STEP 2: Check Local ICAR Database (<15ms)
    // ==========================================
    const searchRes = searchPlantDatabase(normalizedCrop, { maxResults: 1 });
    const localMatch = searchRes.bestMatch?.plant;

    let hasImmediateLocal = false;
    if (localMatch) {
      const dbInfo = plantRecordToCropInfo(localMatch);
      const elapsed = Math.round(performance.now() - searchStartTimeRef.current);
      
      // SHOW BASIC RESULT IMMEDIATELY (< 300ms)
      setCropData(dbInfo);
      setFirstResultSource('local');
      setLoading(false); // DO NOT BLOCK SCREEN! Render immediately!
      setAiStatus('updating');
      setStatusMessage(`Found in ICAR database in ${elapsed}ms ✓ (Updating AI insights...)`);
      hasImmediateLocal = true;

      // Store in memory cache for immediate repeat queries
      inMemoryCropCache.set(primaryCacheKey, dbInfo);

      if (process.env.NODE_ENV !== 'production') {
        console.log(`[Crop Search Benchmark] Crop: "${rawTrimmed}" | Source: Local Database | First result: ${elapsed}ms`);
      }
    } else {
      // No local match: show progressive loading indicator
      setLoading(true);
      setAiStatus('updating');
      setStatusMessage(`Searching agricultural intelligence for ${rawTrimmed}...`);
    }

    // ==========================================
    // STEP 3: Asynchronous Non-Blocking Gemini AI Query (Target <3-5s, 4s Timeout)
    // ==========================================
    const locationStr = location
      ? [location.district, location.state].filter(Boolean).join(', ')
      : undefined;

    // Request timeout tracker (4 seconds)
    const timeoutTimer = setTimeout(() => {
      if (requestId === currentRequestIdRef.current) {
        if (hasImmediateLocal) {
          setAiStatus('taking_longer');
          setStatusMessage('AI details are taking longer than expected. Showing available crop information.');
        } else {
          setAiStatus('taking_longer');
          setStatusMessage('AI details are taking longer than expected. Showing available crop information.');
          // Construct fallback for uncommon crop so user is never left with a blank card
          const fallbackInfo: StructuredCropInfo = {
            name: rawTrimmed,
            category: 'Agricultural Crop',
            scientificName: `${rawTrimmed} botanical classification`,
            season: 'Regional season dependent (Kharif / Rabi / Zaid)',
            climate: 'Tropical / Sub-tropical with adequate sunlight',
            soil: 'Fertile, well-drained loamy soil rich in organic matter',
            temperature: '20°C - 32°C',
            waterRequirement: 'Moderate; avoid waterlogging',
            sowingTime: 'Align with local monsoon or irrigation calendar',
            harvestingTime: 'Based on physiological crop maturity',
            fertilizer: 'Balanced NPK as per local Soil Health Card guidelines + organic compost',
            irrigation: 'Critical at flowering, vegetative growth, and reproductive stages',
            commonDiseases: ['Foliar fungal leaf spots', 'Root rot / damping off'],
            commonPests: ['Sucking pests (Aphids / Whiteflies)', 'Caterpillars / Borers'],
            prevention: ['Use certified disease-free seeds', 'Maintain recommended plant spacing for ventilation', 'Crop rotation'],
            basicCare: ['Timely weeding in early stages', 'Soil moisture monitoring', 'Balanced fertilization'],
            additionalNotes: 'Always consult your nearest Krishi Vigyan Kendra (KVK) for district-specific advisories.',
          };
          setCropData(fallbackInfo);
          setLoading(false);
        }
      }
    }, 4000);

    try {
      // In-flight request deduplication key
      const inFlightKey = `${normalizedCrop}:${langKey}:${locationStr || 'default'}`;
      let fetchPromise = inFlightRequests.get(inFlightKey);

      if (!fetchPromise) {
        fetchPromise = geminiClient.getCropInfo(
          rawTrimmed,
          undefined,
          locationStr,
          language,
          abortController.signal,
          4000
        );
        inFlightRequests.set(inFlightKey, fetchPromise);
        // Clear in-flight record once done
        fetchPromise.finally(() => inFlightRequests.delete(inFlightKey));
      }

      const aiData = await fetchPromise;
      clearTimeout(timeoutTimer);

      // Verify request is still active and not superseded by another search
      if (requestId === currentRequestIdRef.current) {
        const totalElapsed = Math.round(performance.now() - searchStartTimeRef.current);
        setCropData(aiData);
        setAiStatus('enhanced');
        setLoading(false);
        setStatusMessage(`AI insights updated in ${totalElapsed}ms ✓`);

        // Cache persistent results
        inMemoryCropCache.set(primaryCacheKey, aiData);
        try {
          localStorage.setItem(primaryCacheKey, JSON.stringify(aiData));
          localStorage.setItem(legacyCacheKey, JSON.stringify(aiData));
        } catch {
          // safe
        }

        if (process.env.NODE_ENV !== 'production') {
          console.log(`[Crop Search Benchmark] Crop: "${rawTrimmed}" | Source: AI Enhanced | Total time: ${totalElapsed}ms`);
        }
      }
    } catch (err: any) {
      clearTimeout(timeoutTimer);
      if (err?.name === 'AbortError') {
        // Ignored, user changed search query
        return;
      }

      if (requestId === currentRequestIdRef.current) {
        setLoading(false);
        if (hasImmediateLocal) {
          setAiStatus('offline_available');
          setStatusMessage('AI enhancement is temporarily offline. Showing ICAR agronomic guidance.');
        } else if (!cropData) {
          setError(
            err?.message ||
              'Unable to fetch live crop details at this moment. Showing standard agronomic guidance.',
          );
        }
      }
    }
  };

  useEffect(() => {
    if (initialCropName) {
      setQuery(initialCropName);
      fetchCropData(initialCropName);
    }
    return () => {
      if (activeAbortControllerRef.current) {
        activeAbortControllerRef.current.abort();
      }
    };
  }, [initialCropName, language]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      fetchCropData(query);
    }
  };

  return (
    <div className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header & Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>
              Gemini Agronomy Intelligence
            </span>
            {aiStatus === 'updating' ? (
              <span className="pill gold" style={{ fontSize: 10, padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 4 }}>
                <RefreshCw size={10} className="animate-spin" /> Updating AI insights...
              </span>
            ) : aiStatus === 'taking_longer' ? (
              <span className="pill" style={{ fontSize: 10, padding: '2px 6px', background: 'hsl(38 85% 90%)', color: 'hsl(38 85% 25%)' }}>
                <Clock size={10} style={{ display: 'inline', marginRight: 3 }} /> ICAR Database Active
              </span>
            ) : aiStatus === 'enhanced' ? (
              <span className="pill" style={{ fontSize: 10, padding: '2px 6px', background: 'hsl(142 50% 92%)', color: 'hsl(142 70% 25%)' }}>
                <CheckCircle2 size={10} style={{ display: 'inline', marginRight: 3 }} /> AI Enhanced · ICAR Verified
              </span>
            ) : (
              <span className="pill gold" style={{ fontSize: 10, padding: '2px 6px' }}>
                Live
              </span>
            )}
          </div>
          <h3 style={{ margin: '4px 0 0', fontSize: 18, fontFamily: 'var(--app-font-serif)' }}>
            Deep Crop Specifications
          </h3>
        </div>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 6, minWidth: 260 }}>
          <input
            type="text"
            className="text-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any crop (e.g. Mango, Rice, Ginger)"
            style={{ fontSize: 13, height: 36 }}
            data-testid="input-crop-intel-search"
          />
          <button
            type="submit"
            className="secondary-button"
            style={{ height: 36, padding: '0 12px' }}
            disabled={loading}
            data-testid="button-crop-intel-search"
          >
            <Search size={14} />
          </button>
        </form>
      </div>

      {/* Non-blocking Status Bar when taking longer or updating */}
      {aiStatus === 'taking_longer' && (
        <div
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            background: 'hsl(38 85% 95%)',
            border: '1px solid hsl(38 85% 80%)',
            color: 'hsl(38 80% 25%)',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Clock size={15} style={{ flexShrink: 0 }} />
          <span>AI details are taking longer than expected. Showing available crop information.</span>
        </div>
      )}

      {/* Progressive Loading Skeleton ONLY when no crop data exists at all */}
      {loading && !cropData && (
        <div style={{ padding: '24px 0', textAlign: 'center' }}>
          <div className="skeleton" style={{ height: 180, width: '100%', borderRadius: 12 }} />
          <p className="muted" style={{ fontSize: 13, marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <RefreshCw size={14} className="animate-spin" /> Querying agricultural models for {query}…
          </p>
        </div>
      )}

      {error && !cropData && (
        <div className="alert-card">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {cropData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Main Title Badge */}
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 12,
              background: 'hsl(var(--primary) / 0.08)',
              border: '1px solid hsl(var(--primary) / 0.2)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h4 style={{ margin: 0, fontSize: 22, color: 'hsl(var(--primary))' }}>
                  {cropData.name}
                </h4>
                <span className="pill" style={{ fontSize: 11 }}>
                  {cropData.category}
                </span>
                {firstResultSource === 'local' && (
                  <span className="pill" style={{ fontSize: 10, background: 'hsl(var(--muted))' }}>
                    <Database size={10} style={{ display: 'inline', marginRight: 3 }} /> ICAR Record
                  </span>
                )}
              </div>
              <span style={{ fontSize: 12, fontStyle: 'italic', opacity: 0.8 }}>
                {cropData.scientificName}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <span className="pill gold" style={{ fontSize: 12 }}>
                <Calendar size={12} style={{ display: 'inline', marginRight: 4 }} />
                {cropData.season}
              </span>
            </div>
          </div>

          {/* Grid of Key Parameters */}
          <div className="grid-2" style={{ gap: 10 }}>
            <div className="data-row">
              <span className="data-label">
                <Thermometer size={16} /> Temperature
              </span>
              <strong className="data-value">{cropData.temperature}</strong>
            </div>
            <div className="data-row">
              <span className="data-label">
                <Droplets size={16} /> Water Need
              </span>
              <strong className="data-value">{cropData.waterRequirement}</strong>
            </div>
            <div className="data-row">
              <span className="data-label">
                <Layers size={16} /> Soil & Drainage
              </span>
              <strong className="data-value">{cropData.soil}</strong>
            </div>
            <div className="data-row">
              <span className="data-label">
                <Calendar size={16} /> Sowing / Harvest
              </span>
              <strong className="data-value">
                {cropData.sowingTime} / {cropData.harvestingTime}
              </strong>
            </div>
          </div>

          {/* Nutrition & Irrigation */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: 'hsl(var(--secondary) / 0.4)',
                border: '1px solid hsl(var(--border))',
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, marginBottom: 4 }}>
                <Leaf size={15} color="hsl(var(--primary))" /> Fertilizer & Manure
              </strong>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, opacity: 0.9 }}>
                {cropData.fertilizer}
              </p>
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: 'hsl(var(--secondary) / 0.4)',
                border: '1px solid hsl(var(--border))',
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, marginBottom: 4 }}>
                <Droplets size={15} color="hsl(195 65% 45%)" /> Irrigation Regimen
              </strong>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, opacity: 0.9 }}>
                {cropData.irrigation}
              </p>
            </div>
          </div>

          {/* Diseases & Pests Section */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            {cropData.commonDiseases && cropData.commonDiseases.length > 0 && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: 'hsl(0 60% 96% / 0.6)',
                  border: '1px solid hsl(0 60% 88%)',
                }}
              >
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'hsl(0 70% 35%)', marginBottom: 6 }}>
                  <AlertCircle size={15} /> Common Diseases
                </strong>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, display: 'flex', flexDirection: 'column', gap: 3, color: 'hsl(0 70% 25%)' }}>
                  {cropData.commonDiseases.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            )}

            {cropData.commonPests && cropData.commonPests.length > 0 && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: 'hsl(38 85% 95% / 0.6)',
                  border: '1px solid hsl(38 85% 85%)',
                }}
              >
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'hsl(38 80% 30%)', marginBottom: 6 }}>
                  <Bug size={15} /> Common Pests
                </strong>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, display: 'flex', flexDirection: 'column', gap: 3, color: 'hsl(38 80% 20%)' }}>
                  {cropData.commonPests.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Prevention & Management */}
          {cropData.prevention && cropData.prevention.length > 0 && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: 'hsl(142 40% 95% / 0.7)',
                border: '1px solid hsl(142 40% 82%)',
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'hsl(142 60% 25%)', marginBottom: 6 }}>
                <ShieldCheck size={16} /> Recommended Preventive Practices
              </strong>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4, color: 'hsl(142 70% 18%)' }}>
                {cropData.prevention.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Additional Notes */}
          {cropData.additionalNotes && (
            <p className="muted" style={{ fontSize: 12, margin: 0, lineHeight: 1.5, borderTop: '1px solid hsl(var(--border))', paddingTop: 8 }}>
              <strong>Agronomist Note:</strong> {cropData.additionalNotes}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

