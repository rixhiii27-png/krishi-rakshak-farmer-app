import React, { useState } from 'react';
import { Link } from 'wouter';
import {
  Camera,
  Microscope,
  CloudSun,
  Store,
  Users,
  Sprout,
  Sparkles,
  Newspaper,
  Mic,
  Languages,
  BookOpen,
  Settings,
  MapPin,
  ArrowRight,
  ChevronRight,
  RefreshCw,
  Sun,
  CloudRain,
  Volume2,
  Landmark,
  Satellite,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { useLocationService } from '@/components/location-context';
import { speakText, getLanguageMetadata } from '@/lib/voice';
import { getLocalizedFarmingAdvisory } from '@/lib/dynamic-translator';

interface HomeFarmerHubProps {
  userName: string;
  onOpenVoice?: () => void;
}

export const HomeFarmerHub: React.FC<HomeFarmerHubProps> = ({ userName, onOpenVoice }) => {
  const { t, language } = useI18n();
  const { location, weather, status, refreshLocation } = useLocationService();
  const [refreshingGps, setRefreshingGps] = useState(false);
  const langMeta = getLanguageMetadata(language);

  const todayWeather = weather?.days && weather.days.length > 0 ? weather.days[0] : null;

  const handleManualGpsRefresh = async () => {
    setRefreshingGps(true);
    await refreshLocation();
    setTimeout(() => setRefreshingGps(false), 800);
  };

  // Localized Advisory logic for Indian farmers
  const rainChance = todayWeather ? todayWeather.rainProbability : 15;
  const isRainHigh = rainChance >= 45;
  const tempCurrent = todayWeather ? `${todayWeather.maxTemperature}°C` : '28°C';

  const farmingAdvisory = getLocalizedFarmingAdvisory(
    rainChance,
    todayWeather ? todayWeather.maxTemperature : 28,
    language
  );

  const handleSpeakAdvisory = () => {
    const greetingText = `${t('brand.name')}. ${t('home.heroTitle')}, ${userName || 'Kisan'}. ${
      location?.placeName ? `${location.placeName}. ` : ''
    }${farmingAdvisory.status}. ${farmingAdvisory.advice}`;
    speakText(greetingText, language);
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* 1. TOP FARMER GREETING & LOCATION STRIP */}
      <div className="bg-emerald-950 text-white rounded-3xl p-5 shadow-lg border border-emerald-800/80 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-44 h-44 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>🌾 {t('brand.name')}</span>
              <span>&bull;</span>
              <span>{t('brand.tagline')}</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
              {t('common.farmerGreeting') || 'Namaste'}, {userName || 'Kisan'}! 🙏
            </h1>
          </div>

          {/* Location Chip */}
          <div className="flex items-center gap-2 bg-emerald-900/80 border border-emerald-700/80 px-3.5 py-2 rounded-2xl self-start sm:self-auto">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="text-xs font-bold text-emerald-100 max-w-[200px] truncate">
              {location ? (
                <span>
                  {location.placeName || location.district}, {location.state || 'India'}
                </span>
              ) : status === 'detecting' ? (
                <span className="animate-pulse">📍 {t('location.locating') || 'Detecting GPS...'}</span>
              ) : (
                <span>📍 {t('location.title') || 'Select Location'}</span>
              )}
            </div>
            <button
              onClick={handleManualGpsRefresh}
              className="p-1 text-emerald-400 hover:text-emerald-200"
              title="Refresh GPS"
              aria-label="Refresh GPS Location"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshingGps ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* 2. LIVE FARM WEATHER GLANCE */}
        <div className="mt-4 pt-4 border-t border-emerald-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-amber-300 shrink-0">
              {isRainHigh ? <CloudRain className="w-7 h-7 text-teal-300" /> : <Sun className="w-7 h-7 text-amber-400" />}
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-white">{tempCurrent}</span>
                <span className="text-xs text-emerald-300 font-bold">
                  🌧️ {rainChance}% {t('weather.rainRisk') || 'Rain Risk'}
                </span>
              </div>
              <div className="text-xs text-emerald-200/90 font-medium line-clamp-1">
                {farmingAdvisory.advice}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={handleSpeakAdvisory}
              className="p-2.5 rounded-xl bg-emerald-900/60 border border-emerald-700/60 text-emerald-300 hover:bg-emerald-800 hover:text-white transition-colors"
              title={t('assistant.listen') || 'Listen to weather advisory'}
              aria-label="Listen to weather advisory"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <Link
              href="/weather"
              className="px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md hover:bg-emerald-400"
            >
              <span>{t('weather.viewFull') || 'Full Weather'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. VOICE-FIRST PROMINENT BAR */}
      <div className="bg-gradient-to-r from-amber-500/15 via-emerald-500/15 to-teal-500/15 dark:from-slate-900/90 dark:via-slate-900/90 dark:to-slate-900/90 border-2 border-emerald-600/30 rounded-3xl p-4 flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md animate-pulse shrink-0">
            <Mic className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white leading-tight">
              {t('voice.title')} 🎙️
            </h2>
            <p className="text-xs text-slate-600 dark:text-emerald-300/90 font-medium">
              {langMeta.native} ({langMeta.english}) &bull; {t('voice.tapPrompt') || 'Speak in your language'}
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (onOpenVoice) onOpenVoice();
          }}
          className="px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-md shrink-0 active:scale-95 transition-transform"
        >
          <span>{t('voice.tap') || 'Tap to Speak'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 4. THE 8 CORE FARMER ACTION CARDS */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>{t('hub.primaryTools') || 'Primary Tools'}</span>
          </h2>
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
            {t('hub.quickAccess') || '1-Tap Access'}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* Card 1: Scan Plant */}
          <Link
            href="/scan"
            className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-emerald-500/30 hover:border-emerald-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[140px] text-left active:scale-[0.98]"
            data-testid="action-scan-plant"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Camera className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div className="mt-3">
              <div className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-tight">
                {t('hub.scanPlant') || 'Scan Plant'} 📷
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {t('hub.scanPlantDesc') || 'Identify crop species'}
              </div>
            </div>
          </Link>

          {/* Card 2: Detect Disease */}
          <Link
            href="/scan"
            className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-rose-500/30 hover:border-rose-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[140px] text-left active:scale-[0.98]"
            data-testid="action-detect-disease"
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Microscope className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div className="mt-3">
              <div className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-tight">
                {t('hub.detectDisease') || 'Detect Disease'} 🦠
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {t('hub.detectDiseaseDesc') || 'Crop doctor & treatment'}
              </div>
            </div>
          </Link>

          {/* Card 3: Weather */}
          <Link
            href="/weather"
            className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-teal-500/30 hover:border-teal-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[140px] text-left active:scale-[0.98]"
            data-testid="action-weather"
          >
            <div className="w-12 h-12 rounded-2xl bg-teal-500/15 border border-teal-500/30 text-teal-600 dark:text-teal-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CloudSun className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div className="mt-3">
              <div className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-tight">
                {t('hub.weather') || 'Weather'} 🌦️
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {t('hub.weatherDesc') || 'Rain alerts & spray guide'}
              </div>
            </div>
          </Link>

          {/* Card 4: Market Prices */}
          <Link
            href="/marketplace"
            className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-amber-500/30 hover:border-amber-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[140px] text-left active:scale-[0.98]"
            data-testid="action-market-prices"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Store className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div className="mt-3">
              <div className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-tight">
                {t('hub.marketPrices') || 'Market Prices'} 💰
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {t('hub.marketPricesDesc') || 'Live mandi rates'}
              </div>
            </div>
          </Link>

          {/* Card 5: Find Buyers */}
          <Link
            href="/marketplace"
            className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-indigo-500/30 hover:border-indigo-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[140px] text-left active:scale-[0.98]"
            data-testid="action-find-buyers"
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div className="mt-3">
              <div className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-tight">
                {t('hub.findBuyers') || 'Find Buyers'} 🤝
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {t('hub.findBuyersDesc') || 'Sell crop directly'}
              </div>
            </div>
          </Link>

          {/* Card 6: My Farm */}
          <Link
            href="/tracker"
            className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-emerald-600/30 hover:border-emerald-600 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[140px] text-left active:scale-[0.98]"
            data-testid="action-my-farm"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-600/15 border border-emerald-600/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sprout className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div className="mt-3">
              <div className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-tight">
                {t('hub.myFarm') || 'My Farm'} 📒
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {t('hub.myFarmDesc') || 'Track crops, plots & tasks'}
              </div>
            </div>
          </Link>

          {/* Card 7: Ask Krishi AI */}
          <Link
            href="/assistant"
            className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-violet-500/30 hover:border-violet-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[140px] text-left active:scale-[0.98]"
            data-testid="action-ask-ai"
          >
            <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-500/30 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div className="mt-3">
              <div className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-tight">
                {t('hub.askAi') || 'Krishi AI'} 🤖
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {t('hub.askAiDesc') || 'Agronomist assistant'}
              </div>
            </div>
          </Link>

          {/* Card 8: Agriculture News */}
          <Link
            href="/news"
            className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-blue-500/30 hover:border-blue-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[140px] text-left active:scale-[0.98]"
            data-testid="action-agri-news"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-500/30 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Newspaper className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div className="mt-3">
              <div className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-tight">
                {t('hub.agriNews') || 'Agri News'} 📰
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {t('hub.agriNewsDesc') || 'Crop alerts & updates'}
              </div>
            </div>
          </Link>

          {/* Card: Satellite Intelligence (Copernicus Sentinel-2) */}
          <Link
            href="/satellite"
            className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-teal-500/50 hover:border-teal-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[140px] text-left active:scale-[0.98] col-span-2 md:col-span-4 lg:col-span-4 bg-gradient-to-r from-teal-50/60 via-white to-emerald-50/40 dark:from-teal-950/30 dark:via-slate-900 dark:to-emerald-950/20"
            data-testid="action-satellite-intelligence"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 shadow-md">
                  <Satellite className="w-6 h-6 stroke-[2.2]" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-tight">
                      {t('nav.satellite') || 'Satellite Intelligence'} 🛰️
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-800 dark:text-teal-300 text-[11px] font-black uppercase">
                      Copernicus Sentinel-2
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                    Monitor your farm using real satellite-based vegetation analysis (NDVI), detect field stress zones & track crop health.
                  </div>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-black shrink-0 shadow-sm">
                <span>Analyze Farm</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>

          {/* Card: Ask an Expert (Featured ICAR & SAU Network) */}
          <Link
            href="/expert"
            className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-emerald-600/50 hover:border-emerald-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[140px] text-left active:scale-[0.98] col-span-2 md:col-span-4 lg:col-span-4 bg-gradient-to-r from-emerald-50/60 via-white to-teal-50/40 dark:from-emerald-950/30 dark:via-slate-900 dark:to-teal-950/20"
            data-testid="action-ask-expert"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 shadow-md">
                  <Microscope className="w-6 h-6 stroke-[2.2]" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-tight">
                      {t('nav.expert') || 'Ask an Expert'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-[11px] font-black uppercase">
                      Verified ICAR & SAU Experts
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                    Get trusted agricultural guidance from certified agronomists, plant pathologists & soil scientists.
                  </div>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black shrink-0 shadow-sm">
                <span>Ask Free</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>

          {/* Card 9: Government Schemes */}
          <Link
            href="/schemes"
            className="group p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900/90 border-2 border-amber-600/35 hover:border-amber-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[140px] text-left active:scale-[0.98] col-span-2 md:col-span-4 lg:col-span-4 bg-gradient-to-r from-amber-50/50 via-white to-emerald-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/20"
            data-testid="action-government-schemes"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                  <Landmark className="w-6 h-6 stroke-[2.2]" />
                </div>
                <div>
                  <div className="font-black text-base sm:text-lg text-slate-900 dark:text-white leading-tight flex items-center gap-2">
                    <span>{t('hub.govtSchemes') || 'Government Schemes'}</span>
                    <span>🏛️</span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                    {t('hub.govtSchemesDesc') || 'Find government benefits and support relevant to your farm.'}
                  </div>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-bold shrink-0">
                <span>Verified Portals &bull; Apply</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* 5. "MORE FEATURES" SECTION */}
      <div className="pt-2">
        <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5 px-1">
          {t('hub.moreResources') || 'More Farming Resources'}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <Link
            href="/crop-info"
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center justify-between gap-3 text-slate-900 dark:text-white font-bold text-xs sm:text-sm"
          >
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>{t('hub.offlineLibrary') || 'Offline Crop Library (25k+)'}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>

          <Link
            href="/language"
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center justify-between gap-3 text-slate-900 dark:text-white font-bold text-xs sm:text-sm"
          >
            <div className="flex items-center gap-2.5">
              <Languages className="w-4 h-4 text-teal-600" />
              <span>{t('hub.languages22') || '22 Regional Languages'}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>

          <Link
            href="/settings"
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 flex items-center justify-between gap-3 text-slate-900 dark:text-white font-bold text-xs sm:text-sm"
          >
            <div className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 text-amber-600" />
              <span>{t('settings.title') || 'Settings & Accessibility'}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </Link>
        </div>
      </div>
    </div>
  );
};
