import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import {
  Satellite,
  Navigation,
  MapPin,
  Search,
  Pencil,
  RotateCcw,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowLeft,
  X,
  Loader2,
  RefreshCw,
  HelpCircle,
  Sliders,
  ChevronDown,
  Volume2,
  Mic,
  Radio,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { useLocationService } from '@/components/location-context';
import {
  GeoPoint,
  SatelliteAnalysisResult,
  HistoricalAnalysisResult,
  PredictiveIntelligenceResult,
  analyzeFarm,
  getFarmHistory,
  fetchPredictiveIntelligence,
  searchFarmLocations,
  LocationSearchResult,
  calculateClientPolygonArea,
  toggleFarmMonitoring,
} from '@/lib/satellite-client';
import { FarmMap } from '@/components/satellite/farm-map';
import { FarmDashboard } from '@/components/satellite/farm-dashboard';
import { speakText } from '@/lib/voice';

const CROP_OPTIONS = [
  'Unknown / Unspecified',
  'Rice (Paddy)',
  'Wheat',
  'Tomato',
  'Maize (Corn)',
  'Sugarcane',
  'Cotton',
  'Groundnut',
  'Potato',
  'Soybean',
  'Mustard',
  'Onion',
  'Chilli',
  'Gram / Pulses',
  'Other Crop',
];

const LOADING_STEPS = [
  'Searching Copernicus Sentinel-2 STAC catalog...',
  'Filtering cloud & shadow masks (SCL)...',
  'Extracting Red (B04), NIR (B08), and SWIR (B11) bands...',
  'Calculating pixel-accurate NDVI & NDMI indices...',
  'Retrieving historical weather & multi-date observations...',
  'Executing Phase 3 Predictive Farm Risk Engine...',
  'Generating 7-14 day vegetation trajectory & Krishi AI insights...',
];

export const SatellitePage: React.FC = () => {
  const { t, language } = useI18n();
  const { location: deviceLocation, refreshLocation } = useLocationService();

  // Farm location state
  const [center, setCenter] = useState<GeoPoint>(() => {
    if (deviceLocation && !isNaN(deviceLocation.latitude) && !isNaN(deviceLocation.longitude)) {
      return { lat: deviceLocation.latitude, lng: deviceLocation.longitude };
    }
    return { lat: 12.5234, lng: 76.8972 };
  });

  const [farmName, setFarmName] = useState<string>(() => {
    return deviceLocation?.placeName || deviceLocation?.district || 'My Farm Field';
  });

  const [mode, setMode] = useState<'polygon' | 'point'>('point');
  const [polygon, setPolygon] = useState<GeoPoint[]>([]);
  const [radiusMeters, setRadiusMeters] = useState<number>(300);
  const [selectedCrop, setSelectedCrop] = useState<string>('Unknown / Unspecified');
  const [dateRangeDays, setDateRangeDays] = useState<number>(75);
  const [selectedPeriod, setSelectedPeriod] = useState<number>(90);
  const [isMonitoringEnabled, setIsMonitoringEnabled] = useState<boolean>(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  // Analysis, History & Phase 3 Predictive state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<SatelliteAnalysisResult | null>(null);
  const [historyResult, setHistoryResult] = useState<HistoricalAnalysisResult | null>(null);
  const [predictiveResult, setPredictiveResult] = useState<PredictiveIntelligenceResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Synchronize with device location if available on mount
  useEffect(() => {
    if (deviceLocation && !analysisResult) {
      setCenter({ lat: deviceLocation.latitude, lng: deviceLocation.longitude });
      if (deviceLocation.placeName || deviceLocation.district) {
        setFarmName(`${deviceLocation.placeName || deviceLocation.district} Farm`);
      }
    }
  }, [deviceLocation]);

  // Handle location search with debounce
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const results = await searchFarmLocations(searchQuery);
      setSearchResults(results);
      setIsSearching(false);
      setShowSearchDropdown(true);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Loading step progression
  useEffect(() => {
    if (!isAnalyzing) {
      setLoadingStepIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setLoadingStepIndex((prev) => {
        if (prev < LOADING_STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 1800);

    return () => clearInterval(interval);
  }, [isAnalyzing]);

  // Use My Location
  const handleUseMyLocation = async () => {
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const newPt = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            setCenter(newPt);
            setPolygon([]);
            setFarmName('My Current Location Farm');
            setErrorMessage(null);
          },
          (err) => {
            console.warn('[Satellite] Geolocation permission error:', err);
            setErrorMessage('Location permission was denied. You can select your farm directly on the map or type your village name.');
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      } else {
        await refreshLocation();
      }
    } catch {
      setErrorMessage('Could not retrieve device location. Please search for your village or tap the map.');
    }
  };

  // Select location from search
  const handleSelectSearchResult = (res: LocationSearchResult) => {
    const lat = parseFloat(res.lat);
    const lng = parseFloat(res.lon);
    if (!isNaN(lat) && !isNaN(lng)) {
      setCenter({ lat, lng });
      setPolygon([]);
      setFarmName(res.display_name.split(',')[0] || 'Selected Farm');
      setShowSearchDropdown(false);
      setSearchQuery('');
      setErrorMessage(null);
    }
  };

  // Run Real Satellite Analysis (Phase 1 + Phase 2 History & NDMI)
  const handleAnalyzeFarm = async (periodOverride?: number) => {
    setIsAnalyzing(true);
    setErrorMessage(null);
    abortControllerRef.current = new AbortController();

    const period = periodOverride || selectedPeriod;

    try {
      const cropClean = selectedCrop === 'Unknown / Unspecified' ? undefined : selectedCrop;
      const farmPayload = {
        center,
        polygon: mode === 'polygon' && polygon.length >= 3 ? polygon : undefined,
        radiusMeters: mode === 'point' ? radiusMeters : undefined,
        cropType: cropClean,
        farmName,
        language,
        dateRangeDays,
      };

      // 1. Fetch current observation
      const res = await analyzeFarm(farmPayload, abortControllerRef.current.signal);
      setAnalysisResult(res);

      if (res.dataQuality === 'UNAVAILABLE') {
        setErrorMessage(res.qualityReason || 'Satellite data unavailable. No cloud-free Copernicus observation was found within the recent observation window.');
      }

      // 2. Fetch historical time-series observations & weather correlation
      try {
        const hist = await getFarmHistory(
          {
            ...farmPayload,
            periodDays: period,
          },
          abortControllerRef.current.signal
        );
        if (hist && hist.success) {
          setHistoryResult(hist);
        }
      } catch (histErr) {
        console.warn('[Satellite Page] History retrieval warning:', histErr);
      }

      // 3. Fetch Phase 3 Predictive Farm Intelligence
      try {
        const pred = await fetchPredictiveIntelligence(
          farmPayload,
          abortControllerRef.current.signal
        );
        if (pred && pred.success) {
          setPredictiveResult(pred);
        }
      } catch (predErr) {
        console.warn('[Satellite Page] Predictive intelligence retrieval warning:', predErr);
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error('[Satellite Page] Analysis failed:', err);
      setErrorMessage(err.message || 'Satellite service authentication or processing is temporarily unavailable. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Period Change Handler
  const handlePeriodChange = async (days: number) => {
    setSelectedPeriod(days);
    if (analysisResult) {
      try {
        const cropClean = selectedCrop === 'Unknown / Unspecified' ? undefined : selectedCrop;
        const hist = await getFarmHistory({
          center,
          polygon: mode === 'polygon' && polygon.length >= 3 ? polygon : undefined,
          radiusMeters: mode === 'point' ? radiusMeters : undefined,
          cropType: cropClean,
          farmName,
          language,
          periodDays: days,
        });
        if (hist && hist.success) {
          setHistoryResult(hist);
        }
      } catch (e) {
        console.error('Failed to reload history for period:', e);
      }
    }
  };

  // Toggle Monitoring
  const handleToggleMonitoring = async (enabled: boolean) => {
    setIsMonitoringEnabled(enabled);
    try {
      await toggleFarmMonitoring(`farm_${center.lat.toFixed(3)}_${center.lng.toFixed(3)}`, enabled);
    } catch (e) {
      console.error('Monitoring toggle error:', e);
    }
  };

  // Cancel Analysis
  const handleCancelAnalysis = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsAnalyzing(false);
  };

  // Voice command shortcut handler
  const handleVoiceShortcut = (cmd: string) => {
    if (!analysisResult) {
      speakText('Please analyze your farm first to retrieve Copernicus satellite data.', language);
      return;
    }

    if (cmd === 'history') {
      const trend = historyResult?.vegetationTrend || 'stable';
      speakText(`Your farm history shows that vegetation activity is currently ${trend} across recent satellite observations.`, language);
    } else if (cmd === 'moisture') {
      const cond = analysisResult.moistureCondition || 'moderate moisture';
      speakText(`Canopy moisture condition is currently indicated as ${cond}, with an average NDMI of ${(analysisResult.meanNDMI ?? 0.15).toFixed(2)}.`, language);
    } else if (cmd === 'alerts') {
      const alertCount = historyResult?.alerts?.length || 0;
      if (alertCount === 0) {
        speakText('No critical vegetation or moisture stress alerts are currently active for your farm.', language);
      } else {
        speakText(`There are ${alertCount} automated alerts for your farm. The primary alert is ${historyResult?.alerts[0]?.title}.`, language);
      }
    } else if (cmd === 'explain') {
      if (analysisResult.aiAgronomicInsight) {
        speakText(analysisResult.aiAgronomicInsight, language);
      }
    }
  };

  // Area calculation
  const calculatedArea = mode === 'polygon' && polygon.length >= 3
    ? calculateClientPolygonArea(polygon)
    : {
        hectares: Number(((Math.PI * radiusMeters * radiusMeters) / 10000).toFixed(2)),
        acres: Number(((Math.PI * radiusMeters * radiusMeters) / 4046.86).toFixed(2)),
      };

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-12">
      {/* 1. TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div>
          <div className="flex items-center gap-2">
            <span className="eyebrow text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 font-bold">
              <Satellite className="w-3.5 h-3.5" />
              <span>COPERNICUS SENTINEL-2 &bull; PHASE 2 INTELLIGENCE</span>
            </span>
          </div>
          <h1 className="page-title text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
            Satellite Intelligence
          </h1>
          <p className="page-lede text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
            Historical vegetation monitoring, NDMI canopy moisture, weather correlation, and automatic stress detection.
          </p>
        </div>

        <Link
          href="/"
          className="ghost-button header-action self-start sm:self-auto"
          data-testid="link-back-home"
        >
          <ArrowLeft size={16} /> <span>{t('common.backHome') || 'Home'}</span>
        </Link>
      </div>

      {/* 2. PRIMARY ACTIONS BAR (A: Use My Location, B: Select Farm on Map, C: Search Farm) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-2.5">
          {/* Action A: Use My Location */}
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="flex-1 px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.98]"
            data-testid="btn-use-my-location"
          >
            <Navigation className="w-4 h-4 shrink-0" />
            <span>Use My Location</span>
          </button>

          {/* Action B: Select Farm on Map Toggle */}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'polygon' ? 'point' : 'polygon');
            }}
            className={`flex-1 px-4 py-3 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-colors ${
              mode === 'polygon'
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm font-black'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-200'
            }`}
            data-testid="btn-select-farm-polygon"
          >
            <Pencil className="w-4 h-4 shrink-0" />
            <span>{mode === 'polygon' ? 'Drawing Polygon Mode' : 'Draw Boundary (Polygon)'}</span>
          </button>

          {/* Action C: Search Farm Location */}
          <div className="relative flex-[1.4]">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  if (searchResults.length > 0) setShowSearchDropdown(true);
                }}
                placeholder="Search village, taluk, district..."
                className="w-full pl-9 pr-8 py-3 text-xs sm:text-sm rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                data-testid="input-search-farm"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                  }}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Search Suggestions Dropdown */}
            {showSearchDropdown && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-30 max-h-60 overflow-y-auto">
                {searchResults.map((res, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSearchResult(res)}
                    className="w-full text-left p-3 hover:bg-emerald-500/10 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0 text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2"
                  >
                    <MapPin className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{res.display_name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Selected Farm Information Strip */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1 font-bold text-slate-900 dark:text-white">
              <MapPin className="w-3.5 h-3.5 text-emerald-500" />
              <span>{farmName}</span>
            </span>
            <span>
              Lat: <strong>{center.lat.toFixed(4)}</strong>, Lng: <strong>{center.lng.toFixed(4)}</strong>
            </span>
            <span>
              Area: <strong>{calculatedArea.hectares} ha</strong> ({calculatedArea.acres} acres)
            </span>
          </div>

          {/* Mode-specific radius toggle if point mode */}
          {mode === 'point' && (
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span className="text-[11px] font-semibold">Radius:</span>
              {[150, 300, 500, 1000].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRadiusMeters(r)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                    radiusMeters === r
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {r >= 1000 ? '1km' : `${r}m`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3. INTERACTIVE FARM MAP */}
      <FarmMap
        center={center}
        polygon={polygon}
        radiusMeters={radiusMeters}
        mode={mode}
        onLocationSelect={(pt) => {
          setCenter(pt);
          setErrorMessage(null);
        }}
        onPolygonChange={(newPoly) => {
          setPolygon(newPoly);
          if (newPoly.length >= 3) {
            setMode('polygon');
          }
        }}
        analysisResult={analysisResult}
        activeLayerType="ndvi"
      />

      {/* 4. CONFIGURATION: CROP TYPE & DATE RANGE */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Optional Crop Type */}
        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
            What crop are you growing? (Optional)
          </label>
          <div className="relative">
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white appearance-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {CROP_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
            Used to improve agronomic context. Satellite data alone does not claim exact crop identification.
          </span>
        </div>

        {/* Date Window */}
        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
            Copernicus Observation Window
          </label>
          <div className="relative">
            <select
              value={dateRangeDays}
              onChange={(e) => setDateRangeDays(parseInt(e.target.value, 10))}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white appearance-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value={30}>Past 30 Days (Prefer very fresh imagery)</option>
              <option value={60}>Past 60 Days (Balanced cloud avoidance)</option>
              <option value={90}>Past 90 Days (Monsoon / cloudy region fallback)</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
            Selects the clearest usable Copernicus Sentinel-2 pass with &lt;30% cloud cover.
          </span>
        </div>
      </div>

      {/* 5. PRIMARY "ANALYZE FARM" ACTION BUTTON */}
      {!isAnalyzing && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={() => handleAnalyzeFarm()}
              className="w-full sm:flex-1 py-4 px-6 rounded-3xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base sm:text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2.5 active:scale-[0.99]"
              data-testid="btn-analyze-farm"
            >
              <Satellite className="w-6 h-6 animate-pulse" />
              <span>Analyze Farm with Copernicus Sentinel-2 (Phase 2)</span>
            </button>

            {analysisResult && (
              <button
                type="button"
                onClick={() => handleAnalyzeFarm()}
                className="w-full sm:w-auto px-5 py-4 rounded-3xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm flex items-center justify-center gap-2 border border-slate-700 shadow-sm"
                title="Refresh Satellite Data"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>
            )}
          </div>

          {/* Quick Voice Shortcuts */}
          {analysisResult && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="text-slate-500 font-bold flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Voice Queries:</span>
              </span>
              {[
                { label: 'Show Farm History', cmd: 'history' },
                { label: 'Check Moisture Condition', cmd: 'moisture' },
                { label: 'Show Farm Alerts', cmd: 'alerts' },
                { label: 'Explain Report', cmd: 'explain' },
              ].map((v) => (
                <button
                  key={v.cmd}
                  type="button"
                  onClick={() => handleVoiceShortcut(v.cmd)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500/15 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  "{v.label}"
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. STEP-BY-STEP PROGRESS INTERFACE */}
      {isAnalyzing && (
        <div className="p-6 rounded-3xl bg-slate-900 text-white border border-emerald-500/40 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Executing Real Copernicus Multi-Band Analysis
                </h3>
                <p className="text-xs text-emerald-300 font-medium animate-pulse">
                  {LOADING_STEPS[loadingStepIndex]}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCancelAnalysis}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-rose-300 hover:text-white text-xs font-bold border border-slate-700 transition-colors"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-6 gap-2 pt-2">
            {LOADING_STEPS.map((step, idx) => (
              <div key={idx} className="flex flex-col gap-1.5">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${
                    idx <= loadingStepIndex
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-sm'
                      : 'bg-slate-800'
                  }`}
                />
                <span className="text-[10px] text-slate-400 hidden sm:block truncate">
                  {step.split(' ')[0]}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. ERROR NOTIFICATION */}
      {errorMessage && (
        <div className="p-4 rounded-3xl bg-rose-500/10 border-2 border-rose-500/30 text-rose-950 dark:text-rose-200 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-black text-xs uppercase tracking-wider text-rose-800 dark:text-rose-300">
              Notice
            </h4>
            <p className="text-xs leading-relaxed mt-0.5">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-rose-400 hover:text-rose-600 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 8. SATELLITE FARM REPORT DASHBOARD */}
      {analysisResult && analysisResult.success && (
        <FarmDashboard
          data={analysisResult}
          historyData={historyResult}
          predictiveData={predictiveResult}
          onRefresh={() => handleAnalyzeFarm()}
          selectedPeriod={selectedPeriod}
          onPeriodChange={handlePeriodChange}
          isMonitoringEnabled={isMonitoringEnabled}
          onToggleMonitoring={handleToggleMonitoring}
        />
      )}
    </div>
  );
};
