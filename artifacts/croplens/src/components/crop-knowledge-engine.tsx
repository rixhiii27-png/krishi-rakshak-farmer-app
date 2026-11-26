import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Mic,
  MicOff,
  Sprout,
  Leaf,
  Layers,
  Database,
  Sparkles,
  ChevronRight,
  BookOpen,
  Info,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Droplets,
  Thermometer,
  SunMedium,
  Wind,
  Globe2,
  Calendar,
  Volume2,
  X,
  Clock,
  Filter,
  Activity,
  ArrowRight,
  Bug,
  RefreshCw,
  Share2,
  WifiOff,
} from 'lucide-react';
import {
  searchCropsKnowledge,
  fetchCropDetails,
  fetchCropCategories,
  fetchCropEngineStats,
  subscribeToDatabaseUpdates,
  getCurrentCatalogCount,
  SearchMatchSummary,
  CropDetailedRecord,
  CropCategorySummary,
  CropKnowledgeEngineStats,
  getOfflineCachedCrops,
  getFavoriteCropIds,
  toggleFavoriteCropId,
} from '@/lib/crop-knowledge-client';
import { useI18n } from '@/components/i18n-context';
import { speakText } from '@/lib/voice';

interface CropKnowledgeEngineProps {
  onSelectCropForDiagnosis?: (cropName: string) => void;
  onSelectCropForTracker?: (cropName: string) => void;
}

export const CropKnowledgeEngine: React.FC<CropKnowledgeEngineProps> = ({
  onSelectCropForDiagnosis,
  onSelectCropForTracker,
}) => {
  const { language } = useI18n();

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [onlyAgroCrops, setOnlyAgroCrops] = useState(false);
  const [results, setResults] = useState<SearchMatchSummary[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [actualTotalRecords, setActualTotalRecords] = useState<number>(() => getCurrentCatalogCount());
  const [executionTime, setExecutionTime] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<CropCategorySummary[]>([]);

  // Voice Search State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Detailed Modal State
  const [selectedCropId, setSelectedCropId] = useState<string | null>(null);
  const [detailedCrop, setDetailedCrop] = useState<CropDetailedRecord | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [detailTab, setDetailTab] = useState<'overview' | 'cultivation' | 'management' | 'pests' | 'languages' | 'sources'>('overview');

  // Stats & Health Report Modal
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [stats, setStats] = useState<CropKnowledgeEngineStats | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);

  // Offline Cached & Favorites
  const [recentCrops, setRecentCrops] = useState<CropDetailedRecord[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  // Debounce ref
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load categories & initial popular crops on mount, and subscribe to catalog upgrade
  useEffect(() => {
    fetchCropCategories().then((cats) => {
      if (cats && cats.length > 0) setCategories(cats);
    });
    setRecentCrops(getOfflineCachedCrops().slice(0, 6));
    setFavoriteIds(getFavoriteCropIds());
    performSearch('', 'all', false);

    const unsubscribe = subscribeToDatabaseUpdates((newStats) => {
      setActualTotalRecords(newStats.totalRecords);
      fetchCropCategories().then((cats) => {
        if (cats && cats.length > 0) setCategories(cats);
      });
      performSearch(searchTerm, selectedCategory, onlyAgroCrops);
    });

    return () => unsubscribe();
  }, []);

  // Search execution (100% Offline Local Engine)
  const performSearch = async (queryText: string, cat: string, onlyAgro: boolean) => {
    setIsLoading(true);
    try {
      const res = await searchCropsKnowledge({
        q: queryText,
        category: cat === 'all' ? undefined : cat,
        language: language,
        limit: 24,
        onlyWithAgronomicData: onlyAgro,
      });

      const rawList = res.results || [];
      const seen = new Set<string>();
      const deduplicated = rawList.filter((item) => {
        if (!item?.id || seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });

      setResults(deduplicated);
      setTotalCount(res.total || 0);
      setActualTotalRecords(res.actualTotalRecords || 289);
      setExecutionTime(res.executionTimeMs || 1);
    } catch (err: any) {
      console.warn('[Crop Engine] Search error:', err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Debounced input handler (200ms)
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      performSearch(val, selectedCategory, onlyAgroCrops);
    }, 200);
  };

  const handleCategorySelect = (catName: string) => {
    setSelectedCategory(catName);
    performSearch(searchTerm, catName, onlyAgroCrops);
  };

  const handleToggleAgroFilter = () => {
    const nextVal = !onlyAgroCrops;
    setOnlyAgroCrops(nextVal);
    performSearch(searchTerm, selectedCategory, nextVal);
  };

  // Voice Search Handler
  const handleToggleVoiceSearch = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNotice('Speech recognition is not supported in this browser. Please type your search query.');
      setTimeout(() => setVoiceNotice(null), 4000);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = language === 'hi' ? 'hi-IN' : language === 'ta' ? 'ta-IN' : language === 'te' ? 'te-IN' : 'en-IN';

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setSearchTerm(transcript);
          performSearch(transcript, selectedCategory, onlyAgroCrops);
        }
        setIsListening(false);
      };

      rec.onerror = () => {
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  // Open detailed crop modal
  const handleOpenCrop = async (id: string) => {
    setSelectedCropId(id);
    setDetailTab('overview');
    setIsLoadingDetails(true);
    try {
      const details = await fetchCropDetails(id);
      setDetailedCrop(details);
      setRecentCrops(getOfflineCachedCrops().slice(0, 6));
    } catch (err: any) {
      console.warn('[Crop Engine] Details error:', err.message);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleToggleFav = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavoriteCropId(id);
    setFavoriteIds(getFavoriteCropIds());
  };

  const handleOpenStats = async () => {
    setIsStatsModalOpen(true);
    setIsLoadingStats(true);
    try {
      const st = await fetchCropEngineStats();
      setStats(st);
    } catch (err: any) {
      console.warn('[Crop Engine] Stats error:', err.message);
    } finally {
      setIsLoadingStats(false);
    }
  };

  // Voice narration helper
  const handleSpeakDetails = (text: string) => {
    speakText(text, language);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Knowledge Engine Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl border border-emerald-500/20">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-black tracking-wide uppercase">
              <Database className="w-3.5 h-3.5" />
              <span>KRISHI RAKSHAK CROP KNOWLEDGE ENGINE &bull; 100% OFFLINE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
              Botanical &amp; Agricultural Knowledge Platform
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              Fast, source-verified taxonomic, agronomic, and pest management guide conforming to Kew POWO, FAO EcoCrop, and ICAR standards. Works instantly without internet.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={handleOpenStats}
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-bold flex items-center gap-2 backdrop-blur-md transition-all active:scale-95"
            >
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Health &amp; Verification Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Search & Query Center */}
      <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        {/* Search Input Bar */}
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={handleInputChange}
            placeholder="Search crops by common name, scientific name (e.g. Oryza sativa), local name (टमाटर), or family..."
            className="w-full pl-12 pr-24 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
          />
          <div className="absolute right-3 flex items-center gap-1">
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  performSearch('', selectedCategory, onlyAgroCrops);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                title="Clear Search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleVoiceSearch}
              className={`p-2 rounded-xl transition-all ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-emerald-500 hover:text-white'
              }`}
              title={isListening ? 'Listening... click to stop' : 'Voice Search (Speech to Text)'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {voiceNotice && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold">
            <Info className="w-4 h-4 shrink-0" />
            <span>{voiceNotice}</span>
          </div>
        )}

        {/* Categories Bar & Quick Toggles */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full scrollbar-none text-xs">
            <button
              type="button"
              onClick={() => handleCategorySelect('all')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              All Records
            </button>

            {categories.map((cat) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => handleCategorySelect(cat.category)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                  selectedCategory === cat.category
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                <span>{cat.category}</span>
                <span className="text-[10px] opacity-75">({cat.count})</span>
              </button>
            ))}
          </div>

          {/* Toggle: Agronomic crops only */}
          <button
            type="button"
            onClick={handleToggleAgroFilter}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all border ${
              onlyAgroCrops
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Only Verified Field Crops</span>
          </button>
        </div>

        {/* Search Stats Status */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
          <span>
            Showing <strong>{results.length}</strong> of <strong>{totalCount.toLocaleString()}</strong> {onlyAgroCrops ? 'verified agricultural crops' : 'verified plant/crop records'}
            {searchTerm && ` for "${searchTerm}"`}
          </span>
          <span className="text-[11px] font-mono flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Query time: <strong>{executionTime} ms</strong> &bull; Local Database: <strong>{actualTotalRecords.toLocaleString()} verified records</strong></span>
          </span>
        </div>
      </div>

      {/* Recently Viewed Crops (if no query) */}
      {!searchTerm && recentCrops.length > 0 && selectedCategory === 'all' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Clock className="w-4 h-4 text-emerald-600" />
            <span>Recently Viewed &amp; Offline Available</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {recentCrops.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleOpenCrop(c.id)}
                className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-emerald-500/50 hover:shadow-md transition-all group"
              >
                <span className="text-xs font-black text-slate-900 dark:text-white block group-hover:text-emerald-600 truncate">
                  {c.commonName}
                </span>
                <span className="text-[11px] text-slate-500 italic block truncate">{c.scientificName}</span>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 block mt-1">
                  {c.category}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results Grid */}
      {isLoading ? (
        <div className="p-8 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
          <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Searching local botanical &amp; crop database...</p>
        </div>
      ) : results.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <Sprout className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-black text-slate-900 dark:text-white">No crop found for your search</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try searching by botanical binomial (e.g. <em>Triticum</em>), standard common name, regional Hindi/Tamil/Bengali alias, or choose another category filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map((crop) => (
            <div
              key={crop.id}
              onClick={() => handleOpenCrop(crop.id)}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    {crop.cropStatus === 'CROP' ? 'Agricultural Crop' : crop.cropStatus === 'MEDICINAL_DOCUMENTED_USE' ? 'Medicinal Plant' : crop.category}
                  </span>

                  {crop.hasAgronomicData && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Agronomy Guide</span>
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                    {crop.commonName}
                  </h3>
                  <p className="text-xs text-slate-500 italic">
                    {crop.scientificName}
                  </p>
                  {crop.localNameInRequestedLanguage && (
                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                      {crop.localNameInRequestedLanguage}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between">
                  <span>Family: <strong>{crop.family}</strong></span>
                  <span>Rank: <strong>{crop.taxonomicStatus}</strong></span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <span>View Complete Profile</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed Crop Modal */}
      {selectedCropId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 my-auto text-slate-900 dark:text-white max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    {detailedCrop?.cropStatus || 'BOTANICAL RECORD'}
                  </span>
                  <span className="text-xs text-slate-500">
                    ID: <code className="font-mono">{selectedCropId}</code>
                  </span>
                  {detailedCrop?.dataQuality === 'VERIFIED' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      <span>ICAR / FAO Verified</span>
                    </span>
                  )}
                </div>

                <h2 className="text-2xl font-black">{detailedCrop?.commonName || 'Loading Crop...'}</h2>
                <p className="text-sm text-slate-500 italic">{detailedCrop?.scientificName}</p>
              </div>

              <div className="flex items-center gap-2">
                {detailedCrop && (
                  <button
                    type="button"
                    onClick={() => handleSpeakDetails(`${detailedCrop.commonName}. ${detailedCrop.description || detailedCrop.climate || ''}`)}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300"
                    title="Read Aloud in Current Language"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedCropId(null)}
                  className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {isLoadingDetails || !detailedCrop ? (
              <div className="py-16 text-center space-y-3">
                <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
                <p className="text-xs font-bold text-slate-500">Loading verified botanical profile &amp; sources...</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Modal Navigation Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setDetailTab('overview')}
                    className={`px-3 py-2 rounded-xl transition-all shrink-0 ${
                      detailTab === 'overview'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Overview &amp; Taxonomy
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('cultivation')}
                    className={`px-3 py-2 rounded-xl transition-all shrink-0 ${
                      detailTab === 'cultivation'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Cultivation &amp; Agronomy
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('management')}
                    className={`px-3 py-2 rounded-xl transition-all shrink-0 ${
                      detailTab === 'management'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Field Care &amp; Nutrition
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('pests')}
                    className={`px-3 py-2 rounded-xl transition-all shrink-0 ${
                      detailTab === 'pests'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Pests &amp; Diseases
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('languages')}
                    className={`px-3 py-2 rounded-xl transition-all shrink-0 ${
                      detailTab === 'languages'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Regional Names (22 Langs)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('sources')}
                    className={`px-3 py-2 rounded-xl transition-all shrink-0 ${
                      detailTab === 'sources'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Sources &amp; Provenance
                  </button>
                </div>

                {/* Tab 1: Overview & Taxonomy */}
                {detailTab === 'overview' && (
                  <div className="space-y-4 text-xs">
                    {detailedCrop.description && (
                      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-slate-800 dark:text-emerald-100 leading-relaxed">
                        {detailedCrop.description}
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Family</span>
                        <strong className="text-sm">{detailedCrop.family}</strong>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Genus</span>
                        <strong className="text-sm">{detailedCrop.genus}</strong>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Taxonomic Rank</span>
                        <strong className="text-sm">{detailedCrop.taxonomicRank}</strong>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Growth Habit</span>
                        <strong className="text-sm">{detailedCrop.growthHabit || 'Herbaceous'}</strong>
                      </div>
                    </div>

                    {detailedCrop.synonyms && detailedCrop.synonyms.length > 0 && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Botanical Synonyms:</span>
                        <p className="text-slate-500 italic">{detailedCrop.synonyms.join(', ')}</p>
                      </div>
                    )}

                    {detailedCrop.uses && detailedCrop.uses.length > 0 && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Documented Uses:</span>
                        <div className="flex items-center gap-1.5 flex-wrap pt-1">
                          {detailedCrop.uses.map((u, i) => (
                            <span key={i} className="px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-[11px] font-medium">
                              {u}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 2: Cultivation & Agronomy */}
                {detailTab === 'cultivation' && (
                  <div className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                        <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-slate-400">
                          <Thermometer className="w-3.5 h-3.5 text-rose-500" />
                          <span>Temperature Range</span>
                        </span>
                        <strong className="text-sm block">{detailedCrop.temperatureRange || detailedCrop.temperature || '15°C - 35°C'}</strong>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                        <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-slate-400">
                          <Droplets className="w-3.5 h-3.5 text-blue-500" />
                          <span>Soil &amp; pH</span>
                        </span>
                        <strong className="text-sm block">pH {detailedCrop.preferredPh || '6.0 - 7.5'}</strong>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                        <span className="flex items-center gap-1 text-[10px] uppercase font-bold text-slate-400">
                          <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Growth Duration</span>
                        </span>
                        <strong className="text-sm block">{detailedCrop.growthDuration || '90 - 150 days'}</strong>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Soil Requirements:</span>
                      <p className="text-slate-600 dark:text-slate-400">{detailedCrop.soilRequirements || detailedCrop.soil}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Sowing &amp; Spacing:</span>
                      <p className="text-slate-600 dark:text-slate-400">{detailedCrop.sowingInformation}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Harvesting &amp; Storage:</span>
                      <p className="text-slate-600 dark:text-slate-400">{detailedCrop.harvestingInformation}</p>
                    </div>
                  </div>
                )}

                {/* Tab 3: Field Care & Nutrition */}
                {detailTab === 'management' && (
                  <div className="space-y-4 text-xs">
                    {detailedCrop.nutrientRequirements && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Nutrient &amp; Fertilizer Management:</span>
                        <p className="text-slate-600 dark:text-slate-400">{detailedCrop.nutrientRequirements}</p>
                      </div>
                    )}

                    {detailedCrop.irrigationConsiderations && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Irrigation &amp; Moisture Schedule:</span>
                        <p className="text-slate-600 dark:text-slate-400">{detailedCrop.irrigationConsiderations}</p>
                      </div>
                    )}

                    {detailedCrop.farmerTips && detailedCrop.farmerTips.length > 0 && (
                      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                        <div className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
                          <Sparkles className="w-4 h-4" />
                          <span>Krishi Rakshak Expert Farmer Tips</span>
                        </div>
                        <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                          {detailedCrop.farmerTips.map((tip, idx) => (
                            <li key={idx}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Tab 4: Pests & Diseases */}
                {detailTab === 'pests' && (
                  <div className="space-y-4 text-xs">
                    {(detailedCrop.commonDiseases && detailedCrop.commonDiseases.length > 0) || (detailedCrop.diseases && detailedCrop.diseases.length > 0) ? (
                      <div className="space-y-3">
                        <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                          Documented Pathogens &amp; Diseases ({(detailedCrop.commonDiseases || detailedCrop.diseases).length})
                        </h4>
                        {(detailedCrop.commonDiseases || detailedCrop.diseases).map((d, i) => (
                          <div key={i} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <strong className="text-sm text-slate-900 dark:text-white">{d.name}</strong>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/15 text-rose-600">
                                {d.category}
                              </span>
                            </div>
                            {d.scientificPathogen && (
                              <p className="text-slate-500 italic text-[11px]">Pathogen: {d.scientificPathogen}</p>
                            )}
                            <div className="text-slate-600 dark:text-slate-300">
                              <strong>Symptoms:</strong> {d.symptoms.join('; ')}
                            </div>
                            <div className="text-emerald-700 dark:text-emerald-300">
                              <strong>Treatment &amp; Control:</strong> {d.treatmentGuidance.join('; ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500 text-center py-6">No major specific disease profiles recorded for this entry.</p>
                    )}

                    {onSelectCropForDiagnosis && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCropForDiagnosis(detailedCrop.commonName);
                          setSelectedCropId(null);
                        }}
                        className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
                      >
                        <Bug className="w-4 h-4" />
                        <span>Diagnose Leaf Photo in Crop Lens AI</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Tab 5: Regional Names (22 Languages) */}
                {detailTab === 'languages' && (
                  <div className="space-y-3 text-xs">
                    <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                      Scheduled Indian Language Aliases
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {Object.entries(detailedCrop.localNames || {}).map(([code, name]) => (
                        <div key={code} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                          <span className="text-[10px] uppercase font-bold text-slate-400">{code}</span>
                          <strong className="text-slate-800 dark:text-slate-200">{name}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab 6: Sources & Provenance */}
                {detailTab === 'sources' && (
                  <div className="space-y-3 text-xs">
                    <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-indigo-900 dark:text-indigo-300">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Authoritative Data Provenance</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        Every record in the Krishi Rakshak Crop Knowledge Engine is linked to legally verified, open botanical and agronomic research repositories.
                      </p>
                    </div>

                    <div className="space-y-2">
                      {detailedCrop.sources && detailedCrop.sources.map((src, i) => (
                        <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                          <div className="flex items-center justify-between">
                            <strong className="text-slate-900 dark:text-white">{src.sourceName || src.title}</strong>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                              {src.license}
                            </span>
                          </div>
                          {src.citation && <p className="text-slate-500 text-[11px]">{src.citation}</p>}
                          <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                            <span>Version: {src.sourceVersion || 'Current'} &bull; Verified: {src.lastVerified || src.verificationDate}</span>
                            {(src.sourceUrl || src.url) && (
                              <a
                                href={src.sourceUrl || src.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-600 hover:underline flex items-center gap-1"
                              >
                                <span>Source Link</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Health & Verification Report Modal */}
      {isStatsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-slate-900 dark:text-white my-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600">
                  <Database className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-black">Crop Guide Engine Health Report</h3>
                  <p className="text-xs text-slate-500">Database Verification &amp; Taxonomic Breakdown</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsStatsModalOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isLoadingStats || !stats ? (
              <div className="py-12 text-center space-y-2">
                <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto" />
                <p className="text-xs font-bold text-slate-500">Calculating engine stats...</p>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Records</span>
                    <strong className="text-lg text-emerald-600 dark:text-emerald-400 block mt-0.5">
                      {stats.totalRecords.toLocaleString()}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Field Crops</span>
                    <strong className="text-lg text-blue-600 dark:text-blue-400 block mt-0.5">
                      {stats.totalAgriculturalCrops.toLocaleString()}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Botanical Taxa</span>
                    <strong className="text-lg text-purple-600 dark:text-purple-400 block mt-0.5">
                      {stats.totalBotanicalSpecies.toLocaleString()}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Avg Latency</span>
                    <strong className="text-lg text-emerald-600 dark:text-emerald-400 block mt-0.5">
                      {stats.averageQueryTimeMs} ms
                    </strong>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Total Families Represented:</span>
                    <strong>{stats.totalFamilies} families</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Total Genera Indexed:</span>
                    <strong>{stats.totalGenera} genera</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Multilingual Aliases (22 Indian Languages):</span>
                    <strong>{stats.totalMultilingualAliases.toLocaleString()} aliases</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Botanical Synonyms Mapped:</span>
                    <strong>{stats.totalSynonyms.toLocaleString()} synonyms</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Full Agronomic Guides:</span>
                    <strong>{stats.recordsWithAgronomicData} crops</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Offline Engine Status:</span>
                    <strong className="text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Ready (Zero Network Required)</span>
                    </strong>
                  </div>
                </div>

                <div className="space-y-1 pt-1">
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Authoritative Attributions:</span>
                  {stats.sourcesAttributed.map((src, i) => (
                    <div key={i} className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{src}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
