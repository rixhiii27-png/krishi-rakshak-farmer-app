import { type ChangeEvent, type FormEvent, type ReactNode, createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Accessibility,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  CloudRain,
  CloudSun,
  Database,
  Download,
  Droplets,
  Gauge,
  Heart,
  HelpCircle,
  Image as ImageIcon,
  Info,
  Languages,
  Layers,
  Leaf,
  Landmark,
  LogOut,
  MapPin,
  Menu,
  Mic,
  Microscope,
  Newspaper,
  Phone,
  Plus,
  RotateCcw,
  Satellite,
  Save,
  ScanLine,
  Search,
  Settings as SettingsIcon,
  ShieldAlert,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Sprout,
  Store,
  SunMedium,
  Tag,
  Thermometer,
  Trash2,
  Upload,
  UserCheck,
  Volume2,
  Wifi,
  WifiOff,
  Wind,
  X,
} from 'lucide-react';
import { Link, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { GeminiAssistant } from '@/components/gemini-assistant';
import { GeminiCropIntel } from '@/components/gemini-crop-intel';
import { GeminiDiagnoseCard } from '@/components/gemini-diagnose-card';
import { GeminiMarketCard } from '@/components/gemini-market-card';
import { GeminiWeatherCard } from '@/components/gemini-weather-card';
import { I18nProvider, useI18n } from '@/components/i18n-context';
import { LocationCard } from '@/components/location-card';
import { LocationProvider, useLocationService } from '@/components/location-context';
import { HomeWeatherCard } from '@/components/home-weather-card';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LanguageSelector } from '@/components/language-selector';
import { ScansView } from '@/components/scans-view';
import { MarketplaceView } from '@/components/marketplace/marketplace-view';
import { cropGuides, findCropKnowledge, type DetailedCropKnowledge, marketListings, newsItems } from '@/lib/croplens-data';
import { PLANT_DATABASE, type PlantRecord } from '@/lib/plant-database';
import { searchPlantDatabase, type SearchMatchResult } from '@/lib/plant-search';
import { geminiClient, type CropLensAnalysisResponse, type CropLensInputImage } from '@/lib/gemini-client';
import { type AppLanguage, languageOptions as languages } from '@/lib/i18n';
import { offlineStore } from '@/lib/offline-store';
import { marketService } from '@/lib/market-service';
import { weatherService, type WeatherForecast } from '@/lib/weather-service';
import { speakText, stopSpeaking, createSpeechRecognizer } from '@/lib/voice';
import { preprocessImage } from '@/lib/image-utils';
import { KrishiLogo } from '@/components/krishi-logo';
import { OnboardingFlow } from '@/components/onboarding-flow';
import { UserProfileModal } from '@/components/user-profile-modal';
import { PlantAdminModal } from '@/components/plant-admin-modal';
import { HomeTrackerSummary } from '@/components/home-tracker-summary';
import { HomeFarmerHub } from '@/components/home-farmer-hub';
import { VoiceInteractionModal } from '@/components/voice-interaction-modal';
import { TrackerPage } from '@/pages/tracker-page';
import { SchemesPage } from '@/pages/schemes-page';
import { ExpertPage } from '@/pages/expert-page';
import { SatellitePage } from '@/pages/satellite-page';
import { CropKnowledgeEngine } from '@/components/crop-knowledge-engine';
import { getLocalizedPlantName, getLocalizedCategory, getLocalizedWeatherCondition } from '@/lib/dynamic-translator';

type NoticeFn = (message: string) => void;
type SupportedCopy = AppLanguage;

const NoticeContext = createContext<NoticeFn>(() => undefined);
const useNotice = () => useContext(NoticeContext);

function useStoredState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return fallback;
      try {
        return JSON.parse(stored) as T;
      } catch {
        return (stored as unknown) as T;
      }
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    } catch { /* local persistence is optional */ }
  }, [key, value]);
  return [value, setValue] as const;
}

function useOnlineStatus() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

const navItems = [
  { href: '/', key: 'nav.home', icon: Leaf },
  { href: '/satellite', key: 'nav.satellite', icon: Satellite },
  { href: '/expert', key: 'nav.expert', icon: UserCheck },
  { href: '/crop-info', key: 'nav.cropGuides', icon: BookOpen },
  { href: '/tracker', key: 'nav.tracker', icon: Sprout },
  { href: '/assistant', key: 'nav.assistant', icon: Sparkles },
  { href: '/schemes', key: 'nav.schemes', icon: Landmark },
  { href: '/scan', key: 'nav.scan', icon: ScanLine },
  { href: '/marketplace', key: 'nav.marketplace', icon: Store },
  { href: '/weather', key: 'nav.weather', icon: CloudSun },
  { href: '/news', key: 'nav.news', icon: Newspaper },
];

const bottomNavItems = [
  { href: '/', key: 'nav.home', icon: Leaf },
  { href: '/crop-info', key: 'nav.cropGuides', icon: BookOpen },
  { href: '/tracker', key: 'nav.tracker', icon: Sprout },
  { href: '/assistant', key: 'nav.assistant', icon: Sparkles },
  { href: '/settings', key: 'nav.settings', icon: SettingsIcon },
];

function Logo() {
  return (
    <span className="brand-lockup flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0" data-testid="link-brand">
      <KrishiLogo size="sm" showText={false} variant="icon-only" />
      <span className="flex flex-col min-w-0">
        <span className="brand-name text-[#17352D] font-black text-xs sm:text-base tracking-tight leading-tight whitespace-nowrap">KRISHI RAKSHAK</span>
        <span className="brand-sub text-[#176B4D] font-bold text-[9px] tracking-wide uppercase hidden sm:block">AI Kisan Companion</span>
      </span>
    </span>
  );
}

export const VoiceModalContext = createContext<{ openVoice: () => void }>({ openVoice: () => {} });
export const useVoiceModal = () => useContext(VoiceModalContext);

function Shell({
  children,
  userName = 'Kisan',
  authType = 'guest',
  onUpdateName,
  onUpdateAuth,
  onResetOnboarding,
  onLogout,
}: {
  children: ReactNode;
  userName?: string;
  authType?: string;
  onUpdateName?: (name: string) => void;
  onUpdateAuth?: (type: string, name?: string) => void;
  onResetOnboarding?: () => void;
  onLogout?: () => void;
}) {
  const [location, setLocation] = useLocation();
  const online = useOnlineStatus();
  const { language, languages, t } = useI18n();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const isActive = (href: string) => href === '/' ? location === '/' : location.startsWith(href);
  return (
    <div className="app-shell">
      <aside className="desktop-sidebar">
        <Link href="/" className="brand-lockup"><Logo /></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map(({ href, key, icon: Icon }) => (
            <Link href={href} key={href} className={`nav-item ${isActive(href) ? 'active' : ''}`} data-testid={`link-nav-${key}`}>
              <Icon size={18} /><span>{t(key as never)}</span>
            </Link>
          ))}
          <button
            onClick={() => setIsVoiceModalOpen(true)}
            className="nav-item w-full text-left bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold hover:bg-emerald-500/20"
            data-testid="link-nav-voice"
          >
            <Mic size={18} />
            <span>{t('nav.voice')}</span>
          </button>
        </nav>
        <div className="sidebar-foot">
          <div className="sidebar-card">
            <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>{t('shell.offline')}</span>
            <p style={{ margin: '8px 0 12px', opacity: .78 }}>{t('shell.offlineBody')}</p>
            <Link href="/settings" className="nav-item" style={{ padding: 0 }} data-testid="link-sidebar-settings"><SettingsIcon size={16} /> <span>{t('nav.settings')}</span></Link>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <Link href="/" className="brand-lockup"><Logo /></Link>
          <div className="top-actions">
            <LanguageSelector />
            <button
              onClick={() => setIsVoiceModalOpen(true)}
              className="icon-button bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 active:scale-95 transition-transform"
              aria-label="Ask by Voice"
              title="Speak by Voice in 22 Languages"
              data-testid="button-header-voice"
            >
              <Mic size={19} />
            </button>
            <button
              onClick={() => setIsProfileOpen(true)}
              className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center shadow-md hover:scale-105 transition-transform"
              aria-label="User Profile"
              data-testid="link-settings-avatar"
            >
              {(userName.charAt(0) || 'K').toUpperCase()}
            </button>
            <button className="icon-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label={t('shell.openNavigation')} data-testid="button-open-menu"><Menu size={19} /></button>
          </div>
        </header>
        {!online && <div className="offline-strip" data-testid="status-offline"><WifiOff size={14} /><span>{t('shell.offlineStatus')}</span></div>}
        {online && <div className="offline-strip" style={{ background: 'hsl(var(--secondary))', color: 'hsl(var(--secondary-foreground))' }} data-testid="status-online"><Wifi size={14} /><span>{t('shell.onlineStatus')}</span></div>}
        <AnimatePresence>
          {mobileMenu && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mobile-menu" style={{ position: 'fixed', top: 68, left: 12, right: 12, zIndex: 25, background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 16, padding: 10, boxShadow: 'var(--shadow-md)' }}>
              {navItems.concat([{ href: '/voice', key: 'nav.voice', icon: Mic }, { href: '/language', key: 'nav.language', icon: Languages }, { href: '/settings', key: 'nav.settings', icon: SettingsIcon }]).map(({ href, key, icon: Icon }) => (
                <Link href={href} key={href} onClick={() => setMobileMenu(false)} className="nav-item" style={{ flexDirection: 'row', padding: 12, justifyContent: 'flex-start' }} data-testid={`link-mobile-${href.slice(1) || 'home'}`}><Icon size={17} /><span>{t(key as never)}</span></Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <VoiceModalContext.Provider value={{ openVoice: () => setIsVoiceModalOpen(true) }}>
          {children}
        </VoiceModalContext.Provider>
        <nav className="bottom-nav" aria-label="Mobile navigation">
          {bottomNavItems.map(({ href, key, icon: Icon }) => (
            <Link href={href} key={href} className={`nav-item ${isActive(href) ? 'active' : ''}`} data-testid={`link-bottom-${key}`}>
              <Icon size={18} />
              <span>{t(key as never)}</span>
            </Link>
          ))}
        </nav>
      </main>

      {/* Unified 22-Language Spoken AI Assistant Modal */}
      <VoiceInteractionModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
      />

      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        userName={userName}
        authType={authType}
        onUpdateName={(newName) => {
          onUpdateName?.(newName);
        }}
        onUpdateAuth={(newAuth, newName) => {
          onUpdateAuth?.(newAuth, newName);
        }}
        onResetOnboarding={() => {
          onResetOnboarding?.();
        }}
        onLogout={onLogout}
      />
    </div>
  );
}

function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <motion.div className={`page-wrap ${className}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .28 }}>{children}</motion.div>;
}

function Home({ language, userName = 'Kisan', onOpenVoice }: { language: SupportedCopy; userName?: string; onOpenVoice?: () => void }) {
  const { openVoice } = useVoiceModal();
  return (
    <Page>
      <HomeFarmerHub userName={userName} onOpenVoice={onOpenVoice || openVoice} />
    </Page>
  );
}

interface StagedImageItem {
  id: string;
  preview: string;
  rawBase64: string;
  tag: 'leaf' | 'flower' | 'fruit' | 'stem' | 'full_plant' | 'affected_area';
  name: string;
}

function ScanPage() {
  const [, setLocation] = useLocation();
  const notify = useNotice();
  const { t, language } = useI18n();
  const { location } = useLocationService();

  const [mode, setMode] = useState<'comprehensive' | 'identification' | 'disease'>('comprehensive');
  const [stagedImages, setStagedImages] = useState<StagedImageItem[]>([]);
  const [activeTag, setActiveTag] = useState<StagedImageItem['tag']>('leaf');
  const [voiceQuestion, setVoiceQuestion] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState('');
  const [scanError, setScanError] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(true);

  // Track active scan request ID to eliminate race conditions
  const currentScanIdRef = useRef<string | null>(null);

  // Voice recognition support
  const recognizerRef = useRef<ReturnType<typeof createSpeechRecognizer> | null>(null);

  const toggleVoice = () => {
    if (isListening) {
      recognizerRef.current?.stop();
      setIsListening(false);
      return;
    }

    const rec = createSpeechRecognizer(language, {
      onResult: (text: string) => {
        setVoiceQuestion((prev) => (prev ? `${prev} ${text}` : text));
      },
      onError: (err: any) => {
        notify(`Microphone: ${err?.error || err}`);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });

    if (!rec) {
      notify('Voice recognition is not supported in this browser. You can type your note below.');
      return;
    }

    recognizerRef.current = rec;
    rec.start();
    setIsListening(true);
  };

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setScanError(null);
    const newScanId = `scan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    try {
      const newItems: StagedImageItem[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const processed = await preprocessImage(file, 1024, 0.80, newScanId);
        newItems.push({
          id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
          preview: processed.preview,
          rawBase64: processed.rawBase64,
          tag: activeTag,
          name: file.name,
        });
      }

      setStagedImages((prev) => [...prev, ...newItems].slice(0, 4));
      notify(`Added ${newItems.length} photo${newItems.length > 1 ? 's' : ''}`);
    } catch (err) {
      console.error('[CropLens Pipeline] Image processing error:', err);
      notify('Unable to process photo. Please try a different image.');
    } finally {
      event.target.value = '';
    }
  };

  const removeImage = (id: string) => {
    setStagedImages((prev) => prev.filter((item) => item.id !== id));
    setScanError(null);
  };

  const updateTag = (id: string, tag: StagedImageItem['tag']) => {
    setStagedImages((prev) => prev.map((item) => (item.id === id ? { ...item, tag } : item)));
  };

  const runAnalysis = async () => {
    if (stagedImages.length === 0) {
      notify(t('scan.addPhoto'));
      return;
    }

    const scanId = `scan_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    currentScanIdRef.current = scanId;

    console.info(`[LENS] Scan started | Scan ID: ${scanId} | Staged Images Count: ${stagedImages.length}`);
    stagedImages.forEach((img, idx) => {
      console.info(`[LENS] Image ${idx + 1}: Name="${img.name}", Tag=${img.tag}, Base64Length=${img.rawBase64?.length || 0}`);
    });

    setAnalyzing(true);
    setScanError(null);
    setAnalysisStep('Uploading image...');

    const t1 = setTimeout(() => {
      if (currentScanIdRef.current === scanId) setAnalysisStep('Analyzing plant...');
    }, 1200);

    const t2 = setTimeout(() => {
      if (currentScanIdRef.current === scanId) setAnalysisStep('Identifying possible disease...');
    }, 2800);

    const t3 = setTimeout(() => {
      if (currentScanIdRef.current === scanId) setAnalysisStep('Preparing treatment...');
    }, 4800);

    // CRITICAL: Immediately clear previous scan results from session so stale diagnosis is NEVER reused
    sessionStorage.removeItem('croplens-active-scan-result');
    sessionStorage.removeItem('croplens-active-scan-image');
    sessionStorage.removeItem('croplens-active-scan-images');
    sessionStorage.removeItem('croplens-target-crop');
    sessionStorage.removeItem('croplens-target-crop-id');

    try {
      // Format images payload for Gemini Crop Lens pipeline
      const inputImages: CropLensInputImage[] = stagedImages.map((img) => ({
        data: img.rawBase64,
        mimeType: 'image/jpeg',
        tag: img.tag,
      }));

      // Cache primary preview in sessionStorage
      sessionStorage.setItem('croplens-active-scan-image', stagedImages[0].preview);
      sessionStorage.setItem('croplens-active-scan-images', JSON.stringify(stagedImages.map(s => ({
        id: s.id,
        preview: s.preview,
        rawBase64: s.rawBase64,
        tag: s.tag,
      }))));

      console.info(`[LENS] Gemini request started (scanId: ${scanId}, images: ${inputImages.length})`);

      const response = await geminiClient.analyzeCropLens({
        images: inputImages,
        mode,
        voiceQuestion: voiceQuestion.trim() || undefined,
        location: location ? {
          state: location.state,
          district: location.district,
          placeName: location.placeName || `${location.latitude.toFixed(2)}, ${location.longitude.toFixed(2)}`,
        } : undefined,
        language,
        scanId,
      });

      // Prevent race conditions: ignore if user started a newer scan while waiting
      if (currentScanIdRef.current !== scanId) {
        console.warn(`[LENS] Stale scan ${scanId} discarded (current active: ${currentScanIdRef.current})`);
        return;
      }

      console.info(`[LENS] Diagnosis state updated | Result Status: ${response.status} | Plant: "${response.plant?.commonName || 'N/A'}"`);

      // Store fresh structured analysis
      sessionStorage.setItem('croplens-active-scan-result', JSON.stringify(response));

      // Save to offline history
      offlineStore.saveScanResult({
        id: scanId,
        title: response.plant?.commonName || response.disease?.conditionName || 'Crop Lens Scan',
        scientificName: response.plant?.scientificName,
        conditionName: response.disease?.conditionName,
        confidence: response.confidence?.level === 'very_high' ? 95 : response.confidence?.level === 'high' ? 85 : response.confidence?.level === 'moderate' ? 65 : 45,
        savedAt: Date.now(),
        imageThumbnail: stagedImages[0].preview,
      });

      setAnalysisStep('Finalizing diagnosis...');
      setLocation('/result');
    } catch (err: any) {
      if (currentScanIdRef.current !== scanId) return;
      console.error('KRISHI LENS ERROR:', {
        name: err?.name || 'Error',
        message: err?.message || String(err),
        stack: err?.stack,
        scanId,
        imageCount: stagedImages.length,
        imagesMime: 'image/jpeg',
        imagesLength: stagedImages.map(s => s.rawBase64?.length),
        model: 'gemini-3.8-flash',
      });
      const safeErrorMsg = err?.message ? `Lens analysis failed: ${err.message}` : 'Lens analysis failed: Please try scanning the image again.';
      setScanError(safeErrorMsg);
      notify(safeErrorMsg);
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      if (currentScanIdRef.current === scanId) {
        setAnalyzing(false);
        setAnalysisStep('');
      }
    }
  };

  return (
    <Page>
      <div className="page-header">
        <div>
          <span className="eyebrow">KRISHI RAKSHAK · CROP LENS</span>
          <h1 className="page-title">Botanical & Pathology Lens</h1>
          <p className="page-lede">
            High-precision plant identification and disease diagnosis for crops, trees, weeds, and medicinal flora across India.
          </p>
        </div>
        <Link href="/" className="ghost-button header-action" data-testid="link-back-home">
          <ArrowLeft size={16} /> {t('common.backHome')}
        </Link>
      </div>

      <div className="grid-2">
        {/* Left Column: Capture, Multi-organ Upload, and Voice */}
        <section className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Diagnostic Mode Selector */}
          <div>
            <label className="data-label" style={{ marginBottom: 8, display: 'block' }}>
              <Microscope size={15} style={{ display: 'inline', marginRight: 6 }} /> Analysis Focus
            </label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`ghost-button ${mode === 'comprehensive' ? 'selected' : ''}`}
                style={{
                  padding: '7px 14px',
                  borderRadius: 999,
                  fontSize: 13,
                  border: mode === 'comprehensive' ? '2px solid hsl(var(--primary))' : '1px solid hsl(var(--border))',
                  background: mode === 'comprehensive' ? 'hsl(var(--primary) / 0.12)' : 'transparent',
                }}
                onClick={() => setMode('comprehensive')}
              >
                🌱 + 🔬 Full Identification & Pathology
              </button>
              <button
                type="button"
                className={`ghost-button ${mode === 'identification' ? 'selected' : ''}`}
                style={{
                  padding: '7px 14px',
                  borderRadius: 999,
                  fontSize: 13,
                  border: mode === 'identification' ? '2px solid hsl(var(--primary))' : '1px solid hsl(var(--border))',
                  background: mode === 'identification' ? 'hsl(var(--primary) / 0.12)' : 'transparent',
                }}
                onClick={() => setMode('identification')}
              >
                🌿 Species & Plant ID
              </button>
              <button
                type="button"
                className={`ghost-button ${mode === 'disease' ? 'selected' : ''}`}
                style={{
                  padding: '7px 14px',
                  borderRadius: 999,
                  fontSize: 13,
                  border: mode === 'disease' ? '2px solid hsl(var(--primary))' : '1px solid hsl(var(--border))',
                  background: mode === 'disease' ? 'hsl(var(--primary) / 0.12)' : 'transparent',
                }}
                onClick={() => setMode('disease')}
              >
                🦠 Disease, Pest & Deficiency
              </button>
            </div>
          </div>

          {/* Staged Images Preview Grid or Empty Drop */}
          {stagedImages.length === 0 ? (
            <div className="scan-drop" style={{ padding: '36px 16px', textAlign: 'center' }}>
              <div>
                <div className="upload-icon">
                  <Upload size={26} />
                </div>
                <h2 className="card-title" style={{ marginTop: 8 }}>{t('scan.addPhoto')}</h2>
                <p className="muted" style={{ fontSize: 13, lineHeight: 1.5, maxWidth: 360, margin: '6px auto 16px' }}>
                  Upload clear photos of the leaf, flower, stem, or whole plant. You can add up to 4 photos for higher botanical accuracy.
                </p>

                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <label className="primary-button" htmlFor="crop-upload" data-testid="button-upload-photo" style={{ cursor: 'pointer' }}>
                    <ImageIcon size={17} /> {t('scan.choosePhoto')}
                  </label>
                  <label className="secondary-button" htmlFor="crop-camera" data-testid="button-open-camera" style={{ cursor: 'pointer' }}>
                    <Camera size={17} /> {t('scan.useCamera')}
                  </label>
                </div>
                <input id="crop-upload" type="file" accept="image/*" multiple onChange={handleFiles} data-testid="input-crop-upload" style={{ display: 'none' }} />
                <input id="crop-camera" type="file" accept="image/*" capture="environment" onChange={handleFiles} data-testid="input-crop-camera" style={{ display: 'none' }} />
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span className="data-label" style={{ fontWeight: 600 }}>
                  Captured Photos ({stagedImages.length}/4)
                </span>
                <button
                  className="ghost-button"
                  style={{ fontSize: 12, padding: '4px 8px' }}
                  onClick={() => setStagedImages([])}
                >
                  <RotateCcw size={13} /> Reset All
                </button>
              </div>

              {/* Multi-Image Gallery */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
                {stagedImages.map((img, idx) => (
                  <div
                    key={img.id}
                    style={{
                      border: '1px solid hsl(var(--border))',
                      borderRadius: 12,
                      overflow: 'hidden',
                      position: 'relative',
                      background: 'hsl(var(--card))',
                    }}
                  >
                    <img
                      src={img.preview}
                      alt={`Photo ${idx + 1}`}
                      style={{ width: '100%', height: 110, objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      style={{
                        position: 'absolute',
                        top: 5,
                        right: 5,
                        background: 'rgba(0,0,0,0.65)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '50%',
                        width: 24,
                        height: 24,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                      title="Remove image"
                    >
                      <X size={13} />
                    </button>
                    <div style={{ padding: '6px 8px' }}>
                      <select
                        value={img.tag}
                        onChange={(e) => updateTag(img.id, e.target.value as StagedImageItem['tag'])}
                        style={{
                          width: '100%',
                          fontSize: 11,
                          padding: '3px 4px',
                          borderRadius: 6,
                          border: '1px solid hsl(var(--border))',
                          background: 'transparent',
                        }}
                      >
                        <option value="leaf">🍃 Leaf / Foliage</option>
                        <option value="flower">🌸 Flower</option>
                        <option value="fruit">🍎 Fruit / Pod</option>
                        <option value="stem">🪵 Stem / Bark</option>
                        <option value="affected_area">⚠️ Symptom Area</option>
                        <option value="full_plant">🪴 Whole Plant</option>
                      </select>
                    </div>
                  </div>
                ))}

                {/* Add More Photos Slot */}
                {stagedImages.length < 4 && (
                  <label
                    htmlFor="crop-upload-more"
                    style={{
                      border: '2px dashed hsl(var(--border))',
                      borderRadius: 12,
                      minHeight: 140,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      color: 'hsl(var(--muted-foreground))',
                      gap: 4,
                      padding: 8,
                      textAlign: 'center',
                    }}
                  >
                    <Plus size={22} />
                    <span style={{ fontSize: 12, fontWeight: 500 }}>Add Perspective</span>
                    <span style={{ fontSize: 10, opacity: 0.7 }}>Flower, stem, or leaf back</span>
                    <input
                      id="crop-upload-more"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFiles}
                      style={{ display: 'none' }}
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          {/* Farmer Voice Observation / Question */}
          <div style={{ marginTop: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label className="data-label" htmlFor="farmer-voice-note" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Mic size={14} /> Farmer Observation or Question (Optional)
              </label>
              <button
                type="button"
                className={`ghost-button ${isListening ? 'selected' : ''}`}
                style={{
                  fontSize: 12,
                  padding: '3px 8px',
                  borderRadius: 999,
                  color: isListening ? 'hsl(var(--destructive))' : undefined,
                }}
                onClick={toggleVoice}
              >
                {isListening ? '🔴 Stop Listening' : '🎙️ Speak (Hindi / Kannada / English)'}
              </button>
            </div>
            <textarea
              id="farmer-voice-note"
              value={voiceQuestion}
              onChange={(e) => setVoiceQuestion(e.target.value)}
              placeholder="e.g. Leaves turning yellow from lower stem after recent heavy rainfall. Is this fungal blight or nutrient deficiency?"
              rows={2}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid hsl(var(--border))',
                background: 'hsl(var(--card))',
                fontSize: 13,
                resize: 'vertical',
              }}
            />
          </div>

          {/* Scan Error Notice Banner */}
          {scanError && (
            <div
              style={{
                padding: '12px 14px',
                background: '#FDE8E8',
                color: '#A52A2A',
                border: '1px solid #F2B8B8',
                borderRadius: 12,
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontWeight: 600,
              }}
              role="alert"
            >
              <AlertTriangle size={18} color="#A52A2A" style={{ flexShrink: 0 }} />
              <span>{scanError}</span>
            </div>
          )}

          {/* Action Trigger */}
          <button
            className="primary-button button-wide"
            style={{ marginTop: 6, minHeight: 46 }}
            onClick={runAnalysis}
            disabled={analyzing || stagedImages.length === 0}
            data-testid="button-analyze-crop"
          >
            {analyzing ? (
              <>
                <span className="skeleton" style={{ width: 18, height: 18, borderRadius: '50%' }} />
                <span>{analysisStep || t('scan.analyzing')}</span>
              </>
            ) : (
              <>
                <ScanLine size={18} /> Run Botanical & Pathology Analysis <ArrowRight size={16} />
              </>
            )}
          </button>
        </section>

        {/* Right Column: Pre-capture Botanical Checklist & Instructions */}
        <section className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="eyebrow">FIELD ACCURACY PROTOCOL</span>
            <button
              className="ghost-button"
              style={{ fontSize: 12, padding: '2px 8px' }}
              onClick={() => setShowGuide(!showGuide)}
            >
              {showGuide ? 'Collapse' : 'Expand'}
            </button>
          </div>

          <h2 className="card-title" style={{ marginTop: -8 }}>
            How to Capture for 95%+ Accuracy
          </h2>

          <div className="step-list">
            <div className="step">
              <span className="step-number">01</span>
              <div>
                <strong style={{ display: 'block', fontSize: 14 }}>Sharp Macro Detail of Leaf & Veins</strong>
                <span style={{ fontSize: 13, opacity: 0.85 }}>
                  Hold the camera 15–20 cm away. Ensure veins, serrated margins, and leaf texture are in crisp focus, not blurred.
                </span>
              </div>
            </div>
            <div className="step">
              <span className="step-number">02</span>
              <div>
                <strong style={{ display: 'block', fontSize: 14 }}>Include Diagnostic Organs (Flower / Fruit)</strong>
                <span style={{ fontSize: 13, opacity: 0.85 }}>
                  Botanical families (e.g. Solanaceae, Fabaceae, Asteraceae) are confirmed through floral morphology and fruit shape.
                </span>
              </div>
            </div>
            <div className="step">
              <span className="step-number">03</span>
              <div>
                <strong style={{ display: 'block', fontSize: 14 }}>Diffuse Daylight, No Shadows</strong>
                <span style={{ fontSize: 13, opacity: 0.85 }}>
                  Take photos in bright, natural, indirect daylight. Avoid strong backlight or deep artificial flash shadows.
                </span>
              </div>
            </div>
            <div className="step">
              <span className="step-number">04</span>
              <div>
                <strong style={{ display: 'block', fontSize: 14 }}>Contrast Healthy & Symptomatic Tissue</strong>
                <span style={{ fontSize: 13, opacity: 0.85 }}>
                  For disease diagnosis, frame the border between healthy green tissue and active lesion margins.
                </span>
              </div>
            </div>
          </div>

          <div className="alert-card" style={{ marginTop: 8 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <ShieldAlert size={18} color="hsl(var(--primary))" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong style={{ fontSize: 13 }}>Krishi Rakshak Botanical Guardrail</strong>
                <p style={{ fontSize: 12, marginTop: 4, lineHeight: 1.5 }}>
                  Our AI vision system refuses to guess when an image is blurred or ambiguous. A transparent &ldquo;Unable to identify confidently&rdquo; is delivered rather than misleading recommendations.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Page>
  );
}

function ResultPage() {
  const [, setLocation] = useLocation();
  const notify = useNotice();
  const { t, language } = useI18n();

  // Load active scan image with explicit setter and sync
  const [scanImage, setScanImage] = useState<string>(() => {
    try {
      return sessionStorage.getItem('croplens-active-scan-image') || '';
    } catch {
      return '';
    }
  });

  // Load structured analysis or null if none
  const [analysis, setAnalysis] = useState<CropLensAnalysisResponse | null>(() => {
    try {
      const raw = sessionStorage.getItem('croplens-active-scan-result');
      if (raw) {
        return JSON.parse(raw) as CropLensAnalysisResponse;
      }
    } catch {}
    return null;
  });

  // Synchronize state when mounted or navigating so new scans immediately reflect
  useEffect(() => {
    try {
      const activeImg = sessionStorage.getItem('croplens-active-scan-image') || '';
      setScanImage(activeImg);
      const raw = sessionStorage.getItem('croplens-active-scan-result');
      if (raw) {
        setAnalysis(JSON.parse(raw) as CropLensAnalysisResponse);
      } else {
        setAnalysis(null);
      }
    } catch {}
  }, []);

  const handleScanAgain = () => {
    try {
      sessionStorage.removeItem('croplens-active-scan-result');
      sessionStorage.removeItem('croplens-active-scan-image');
      sessionStorage.removeItem('croplens-active-scan-images');
      sessionStorage.removeItem('croplens-target-crop');
      sessionStorage.removeItem('croplens-target-crop-id');
    } catch {}
    setLocation('/scan');
  };

  // Local knowledge lookup
  const matchedCrop: DetailedCropKnowledge | undefined = useMemo(() => {
    if (!analysis?.plant) return undefined;
    return findCropKnowledge(analysis.plant.scientificName, analysis.plant.commonName) || undefined;
  }, [analysis]);

  // Audio speech status
  const [isSpeaking, setIsSpeaking] = useState(false);

  // User feedback state
  const [feedbackGiven, setFeedbackGiven] = useState<'correct' | 'incorrect' | null>(null);
  const [correctionText, setCorrectionText] = useState('');
  const [showCorrectionInput, setShowCorrectionInput] = useState(false);

  // Second look state
  const [secondLookLoading, setSecondLookLoading] = useState(false);

  const handleAudioNarration = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const plantText = analysis?.plant
      ? `${analysis.plant.commonName}. Scientific name: ${analysis.plant.scientificName}. `
      : '';
    const diseaseText = analysis?.disease
      ? `Condition: ${analysis.disease.conditionName}. Category: ${analysis.disease.issueType}. `
      : '';
    const actionText = analysis?.disease?.immediateAction?.join('. ') || '';

    const fullNarrative = `${plantText} ${diseaseText} Recommendation: ${actionText}`;

    speakText(
      fullNarrative,
      language,
      {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      },
    );
  };

  const handleFeedback = (isCorrect: boolean) => {
    setFeedbackGiven(isCorrect ? 'correct' : 'incorrect');
    if (!isCorrect) {
      setShowCorrectionInput(true);
    } else {
      offlineStore.recordUserFeedback({
        scanId: `scan-${Date.now()}`,
        predictedPlant: analysis?.plant?.commonName || 'Unknown',
        predictedScientificName: analysis?.plant?.scientificName,
        isCorrect: true,
        timestamp: Date.now(),
      });
      notify('Thank you! Your feedback helps calibrate botanical accuracy.');
    }
  };

  const submitCorrection = () => {
    if (!correctionText.trim()) return;
    offlineStore.recordUserFeedback({
      scanId: `scan-${Date.now()}`,
      predictedPlant: analysis?.plant?.commonName || 'Unknown',
      predictedScientificName: analysis?.plant?.scientificName,
      isCorrect: false,
      userCorrection: correctionText.trim(),
      timestamp: Date.now(),
    });
    setShowCorrectionInput(false);
    notify('Correction recorded for model refinement. Thank you, Krishi Mitra!');
  };

  const handleSecondLookFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSecondLookLoading(true);
    notify('Pre-processing secondary perspective...');

    try {
      const processed = await preprocessImage(file, 1024, 0.80);

      // Gather current staged images or create new array
      const existingRaw = sessionStorage.getItem('croplens-active-scan-images');
      let existingImages: CropLensInputImage[] = [];
      if (existingRaw) {
        try {
          const parsed = JSON.parse(existingRaw);
          existingImages = parsed.map((p: any) => ({
            data: p.rawBase64,
            mimeType: 'image/jpeg',
            tag: p.tag,
          }));
        } catch {}
      }

      if (existingImages.length === 0 && scanImage) {
        existingImages.push({
          data: scanImage.replace(/^data:image\/\w+;base64,/, ''),
          mimeType: 'image/jpeg',
          tag: 'full_plant',
        });
      }

      // Append secondary image
      existingImages.push({
        data: processed.rawBase64,
        mimeType: 'image/jpeg',
        tag: 'flower',
      });

      notify('Re-evaluating with multi-perspective botanical data...');

      const updatedResponse = await geminiClient.analyzeCropLens({
        images: existingImages,
        mode: 'comprehensive',
        language,
      });

      setAnalysis(updatedResponse);
      sessionStorage.setItem('croplens-active-scan-result', JSON.stringify(updatedResponse));
      notify('Updated botanical diagnosis ready!');
    } catch {
      notify('Could not re-evaluate image. Keeping current result.');
    } finally {
      setSecondLookLoading(false);
      event.target.value = '';
    }
  };

  const navigateToCropGuide = () => {
    if (matchedCrop) {
      try {
        sessionStorage.setItem('croplens-target-crop-id', matchedCrop.id);
      } catch {}
      setLocation('/crop-info');
    }
  };

  const getConfidenceBadgeColor = (conf: string) => {
    switch (conf) {
      case 'very_high':
        return { bg: '#E2F4EB', text: '#176B4D', border: '#A3D9C3' };
      case 'high':
        return { bg: '#E8F5EE', text: '#176B4D', border: '#B4E2CD' };
      case 'moderate':
        return { bg: '#FFF4DC', text: '#8A5A00', border: '#EBD096' };
      default:
        return { bg: '#FDE8E8', text: '#A52A2A', border: '#F2B8B8' };
    }
  };

  if (!analysis) {
    return (
      <Page>
        <div className="page-header">
          <div>
            <span className="eyebrow" style={{ color: '#176B4D', fontWeight: 800, fontSize: 11, letterSpacing: '0.12em', display: 'block' }}>
              DIAGNOSTIC REPORT · KRISHI RAKSHAK
            </span>
            <h1 className="page-title" style={{ color: '#17352D', fontWeight: 800, fontSize: 'clamp(28px, 4.5vw, 42px)', margin: '6px 0 10px' }}>
              No Active Scan Found
            </h1>
            <p className="page-lede" style={{ color: '#40554D' }}>
              Please upload or capture a crop photo to perform an accurate botanical and disease diagnosis.
            </p>
          </div>
          <Link href="/scan" className="primary-button header-action">
            <Camera size={16} /> Open Crop Lens
          </Link>
        </div>
        <section className="card card-padding" style={{ textAlign: 'center', padding: '48px 24px', background: '#FFFFFF', borderColor: '#D8DED8' }}>
          <div style={{ maxWidth: 420, margin: '0 auto' }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: '#E2F4EB', color: '#176B4D', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <ScanLine size={32} />
            </div>
            <h2 style={{ fontSize: 20, color: '#17352D', fontWeight: 800, marginBottom: 8 }}>Ready for Crop Diagnosis</h2>
            <p style={{ color: '#62736C', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
              Each scan is analyzed independently using high-precision botanical vision.
            </p>
            <Link href="/scan" className="primary-button" style={{ display: 'inline-flex', padding: '12px 24px' }}>
              <Camera size={18} /> Start New Scan
            </Link>
          </div>
        </section>
      </Page>
    );
  }

  const isUnclear =
    analysis.status === 'unusable_image' ||
    analysis.status === 'non_plant' ||
    analysis.status === 'multiple_plants' ||
    analysis.status === 'unidentified';

  return (
    <Page>
      {/* Top Header */}
      <div className="page-header">
        <div>
          <span className="eyebrow" style={{ color: '#176B4D', fontWeight: 800, fontSize: 11, letterSpacing: '0.12em', display: 'block' }}>
            DIAGNOSTIC REPORT · KRISHI RAKSHAK
          </span>
          <h1 className="page-title" style={{ color: '#17352D', fontWeight: 800, fontSize: 'clamp(28px, 4.5vw, 42px)', margin: '6px 0 10px' }}>
            {analysis.plant?.commonName ? `${analysis.plant.commonName} Diagnostic` : 'Analysis Report'}
          </h1>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`ghost-button ${isSpeaking ? 'selected' : ''}`}
            onClick={handleAudioNarration}
            title="Listen to diagnosis in your regional language"
            style={{ color: '#17352D', borderColor: '#D8DED8', background: '#FFFFFF' }}
          >
            <Volume2 size={16} color="#176B4D" /> {isSpeaking ? (t('voice.stop') || 'Pause Audio') : (t('voice.listen') || 'Listen Report')}
          </button>
          <button
            type="button"
            onClick={handleScanAgain}
            className="ghost-button header-action"
            data-testid="link-scan-again"
            style={{ color: '#17352D', borderColor: '#D8DED8', background: '#FFFFFF' }}
          >
            <RotateCcw size={16} color="#176B4D" /> {t('result.scanAgain')}
          </button>
        </div>
      </div>

      {/* Case 1: Unclear / Non-Plant / Refusal Card */}
      {isUnclear && (
        <section
          className="card card-padding"
          style={{
            marginBottom: 20,
            borderLeft: '5px solid hsl(var(--primary))',
            background: 'hsl(var(--card))',
          }}
        >
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <AlertTriangle size={28} color="hsl(var(--primary))" style={{ flexShrink: 0 }} />
            <div>
              <h2 className="card-title" style={{ fontSize: 20, margin: 0 }}>
                {analysis.status === 'unusable_image' && (t('cropLens.unusableImage') || 'Image Could Not Be Confidently Analyzed')}
                {analysis.status === 'non_plant' && (t('cropLens.sendCropImage') || 'Please send the crop image.')}
                {analysis.status === 'multiple_plants' && (t('cropLens.multiplePlants') || 'Multiple Plant Species Detected')}
                {analysis.status === 'unidentified' && (t('cropLens.unidentified') || 'Botanical Traits Insufficient for Confident ID')}
              </h2>
              <p style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6, color: 'hsl(var(--foreground))' }}>
                {analysis.rejectionReason ||
                  analysis.imageQuality?.recommendation ||
                  'The visual details in the photo lack the required diagnostic hallmarks (sharp leaf venation, serration, or floral anatomy) needed to guarantee a reliable identification.'}
              </p>
              {analysis.imageQuality?.recommendation && (
                <div className="info-block" style={{ marginTop: 12, padding: 12, background: 'hsl(var(--muted) / 0.5)', borderRadius: 8 }}>
                  <strong style={{ fontSize: 13, display: 'block', marginBottom: 4 }}>
                    Camera Recommendation:
                  </strong>
                  <span style={{ fontSize: 13 }}>{analysis.imageQuality.recommendation}</span>
                </div>
              )}
              <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleScanAgain}
                  className="primary-button"
                  data-testid="button-retake-photo"
                >
                  <Camera size={16} /> Retake Photo with Checklist
                </button>
                <label className="secondary-button" style={{ cursor: 'pointer' }}>
                  <Plus size={16} /> Add Flower / Close-up
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSecondLookFile}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Diagnostic Grid */}
      <div className="grid-2">
        {/* Card 1: Botanical Plant Identification */}
        {analysis.plant && (
          <section className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 14, background: '#FFFFFF', borderColor: '#D8DED8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span className="eyebrow" style={{ color: '#176B4D', fontWeight: 800, fontSize: 11, letterSpacing: '0.08em', display: 'block' }}>
                  {t('cropLens.result')?.toUpperCase() || 'DIAGNOSTIC RESULT'}
                </span>
                <h2 className="card-title" style={{ fontSize: 28, margin: '4px 0 2px', color: '#17352D', fontWeight: 800 }}>
                  {getLocalizedPlantName(analysis.plant, language)}
                </h2>
                <div className="scientific-name" style={{ fontSize: 16, fontStyle: 'italic', color: '#31584B', fontFamily: 'serif' }}>
                  {analysis.plant.scientificName}
                </div>
              </div>

              {/* Confidence Badge */}
              {analysis.confidence && (() => {
                const confStyle = getConfidenceBadgeColor(analysis.confidence.level);
                return (
                  <div
                    style={{
                      padding: '6px 12px',
                      borderRadius: 999,
                      background: confStyle.bg,
                      color: confStyle.text,
                      border: `1px solid ${confStyle.border}`,
                      textAlign: 'center',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <span>{analysis.confidence.level.toUpperCase().replace('_', ' ')}</span>
                    <div style={{ fontSize: 11, fontWeight: 600 }}>
                      {analysis.confidence.scoreText}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Taxonomy & Category Pills */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span className="tag" style={{ background: '#E8EFEA', color: '#17352D', border: '1px solid #D8DED8', fontSize: 11, fontWeight: 700 }}>
                <Sprout size={12} color="#176B4D" style={{ display: 'inline', marginRight: 4 }} />
                Family: {analysis.plant.family}
              </span>
              <span className="tag" style={{ background: '#E8EFEA', color: '#17352D', border: '1px solid #D8DED8', fontSize: 11, fontWeight: 700 }}>
                Genus: {analysis.plant.genus}
              </span>
              {analysis.plant.category && (
                <span className="tag" style={{ background: '#E8EFEA', color: '#17352D', border: '1px solid #D8DED8', fontSize: 11, fontWeight: 700 }}>
                  <Tag size={12} color="#176B4D" style={{ display: 'inline', marginRight: 4 }} />
                  {getLocalizedCategory(analysis.plant.category, language)}
                </span>
              )}
            </div>

            {/* Regional Names Across India */}
            {analysis.plant.regionalNames && (
              <div style={{ padding: '10px 12px', background: '#F7F5ED', border: '1px solid #D8DED8', borderRadius: 8, fontSize: 12 }}>
                <strong style={{ display: 'block', marginBottom: 4, color: '#17352D', fontWeight: 700, fontSize: 13 }}>
                  Regional Names in India:
                </strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', color: '#40554D' }}>
                  {analysis.plant.regionalNames.hindi && <span>🇮🇳 Hindi: <strong style={{ color: '#17352D' }}>{analysis.plant.regionalNames.hindi}</strong></span>}
                  {analysis.plant.regionalNames.kannada && <span>Karnataka: <strong style={{ color: '#17352D' }}>{analysis.plant.regionalNames.kannada}</strong></span>}
                  {analysis.plant.regionalNames.tamil && <span>Tamil Nadu: <strong style={{ color: '#17352D' }}>{analysis.plant.regionalNames.tamil}</strong></span>}
                  {analysis.plant.regionalNames.telugu && <span>Andhra/Telangana: <strong style={{ color: '#17352D' }}>{analysis.plant.regionalNames.telugu}</strong></span>}
                  {analysis.plant.regionalNames.marathi && <span>Maharashtra: <strong style={{ color: '#17352D' }}>{analysis.plant.regionalNames.marathi}</strong></span>}
                  {analysis.plant.regionalNames.bengali && <span>Bengal: <strong style={{ color: '#17352D' }}>{analysis.plant.regionalNames.bengali}</strong></span>}
                </div>
              </div>
            )}

            {/* Botanical Justification */}
            {analysis.confidence?.justification && (
              <div className="info-block" style={{ marginTop: 0, borderBottom: '1px solid #D8DED8' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#17352D', fontWeight: 700, fontSize: 16 }}>
                  <Info size={15} color="#176B4D" /> Morphological Evidence Observed
                </h3>
                <p style={{ fontSize: 13, lineHeight: 1.55, color: '#40554D', margin: '4px 0 0' }}>{analysis.confidence.justification}</p>
                {analysis.visualEvidence && analysis.visualEvidence.length > 0 && (
                  <ul style={{ marginTop: 6, fontSize: 13, color: '#40554D' }}>
                    {analysis.visualEvidence.map((ev, i) => (
                      <li key={i}><strong style={{ color: '#17352D' }}>{ev.feature}:</strong> {ev.observation}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Candidate Species Comparison */}
            {analysis.candidateComparison && analysis.candidateComparison.length > 0 && (
              <div style={{ borderTop: '1px solid #D8DED8', paddingTop: 10 }}>
                <strong style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5, color: '#50655D' }}>
                  Species Candidate Comparison
                </strong>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 6 }}>
                  {analysis.candidateComparison.map((cand, i) => (
                    <div key={i} style={{ padding: 8, borderRadius: 6, background: cand.relativeLikelihood === 'primary' ? '#E8EFEA' : '#F7F5ED', border: '1px solid #D8DED8', fontSize: 12 }}>
                      <div style={{ fontWeight: 700, color: '#17352D' }}>
                        {cand.relativeLikelihood === 'primary' ? 'Primary: ' : 'Alternative: '}{cand.commonName}
                      </div>
                      <div className="scientific-name" style={{ fontStyle: 'italic', fontSize: 11, color: '#31584B' }}>
                        {cand.scientificName}
                      </div>
                      <div style={{ fontSize: 11, marginTop: 4, color: '#40554D' }}>
                        {cand.distinguishingFeatures}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Card 2: Plant Pathology & Health Diagnosis */}
        {analysis.disease && (
          <section className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 14, background: '#FFFFFF', borderColor: '#D8DED8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span className="eyebrow" style={{ color: '#8A5A00', fontWeight: 800, fontSize: 11, letterSpacing: '0.08em', display: 'block' }}>
                  {t('cropLens.disease') || 'HEALTH & PATHOLOGY DIAGNOSIS'}
                </span>
                <h2 className="card-title" style={{ fontSize: 24, margin: '4px 0 2px', color: '#17352D', fontWeight: 800 }}>
                  {analysis.disease.conditionName}
                </h2>
                <div style={{ fontSize: 13, textTransform: 'capitalize', color: '#40554D', fontWeight: 500 }}>
                  Classification: {analysis.disease.issueType} Issue · Severity: <strong style={{ color: '#17352D' }}>{analysis.disease.severity}</strong>
                </div>
              </div>

              {/* Disease Confidence */}
              {(() => {
                const confStyle = getConfidenceBadgeColor(analysis.disease.confidenceStatus);
                return (
                  <div
                    style={{
                      padding: '6px 12px',
                      borderRadius: 999,
                      background: confStyle.bg,
                      color: confStyle.text,
                      border: `1px solid ${confStyle.border}`,
                      textAlign: 'center',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <span>{analysis.disease.confidenceStatus.toUpperCase()}</span>
                    <div style={{ fontSize: 11, fontWeight: 600 }}>
                      {analysis.disease.confidenceStatus.replace('_', ' ')}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Observed Symptoms */}
            {analysis.disease.symptoms && analysis.disease.symptoms.length > 0 && (
              <div className="info-block" style={{ marginTop: 0, borderBottom: '1px solid #D8DED8' }}>
                <h3 style={{ color: '#17352D', fontWeight: 700, fontSize: 16 }}>{t('result.symptoms') || 'Observed Symptoms'}</h3>
                <ul style={{ color: '#40554D', margin: 0, paddingLeft: 18 }}>
                  {analysis.disease.symptoms.map((symptom, idx) => (
                    <li key={idx} style={{ color: '#40554D' }}>{symptom}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Differential Diagnosis / Alternative Explanations */}
            {analysis.disease.alternativeCauses && analysis.disease.alternativeCauses.length > 0 && (
              <div style={{ padding: '8px 12px', background: '#F7F5ED', border: '1px solid #D8DED8', borderRadius: 8, fontSize: 12 }}>
                <strong style={{ color: '#17352D', display: 'block', marginBottom: 4 }}>Differential Explanations Considered:</strong>
                <ul style={{ margin: '4px 0 0 16px', padding: 0, color: '#40554D' }}>
                  {analysis.disease.alternativeCauses.map((alt, i) => (
                    <li key={i} style={{ color: '#40554D' }}>{alt}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Immediate Mechanical / Sanitation Action */}
            {analysis.disease.immediateAction && analysis.disease.immediateAction.length > 0 && (
              <div className="info-block" style={{ borderBottom: '1px solid #D8DED8' }}>
                <h3 style={{ color: '#17352D', fontWeight: 700, fontSize: 16 }}>{t('cropLens.treatment') || 'Immediate Action'}</h3>
                <ul style={{ color: '#40554D', margin: 0, paddingLeft: 18 }}>
                  {analysis.disease.immediateAction.map((act, i) => (
                    <li key={i} style={{ color: '#40554D' }}>{act}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Integrated Pest Management (IPM) Protocols */}
            {analysis.disease.preventiveMeasures && analysis.disease.preventiveMeasures.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <strong style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, color: '#17352D', fontWeight: 700 }}>
                  <ShieldCheck size={16} color="#176B4D" /> {t('cropLens.preventiveMeasures') || 'Integrated Pest & Disease Management'}
                </strong>
                <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: '#40554D' }}>
                  {analysis.disease.preventiveMeasures.map((measure, i) => (
                    <li key={i} style={{ marginBottom: 4, color: '#40554D' }}>{measure}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Statutory Safety Notice */}
            {analysis.disease.safetyWarning && (
              <div style={{ fontSize: 12, color: '#8A5A00', background: '#FFF4DC', border: '1px solid #EBD096', borderRadius: 8, padding: '9px 12px', fontStyle: 'italic', marginTop: 4 }}>
                ⚠️ {analysis.disease.safetyWarning}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Card 3: Deep Agronomic Knowledge Profile (Local Database or Global AI Guide) */}
      {(matchedCrop || analysis.cultivationGuide) && (
        <section className="card card-padding" style={{ marginTop: 16, background: '#FFFFFF', borderColor: '#D8DED8' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <span className="eyebrow" style={{ color: '#176B4D', fontWeight: 800, fontSize: 11, letterSpacing: '0.08em', display: 'block' }}>
                {matchedCrop ? 'LOCAL AGRONOMIC PROFILE · KRISHI RAKSHAK DATABASE' : 'GLOBAL AGRONOMIC PROFILE · KRISHI AI ENGINE'}
              </span>
              <h2 className="card-title" style={{ margin: '4px 0', color: '#17352D', fontWeight: 800 }}>
                Agronomic Guide for {analysis.plant?.commonName || matchedCrop?.name} {matchedCrop ? `(${matchedCrop.regionalNames?.hindi || matchedCrop.local})` : ''}
              </h2>
            </div>
            {matchedCrop && (
              <button
                className="primary-button"
                onClick={navigateToCropGuide}
                data-testid="button-view-full-guide"
              >
                <BookOpen size={16} /> Open Full Agronomic Guide <ArrowRight size={15} />
              </button>
            )}
          </div>

          {matchedCrop ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 14 }}>
              <div className="data-row" style={{ padding: '8px 10px', background: '#F7F5ED', border: '1px solid #D8DED8', borderRadius: 8 }}>
                <span className="data-label" style={{ color: '#50655D' }}><Leaf size={16} color="#176B4D" /> Soil Type & pH</span>
                <strong className="data-value" style={{ fontSize: 12, color: '#17352D' }}>{matchedCrop.soil} (pH {matchedCrop.preferredPh || '6.0–7.5'})</strong>
              </div>
              <div className="data-row" style={{ padding: '8px 10px', background: '#F7F5ED', border: '1px solid #D8DED8', borderRadius: 8 }}>
                <span className="data-label" style={{ color: '#50655D' }}><Droplets size={16} color="#176B4D" /> Water & Rain</span>
                <strong className="data-value" style={{ fontSize: 12, color: '#17352D' }}>{matchedCrop.water} ({matchedCrop.rainfall || '500–800 mm'})</strong>
              </div>
              <div className="data-row" style={{ padding: '8px 10px', background: '#F7F5ED', border: '1px solid #D8DED8', borderRadius: 8 }}>
                <span className="data-label" style={{ color: '#50655D' }}><Thermometer size={16} color="#176B4D" /> Temp Range</span>
                <strong className="data-value" style={{ fontSize: 12, color: '#17352D' }}>{matchedCrop.temperature || '20°C–32°C'}</strong>
              </div>
              <div className="data-row" style={{ padding: '8px 10px', background: '#F7F5ED', border: '1px solid #D8DED8', borderRadius: 8 }}>
                <span className="data-label" style={{ color: '#50655D' }}><SunMedium size={16} color="#176B4D" /> Sowing Season</span>
                <strong className="data-value" style={{ fontSize: 12, color: '#17352D' }}>{matchedCrop.season} Crop</strong>
              </div>
            </div>
          ) : analysis.cultivationGuide && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 14 }}>
              <div className="data-row" style={{ padding: '8px 10px', background: '#F7F5ED', border: '1px solid #D8DED8', borderRadius: 8 }}>
                <span className="data-label" style={{ color: '#50655D' }}><Leaf size={16} color="#176B4D" /> Soil & pH</span>
                <strong className="data-value" style={{ fontSize: 12, color: '#17352D' }}>{analysis.cultivationGuide.soilRequirements} {analysis.cultivationGuide.soilPh ? `(pH ${analysis.cultivationGuide.soilPh})` : ''}</strong>
              </div>
              <div className="data-row" style={{ padding: '8px 10px', background: '#F7F5ED', border: '1px solid #D8DED8', borderRadius: 8 }}>
                <span className="data-label" style={{ color: '#50655D' }}><Droplets size={16} color="#176B4D" /> Water Needs</span>
                <strong className="data-value" style={{ fontSize: 12, color: '#17352D' }}>{analysis.cultivationGuide.waterRequirements}</strong>
              </div>
              <div className="data-row" style={{ padding: '8px 10px', background: '#F7F5ED', border: '1px solid #D8DED8', borderRadius: 8 }}>
                <span className="data-label" style={{ color: '#50655D' }}><Thermometer size={16} color="#176B4D" /> Climate & Temp</span>
                <strong className="data-value" style={{ fontSize: 12, color: '#17352D' }}>{analysis.cultivationGuide.suitableClimate} ({analysis.cultivationGuide.temperatureRange})</strong>
              </div>
              <div className="data-row" style={{ padding: '8px 10px', background: '#F7F5ED', border: '1px solid #D8DED8', borderRadius: 8 }}>
                <span className="data-label" style={{ color: '#50655D' }}><SunMedium size={16} color="#176B4D" /> Sowing & Cycle</span>
                <strong className="data-value" style={{ fontSize: 12, color: '#17352D' }}>{analysis.cultivationGuide.sowingInformation} {analysis.cultivationGuide.approximateDuration ? `· Duration: ${analysis.cultivationGuide.approximateDuration}` : ''}</strong>
              </div>
            </div>
          )}

          {matchedCrop?.farmerTips && matchedCrop.farmerTips.length > 0 && (
            <div style={{ marginTop: 12, padding: '10px 12px', background: '#E8EFEA', border: '1px solid #D8DED8', borderRadius: 8, fontSize: 13, color: '#17352D' }}>
              <strong style={{ color: '#17352D' }}>💡 Field Pro-Tip:</strong> <span style={{ color: '#40554D' }}>{matchedCrop.farmerTips[0]}</span>
            </div>
          )}

          {!matchedCrop && analysis.cultivationGuide?.harvestingGuidance && (
            <div style={{ marginTop: 12, padding: '10px 12px', background: '#E8EFEA', border: '1px solid #D8DED8', borderRadius: 8, fontSize: 13, color: '#17352D' }}>
              <strong style={{ color: '#17352D' }}>🌾 Harvesting & Storage:</strong> <span style={{ color: '#40554D' }}>{analysis.cultivationGuide.harvestingGuidance} · {analysis.cultivationGuide.storageGuidance}</span>
            </div>
          )}
        </section>
      )}

      {/* Card 4: Second-Look Refinement & User Feedback Loop */}
      <div className="grid-2" style={{ marginTop: 16 }}>
        {/* Second Look / Macro Refinement */}
        <section className="card card-padding" style={{ background: '#FFFFFF', borderColor: '#D8DED8' }}>
          <div className="card-head">
            <h2 className="section-title" style={{ color: '#17352D', fontWeight: 700 }}>Need Higher Botanical Accuracy?</h2>
            <Layers size={20} color="#176B4D" />
          </div>
          <p style={{ fontSize: 13, lineHeight: 1.55, color: '#40554D' }}>
            Botanists confirm ambiguous species by inspecting flower organs, petiole nodes, or leaf undersides. Add an additional perspective without losing this diagnosis.
          </p>

          <div style={{ marginTop: 14 }}>
            <label className="secondary-button button-wide" style={{ cursor: 'pointer', background: '#E8EFEA', color: '#17352D', border: '1px solid #D8DED8' }}>
              <Camera size={16} /> {secondLookLoading ? 'Analyzing Second Look...' : 'Add Flower / Stem / Underside Photo'}
              <input
                type="file"
                accept="image/*"
                onChange={handleSecondLookFile}
                disabled={secondLookLoading}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </section>

        {/* User Feedback & Correction Engine */}
        <section className="card card-padding" style={{ background: '#FFFFFF', borderColor: '#D8DED8' }}>
          <div className="card-head">
            <h2 className="section-title" style={{ color: '#17352D', fontWeight: 700 }}>Was this identification accurate?</h2>
            <HelpCircle size={20} color="#50655D" />
          </div>
          <p style={{ fontSize: 13, lineHeight: 1.55, color: '#40554D' }}>
            Help build the most reliable botanical model for Indian agriculture. Verify whether our prediction matches your local crop.
          </p>

          {feedbackGiven === null ? (
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button
                type="button"
                className="secondary-button"
                style={{ flex: 1, borderColor: '#A3D9C3', background: '#E2F4EB', color: '#176B4D', fontWeight: 700 }}
                onClick={() => handleFeedback(true)}
              >
                <Check size={16} /> Yes, Correct Species
              </button>
              <button
                type="button"
                className="ghost-button"
                style={{ flex: 1, borderColor: '#F2B8B8', background: '#FDE8E8', color: '#A52A2A', fontWeight: 700 }}
                onClick={() => handleFeedback(false)}
              >
                <X size={16} /> No, Different Plant
              </button>
            </div>
          ) : feedbackGiven === 'correct' ? (
            <div style={{ marginTop: 14, padding: '10px 12px', background: '#E8F5EE', color: '#176B4D', border: '1px solid #B4E2CD', borderRadius: 8, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
              <Check size={18} /> Verified by farmer! Thank you for strengthening the knowledge base.
            </div>
          ) : (
            <div style={{ marginTop: 12 }}>
              {showCorrectionInput && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label htmlFor="user-correction-input" style={{ fontSize: 12, fontWeight: 700, color: '#50655D' }}>
                    What is the correct local or botanical name?
                  </label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      id="user-correction-input"
                      type="text"
                      value={correctionText}
                      onChange={(e) => setCorrectionText(e.target.value)}
                      placeholder="e.g. Brinjal (Solanum melongena) or Parthenium weed"
                      style={{
                        flex: 1,
                        padding: '7px 10px',
                        borderRadius: 6,
                        border: '1px solid #D8DED8',
                        background: '#FFFFFF',
                        color: '#17352D',
                        fontSize: 13,
                      }}
                    />
                    <button
                      type="button"
                      className="primary-button"
                      style={{ padding: '7px 14px', fontSize: 13 }}
                      onClick={submitCorrection}
                    >
                      Submit
                    </button>
                  </div>
                </div>
              )}
              {!showCorrectionInput && (
                <div style={{ padding: '8px 10px', background: '#E8EFEA', color: '#17352D', border: '1px solid #D8DED8', borderRadius: 6, fontSize: 12 }}>
                  Correction noted. Thank you!
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </Page>
  );
}


function CropInfoPage() {
  const [, setLocation] = useLocation();

  const handleSelectForDiagnosis = (cropName: string) => {
    try {
      sessionStorage.setItem('croplens-target-crop', cropName);
    } catch {}
    setLocation('/scan');
  };

  const handleSelectForTracker = (cropName: string) => {
    try {
      sessionStorage.setItem('croplens-tracker-crop', cropName);
    } catch {}
    setLocation('/tracker');
  };

  return (
    <Page>
      <CropKnowledgeEngine
        onSelectCropForDiagnosis={handleSelectForDiagnosis}
        onSelectCropForTracker={handleSelectForTracker}
      />
    </Page>
  );
}

function WeatherPage() {
  const online = useOnlineStatus();
  const { t, language } = useI18n();
  const {
    location,
    status,
    accuracyWarning,
    weather,
    weatherLoading,
    weatherError,
    refreshWeather,
    refreshLocation,
    requestLocation,
  } = useLocationService();

  const today = weather?.days && weather.days.length > 0 ? weather.days[0] : undefined;
  const placeName = location
    ? [location.placeName, location.district !== location.placeName ? location.district : '', location.state]
        .filter(Boolean)
        .join(', ')
    : status === 'detecting'
    ? (t('weather.detectingLocation') || 'Detecting your location…')
    : (t('location.selectLocation') || 'Choose your area');

  return (
    <Page>
      <div className="page-header">
        <div>
          <span className="eyebrow">
            {location?.source === 'gps' ? '📍 Live GPS Forecast' : '📌 Local Forecast'} · {placeName}
          </span>
          <h1 className="page-title">{t('weather.planTitle') || 'Plan your work around the sky.'}</h1>
          <p className="page-lede">
            Open-Meteo live weather data for coordinates (Lat {location?.latitude?.toFixed(4) ?? '—'}, Long {location?.longitude?.toFixed(4) ?? '—'}).
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="ghost-button header-action"
            onClick={() => void refreshLocation()}
            disabled={weatherLoading || status === 'detecting'}
            data-testid="button-refresh-gps"
            title="Re-query device GPS coordinates"
          >
            <MapPin size={15} className={status === 'detecting' ? 'spin' : ''} />
            {status === 'detecting' ? 'Acquiring GPS…' : 'Update GPS'}
          </button>
          <button
            className="ghost-button header-action"
            onClick={() => void refreshWeather()}
            disabled={weatherLoading}
            data-testid="button-refresh-weather"
          >
            <RotateCcw size={15} className={weatherLoading ? 'spin' : ''} />
            {weatherLoading ? 'Updating…' : 'Refresh forecast'}
          </button>
        </div>
      </div>

      <LocationCard compact />

      {accuracyWarning && location?.accuracy && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            background: 'hsl(38 92% 50% / .14)',
            border: '1px solid hsl(38 92% 50% / .3)',
            borderRadius: 8,
            color: 'hsl(38 80% 25%)',
            fontSize: 13,
            marginTop: 14,
          }}
        >
          <AlertTriangle size={17} color="hsl(38 92% 45%)" />
          <span>
            Location accuracy is low (~{Math.round(location.accuracy)} meters). Move outdoors or enable high-accuracy device location for best results.
          </span>
          <button
            type="button"
            className="ghost-button"
            style={{ fontSize: 12, padding: '3px 10px', height: 'auto', marginLeft: 'auto' }}
            onClick={() => void refreshLocation()}
          >
            Retry GPS
          </button>
        </div>
      )}

      {weatherError && (
        <div className="alert-card" style={{ marginTop: 14 }}>
          <strong>Weather update notice</strong>
          <p>{weatherError}</p>
        </div>
      )}

      {!location ? (
        <div className="empty-state card" style={{ marginTop: 14 }}>
          <MapPin size={32} />
          <h2 className="card-title">Enable GPS or select your district to see local weather</h2>
          <p>We need your device location or selected mandi town to fetch accurate real-time weather data.</p>
          <button
            type="button"
            className="primary-button"
            style={{ marginTop: 12 }}
            onClick={() => void requestLocation({ forceFresh: true })}
          >
            <MapPin size={16} /> Detect My GPS Location
          </button>
        </div>
      ) : weatherLoading && !weather ? (
        <div className="grid-2" style={{ marginTop: 14 }}>
          <div className="card card-padding skeleton" style={{ minHeight: 250 }} />
          <div className="card card-padding skeleton" style={{ minHeight: 250 }} />
        </div>
      ) : weather && today ? (
        <>
          <div className="weather-update-note" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>
              {!online
                ? `Offline — showing cached forecast from ${new Date(weather.fetchedAt).toLocaleString('en-IN')}`
                : `Live Open-Meteo feed for Lat ${weather.latitude.toFixed(4)}, Lon ${weather.longitude.toFixed(4)} · Updated: ${new Date(weather.fetchedAt).toLocaleTimeString('en-IN')}`}
            </span>
            {location.source === 'gps' && (
              <span className="pill gold" style={{ fontSize: 11 }}>
                <Check size={11} style={{ display: 'inline', marginRight: 3 }} />
                Device GPS Active
              </span>
            )}
          </div>
          <div className="grid-2">
            <section className="card weather-card" style={{ minHeight: 250 }}>
              <div className="eyebrow" style={{ color: 'hsl(188 38% 28%)' }}>
                Now · {weather.current.condition}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16 }}>
                <CloudSun size={36} />
                <span style={{ fontSize: 16 }}>{weather.current.condition}</span>
              </div>
              <div className="weather-temp">{Math.round(Number(weather.current.temperature ?? 0))}°C</div>
              <div style={{ fontSize: 13 }}>
                Feels like {Math.round(Number(weather.current.feelsLike ?? 0))}°C · {weather.current.humidity}% humidity
              </div>
              <div className="forecast-grid" style={{ marginTop: 18 }}>
                <div>
                  <span className="mono" style={{ fontSize: 11 }}>Rain Chance</span>
                  <strong style={{ display: 'block', fontSize: 17 }}>{today.rainProbability}%</strong>
                </div>
                <div>
                  <span className="mono" style={{ fontSize: 11 }}>Precipitation</span>
                  <strong style={{ display: 'block', fontSize: 17 }}>{Number(today.rainfall ?? 0).toFixed(1)} mm</strong>
                </div>
                <div>
                  <span className="mono" style={{ fontSize: 11 }}>{t('weather.wind') || 'Wind Speed'}</span>
                  <strong style={{ display: 'block', fontSize: 17 }}>{Math.round(Number(weather.current.windSpeed ?? 0))} km/h</strong>
                </div>
                <div>
                  <span className="mono" style={{ fontSize: 11 }}>{t('weather.rainfall') || 'Current Rain'}</span>
                  <strong style={{ display: 'block', fontSize: 17 }}>{Number(weather.current.precipitation ?? 0).toFixed(1)} mm</strong>
                </div>
              </div>
            </section>
            <section className="card card-padding">
              <div className="card-head">
                <div>
                  <span className="eyebrow">{t('assistant.whatToDo') || 'Agriculture Advisory'}</span>
                  <h2 className="card-title">{getLocalizedWeatherCondition(weather.interpretation, language)}</h2>
                </div>
                <CloudRain size={21} color="hsl(195 48% 43%)" />
              </div>
              {weather.sprayAdvisory && (
                <div style={{ marginTop: 10, padding: 10, borderRadius: 8, background: weather.sprayAdvisory.suitable ? 'hsl(142 50% 94%)' : 'hsl(38 90% 94%)', border: `1px solid ${weather.sprayAdvisory.suitable ? 'hsl(142 50% 75%)' : 'hsl(38 90% 75%)'}` }}>
                  <strong style={{ fontSize: 13, color: weather.sprayAdvisory.suitable ? 'hsl(142 60% 25%)' : 'hsl(38 80% 25%)' }}>
                    {weather.sprayAdvisory.suitable ? '✅ Spray Window Suitable' : '⚠️ Spray Window Caution'}
                  </strong>
                  <p style={{ fontSize: 12, margin: '4px 0 0', color: weather.sprayAdvisory.suitable ? 'hsl(142 50% 20%)' : 'hsl(38 70% 20%)' }}>
                    {weather.sprayAdvisory.reason}
                  </p>
                </div>
              )}
              <div className="info-block" style={{ marginTop: 12 }}>
                <h3>Field Decision Guidance</h3>
                <p>Rain probability and rainfall are direct satellite-ground model calculations for your coordinates. Always confirm soil moisture before scheduling irrigation.</p>
              </div>
            </section>
            <section className="card card-padding">
              <div className="card-head">
                <h2 className="section-title">{t('weather.condition') || 'At a glance'}</h2>
                <Gauge size={21} color="hsl(var(--primary))" />
              </div>
              <div className="data-row">
                <span className="data-label"><Thermometer size={17} />{t('weather.temperature') || 'Temperature'}</span>
                <strong className="data-value">{Math.round(Number(weather.current.temperature ?? 0))}° C</strong>
              </div>
              <div className="data-row">
                <span className="data-label"><Droplets size={17} />{t('weather.humidity') || 'Humidity'}</span>
                <strong className="data-value">{weather.current.humidity}%</strong>
              </div>
              <div className="data-row">
                <span className="data-label"><Wind size={17} />{t('weather.wind') || 'Wind'}</span>
                <strong className="data-value">{Math.round(Number(weather.current.windSpeed ?? 0))} km/h</strong>
              </div>
            </section>
            <section className="card card-padding">
              <div className="card-head">
                <div>
                  <span className="eyebrow">{t('weather.forecast') || 'Today + 5 days'}</span>
                  <h2 className="card-title">{t('weather.forecast') || 'Rain & Temp Forecast'}</h2>
                </div>
                <CloudRain size={21} color="hsl(195 48% 43%)" />
              </div>
              <div className="forecast-grid forecast-grid-six">
                {(weather.days || []).map((day) => (
                  <div className="forecast-day" key={day.date}>
                    <strong>
                      {day.date
                        ? new Date(`${day.date}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'short' })
                        : '—'}
                    </strong>
                    <span>{Math.round(Number(day.maxTemperature ?? 0))}°</span>
                    <small>{day.rainProbability}% rain</small>
                    <small>{Number(day.minTemperature ?? 0).toFixed(0)}° low</small>
                  </div>
                ))}
              </div>
            </section>
            <section className="alert-card">
              <strong>{today.rainProbability >= 60 ? 'Rain likely soon' : 'Field planning note'}</strong>
              <p>
                {today.rainProbability >= 60
                  ? 'Consider delaying irrigation and keep harvested produce covered.'
                  : 'Good visibility for planning. Check soil moisture before irrigation.'}
              </p>
              <Link href="/crop-info" className="ghost-button" style={{ marginTop: 13 }} data-testid="link-weather-guides">
                Check crop guide <ArrowRight size={15} />
              </Link>
            </section>
          </div>
          <GeminiWeatherCard forecast={weather} />
        </>
      ) : null}
    </Page>
  );
}

function MarketplacePage() {
  return (
    <Page>
      <MarketplaceView />
    </Page>
  );
}

function NewsPage() {
  const notify = useNotice();
  const [filter, setFilter] = useState('All');
  const filters = ['All', 'Weather watch', 'Market', 'Field note', 'Government'];
  const visible = filter === 'All' ? newsItems : newsItems.filter((item) => item.tag === filter);
  return (
    <Page>
      <div className="page-header"><div><span className="eyebrow">Useful, not noisy</span><h1 className="page-title">Field news that changes your day.</h1><p className="page-lede">Short updates from weather, markets, field practice and public services.</p></div><button className="secondary-button header-action" onClick={() => setFilter('All')} data-testid="button-refresh-news"><RotateCcw size={16} /> Latest updates</button></div>
      <div className="alert-card" style={{ marginBottom: 16 }}><strong>Important today · Protect harvested grain</strong><p>Rain may arrive late Wednesday. Keep bags raised off the floor and check the roof before sunset.</p></div>
      <div className="filter-row">{filters.map((item) => <button key={item} className={`filter-chip ${filter === item ? 'active' : ''}`} onClick={() => setFilter(item)} data-testid={`button-news-filter-${item.toLowerCase().replaceAll(' ', '-')}`}>{item}</button>)}</div>
      <section className="card card-padding"><div className="news-list">{visible.map((item) => <article className="news-item" key={item.id} data-testid={`article-news-${item.id}`}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}><span className="pill gold">{item.tag}</span><span className="eyebrow">{item.time}</span></div><h4 style={{ fontFamily: 'var(--app-font-serif)', fontSize: 21 }}>{item.title}</h4><p style={{ fontSize: 13 }}>{item.body}</p><button className="ghost-button" style={{ marginTop: 10, minHeight: 36, fontSize: 12 }} onClick={() => notify(`Saved: ${item.title}`)} data-testid={`button-save-news-${item.id}`}><Save size={14} /> Save for later</button></article>)}</div>{visible.length === 0 && <div className="empty-state"><Newspaper size={28} /><p>No updates in this section yet.</p></div>}</section>
    </Page>
  );
}

function VoicePage() {
  const notify = useNotice();
  const { language, t } = useI18n();
  const [listening, setListening] = useState(false);
  const [question, setQuestion] = useState('');
  const [thinking, setThinking] = useState(false);
  const [response, setResponse] = useState(t('voice.initialResponse'));
  const recognizerRef = useRef<any>(null);

  useEffect(() => {
    setResponse(t('voice.initialResponse'));
  }, [t, language]);

  const startListening = () => {
    if (listening) {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
      setListening(false);
      return;
    }

    const rec = createSpeechRecognizer(language, {
      onStart: () => setListening(true),
      onEnd: () => setListening(false),
      onError: () => {
        setListening(false);
        notify(t('voice.noHear'));
      },
      onResult: (text) => {
        setQuestion(text);
        answer(text);
      },
    });

    if (!rec) {
      notify(t('voice.noRecognition'));
      return;
    }

    recognizerRef.current = rec;
    rec.start();
  };

  const answer = async (text: string) => {
    setThinking(true);
    try {
      const aiRes = await geminiClient.askAgricultureAssistant({
        prompt: text,
        language: language,
        cropContext: 'Voice question from Indian farmer',
      });
      const responseText = aiRes.directAnswer || (aiRes.whatToDo && aiRes.whatToDo.join('. '));
      if (responseText) {
        setResponse(responseText);
        setThinking(false);
        return;
      }
    } catch {
      // Fallback to local rule-based response
    }
    setThinking(false);
    const lower = text.toLowerCase();
    const next =
      lower.includes('rain') || lower.includes('weather') || lower.includes('बारिश') || lower.includes('मळे')
        ? t('voice.rainResponse')
        : lower.includes('water') || lower.includes('पानी') || lower.includes('ನೀರು')
        ? t('voice.waterResponse')
        : t('voice.scanResponse');
    setResponse(next);
  };

  const speak = () => {
    speakText(response, language, {
      onError: () => notify(t('voice.noSpeech')),
    });
  };

  const currentLang = languages.find((item) => item.code === language);

  return (
    <Page>
      <div className="page-header">
        <div>
          <span className="eyebrow">{t('voice.eyebrow')} · Krishi Rakshak AI</span>
          <h1 className="page-title">{t('voice.title')}</h1>
          <p className="page-lede">{t('voice.lede')}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href="/assistant" className="primary-button header-action">
            <Sparkles size={16} /> Open Krishi AI
          </Link>
          <Link href="/language" className="ghost-button header-action" data-testid="link-voice-language">
            <Languages size={16} /> {currentLang?.native || t('voice.changeLanguage')}
          </Link>
        </div>
      </div>
      <div className="grid-2">
        <section className="card voice-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="eyebrow">{t('voice.assistant')}</span>
            <span className="pill gold" style={{ fontSize: 11 }}>
              {currentLang?.native} ({currentLang?.bcp47 || 'en-IN'})
            </span>
          </div>
          <button
            className={`voice-orb ${listening ? 'listening' : ''}`}
            onClick={startListening}
            aria-label={t('voice.tap')}
            data-testid="button-start-listening"
          >
            <Mic size={48} strokeWidth={1.5} />
          </button>
          <h2 className="card-title">{listening ? t('voice.listening') : t('voice.tap')}</h2>
          <p className="muted" style={{ fontSize: 13 }}>{t('voice.try')}</p>
          <div className="response-box" style={{ marginTop: 20 }}>
            <span className="eyebrow">{thinking ? 'Gemini AI analyzing…' : t('voice.says')}</span>
            <p style={{ fontSize: 14, lineHeight: 1.5, marginBottom: 0 }} data-testid="text-voice-response">
              {thinking ? 'Thinking through agricultural principles…' : response}
            </p>
          </div>
          <button className="secondary-button" style={{ marginTop: 12 }} onClick={speak} disabled={thinking} data-testid="button-read-response">
            <Volume2 size={16} /> {t('voice.readAloud')}
          </button>
        </section>
        <section className="card card-padding">
          <span className="eyebrow">{t('voice.typeInstead')}</span>
          <h2 className="card-title" style={{ marginTop: 7 }}>{t('voice.writeQuestion')}</h2>
          <textarea
            className="text-area"
            style={{ marginTop: 16 }}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder={t('voice.placeholder')}
            data-testid="input-voice-question"
          />
          <button
            className="primary-button button-wide"
            style={{ marginTop: 10 }}
            onClick={() => (question.trim() ? answer(question) : notify(t('voice.emptyQuestion')))}
            disabled={thinking}
            data-testid="button-send-question"
          >
            <ArrowRight size={17} /> {thinking ? 'Asking Gemini…' : t('voice.ask')}
          </button>
          <div className="info-block">
            <h3>{t('voice.questions')}</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              <button
                className="ghost-button"
                onClick={() => {
                  setQuestion(t('voice.rainQuestion'));
                  answer(t('voice.rainQuestion'));
                }}
                data-testid="button-example-rain"
              >
                {t('voice.rainQuestion')}
              </button>
              <button
                className="ghost-button"
                onClick={() => {
                  setQuestion(t('voice.waterQuestion'));
                  answer(t('voice.waterQuestion'));
                }}
                data-testid="button-example-water"
              >
                {t('voice.waterQuestion')}
              </button>
            </div>
          </div>
        </section>
      </div>
    </Page>
  );
}

function LanguagePage({ language, setLanguage }: { language: SupportedCopy; setLanguage: (language: SupportedCopy) => void }) {
  const notify = useNotice();
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [playingCode, setPlayingCode] = useState<string | null>(null);

  const choose = (code: string) => {
    setLanguage(code as SupportedCopy);
    notify(t('language.saved') || 'Language changed successfully.');
  };

  const testVoice = (e: React.MouseEvent, item: typeof languages[0]) => {
    e.stopPropagation();
    setPlayingCode(item.code);
    speakText(item.native, item.code, {
      onEnd: () => setPlayingCode(null),
      onError: () => setPlayingCode(null),
    });
  };

  const filtered = languages.filter((item) =>
    item.native.toLowerCase().includes(search.toLowerCase()) ||
    item.english.toLowerCase().includes(search.toLowerCase()) ||
    item.code.toLowerCase().includes(search.toLowerCase())
  );

  const currentOption = languages.find((item) => item.code === language) || languages[0];

  return (
    <Page>
      <div className="page-header">
        <div>
          <span className="eyebrow">{t('language.eyebrow')}</span>
          <h1 className="page-title">{t('language.title')}</h1>
          <p className="page-lede">{t('language.lede')}</p>
        </div>
        <div className="pill gold">
          <Languages size={15} /> {t('language.current')}: {currentOption.native} ({currentOption.english})
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#FFFFFF', border: '1px solid #D8DED8', borderRadius: 12, padding: '10px 14px' }}>
          <Search size={18} style={{ color: '#50655D' }} />
          <input
            className="text-input"
            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: 14, color: '#17352D' }}
            placeholder={t('language.searchPlaceholder') || 'Search 22 Indian languages or scripts...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-language-page-search"
          />
        </div>
      </div>

      <section className="card card-padding">
        <div className="lang-grid">
          {filtered.map((item) => {
            const isSelected = item.code === language;
            const isRtl = item.dir === 'rtl';
            return (
              <div
                key={item.code}
                role="button"
                tabIndex={0}
                className={`language-option ${isSelected ? 'selected' : ''}`}
                onClick={() => choose(item.code)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    choose(item.code);
                  }
                }}
                data-testid={`button-language-${item.code}`}
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  textAlign: 'left',
                  padding: 14,
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <strong style={{ fontSize: 18, direction: isRtl ? 'rtl' : 'ltr' }}>{item.native}</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {isRtl && (
                      <span className="pill rose" style={{ fontSize: 10, padding: '2px 5px' }}>
                        RTL
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => testVoice(e, item)}
                      title={`Listen voice in ${item.english}`}
                      style={{
                        padding: 4,
                        borderRadius: 4,
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        color: playingCode === item.code ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
                      }}
                    >
                      <Volume2 size={16} />
                    </button>
                  </div>
                </div>
                <span style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginTop: 4 }}>
                  {item.english} {item.code !== 'en' ? '· 8th Schedule' : '· Default'}
                </span>
                <small style={{ fontSize: 11, color: isSelected ? 'hsl(var(--primary))' : 'hsl(142 60% 35%)', fontWeight: 600, marginTop: 4 }}>
                  {isSelected ? '✓ Active' : 'Available now'}
                </small>
              </div>
            );
          })}
        </div>
      </section>

      <div className="card card-padding" style={{ marginTop: 14 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <Accessibility size={23} color="hsl(var(--primary))" />
          <div>
            <h2 className="card-title">Designed for easy reading & voice assistance</h2>
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.5, marginBottom: 0 }}>
              Large touch targets, Indian script typography optimizations, right-to-left layout for Urdu, Sindhi, and Kashmiri, and Web Speech API voice support are natively integrated across all 22 official Scheduled Languages of India.
            </p>
          </div>
        </div>
      </div>
    </Page>
  );
}

function SettingsPage({
  language,
  setLanguage,
  onLogout,
}: {
  language: SupportedCopy;
  setLanguage: (language: SupportedCopy) => void;
  onLogout?: () => void;
}) {
  const [offline, setOffline] = useStoredState('croplens-offline-data', true);
  const [largeText, setLargeText] = useStoredState('croplens-large-text', false);
  const [voice, setVoice] = useStoredState('croplens-voice-enabled', true);
  const notify = useNotice();
  const { t } = useI18n();

  useEffect(() => {
    document.documentElement.style.fontSize = largeText ? '112%' : '100%';
    return () => {
      document.documentElement.style.fontSize = '100%';
    };
  }, [largeText]);

  return (
    <Page>
      <div className="page-header">
        <div>
          <span className="eyebrow">{t('settings.eyebrow')}</span>
          <h1 className="page-title">{t('settings.title')}</h1>
          <p className="page-lede">{t('settings.lede')}</p>
        </div>
        <div className="pill">
          <SettingsIcon size={14} /> {t('settings.local')}
        </div>
      </div>
      <div className="grid-2">
        <section className="card card-padding">
          <div className="card-head">
            <div>
              <span className="eyebrow" style={{ color: '#ef4444' }}>Account & Session</span>
              <h2 className="card-title">KRISHI RAKSHAK Account</h2>
            </div>
            <LogOut size={21} color="#ef4444" />
          </div>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.55 }}>
            Reset your local profile and session. KRISHI RAKSHAK remains freely accessible with all features available.
          </p>
          {onLogout && (
            <button
              className="danger-button"
              onClick={onLogout}
              data-testid="button-settings-logout"
            >
              <LogOut size={16} /> Reset Profile / Guest Mode
            </button>
          )}
        </section>
        <section className="card card-padding">
          <div className="card-head">
            <div>
              <span className="eyebrow">{t('settings.language')}</span>
              <h2 className="card-title">{t('settings.speaks')}</h2>
            </div>
            <Languages size={21} color="hsl(var(--primary))" />
          </div>
          <div className="setting-row">
            <div className="setting-copy">
              <strong>{t('settings.appLanguage')}</strong>
              <span>{languages.find((item) => item.code === language)?.native} ({languages.find((item) => item.code === language)?.english})</span>
            </div>
            <Link href="/language" className="ghost-button" data-testid="link-settings-language">
              {t('common.change')} <ChevronRight size={15} />
            </Link>
          </div>
          <div className="setting-row">
            <div className="setting-copy">
              <strong>{t('settings.voiceAnswers')}</strong>
              <span>{t('settings.voiceAnswersBody')}</span>
            </div>
            <button
              className={`toggle ${voice ? 'on' : ''}`}
              onClick={() => setVoice(!voice)}
              aria-label={t('settings.voiceAnswers')}
              data-testid="toggle-voice"
            >
              <div className="toggle-knob" />
            </button>
          </div>
        </section>
        <section className="card card-padding">
          <div className="card-head">
            <div>
              <span className="eyebrow">{t('settings.data')}</span>
              <h2 className="card-title">{t('settings.ready')}</h2>
            </div>
            <WifiOff size={21} color="hsl(164 45% 34%)" />
          </div>
          <div className="setting-row">
            <div className="setting-copy">
              <strong>{t('settings.offlineGuides')}</strong>
              <span>{t('settings.offlineGuidesBody')}</span>
            </div>
            <button
              className={`toggle ${offline ? 'on' : ''}`}
              onClick={() => setOffline(!offline)}
              aria-label={t('settings.offlineGuides')}
              data-testid="toggle-offline"
            >
              <div className="toggle-knob" />
            </button>
          </div>
          <div className="setting-row">
            <div className="setting-copy">
              <strong>{t('settings.lessData')}</strong>
              <span>{t('settings.lessDataBody')}</span>
            </div>
            <button
              className="toggle on"
              onClick={() => notify('Basic data mode is on for this prototype.')}
              aria-label={t('settings.lessData')}
              data-testid="toggle-basic-data"
            >
              <div className="toggle-knob" />
            </button>
          </div>
        </section>
        <section className="card card-padding">
          <div className="card-head">
            <div>
              <span className="eyebrow">{t('settings.accessibility')}</span>
              <h2 className="card-title">{t('settings.accessibility')}</h2>
            </div>
            <Accessibility size={21} color="hsl(var(--primary))" />
          </div>
          <div className="setting-row">
            <div className="setting-copy">
              <strong>{t('settings.largerText')}</strong>
              <span>{t('settings.largerTextBody')}</span>
            </div>
            <button
              className={`toggle ${largeText ? 'on' : ''}`}
              onClick={() => setLargeText(!largeText)}
              aria-label={t('settings.largerText')}
              data-testid="toggle-large-text"
            >
              <div className="toggle-knob" />
            </button>
          </div>
          <div className="setting-row">
            <div className="setting-copy">
              <strong>{t('settings.highContrast')}</strong>
              <span>{t('settings.highContrastBody')}</span>
            </div>
            <button
              className="toggle on"
              onClick={() => notify('High contrast is always on in CropLens.')}
              aria-label={t('settings.highContrast')}
              data-testid="toggle-contrast"
            >
              <div className="toggle-knob" />
            </button>
          </div>
        </section>
        <section className="card card-padding">
          <div className="card-head">
            <div>
              <span className="eyebrow">{t('settings.about')}</span>
              <h2 className="card-title">{t('settings.aboutTitle')}</h2>
            </div>
            <CircleAlert size={21} color="hsl(var(--accent-foreground))" />
          </div>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.55 }}>
            {t('settings.aboutBody')}
          </p>
          <button
            className="danger-button"
            onClick={() => {
              localStorage.clear();
              notify('Local Krishi Rakshak data cleared.');
            }}
            data-testid="button-clear-data"
          >
            <Trash2 size={16} /> {t('settings.clearData')}
          </button>
        </section>
      </div>
    </Page>
  );
}

function NotFoundPage() {
  return <Page><div className="empty-state"><CircleAlert size={36} /><h1 className="page-title">That page is not in the field map.</h1><p>Let's take you back to the CropLens home.</p><Link href="/" className="primary-button" data-testid="link-not-found-home">Go home <ArrowRight size={16} /></Link></div></Page>;
}

function AssistantPage() {
  const { t } = useI18n();
  return (
    <Page>
      <div className="page-header">
        <div>
          <span className="eyebrow">{t('assistant.eyebrow')}</span>
          <h1 className="page-title">{t('assistant.title')}</h1>
          <p className="page-lede">{t('assistant.lede')}</p>
        </div>
        <Link href="/" className="ghost-button header-action">
          <ArrowLeft size={16} /> {t('common.backHome')}
        </Link>
      </div>
      <LocationCard compact />
      <div style={{ marginTop: 14 }}>
        <GeminiAssistant />
      </div>
    </Page>
  );
}

function RouterContent({
  language,
  setLanguage,
  userName,
  authType,
  onUpdateName,
  onUpdateAuth,
  onResetOnboarding,
  onLogout,
}: {
  language: SupportedCopy;
  setLanguage: (language: SupportedCopy) => void;
  userName: string;
  authType: string;
  onUpdateName: (name: string) => void;
  onUpdateAuth: (type: string, name?: string) => void;
  onResetOnboarding: () => void;
  onLogout: () => void;
}) {
  return (
    <Shell
      userName={userName}
      authType={authType}
      onUpdateName={onUpdateName}
      onUpdateAuth={onUpdateAuth}
      onResetOnboarding={onResetOnboarding}
      onLogout={onLogout}
    >
      <Switch>
        <Route path="/">
          <Home language={language} userName={userName} />
        </Route>
        <Route path="/expert">
          <ExpertPage userName={userName} />
        </Route>
        <Route path="/satellite" component={SatellitePage} />
        <Route path="/tracker" component={TrackerPage} />
        <Route path="/assistant" component={AssistantPage} />
        <Route path="/schemes" component={SchemesPage} />
        <Route path="/scan" component={ScanPage} />
        <Route path="/result" component={ResultPage} />
        <Route path="/crop-info" component={CropInfoPage} />
        <Route path="/crops" component={CropInfoPage} />
        <Route path="/crop-guide" component={CropInfoPage} />
        <Route path="/weather" component={WeatherPage} />
        <Route path="/marketplace" component={MarketplacePage} />
        <Route path="/news" component={NewsPage} />
        <Route path="/voice" component={VoicePage} />
        <Route path="/language">
          <LanguagePage language={language} setLanguage={setLanguage} />
        </Route>
        <Route path="/settings">
          <SettingsPage language={language} setLanguage={setLanguage} onLogout={onLogout} />
        </Route>
        <Route component={NotFoundPage} />
      </Switch>
    </Shell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  const [storedLanguage, setLanguage] = useStoredState<string>('croplens-language', 'en');
  const [notice, setNotice] = useState('');
  const [showOnboardingTour, setShowOnboardingTour] = useState(false);
  const [userName, setUserName] = useState<string>('Kisan');
  const [authType, setAuthType] = useState<string>('guest');
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [initWarning, setInitWarning] = useState<string | null>(null);

  // Resilient service & state initialization on initial load
  useEffect(() => {
    const startTime = Date.now();
    try {
      const isAuthActive = localStorage.getItem('krishi_auth_active') === 'true';
      const userAuthRaw = localStorage.getItem('krishi_user_auth');
      const savedName = localStorage.getItem('krishi_user_name');
      const onboardingCompleted = localStorage.getItem('krishi_onboarding_completed') === 'true';

      if (isAuthActive && userAuthRaw) {
        try {
          const parsedAuth = JSON.parse(userAuthRaw);
          if (parsedAuth && (parsedAuth.authenticated || parsedAuth.type)) {
            setAuthType(parsedAuth.type || 'guest');
            if (savedName) setUserName(savedName);
          }
        } catch {
          setAuthType('guest');
        }
      } else {
        // Graceful default: Guest mode allows instant access to all KRISHI RAKSHAK features
        setAuthType('guest');
        if (savedName) setUserName(savedName);
        // If first-time user, trigger welcome tour as an overlay (never block Home)
        if (!onboardingCompleted && !userAuthRaw) {
          setShowOnboardingTour(true);
        }
      }
    } catch (err) {
      console.warn('[Krishi Rakshak] Storage unavailable or restricted:', err);
      setInitWarning('Running in privacy mode. Farm tools ready.');
      setAuthType('guest');
      setUserName('Kisan');
    }

    // Guarantee Home renders: minimum 400ms for smooth splash transition, max 1200ms hard ceiling
    const elapsed = Date.now() - startTime;
    const remainingTime = Math.max(0, 450 - elapsed);
    const timer = window.setTimeout(() => {
      setIsInitializing(false);
    }, remainingTime);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const validLanguage = (languages.some((item) => item.code === storedLanguage)
    ? storedLanguage
    : 'en') as SupportedCopy;

  const value = useMemo(() => ({ language: validLanguage, setLanguage }), [validLanguage, setLanguage]);
  const routerBase = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

  const handleOnboardingComplete = (name: string, type: string) => {
    setUserName(name);
    setAuthType(type);
    setShowOnboardingTour(false);
    try {
      localStorage.setItem('krishi_user_name', name);
      localStorage.setItem('krishi_user_auth', JSON.stringify({ type, authenticated: true, timestamp: Date.now() }));
      localStorage.setItem('krishi_auth_active', 'true');
      localStorage.setItem('krishi_onboarding_completed', 'true');
    } catch {
      // LocalStorage access optional
    }
    setNotice(`Welcome to Krishi Rakshak, ${name}! 🙏`);
  };

  const handleUpdateName = (newName: string) => {
    setUserName(newName);
    try {
      localStorage.setItem('krishi_user_name', newName);
    } catch {
      /* ignore */
    }
    setNotice(`Name updated to ${newName}`);
  };

  const handleUpdateAuth = (newAuthType: string, name?: string) => {
    setAuthType(newAuthType);
    if (name) {
      setUserName(name);
      try {
        localStorage.setItem('krishi_user_name', name);
      } catch {
        /* ignore */
      }
    }
    if (newAuthType === 'guest') {
      setNotice('Switched to guest access mode.');
    } else {
      setNotice(`Account linked successfully (${newAuthType})! Records synced.`);
    }
  };

  const handleResetOnboarding = () => {
    setShowOnboardingTour(true);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('krishi_auth_active');
      localStorage.removeItem('krishi_user_auth');
    } catch {
      /* ignore */
    }
    setAuthType('guest');
    setNotice('Switched to Guest Kisan mode.');
  };

  // 1. Initial KRISHI RAKSHAK Branded Loading Sequence (Guaranteed to terminate within ~450ms)
  if (isInitializing) {
    return (
      <div className="fixed inset-0 z-50 bg-[#063b2c] text-white flex flex-col items-center justify-center p-6 font-sans select-none">
        <div className="relative mb-6 text-center">
          <div className="w-20 h-20 rounded-3xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mx-auto mb-4 animate-pulse shadow-2xl">
            <KrishiLogo size="xl" showText={false} />
          </div>
          <h1 className="text-3xl font-black text-white tracking-wider uppercase mb-1">KRISHI RAKSHAK</h1>
          <p className="text-emerald-300 font-semibold text-sm sm:text-base">Smart Agriculture. Better Decisions.</p>
        </div>
        <div className="w-48 h-1.5 bg-emerald-950 rounded-full overflow-hidden mb-3 border border-emerald-900/60">
          <div className="w-full h-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 animate-pulse" />
        </div>
        <p className="text-xs text-emerald-200/80 font-medium">Initializing smart crop tools & mandis...</p>
        <button
          onClick={() => setIsInitializing(false)}
          className="mt-6 text-xs text-emerald-400 hover:text-emerald-200 underline font-semibold cursor-pointer"
        >
          Skip directly to Home &rarr;
        </button>
      </div>
    );
  }

  // 2. Main Application Flow: Home page and all routes ALWAYS render reliably
  return (
    <QueryClientlessProviders>
      <I18nProvider language={value.language} setLanguage={value.setLanguage}>
        <NoticeContext.Provider value={setNotice}>
          <LocationProvider>
            <WouterRouter base={routerBase}>
              <RoutedErrorBoundary>
                {initWarning && (
                  <div className="bg-emerald-900/90 text-emerald-200 px-4 py-2 text-xs font-semibold text-center border-b border-emerald-700/60 flex items-center justify-center gap-2">
                    <span>🌱 {initWarning}</span>
                    <button onClick={() => setInitWarning(null)} className="ml-2 underline hover:text-white">&times;</button>
                  </div>
                )}
                <RouterContent
                  language={value.language}
                  setLanguage={value.setLanguage}
                  userName={userName}
                  authType={authType}
                  onUpdateName={handleUpdateName}
                  onUpdateAuth={handleUpdateAuth}
                  onResetOnboarding={handleResetOnboarding}
                  onLogout={handleLogout}
                />
              </RoutedErrorBoundary>
            </WouterRouter>
          </LocationProvider>

          {/* Optional First-Time Onboarding Tour Overlay (Non-blocking: Farmer can skip anytime) */}
          {showOnboardingTour && (
            <OnboardingFlow onComplete={handleOnboardingComplete} />
          )}

          <AnimatePresence>
            {notice && (
              <motion.div
                className="toast-note"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                data-testid="status-notice"
              >
                {notice}
              </motion.div>
            )}
          </AnimatePresence>
        </NoticeContext.Provider>
      </I18nProvider>
    </QueryClientlessProviders>
  );
}

function QueryClientlessProviders({ children }: { children: ReactNode }) {
  return <TooltipProvider><ErrorBoundary><div className="app-root">{children}</div><Toaster /></ErrorBoundary></TooltipProvider>;
}

export default App;