import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'wouter';
import {
  Landmark,
  ArrowLeft,
  Search,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Phone,
  HelpCircle,
  SlidersHorizontal,
  Sparkles,
  MapPin,
  FileText,
  Volume2,
  Calendar,
  ShieldCheck,
  Building,
  RefreshCw,
  X,
  ChevronDown,
  ChevronUp,
  Bookmark,
  BookmarkCheck,
  Check,
  Eye,
  Info,
  History,
  Edit3,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { useLocationService } from '@/components/location-context';
import { speakText, stopSpeaking } from '@/lib/voice';
import {
  type VerifiedScheme,
  type FarmerProfileData,
  type MatchedSchemeItem,
  fetchAllSchemesWithMeta,
  matchSchemesWithProfile,
  getSavedFarmerProfile,
  saveFarmerProfile,
  fetchAuditLogs,
  updateSchemeAdmin,
} from '@/lib/schemes-client';

const INDIAN_STATES = [
  'All India',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const CATEGORIES = [
  { id: 'all', label: 'All Schemes', icon: '🌾' },
  { id: 'Financial Support', label: 'Financial Support', icon: '💰' },
  { id: 'Crop Insurance', label: 'Crop Insurance', icon: '🛡️' },
  { id: 'Equipment', label: 'Equipment', icon: '🚜' },
  { id: 'Irrigation', label: 'Irrigation', icon: '💧' },
  { id: 'Seeds/Input', label: 'Seeds/Input', icon: '🌱' },
  { id: 'Credit', label: 'Credit', icon: '💳' },
  { id: 'Marketing', label: 'Marketing', icon: '🏪' },
  { id: 'Other', label: 'Other', icon: '📦' },
];

export const SchemesPage: React.FC = () => {
  const { t, language } = useI18n();
  const { location, refreshLocation } = useLocationService();

  // State
  const [schemes, setSchemes] = useState<VerifiedScheme[]>([]);
  const [matchedItems, setMatchedItems] = useState<MatchedSchemeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isOfflineData, setIsOfflineData] = useState(false);
  const [offlineVerifiedDate, setOfflineVerifiedDate] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState<'all' | 'central' | 'state'>('all');
  const [selectedStateFilter, setSelectedStateFilter] = useState('All');
  const [showPersonalizedOnly, setShowPersonalizedOnly] = useState(false);

  // Profile
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [profile, setProfile] = useState<FarmerProfileData>({
    state: location?.state || 'Karnataka',
    district: location?.district || '',
    village: '',
    crops: ['Paddy', 'Wheat'],
    farmSizeAcres: 2.5,
    farmingType: 'Conventional',
    irrigationType: 'Borewell',
    landOwnership: 'Landowner',
    farmerCategory: 'Small & Marginal Farmer',
  });

  // Selected Detail Modal
  const [activeScheme, setActiveScheme] = useState<VerifiedScheme | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<'details' | 'apply'>('details');
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [savedSchemes, setSavedSchemes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('krishi_bookmarked_schemes');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Admin & Audit Drawer
  const [showAuditDrawer, setShowAuditDrawer] = useState(false);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // 1. Initial Load
  useEffect(() => {
    const savedProf = getSavedFarmerProfile();
    if (savedProf) {
      setProfile(savedProf);
    } else if (location?.state) {
      setProfile((prev) => ({
        ...prev,
        state: location.state || prev.state,
        district: location.district || prev.district,
      }));
    }

    loadAllSchemes();
  }, []);

  // Update profile state when GPS changes if user hasn't modified it
  useEffect(() => {
    if (location?.state && !getSavedFarmerProfile()) {
      setProfile((prev) => ({
        ...prev,
        state: location.state || prev.state,
        district: location.district || prev.district,
      }));
    }
  }, [location]);

  const loadAllSchemes = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetchAllSchemesWithMeta();
      if (res.error && res.schemes.length === 0) {
        setFetchError(res.error);
        setSchemes([]);
      } else {
        setSchemes(res.schemes);
        setIsOfflineData(res.isOffline);
        if (res.cachedAt) {
          setOfflineVerifiedDate(res.cachedAt);
        }
        const matches = await matchSchemesWithProfile(profile);
        setMatchedItems(matches);
      }
    } catch (err: any) {
      console.error('Error loading schemes:', err);
      setFetchError('Unable to load schemes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (newProf: FarmerProfileData) => {
    setProfile(newProf);
    saveFarmerProfile(newProf);
    setShowProfileDrawer(false);
    setLoading(true);
    const matches = await matchSchemesWithProfile(newProf);
    setMatchedItems(matches);
    setLoading(false);
  };

  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = savedSchemes.includes(id)
      ? savedSchemes.filter((item) => item !== id)
      : [...savedSchemes, id];
    setSavedSchemes(updated);
    try {
      localStorage.setItem('krishi_bookmarked_schemes', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleSpeakScheme = (scheme: VerifiedScheme, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const sId = scheme.scheme_id || scheme.id;
    if (speakingId === sId) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }

    const title = scheme.name || scheme.schemeName;
    const desc = scheme.short_description || scheme.purpose;
    const portal = (scheme.applicationProcess as any)?.portalName || 'Government portal';
    const textToSpeak = `${title}. ${desc}. Benefits: ${scheme.benefits}. Official portal: ${portal}. Helpline: ${scheme.helplineNumber || '1800-180-1551'}.`;
    setSpeakingId(sId);
    speakText(textToSpeak, language);
  };

  const openAuditDrawer = async () => {
    setShowAuditDrawer(true);
    const logs = await fetchAuditLogs();
    setAuditLogs(logs);
  };

  // Filter schemes
  const displayedSchemes = useMemo(() => {
    let result = showPersonalizedOnly
      ? matchedItems.map((m) => m.scheme)
      : schemes;

    // 1. Category Filter
    if (selectedCategory !== 'all') {
      const catKey = selectedCategory.toLowerCase().replace(/[^a-z0-9]/g, '');
      result = result.filter((s) => {
        const catList = [
          s.category,
          ...((s as any).categories || []),
        ].filter(Boolean).map((c: string) => String(c).toLowerCase().replace(/[^a-z0-9]/g, ''));

        return catList.some((sc) => {
          if (sc === catKey) return true;
          if (catKey === 'financialsupport' || catKey === 'financial') return sc.includes('financial') || sc.includes('support') || sc.includes('credit');
          if (catKey === 'cropinsurance' || catKey === 'insurance') return sc.includes('insurance');
          if (catKey === 'equipment' || catKey === 'machinery' || catKey === 'subsidiesmachinery') return sc.includes('equipment') || sc.includes('machinery');
          if (catKey === 'irrigation' || catKey === 'solarirrigation') return sc.includes('irrigation');
          if (catKey === 'seedsinput' || catKey === 'inputs' || catKey === 'seeds') return sc.includes('seed') || sc.includes('input');
          if (catKey === 'credit' || catKey === 'creditloan' || catKey === 'loan') return sc.includes('credit') || sc.includes('loan');
          if (catKey === 'marketing' || catKey === 'market' || catKey === 'infrastructure') return sc.includes('market') || sc.includes('infra');
          if (catKey === 'other') return sc.includes('other') || sc.includes('organic') || sc.includes('beekeeping');
          return sc.includes(catKey) || catKey.includes(sc);
        });
      });
    }

    // 2. Jurisdiction / Level Filter
    if (selectedLevel !== 'all') {
      result = result.filter((s) => {
        const jur = s.jurisdiction || s.level;
        return jur?.toLowerCase() === selectedLevel.toLowerCase();
      });
    }

    // 3. State Filter
    // When a state like Karnataka is selected:
    // - Central schemes applicable to Karnataka (states contains 'All India' or 'Karnataka')
    // - State schemes specifically for that state
    if (selectedStateFilter !== 'All') {
      const st = selectedStateFilter.toLowerCase();
      result = result.filter((s) => {
        const isCentral = s.jurisdiction === 'central' || s.level === 'central';
        const states = s.states || s.statesCovered || [];
        const statesLower = states.map((x: string) => x.toLowerCase());
        if (isCentral) {
          return statesLower.includes('all india') || statesLower.some((x: string) => x.includes(st) || st.includes(x));
        }
        return statesLower.some((x: string) => x.includes(st) || st.includes(x));
      });
    }

    // 4. Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((s) => {
        const text = [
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
          ...((s as any).categories || []),
          ...((s as any).keywords || []),
          ...((s as any).states || []),
          ...((s as any).statesCovered || []),
          ...((s as any).targetCrops || []),
          ...((s as any).eligibility || []),
          ...((s as any).eligibilityCriteria || []),
        ].filter(Boolean).join(' ').toLowerCase();

        return text.includes(q);
      });
    }

    return result;
  }, [schemes, matchedItems, showPersonalizedOnly, selectedCategory, selectedLevel, selectedStateFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-24">
      {/* 1. TOP APP BAR */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 text-slate-700 dark:text-slate-300 hover:text-emerald-600 transition-colors"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">🏛️</span>
                <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  Government Schemes
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                  <ShieldCheck className="w-3 h-3" /> Official Verified
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium line-clamp-1">
                Find government benefits, subsidies, and support relevant to your farm
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProfileDrawer(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold hover:bg-emerald-100 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Farm Profile</span>
            </button>

            <button
              onClick={openAuditDrawer}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs"
              title="View Official Audit Trail"
            >
              <History className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN CONTENT AREA */}
      <main className="max-w-5xl mx-auto px-4 pt-4 space-y-4">
        {/* Offline cached fallback indicator banner */}
        {isOfflineData && (
          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-between text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <span className="text-base">💾</span>
              <span>
                Viewing offline cached government schemes. Official data verified on:{' '}
                <strong>
                  {offlineVerifiedDate ? new Date(offlineVerifiedDate).toLocaleDateString() : 'August 2026'}
                </strong>
              </span>
            </div>
            <button
              onClick={loadAllSchemes}
              className="underline font-bold hover:text-amber-700 ml-2 shrink-0"
            >
              Refresh
            </button>
          </div>
        )}

        {/* 3. FARMER PERSONALIZATION CALLOUT BANNER */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-5 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/50 text-white tracking-wider border border-emerald-400/40">
                Personalized Subsidy Finder
              </span>
              <span className="text-xs text-emerald-100 font-medium">
                Active Location: <strong>{profile.state}</strong>
                {profile.district ? `, ${profile.district}` : ''}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black mt-1">
              Find Schemes You May Be Eligible For
            </h2>
            <p className="text-xs text-emerald-100 mt-0.5 max-w-xl font-medium">
              Filter by your crops ({profile.crops.slice(0, 3).join(', ')}), {profile.farmSizeAcres || 2} acres landholding, and irrigation status.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowPersonalizedOnly(!showPersonalizedOnly)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-black shadow-sm transition-all flex items-center gap-1.5 ${
                showPersonalizedOnly
                  ? 'bg-amber-400 text-slate-900 hover:bg-amber-300'
                  : 'bg-white text-emerald-900 hover:bg-emerald-50'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{showPersonalizedOnly ? 'Show All Schemes' : '⭐ Relevant For My Farm'}</span>
            </button>
          </div>
        </div>

        {/* 4. SEARCH & FILTER CONTROLS */}
        <div className="space-y-3">
          {/* Search Input Bar */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by scheme name (e.g. PM-KISAN, PMFBY, crop insurance, Karnataka, solar)..."
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Horizontal Scroll Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Secondary Quick Filters: Central vs State & State Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5 bg-slate-200/70 dark:bg-slate-800/70 p-1 rounded-xl">
              {(['all', 'central', 'state'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                    selectedLevel === lvl
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {lvl === 'all' ? 'All Jurisdictions' : lvl === 'central' ? 'Central Schemes' : 'State Schemes'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold">Filter State:</span>
              <select
                value={selectedStateFilter}
                onChange={(e) => setSelectedStateFilter(e.target.value)}
                className="text-xs font-bold py-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">All States (Nationwide)</option>
                {INDIAN_STATES.filter((s) => s !== 'All India').map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 5. SCHEMES COUNT STRIP */}
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
          <span>Showing {displayedSchemes.length} verified schemes</span>
          {showPersonalizedOnly && (
            <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <span>🎯 Ranked by profile relevance</span>
            </span>
          )}
        </div>

        {/* 6. SCHEME CARDS GRID */}
        {loading ? (
          <div className="py-20 text-center">
            <RefreshCw className="w-9 h-9 text-emerald-500 animate-spin mx-auto mb-3" />
            <p className="text-base font-black text-slate-800 dark:text-slate-200">
              Loading verified government schemes...
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Connecting to official Central and State Ministry registries
            </p>
          </div>
        ) : fetchError && displayedSchemes.length === 0 ? (
          <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-rose-200 dark:border-rose-900/50 p-8">
            <span className="text-4xl mb-3 block">⚠️</span>
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              Unable to load schemes. Please try again.
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              The scheme database could not be retrieved. Please check your connection and retry.
            </p>
            <button
              onClick={loadAllSchemes}
              className="mt-4 px-5 py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-black shadow-md hover:bg-emerald-500"
            >
              Retry Connection
            </button>
          </div>
        ) : displayedSchemes.length === 0 ? (
          <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
            <span className="text-4xl mb-3 block">🔍</span>
            <h3 className="text-base font-black text-slate-900 dark:text-white">No Schemes Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              We could not find any active schemes matching your current filters. Try changing your category or clearing the search query.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedLevel('all');
                setSelectedStateFilter('All');
                setShowPersonalizedOnly(false);
              }}
              className="mt-4 px-4 py-2 rounded-2xl bg-emerald-600 text-white text-xs font-bold shadow-md hover:bg-emerald-500"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayedSchemes.map((scheme) => {
              const sId = scheme.scheme_id || scheme.id;
              const matchedMeta = matchedItems.find((m) => (m.scheme.scheme_id || m.scheme.id) === sId);
              const isSaved = savedSchemes.includes(sId);
              const isSpeaking = speakingId === sId;
              const isCentral = scheme.jurisdiction === 'central' || scheme.level === 'central';
              const stateName = (scheme.states || scheme.statesCovered || ['All India'])[0];

              return (
                <div
                  key={sId}
                  onClick={() => {
                    setActiveModalTab('details');
                    setActiveScheme(scheme);
                  }}
                  className="group bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800/80 hover:border-emerald-500/60 shadow-sm hover:shadow-md transition-all flex flex-col justify-between cursor-pointer relative overflow-hidden"
                >
                  <div>
                    {/* Top Row: Pill, Jurisdiction, Voice, Bookmark */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide uppercase ${
                            isCentral
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-900'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                          }`}
                        >
                          {isCentral ? 'Central Scheme' : `State: ${stateName}`}
                        </span>

                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {scheme.category}
                        </span>

                        {matchedMeta && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800 flex items-center gap-1">
                            <span>⭐ {matchedMeta.relevanceScore}% Match</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => handleSpeakScheme(scheme, e)}
                          className={`p-2 rounded-xl transition-colors ${
                            isSpeaking
                              ? 'bg-emerald-600 text-white'
                              : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800'
                          }`}
                          title="Read scheme details aloud"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => toggleBookmark(sId, e)}
                          className={`p-2 rounded-xl transition-colors ${
                            isSaved
                              ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950'
                              : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                          title={isSaved ? 'Saved offline' : 'Save for offline access'}
                        >
                          {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* 🏛️ Scheme Name */}
                    <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug flex items-center gap-1.5">
                      <span>🏛️</span>
                      <span>{scheme.name || scheme.schemeName}</span>
                    </h3>

                    {/* Government Department */}
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{scheme.department}</span>
                    </div>

                    {/* What it does */}
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 font-medium line-clamp-2 leading-relaxed">
                      {scheme.short_description || scheme.purpose}
                    </p>

                    {/* Potential Benefit Box */}
                    <div className="mt-3 p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/60">
                      <span className="text-[10px] font-black uppercase text-emerald-800 dark:text-emerald-400 tracking-wider block">
                        Potential Benefit
                      </span>
                      <p className="text-xs sm:text-sm font-black text-emerald-950 dark:text-emerald-100 mt-0.5 leading-snug">
                        {scheme.benefits}
                      </p>
                    </div>

                    {/* Who may be eligible */}
                    <div className="mt-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-0.5">
                        Who may be eligible
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 font-medium line-clamp-2">
                        {(scheme.eligibility && scheme.eligibility[0]) ||
                          (scheme.eligibilityCriteria && scheme.eligibilityCriteria[0]) ||
                          'You may be eligible based on published criteria.'}
                      </p>
                    </div>

                    {/* Applicable State & Verification Date */}
                    <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1 truncate max-w-[55%]">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">
                          State: {(scheme.states || scheme.statesCovered || ['All India']).join(', ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        <span>Verified: {scheme.last_verified || scheme.lastVerifiedDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* 3 Explicit Action Buttons: VIEW DETAILS, HOW TO APPLY, OFFICIAL WEBSITE */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveModalTab('details');
                        setActiveScheme(scheme);
                      }}
                      className="py-2 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-[11px] font-black transition-colors text-center"
                    >
                      VIEW DETAILS
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveModalTab('apply');
                        setActiveScheme(scheme);
                      }}
                      className="py-2 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black transition-colors text-center shadow-xs"
                    >
                      HOW TO APPLY
                    </button>

                    <a
                      href={scheme.official_application_url || scheme.officialSourceUrl || (scheme.applicationProcess as any)?.officialLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="py-2 px-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-black transition-colors flex items-center justify-center gap-1 text-center"
                    >
                      <span>OFFICIAL</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* 7. SCHEME DETAIL MODAL / DRAWER */}
      {activeScheme && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 bg-slate-50/70 dark:bg-slate-900/70">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      (activeScheme.jurisdiction === 'central' || activeScheme.level === 'central')
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}
                  >
                    {(activeScheme.jurisdiction === 'central' || activeScheme.level === 'central')
                      ? 'CENTRAL SCHEME'
                      : `STATE SCHEME (${(activeScheme.states || activeScheme.statesCovered || ['State'])[0]})`}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {activeScheme.category}
                  </span>
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1.5 leading-snug flex items-center gap-2">
                  <span>🏛️</span>
                  <span>{activeScheme.name || activeScheme.schemeName}</span>
                </h2>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                  <Building className="w-3.5 h-3.5 text-slate-400" />
                  <span>{activeScheme.department}</span>
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={(e) => handleSpeakScheme(activeScheme, e)}
                  className={`p-2.5 rounded-2xl transition-colors ${
                    speakingId === (activeScheme.scheme_id || activeScheme.id)
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                  title="Listen to scheme details in your language"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setActiveScheme(null)}
                  className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Sub-Tabs: Details vs How to Apply */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-800/40 px-5 pt-2 gap-2">
              <button
                type="button"
                onClick={() => setActiveModalTab('details')}
                className={`pb-2.5 px-3 text-xs font-black border-b-2 transition-all ${
                  activeModalTab === 'details'
                    ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Scheme Details & Benefits
              </button>
              <button
                type="button"
                onClick={() => setActiveModalTab('apply')}
                className={`pb-2.5 px-3 text-xs font-black border-b-2 transition-all ${
                  activeModalTab === 'apply'
                    ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                How to Apply & Documents
              </button>
            </div>

            {/* Modal Body Scroll Area */}
            <div className="p-5 overflow-y-auto space-y-5 text-slate-800 dark:text-slate-200">
              {/* Official Eligibility Non-Definitive Legal Disclaimer Banner */}
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong>Notice:</strong> You may be eligible based on the published criteria. Always verify current official eligibility requirements and notification dates on the official government portal before applying.
                </div>
              </div>

              {activeModalTab === 'details' ? (
                <>
                  {/* Primary Benefit Banner */}
                  <div className="p-4 rounded-2xl bg-emerald-600 text-white shadow-md">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-200 block">
                      Direct Potential Benefit
                    </span>
                    <p className="text-base sm:text-lg font-black mt-0.5 leading-snug">
                      {activeScheme.benefits}
                    </p>
                    {activeScheme.financialAssistanceDetails?.amountOrRate && (
                      <div className="text-xs text-emerald-100 mt-1 font-medium">
                        Rate: {activeScheme.financialAssistanceDetails.amountOrRate} &bull; Mode: {activeScheme.financialAssistanceDetails.mode || 'DBT (Direct Bank Transfer)'}
                      </div>
                    )}
                  </div>

                  {/* Purpose & Scope */}
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-1.5">
                      What It Does (Description)
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                      {activeScheme.full_description || activeScheme.short_description || activeScheme.purpose}
                    </p>
                  </div>

                  {/* Eligibility Criteria */}
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                      Who May Be Eligible
                    </h4>
                    <div className="space-y-1.5">
                      {(activeScheme.eligibility || activeScheme.eligibilityCriteria || []).map((item, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs sm:text-sm">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                    {activeScheme.targetCrops && activeScheme.targetCrops.length > 0 && (
                      <div className="mt-2 text-xs text-slate-500 font-medium flex items-center gap-2">
                        <span>Applicable Crops: <strong className="text-slate-700 dark:text-slate-300">{activeScheme.targetCrops.join(', ')}</strong></span>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* Step-by-Step How to Apply */}
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                      Application Method ({activeScheme.application_method || (activeScheme.applicationProcess as any)?.mode || 'Online / Offline'})
                    </h4>
                    <div className="space-y-2">
                      {((activeScheme.applicationProcess as any)?.steps || [
                        'Visit the official departmental portal or nearest Grama One / CSC centre.',
                        'Register your Aadhaar, bank passbook, and land ownership (RTC/Patta) details.',
                        'Submit verified crop particulars and obtain the digital application acknowledgement receipt.',
                        'Track application status directly on the official government portal or via SMS alerts.',
                      ]).map((step: string, idx: number) => (
                        <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm">
                          <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold flex items-center justify-center shrink-0 text-xs">
                            {idx + 1}
                          </div>
                          <div className="pt-0.5 leading-relaxed">{step}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Documents Checklist with Interactive Checkboxes */}
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-emerald-600" />
                        <span>Documents Required Checklist</span>
                      </h4>
                      <span className="text-[11px] font-bold text-slate-500">Tap to check off</span>
                    </div>

                    <div className="space-y-2 mt-2">
                      {(activeScheme.documents || activeScheme.documentsRequired || []).map((doc, idx) => {
                        const isChecked = checkedDocs[`${activeScheme.scheme_id || activeScheme.id}-${idx}`];
                        return (
                          <label
                            key={idx}
                            className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer hover:border-emerald-400 transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={!!isChecked}
                              onChange={() =>
                                setCheckedDocs((prev) => ({
                                  ...prev,
                                  [`${activeScheme.scheme_id || activeScheme.id}-${idx}`]: !prev[`${activeScheme.scheme_id || activeScheme.id}-${idx}`],
                                }))
                              }
                              className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-0.5"
                            />
                            <span className={`text-xs font-medium ${isChecked ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                              {doc}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* Source Transparency & Verification Details */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Source Transparency & Verification
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 dark:text-slate-300">
                  <div>
                    <span className="font-bold text-slate-500">Department:</span>{' '}
                    <span>{activeScheme.department}</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">Last Verified:</span>{' '}
                    <span>{activeScheme.last_verified || activeScheme.lastVerifiedDate}</span>
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-slate-500">Official Source:</span>
                    <a
                      href={activeScheme.official_source_url || activeScheme.officialSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-600 dark:text-emerald-400 hover:underline font-bold inline-flex items-center gap-1 break-all"
                    >
                      <span>{activeScheme.official_source_url || activeScheme.officialSourceUrl}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Helpline Phone Number */}
              {activeScheme.helplineNumber && (
                <div className="pt-1">
                  <a
                    href={`tel:${activeScheme.helplineNumber.split('/')[0].trim()}`}
                    className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100"
                  >
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-emerald-600" />
                      <span>Official Kisan Helpline: {activeScheme.helplineNumber}</span>
                    </div>
                    <span className="underline">Call Now</span>
                  </a>
                </div>
              )}
            </div>

            {/* Modal Sticky Bottom Action Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex flex-col sm:flex-row items-center justify-between gap-3">
              <a
                href={activeScheme.official_application_url || activeScheme.officialSourceUrl || (activeScheme.applicationProcess as any)?.officialLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all"
              >
                <span>Open Official Application Portal</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                onClick={() => toggleBookmark(activeScheme.scheme_id || activeScheme.id)}
                className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 hover:bg-slate-100"
              >
                <Bookmark className="w-4 h-4" />
                <span>{savedSchemes.includes(activeScheme.scheme_id || activeScheme.id) ? 'Saved for Offline Use ✓' : 'Save for Offline Use'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. FARMER PROFILE EDIT DRAWER */}
      {showProfileDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>🌾 Farm Profile & Matching</span>
              </h3>
              <button
                onClick={() => setShowProfileDrawer(false)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 font-medium">
              We match government subsidies and crop insurance specifically for your state, crops, and land holding.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveProfile(profile);
              }}
              className="space-y-3 text-xs"
            >
              {/* State & District */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">State</label>
                  <select
                    value={profile.state}
                    onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  >
                    {INDIAN_STATES.filter((s) => s !== 'All India').map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">District</label>
                  <input
                    type="text"
                    value={profile.district}
                    onChange={(e) => setProfile({ ...profile, district: e.target.value })}
                    placeholder="e.g. Mandya / Pune"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  />
                </div>
              </div>

              {/* Crops */}
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                  Cultivated Crops (comma separated)
                </label>
                <input
                  type="text"
                  value={profile.crops.join(', ')}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      crops: e.target.value.split(',').map((c) => c.trim()).filter(Boolean),
                    })
                  }
                  placeholder="e.g. Paddy, Sugarcane, Tomato"
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                />
              </div>

              {/* Land Size & Ownership */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                    Farm Holding (Acres)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.1"
                    max="100"
                    value={profile.farmSizeAcres || 2}
                    onChange={(e) => setProfile({ ...profile, farmSizeAcres: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Ownership</label>
                  <select
                    value={profile.landOwnership}
                    onChange={(e) => setProfile({ ...profile, landOwnership: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  >
                    <option value="Landowner">Landowner (Patta holder)</option>
                    <option value="Tenant Farmer">Tenant Farmer</option>
                    <option value="Sharecropper">Sharecropper</option>
                  </select>
                </div>
              </div>

              {/* Irrigation & Category */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Irrigation</label>
                  <select
                    value={profile.irrigationType}
                    onChange={(e) => setProfile({ ...profile, irrigationType: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  >
                    <option value="Rainfed">Rainfed (Dryland)</option>
                    <option value="Borewell">Borewell</option>
                    <option value="Canal">Canal</option>
                    <option value="Drip / Micro-irrigation">Drip / Micro-irrigation</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Farming Type</label>
                  <select
                    value={profile.farmingType}
                    onChange={(e) => setProfile({ ...profile, farmingType: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  >
                    <option value="Conventional">Conventional</option>
                    <option value="Organic">Organic Farming</option>
                    <option value="Natural Farming">Natural Farming</option>
                    <option value="Horticulture">Horticulture</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowProfileDrawer(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-black text-white shadow-md active:scale-95 transition-all"
                >
                  Save & Find Schemes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 9. OFFICIAL AUDIT TRAIL DRAWER */}
      {showAuditDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <History className="w-5 h-5 text-emerald-600" />
                  <span>Official Gazette Audit Records</span>
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Verified updates from Central & State Agriculture Portals
                </p>
              </div>
              <button
                onClick={() => setShowAuditDrawer(false)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {auditLogs.length === 0 ? (
                <p className="text-xs text-slate-500">No recent audit logs.</p>
              ) : (
                auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-emerald-700 dark:text-emerald-400">{log.schemeName}</span>
                      <span className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleDateString()}</span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300 font-medium">{log.details}</div>
                    <div className="text-[10px] text-slate-400 pt-0.5">
                      Verified by: <strong className="text-slate-500">{log.performedBy}</strong>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
