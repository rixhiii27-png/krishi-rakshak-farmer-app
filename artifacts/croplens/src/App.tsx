import { type ChangeEvent, type FormEvent, type ReactNode, createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Accessibility,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  ChevronRight,
  CircleAlert,
  CloudRain,
  CloudSun,
  Download,
  Droplets,
  Gauge,
  Heart,
  Image as ImageIcon,
  Languages,
  Leaf,
  MapPin,
  Menu,
  Mic,
  Newspaper,
  Phone,
  Plus,
  RotateCcw,
  Save,
  ScanLine,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Store,
  SunMedium,
  Thermometer,
  Trash2,
  Upload,
  Volume2,
  Wifi,
  WifiOff,
  Wind,
  X,
} from 'lucide-react';
import { Link, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { LocationCard } from '@/components/location-card';
import { LocationProvider, useLocationService } from '@/components/location-context';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { copy, cropGuides, languages, marketListings, newsItems, type SupportedCopy } from '@/lib/croplens-data';
import { marketService, demoFarmerListings, type BuyerRequest, type FarmerListing } from '@/lib/market-service';
import { weatherService, type WeatherForecast } from '@/lib/weather-service';

type NoticeFn = (message: string) => void;

const NoticeContext = createContext<NoticeFn>(() => undefined);
const useNotice = () => useContext(NoticeContext);

function useStoredState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* local persistence is optional */ }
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
  { href: '/', label: 'Home', icon: Leaf },
  { href: '/scan', label: 'Scan', icon: ScanLine },
  { href: '/crop-info', label: 'Crop guides', icon: BookOpen },
  { href: '/marketplace', label: 'Marketplace', icon: Store },
  { href: '/news', label: 'News', icon: Newspaper },
];

function Logo() {
  return (
    <span className="brand-lockup" data-testid="link-brand">
      <span className="brand-mark"><Leaf size={21} strokeWidth={2.5} /></span>
      <span><span className="brand-name">CropLens</span><span className="brand-sub">field companion</span></span>
    </span>
  );
}

function Shell({ children, language, setLanguage }: { children: ReactNode; language: SupportedCopy; setLanguage: (language: SupportedCopy) => void }) {
  const [location, setLocation] = useLocation();
  const online = useOnlineStatus();
  const ui = copy[language];
  const [mobileMenu, setMobileMenu] = useState(false);
  const isActive = (href: string) => href === '/' ? location === '/' : location.startsWith(href);
  return (
    <div className="app-shell">
      <aside className="desktop-sidebar">
        <Link href="/" className="brand-lockup"><Logo /></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link href={href} key={href} className={`nav-item ${isActive(href) ? 'active' : ''}`} data-testid={`link-nav-${label.toLowerCase().replaceAll(' ', '-')}`}>
              <Icon size={18} /><span>{href === '/' ? ui.home : language === 'hi' && label === 'Crop guides' ? ui.cropGuides : label}</span>
            </Link>
          ))}
          <Link href="/weather" className={`nav-item ${isActive('/weather') ? 'active' : ''}`} data-testid="link-nav-weather"><CloudSun size={18} /><span>{ui.weather}</span></Link>
          <Link href="/voice" className={`nav-item ${isActive('/voice') ? 'active' : ''}`} data-testid="link-nav-voice"><Mic size={18} /><span>{ui.voice}</span></Link>
        </nav>
        <div className="sidebar-foot">
          <div className="sidebar-card">
            <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>{ui.offline}</span>
            <p style={{ margin: '8px 0 12px', opacity: .78 }}>{ui.offlineBody}</p>
            <Link href="/settings" className="nav-item" style={{ padding: 0 }} data-testid="link-sidebar-settings"><SettingsIcon size={16} /> <span>{ui.settings}</span></Link>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <Link href="/" className="brand-lockup"><Logo /></Link>
          <div className="top-actions">
            <Link href="/language" className="pill gold" data-testid="link-language-short"><Languages size={14} /> {languages.find((item) => item.code === language)?.native}</Link>
            <Link href="/settings" className="avatar-button" data-testid="link-settings-avatar">RK</Link>
            <button className="icon-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Open navigation" data-testid="button-open-menu"><Menu size={19} /></button>
          </div>
        </header>
        {!online && <div className="offline-strip" data-testid="status-offline"><WifiOff size={14} /><span>Offline mode · saved guides and listings are still available</span></div>}
        {online && <div className="offline-strip" style={{ background: 'hsl(var(--secondary))', color: 'hsl(var(--secondary-foreground))' }} data-testid="status-online"><Wifi size={14} /><span>Connected · fresh weather and market updates available</span></div>}
        <AnimatePresence>
          {mobileMenu && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mobile-menu" style={{ position: 'fixed', top: 68, left: 12, right: 12, zIndex: 25, background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 16, padding: 10, boxShadow: 'var(--shadow-md)' }}>
              {navItems.concat([{ href: '/weather', label: ui.weather, icon: CloudSun }, { href: '/voice', label: ui.voice, icon: Mic }, { href: '/language', label: ui.language, icon: Languages }]).map(({ href, label, icon: Icon }) => (
                <Link href={href} key={href} onClick={() => setMobileMenu(false)} className="nav-item" style={{ flexDirection: 'row', padding: 12, justifyContent: 'flex-start' }} data-testid={`link-mobile-${href.slice(1) || 'home'}`}><Icon size={17} /><span>{href === '/' ? ui.home : label}</span></Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        {children}
        <nav className="bottom-nav" aria-label="Mobile navigation">
          {navItems.slice(0, 5).map(({ href, label, icon: Icon }) => (
            <Link href={href} key={href} className={`nav-item ${isActive(href) ? 'active' : ''}`} data-testid={`link-bottom-${label.toLowerCase().replaceAll(' ', '-')}`}><Icon size={18} /><span>{href === '/' ? ui.home : language === 'hi' && label === 'Crop guides' ? ui.cropGuides : label}</span></Link>
          ))}
        </nav>
      </main>
    </div>
  );
}

function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <motion.div className={`page-wrap ${className}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .28 }}>{children}</motion.div>;
}

function Home({ language }: { language: SupportedCopy }) {
  const ui = copy[language];
  const [favorite, setFavorite] = useStoredState('croplens-favorite-crop', false);
  return (
    <Page>
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div><span className="eyebrow">{ui.greeting} · Mandya, Karnataka</span><h1 className="page-title">{ui.nextStep}</h1></div>
        <button className={`ghost-button ${favorite ? 'pill gold' : ''}`} onClick={() => setFavorite(!favorite)} data-testid="button-favorite-farm"><Heart size={17} fill={favorite ? 'currentColor' : 'none'} /> {favorite ? 'Farm saved' : 'Save my farm'}</button>
      </div>
      <div className="home-grid">
        <section className="hero-panel">
          <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>Today · 24 June 2024</span>
          <h2>{ui.hero}</h2>
          <p>{ui.heroBody}</p>
          <div className="hero-actions">
            <Link href="/scan" className="primary-button" data-testid="link-scan-primary"><ScanLine size={18} /> {ui.scan}<ArrowRight size={16} /></Link>
            <Link href="/voice" className="secondary-button" data-testid="link-voice-primary"><Mic size={17} /> {ui.voice}</Link>
          </div>
        </section>
        <section className="card weather-card">
          <div className="eyebrow" style={{ color: 'hsl(188 38% 28%)' }}>{ui.weather} · Mandya</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><CloudSun size={24} /><span style={{ fontSize: 14 }}>Partly cloudy</span></div>
          <div className="weather-temp">29°</div>
          <div style={{ fontSize: 12, opacity: .78 }}>Rain chance 18% · wind 11 km/h</div>
          <Link href="/weather" className="ghost-button" style={{ marginTop: 14, borderColor: 'hsl(188 38% 19% / .24)' }} data-testid="link-weather-detail">Full forecast <ChevronRight size={15} /></Link>
        </section>
        <section className="card card-padding">
          <div className="card-head"><div><span className="eyebrow">Nearby market</span><h2 className="card-title">{ui.market}</h2></div><ShoppingBasket size={21} color="hsl(var(--primary))" /></div>
          <span className="source-label" style={{ display: 'inline-block', marginBottom: 4 }}>DEMO DATA • Hackathon prototype</span>
          <div className="data-row"><span className="data-label">Tur dal</span><span className="data-value">₹7,420</span></div>
          <div className="data-row"><span className="data-label">Paddy</span><span className="data-value">₹2,180</span></div>
          <Link href="/marketplace" className="ghost-button" style={{ marginTop: 12, width: '100%' }} data-testid="link-market-detail">Compare local listings <ChevronRight size={15} /></Link>
        </section>
        <section className="card card-padding">
          <div className="card-head"><div><span className="eyebrow">Small steps, big crop</span><h2 className="card-title">{ui.cropGuides}</h2></div><BookOpen size={21} color="hsl(var(--primary))" /></div>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.5 }}>Save a guide on your phone before you go to the field. It will be there even without signal.</p>
          <Link href="/crop-info" className="secondary-button" style={{ marginTop: 9, width: '100%' }} data-testid="link-guides-detail">{ui.seeAll} <ArrowRight size={15} /></Link>
        </section>
        <section className="card card-padding">
          <div className="card-head"><div><span className="eyebrow">{ui.news}</span><h2 className="card-title">Worth knowing</h2></div><Newspaper size={21} color="hsl(var(--accent-foreground))" /></div>
          <div className="news-list">{newsItems.slice(0, 2).map((item) => <article className="news-item" key={item.id}><span className="pill rose">{item.tag}</span><h4>{item.title}</h4><p>{item.body}</p></article>)}</div>
          <Link href="/news" className="ghost-button" style={{ width: '100%', marginTop: 8 }} data-testid="link-news-detail">More field news <ArrowRight size={15} /></Link>
        </section>
      </div>
      <div className="quick-grid" style={{ marginTop: 14 }}>
        <Link href="/scan" className="quick-link" data-testid="link-quick-scan"><span className="quick-icon"><ScanLine size={18} /></span><span>Check a leaf</span></Link>
        <Link href="/weather" className="quick-link" data-testid="link-quick-weather"><span className="quick-icon"><CloudRain size={18} /></span><span>Plan for rain</span></Link>
        <Link href="/marketplace" className="quick-link" data-testid="link-quick-sell"><span className="quick-icon"><Store size={18} /></span><span>Sell your crop</span></Link>
        <Link href="/language" className="quick-link" data-testid="link-quick-language"><span className="quick-icon"><Languages size={18} /></span><span>{ui.language}</span></Link>
      </div>
    </Page>
  );
}

function ScanPage() {
  const [, setLocation] = useLocation();
  const notify = useNotice();
  const [preview, setPreview] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setPreview(URL.createObjectURL(file));
  };
  const analyze = () => {
    if (!preview) { notify('Add a clear leaf photo first.'); return; }
    setAnalyzing(true);
    window.setTimeout(() => setLocation('/result'), 1100);
  };
  return (
    <Page>
      <div className="page-header"><div><span className="eyebrow">Field check · step 1 of 2</span><h1 className="page-title">See what your crop is telling you.</h1><p className="page-lede">Take one clear photo of the affected leaf. CropLens will suggest a likely problem and the next safe step.</p></div><Link href="/" className="ghost-button header-action" data-testid="link-back-home"><ArrowLeft size={16} /> Back home</Link></div>
      <div className="grid-2">
        <section className="card card-padding">
          {!preview ? <div className="scan-drop">
            <div><div className="upload-icon"><Upload size={25} /></div><h2 className="card-title">Add a crop photo</h2><p className="muted" style={{ fontSize: 13, lineHeight: 1.5 }}>Use a bright photo. Keep the whole leaf in frame.</p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
                <label className="primary-button" htmlFor="crop-upload" data-testid="button-upload-photo"><ImageIcon size={17} /> Choose photo</label>
                <label className="secondary-button" htmlFor="crop-camera" data-testid="button-open-camera"><Camera size={17} /> Use camera</label>
              </div>
              <input id="crop-upload" type="file" accept="image/*" onChange={handleFile} data-testid="input-crop-upload" />
              <input id="crop-camera" type="file" accept="image/*" capture="environment" onChange={handleFile} data-testid="input-crop-camera" />
            </div>
          </div> : <div><img src={preview} alt="Selected crop leaf preview" className="preview-image" data-testid="img-crop-preview" /><button className="ghost-button" style={{ marginTop: 12 }} onClick={() => setPreview('')} data-testid="button-change-photo"><RotateCcw size={16} /> Choose another photo</button></div>}
          <button className="primary-button button-wide" style={{ marginTop: 14 }} onClick={analyze} disabled={analyzing} data-testid="button-analyze-crop">{analyzing ? <><span className="skeleton" style={{ width: 17, height: 17, borderRadius: '50%' }} /> Looking closely…</> : <><ScanLine size={18} /> Analyze this crop <ArrowRight size={16} /></>}</button>
        </section>
        <section className="card card-padding">
          <span className="eyebrow">A good photo is half the answer</span><h2 className="card-title" style={{ marginTop: 7 }}>Before you take it</h2>
          <div className="step-list"><div className="step"><span className="step-number">01</span><span>Stand in natural light, not against the sun.</span></div><div className="step"><span className="step-number">02</span><span>Show both the healthy and affected parts.</span></div><div className="step"><span className="step-number">03</span><span>Keep the camera still and close enough to see spots.</span></div></div>
          <div className="alert-card" style={{ marginTop: 20 }}><strong>Good to know</strong><p>This prototype gives a learning suggestion, not a final diagnosis. If the crop is spreading, ask a local agriculture officer.</p></div>
        </section>
      </div>
    </Page>
  );
}

function ResultPage() {
  const notify = useNotice();
  return (
    <Page>
      <div className="page-header"><div><span className="eyebrow">Crop check · suggested result</span><h1 className="page-title">A little care now can save the harvest.</h1></div><Link href="/scan" className="ghost-button header-action" data-testid="link-scan-again"><RotateCcw size={16} /> Scan again</Link></div>
      <div className="grid-2">
        <section className="result-score"><div><span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>Likely issue</span><h2 className="card-title" style={{ color: 'hsl(var(--sidebar-foreground))', fontSize: 28, margin: '9px 0' }}>Tomato early blight</h2><span style={{ fontSize: 13, opacity: .7 }}>A common fungal disease · tomato leaf</span><div className="score-number" style={{ marginTop: 22 }}>87.4%</div><span style={{ fontSize: 11, opacity: .68 }}>confidence in this suggestion</span></div><div className="score-ring"><span>87.4</span></div></section>
        <section className="card card-padding">
          <span className="eyebrow">What to look for</span><div className="info-block"><h3>Symptoms</h3><ul><li>Small brown rings that grow like a target</li><li>Yellowing around older leaves</li><li>Lower leaves affected first</li></ul></div>
          <div className="info-block"><h3>Recommended action</h3><p>Remove badly affected leaves and keep them away from the compost. Water at the soil, early in the day. Ask your local shop about a suitable registered fungicide.</p></div>
          <button className="secondary-button button-wide" onClick={() => notify('Result saved to your offline crop notes.')} data-testid="button-save-result"><Save size={16} /> Save this result</button>
        </section>
        <section className="card card-padding"><div className="card-head"><h2 className="section-title">Field conditions</h2><Sprout size={22} color="hsl(var(--primary))" /></div><div className="data-row"><span className="data-label"><Droplets size={17} />Water requirement</span><strong className="data-value">Medium</strong></div><div className="data-row"><span className="data-label"><Leaf size={17} />Suitable soil</span><strong className="data-value">Sandy loam</strong></div><div className="data-row"><span className="data-label"><SunMedium size={17} />Best light</span><strong className="data-value">6–8 hours</strong></div></section>
        <section className="card card-padding"><div className="card-head"><h2 className="section-title">Prevent it next time</h2><ShieldCheck size={22} color="hsl(164 45% 34%)" /></div><div className="info-block" style={{ paddingTop: 0 }}><ul><li>Give each plant breathing room so leaves dry quickly.</li><li>Use a clean stake and do not touch wet leaves.</li><li>Rotate tomatoes away from the same soil each season.</li><li>Check lower leaves twice a week after rain.</li></ul></div><Link href="/crop-info" className="ghost-button" data-testid="link-result-guides">Read tomato guide <ArrowRight size={15} /></Link></section>
      </div>
      <div className="result-alert" style={{ marginTop: 14 }}><strong>One careful check before treatment</strong><p style={{ margin: 4 }}>Disease symptoms can look similar. Take this result to your local Krishi Vigyan Kendra or agriculture officer if you are unsure.</p></div>
    </Page>
  );
}

function CropInfoPage() {
  const [selected, setSelected] = useState(cropGuides[2].id);
  const crop = cropGuides.find((item) => item.id === selected) ?? cropGuides[0];
  const notify = useNotice();
  return (
    <Page>
      <div className="page-header"><div><span className="eyebrow">Works offline · saved on this phone</span><h1 className="page-title">Crop guides for the field.</h1><p className="page-lede">Simple, practical notes for common crops. Tap a crop to see the basics.</p></div><button className="secondary-button header-action" onClick={() => notify('All crop guides are already saved for offline use.')} data-testid="button-save-guides"><Download size={16} /> Saved offline</button></div>
      <div className="grid-2">
        <section className="card card-padding"><div className="card-head"><div><span className="eyebrow">Choose your crop</span><h2 className="card-title">Common around you</h2></div><Search size={20} color="hsl(var(--muted-foreground))" /></div><div className="crop-grid">{cropGuides.map((item) => <button key={item.id} className={`crop-tile ${item.id === selected ? 'selected' : ''}`} onClick={() => setSelected(item.id)} data-testid={`button-crop-${item.id}`}><span className="crop-symbol"><Sprout size={20} /></span><strong>{item.name}</strong><small>{item.local} · {item.season}</small></button>)}</div></section>
        <section className="card card-padding">
          <span className="eyebrow">Quick guide · {crop.name}</span><h2 className="page-title" style={{ fontSize: 38 }}>{crop.name}</h2><p className="muted" style={{ marginTop: -4 }}>Also called {crop.local} · {crop.season} crop</p>
          <div className="data-row"><span className="data-label"><Droplets size={17} />Water need</span><strong className="data-value">{crop.water}</strong></div><div className="data-row"><span className="data-label"><Leaf size={17} />Suitable soil</span><strong className="data-value">{crop.soil}</strong></div>
          <div className="info-block"><h3>What to do this week</h3><ul><li>Walk the full row before choosing a treatment.</li><li>Check the underside of 5 leaves from different plants.</li><li>Water near the root in the cool morning hours.</li></ul></div>
          <div className="alert-card"><strong>Keep an eye on</strong><p>Changes after rain, curling leaves, and any new patches that grow in a circle.</p></div>
        </section>
      </div>
    </Page>
  );
}

function WeatherPage() {
  const online = useOnlineStatus();
  const { location } = useLocationService();
  const [forecast, setForecast] = useState<WeatherForecast | null>(() =>
    weatherService.getCached(),
  );
  const [loading, setLoading] = useState(false);
  const [offlineCached, setOfflineCached] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (!location) {
      setLoading(false);
      setError('');
      return () => {
        cancelled = true;
      };
    }
    const cached = weatherService.getCached();
    if (!online) {
      setForecast(cached);
      setOfflineCached(Boolean(cached));
      setLoading(false);
      setError(cached ? '' : 'Internet is unavailable. Use your saved location and try again when connected.');
      return () => {
        cancelled = true;
      };
    }
    setLoading(true);
    setError('');
    void weatherService
      .getForecast(location.latitude, location.longitude)
      .then((next) => {
        if (cancelled) return;
        weatherService.saveCached(next);
        setForecast(next);
        setOfflineCached(false);
      })
      .catch(() => {
        if (cancelled) return;
        setForecast(cached);
        setOfflineCached(Boolean(cached));
        setError(
          cached
            ? 'Live weather is temporarily unavailable. Showing your saved forecast.'
            : 'We could not load the forecast. Please try again when internet is available.',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [location, online, refreshKey]);

  const today = forecast?.days[0];
  const placeName = location
    ? [location.placeName, location.district, location.state].filter(Boolean).join(', ')
    : 'Choose your area';

  return (
    <Page>
      <div className="page-header"><div><span className="eyebrow">Live forecast · {placeName}</span><h1 className="page-title">Plan your work around the sky.</h1><p className="page-lede">Open-Meteo weather helps you choose the right day for water, spray and field work.</p></div><button className="ghost-button header-action" onClick={() => setRefreshKey((value) => value + 1)} disabled={loading} data-testid="button-refresh-weather"><RotateCcw size={16} className={loading ? 'spin' : ''} /> {loading ? 'Updating…' : 'Refresh forecast'}</button></div>
      <LocationCard compact />
      {error && <div className="alert-card" style={{ marginTop: 14 }}><strong>Weather update</strong><p>{error}</p></div>}
      {!location ? <div className="empty-state card" style={{ marginTop: 14 }}><MapPin size={32} /><h2 className="card-title">Choose a location to see local weather</h2><p>Use live location or choose a village below. The same choice will be used on Markets.</p></div> : loading && !forecast ? <div className="grid-2" style={{ marginTop: 14 }}><div className="card card-padding skeleton" style={{ minHeight: 250 }} /><div className="card card-padding skeleton" style={{ minHeight: 250 }} /></div> : forecast && today ? <><div className="weather-update-note">{offlineCached ? `Offline — showing last available forecast from ${new Date(forecast.fetchedAt).toLocaleString('en-IN')}` : `Weather data updated: ${new Date(forecast.fetchedAt).toLocaleString('en-IN')}`}</div><div className="grid-2"><section className="card weather-card" style={{ minHeight: 250 }}><div className="eyebrow" style={{ color: 'hsl(188 38% 28%)' }}>Now · {forecast.current.condition}</div><div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16 }}><CloudSun size={36} /><span style={{ fontSize: 16 }}>{forecast.current.condition}</span></div><div className="weather-temp">{Math.round(forecast.current.temperature)}°</div><div style={{ fontSize: 13 }}>Feels like {Math.round(forecast.current.feelsLike)}° · {forecast.current.humidity}% humidity</div><div className="forecast-grid" style={{ marginTop: 18 }}><div><span className="mono" style={{ fontSize: 11 }}>Rain</span><strong style={{ display: 'block', fontSize: 17 }}>{today.rainProbability}%</strong></div><div><span className="mono" style={{ fontSize: 11 }}>Rainfall</span><strong style={{ display: 'block', fontSize: 17 }}>{today.rainfall.toFixed(1)} mm</strong></div><div><span className="mono" style={{ fontSize: 11 }}>Wind</span><strong style={{ display: 'block', fontSize: 17 }}>{Math.round(forecast.current.windSpeed)} km/h</strong></div><div><span className="mono" style={{ fontSize: 11 }}>Now rain</span><strong style={{ display: 'block', fontSize: 17 }}>{forecast.current.precipitation.toFixed(1)} mm</strong></div></div></section><section className="card card-padding"><div className="card-head"><div><span className="eyebrow">Agriculture note</span><h2 className="card-title">{forecast.interpretation}</h2></div><CloudRain size={21} color="hsl(195 48% 43%)" /></div><div className="info-block"><h3>Use the forecast carefully</h3><p>Rain probability and rainfall are weather estimates. Check the field before deciding on irrigation or spraying.</p></div></section><section className="card card-padding"><div className="card-head"><h2 className="section-title">At a glance</h2><Gauge size={21} color="hsl(var(--primary))" /></div><div className="data-row"><span className="data-label"><Thermometer size={17} />Temperature</span><strong className="data-value">{Math.round(forecast.current.temperature)}° C</strong></div><div className="data-row"><span className="data-label"><Droplets size={17} />Humidity</span><strong className="data-value">{forecast.current.humidity}%</strong></div><div className="data-row"><span className="data-label"><Wind size={17} />Wind</span><strong className="data-value">{Math.round(forecast.current.windSpeed)} km/h</strong></div></section><section className="card card-padding"><div className="card-head"><div><span className="eyebrow">Today + 5 days</span><h2 className="card-title">Rain forecast</h2></div><CloudRain size={21} color="hsl(195 48% 43%)" /></div><div className="forecast-grid forecast-grid-six">{forecast.days.map((day) => <div className="forecast-day" key={day.date}><strong>{new Date(`${day.date}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'short' })}</strong><span>{Math.round(day.maxTemperature)}°</span><small>{day.rainProbability}% rain</small><small>{day.minTemperature.toFixed(0)}° low</small></div>)}</div></section><section className="alert-card"><strong>{today.rainProbability >= 60 ? 'Rain likely soon' : 'Field planning note'}</strong><p>{today.rainProbability >= 60 ? 'Consider delaying irrigation and keep harvested produce covered.' : 'Good visibility for planning. Check soil moisture before irrigation.'}</p><Link href="/crop-info" className="ghost-button" style={{ marginTop: 13 }} data-testid="link-weather-guides">Check crop guide <ArrowRight size={15} /></Link></section></div></> : null}
    </Page>
  );
}

function MarketplacePage() {
  const notify = useNotice();
  const { location } = useLocationService();
  const [section, setSection] = useState<'markets' | 'connections'>('markets');
  const [localListings, setLocalListings] = useStoredState<FarmerListing[]>('croplens-farmer-listings', []);
  const [requests, setRequests] = useStoredState<BuyerRequest[]>('croplens-buyer-requests', []);
  const [showForm, setShowForm] = useState(false);
  const [buyerView, setBuyerView] = useState(false);
  const [search, setSearch] = useState('');
  const [cropFilter, setCropFilter] = useState('All crops');
  const [radius, setRadius] = useState('50');
  const [selectedMarketId, setSelectedMarketId] = useState('');
  const [priceRows, setPriceRows] = useState<Awaited<ReturnType<typeof marketService.getMarketPrices>>['prices']>([]);
  const [priceLoading, setPriceLoading] = useState(false);
  const [form, setForm] = useState({ crop: '', quantity: '', expectedPrice: '', location: '', harvestDate: '', quality: '', contactPreference: 'Through CropLens' });
  const crops = ['All crops', 'Paddy', 'Tomato', 'Tur dal', 'Cotton', 'Groundnut', 'Onion', 'Maize', 'Chilli'];
  const nearbyMarkets = location ? marketService.getNearbyMarkets(location.latitude, location.longitude, { search, crop: cropFilter, radiusKm: Number(radius) || undefined }) : [];
  const selectedMarket = nearbyMarkets.find((market) => market.marketId === selectedMarketId) ?? nearbyMarkets[0];
  const listings = [...localListings, ...demoFarmerListings()];
  useEffect(() => {
    if (!form.location && location) {
      setForm((current) => ({
        ...current,
        location: [location.placeName, location.district, location.state].filter(Boolean).join(', '),
      }));
    }
  }, [form.location, location]);
  const createListing = (event: FormEvent) => {
    event.preventDefault();
    if (!form.crop || !form.quantity || !form.expectedPrice || !form.location || !form.harvestDate || !form.quality) { notify('Add crop, quantity, price, location, harvest date and quality.'); return; }
    const item: FarmerListing = { id: `local-${Date.now()}`, crop: form.crop, quantity: `${form.quantity} quintals`, expectedPrice: Number(form.expectedPrice), location: form.location, harvestDate: form.harvestDate, quality: form.quality, contactPreference: form.contactPreference, seller: 'Your farm', createdAt: Date.now() };
    setLocalListings([item, ...localListings]); setForm({ crop: '', quantity: '', expectedPrice: '', location: location ? [location.placeName, location.district, location.state].filter(Boolean).join(', ') : '', harvestDate: '', quality: '', contactPreference: 'Through CropLens' }); setShowForm(false); notify('Your crop is now visible to nearby buyers.');
  };
  const expressInterest = (listing: FarmerListing) => {
    const request: BuyerRequest = { id: `request-${Date.now()}`, listingId: listing.id, buyerName: 'Demo city buyer', message: `Interested in your ${listing.crop}. Please reply through CropLens.`, createdAt: Date.now(), status: 'pending' };
    setRequests([request, ...requests]); notify('Interest sent. The farmer will see a buyer request.');
  };
  useEffect(() => {
    if (!location || !selectedMarket) { setPriceRows([]); return; }
    let cancelled = false;
    setPriceLoading(true);
    void marketService.getMarketPrices({ latitude: location.latitude, longitude: location.longitude, crop: cropFilter, radiusKm: Number(radius) || 50 }).then((result) => { if (!cancelled) setPriceRows(result.prices); }).catch(() => { if (!cancelled) setPriceRows([]); }).finally(() => { if (!cancelled) setPriceLoading(false); });
    return () => { cancelled = true; };
  }, [cropFilter, location, radius, selectedMarketId, selectedMarket]);
  return (
    <Page>
      <div className="page-header"><div><span className="eyebrow">Local markets · farmer connections</span><h1 className="page-title">{section === 'markets' ? 'Find a fair place to sell.' : buyerView ? 'Find crops nearby.' : 'Sell your crop with confidence.'}</h1><p className="page-lede">{section === 'markets' ? 'Nearby mandis, local price discovery and your shared location in one place.' : buyerView ? 'Browse approximate village or market locations and express interest without exposing a farmer’s home.' : 'Create a farmer listing with the details a serious buyer needs.'}</p></div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className={`ghost-button ${section === 'markets' ? 'pill gold' : ''}`} onClick={() => setSection('markets')} data-testid="button-market-section"><Store size={16} /> Nearby markets</button><button className={`ghost-button ${section === 'connections' ? 'pill gold' : ''}`} onClick={() => setSection('connections')} data-testid="button-connection-section"><Phone size={16} /> Farmer ↔ buyer</button></div></div>
      <LocationCard compact />
      {section === 'markets' ? <><div className="filter-row market-filter-row"><label className="market-search"><Search size={15} /><input className="text-input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search market or district" aria-label="Search markets" /></label><select className="select-input market-filter-select" value={cropFilter} onChange={(event) => setCropFilter(event.target.value)} aria-label="Filter markets by crop">{crops.map((crop) => <option key={crop}>{crop}</option>)}</select><select className="select-input market-filter-select" value={radius} onChange={(event) => setRadius(event.target.value)} aria-label="Filter markets by distance"><option value="25">Within 25 km</option><option value="50">Within 50 km</option><option value="100">Within 100 km</option><option value="500">Within 500 km</option></select></div>{!location ? <div className="empty-state card"><MapPin size={32} /><h2 className="card-title">Choose a location to sort nearby markets</h2><p>Use live location or select a village above. We will not show exact coordinates to buyers.</p></div> : <div className="market-layout"><section className="card card-padding"><div className="card-head"><div><span className="eyebrow">Sorted by Haversine distance</span><h2 className="card-title">Nearby Markets</h2></div><ShoppingBasket size={21} color="hsl(var(--primary))" /></div>{nearbyMarkets.length === 0 ? <div className="empty-state"><MapPin size={28} /><p>No markets match that search, crop or distance.</p></div> : <div className="market-list">{nearbyMarkets.map((market, index) => <article className={`market-row ${selectedMarket?.marketId === market.marketId ? 'selected' : ''}`} key={market.marketId}><div className="market-rank">{index + 1}</div><div className="market-row-main"><strong>{market.marketName}</strong><span>{market.distanceKm.toFixed(1)} km away</span><small>{market.district}, {market.state} · {market.crops.slice(0, 3).join(', ')}</small></div><button className="ghost-button" onClick={() => { setSelectedMarketId(market.marketId); notify(`Showing price discovery for ${market.marketName}.`); }} data-testid={`button-market-prices-${market.marketId}`}>View prices</button></article>)}</div>}</section><section className="card card-padding"><div className="card-head"><div><span className="eyebrow">{selectedMarket?.marketName ?? 'Select a market'}</span><h2 className="card-title">Market prices</h2></div><ShoppingBasket size={21} color="hsl(var(--primary))" /></div>{!selectedMarket ? <p className="muted">Select a nearby market to compare crop prices.</p> : priceLoading ? <div className="skeleton" style={{ minHeight: 150 }} /> : priceRows.length === 0 ? <p className="muted">No price rows available for this crop yet.</p> : <div className="price-list">{priceRows.map((price) => <article className="price-card" key={`${price.market}-${price.crop}`}><div className="price-card-head"><span className="pill gold">{price.crop}</span><span className="source-label">{price.sourceLabel}</span></div><strong>{price.market}</strong><div className="price-values"><span>Min ₹{price.minimumPrice.toLocaleString('en-IN')}</span><span>Modal ₹{price.modalPrice.toLocaleString('en-IN')}</span><span>Max ₹{price.maximumPrice.toLocaleString('en-IN')}</span></div><small>Updated {price.date} · {price.unit}</small></article>)}</div>}<p className="privacy-note">Live prices are only labelled live when a Government market data endpoint is configured. Otherwise this card is clearly marked demo data.</p></section></div>}</> : <><div className="mode-switch"><button className={`filter-chip ${!buyerView ? 'active' : ''}`} onClick={() => setBuyerView(false)} data-testid="button-farmer-mode">Farmer mode</button><button className={`filter-chip ${buyerView ? 'active' : ''}`} onClick={() => setBuyerView(true)} data-testid="button-buyer-mode">Buyer mode</button>{!buyerView && <button className="primary-button" onClick={() => { setShowForm(true); setSection('connections'); }} data-testid="button-sell-crop"><Plus size={17} /> Sell my crop</button>}</div>{!buyerView && showForm && <motion.form initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="card card-padding" style={{ marginBottom: 16 }} onSubmit={createListing}><div className="card-head"><div><span className="eyebrow">Farmer mode</span><h2 className="card-title">Tell city buyers what you have</h2></div><button type="button" className="icon-button" onClick={() => setShowForm(false)} aria-label="Close listing form" data-testid="button-close-listing-form"><X size={18} /></button></div><div className="grid-2"><label><span className="field-label">Crop</span><input className="text-input" value={form.crop} onChange={(event) => setForm({ ...form, crop: event.target.value })} placeholder="e.g. Tomato" data-testid="input-listing-crop" /></label><label><span className="field-label">Quantity (quintals)</span><input className="text-input" type="number" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} placeholder="e.g. 12" data-testid="input-listing-quantity" /></label><label><span className="field-label">Expected price per quintal</span><input className="text-input" type="number" value={form.expectedPrice} onChange={(event) => setForm({ ...form, expectedPrice: event.target.value })} placeholder="e.g. 2400" data-testid="input-listing-price" /></label><label><span className="field-label">Village or market area</span><input className="text-input" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="Approximate village or market" data-testid="input-listing-location" /></label><label><span className="field-label">Harvest date</span><input className="text-input" value={form.harvestDate} onChange={(event) => setForm({ ...form, harvestDate: event.target.value })} placeholder="e.g. 15 July" data-testid="input-listing-harvest-date" /></label><label><span className="field-label">Quality / grade</span><input className="text-input" value={form.quality} onChange={(event) => setForm({ ...form, quality: event.target.value })} placeholder="e.g. Grade A" data-testid="input-listing-quality" /></label><label><span className="field-label">Contact preference</span><select className="select-input" value={form.contactPreference} onChange={(event) => setForm({ ...form, contactPreference: event.target.value })}><option>Through CropLens</option><option>Phone after acceptance</option><option>Market meeting</option></select></label></div><p className="privacy-note">Use a village or market area, not your exact home location.</p><button className="primary-button" type="submit" style={{ marginTop: 15 }} data-testid="button-publish-listing"><Save size={16} /> Publish listing</button></motion.form>}{buyerView ? <div className="listing-grid">{listings.map((item) => <article className="card listing-card" key={item.id} data-testid={`card-listing-${item.id}`}><div className="listing-top"><div><span className="pill gold">{item.crop}</span><h2 className="listing-title" style={{ marginTop: 9 }}>{item.quantity}</h2><span className="listing-meta"><MapPin size={13} style={{ verticalAlign: 'middle' }} /> {item.location}</span></div><span className="listing-price">₹{item.expectedPrice.toLocaleString('en-IN')} / qtl</span></div><div className="listing-detail-grid"><span>Harvest <strong>{item.harvestDate}</strong></span><span>Quality <strong>{item.quality}</strong></span></div><div className="listing-bottom"><span className="listing-meta">{item.seller}{item.isDemo ? ' · demo listing' : ''}</span><button className="ghost-button" onClick={() => expressInterest(item)} data-testid={`button-connect-${item.id}`}><Phone size={14} /> Express Interest</button></div></article>)}</div> : <><div className="listing-grid">{localListings.map((item) => <article className="card listing-card" key={item.id}><div className="listing-top"><div><span className="pill gold">{item.crop}</span><h2 className="listing-title" style={{ marginTop: 9 }}>{item.quantity}</h2><span className="listing-meta"><MapPin size={13} style={{ verticalAlign: 'middle' }} /> {item.location}</span></div><span className="listing-price">₹{item.expectedPrice.toLocaleString('en-IN')} / qtl</span></div><div className="listing-detail-grid"><span>Harvest <strong>{item.harvestDate}</strong></span><span>Quality <strong>{item.quality}</strong></span></div><div className="listing-bottom"><span className="listing-meta">Your farm</span><button className="ghost-button" onClick={() => setLocalListings(localListings.filter((listing) => listing.id !== item.id))} data-testid={`button-delete-${item.id}`}><Trash2 size={14} /> Remove</button></div></article>)}</div><section className="card card-padding" style={{ marginTop: 14 }}><div className="card-head"><div><span className="eyebrow">Simulated buyer requests</span><h2 className="card-title">Requests to review</h2></div><Phone size={21} color="hsl(var(--primary))" /></div>{requests.length === 0 ? <p className="muted">When a buyer expresses interest, the request will appear here.</p> : <div className="request-list">{requests.map((request) => <article className="request-row" key={request.id}><div><strong>{request.buyerName}</strong><p>{request.message}</p><small>{request.status}</small></div>{request.status === 'pending' && <div style={{ display: 'flex', gap: 7 }}><button className="secondary-button" onClick={() => setRequests(requests.map((item) => item.id === request.id ? { ...item, status: 'accepted' } : item))}>Accept</button><button className="ghost-button" onClick={() => setRequests(requests.map((item) => item.id === request.id ? { ...item, status: 'rejected' } : item))}>Reject</button></div>}</article>)}</div>}</section></>}</>}
      <div className="card card-padding" style={{ marginTop: 14, display: 'flex', gap: 12, alignItems: 'flex-start' }}><ShieldCheck size={21} color="hsl(164 45% 34%)" /><div><strong style={{ fontFamily: 'var(--app-font-serif)', fontSize: 18 }}>A safer first conversation</strong><p className="muted" style={{ fontSize: 12, lineHeight: 1.5, margin: '5px 0 0' }}>CropLens uses approximate village or market locations. Exact home coordinates are never included in public listings. Meet in a public market and confirm the final rate before handing over produce.</p></div></div>
    </Page>
  );
}

function NewsPage() {
  const [filter, setFilter] = useState('All');
  const filters = ['All', 'Weather watch', 'Market', 'Field note', 'Government'];
  const visible = filter === 'All' ? newsItems : newsItems.filter((item) => item.tag === filter);
  return (
    <Page>
      <div className="page-header"><div><span className="eyebrow">Useful, not noisy</span><h1 className="page-title">Field news that changes your day.</h1><p className="page-lede">Short updates from weather, markets, field practice and public services.</p></div><button className="secondary-button header-action" onClick={() => setFilter('All')} data-testid="button-refresh-news"><RotateCcw size={16} /> Latest updates</button></div>
      <div className="alert-card" style={{ marginBottom: 16 }}><strong>Important today · Protect harvested grain</strong><p>Rain may arrive late Wednesday. Keep bags raised off the floor and check the roof before sunset.</p></div>
      <div className="filter-row">{filters.map((item) => <button key={item} className={`filter-chip ${filter === item ? 'active' : ''}`} onClick={() => setFilter(item)} data-testid={`button-news-filter-${item.toLowerCase().replaceAll(' ', '-')}`}>{item}</button>)}</div>
      <section className="card card-padding"><div className="news-list">{visible.map((item, index) => <article className="news-item" key={item.id} data-testid={`article-news-${item.id}`}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}><span className="pill gold">{item.tag}</span><span className="eyebrow">{item.time}</span></div><h4 style={{ fontFamily: 'var(--app-font-serif)', fontSize: 21 }}>{item.title}</h4><p style={{ fontSize: 13 }}>{item.body}</p><button className="ghost-button" style={{ marginTop: 10, minHeight: 36, fontSize: 12 }} onClick={() => window.alert(`Saved: ${item.title}`)} data-testid={`button-save-news-${item.id}`}><Save size={14} /> Save for later</button></article>)}</div>{visible.length === 0 && <div className="empty-state"><Newspaper size={28} /><p>No updates in this section yet.</p></div>}</section>
    </Page>
  );
}

function VoicePage() {
  const notify = useNotice();
  const [listening, setListening] = useState(false);
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('Ask in your own words. For example: “Will it rain tomorrow?”');
  const startListening = () => {
    const SpeechRecognition = (window as typeof window & { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition || (window as typeof window & { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;
    if (!SpeechRecognition) { notify('Speech input is not available in this browser. You can type your question below.'); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN'; recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => { setListening(false); notify('We could not hear that. Try again in a quiet place.'); };
    recognition.onresult = (event: any) => { const text = event.results[0][0].transcript; setQuestion(text); answer(text); };
    recognition.start();
  };
  const answer = (text: string) => {
    const lower = text.toLowerCase();
    const next = lower.includes('rain') || lower.includes('weather') ? 'Rain may arrive on Wednesday. Finish spraying today before 3 PM and keep harvested grain covered.' : lower.includes('water') ? 'Water near the roots in the cool morning. Feel the soil two fingers deep before watering again.' : 'Start with a clear photo of the leaf. I can help you check common crop symptoms step by step.';
    setResponse(next);
  };
  const speak = () => { if ('speechSynthesis' in window) window.speechSynthesis.speak(new SpeechSynthesisUtterance(response)); else notify('Read aloud is not available in this browser.'); };
  return (
    <Page><div className="page-header"><div><span className="eyebrow">Your voice, your pace</span><h1 className="page-title">Ask without typing.</h1><p className="page-lede">CropLens listens for a simple question and gives a clear next step. Microphone access stays in your browser.</p></div><Link href="/language" className="ghost-button header-action" data-testid="link-voice-language"><Languages size={16} /> Change language</Link></div>
      <div className="grid-2"><section className="card voice-panel"><span className="eyebrow">Voice assistant</span><button className={`voice-orb ${listening ? 'listening' : ''}`} onClick={startListening} aria-label="Start listening" data-testid="button-start-listening"><Mic size={48} strokeWidth={1.5} /></button><h2 className="card-title">{listening ? 'Listening…' : 'Tap the leaf to speak'}</h2><p className="muted" style={{ fontSize: 13 }}>Try “Is it a good day to spray?”</p><div className="response-box" style={{ marginTop: 20 }}><span className="eyebrow">CropLens says</span><p style={{ fontSize: 14, lineHeight: 1.5, marginBottom: 0 }} data-testid="text-voice-response">{response}</p></div><button className="secondary-button" style={{ marginTop: 12 }} onClick={speak} data-testid="button-read-response"><Volume2 size={16} /> Read this aloud</button></section>
        <section className="card card-padding"><span className="eyebrow">Type instead</span><h2 className="card-title" style={{ marginTop: 7 }}>Write your question</h2><textarea className="text-area" style={{ marginTop: 16 }} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="What would you like to know?" data-testid="input-voice-question" /><button className="primary-button button-wide" style={{ marginTop: 10 }} onClick={() => question.trim() ? answer(question) : notify('Type a question first.')} data-testid="button-send-question"><ArrowRight size={17} /> Ask CropLens</button><div className="info-block"><h3>Good questions to start with</h3><div style={{ display: 'grid', gap: 8 }}><button className="ghost-button" onClick={() => { setQuestion('Will it rain tomorrow?'); answer('Will it rain tomorrow?'); }} data-testid="button-example-rain">Will it rain tomorrow?</button><button className="ghost-button" onClick={() => { setQuestion('How much water does my crop need?'); answer('How much water does my crop need?'); }} data-testid="button-example-water">How much water does my crop need?</button></div></div></section></div>
    </Page>
  );
}

function LanguagePage({ language, setLanguage }: { language: SupportedCopy; setLanguage: (language: SupportedCopy) => void }) {
  const notify = useNotice();
  const choose = (code: string) => {
    if (!['en', 'hi', 'kn'].includes(code)) { notify('This language is structured and ready for future translation.'); return; }
    setLanguage(code as SupportedCopy); notify('Language saved for CropLens.');
  };
  return <Page><div className="page-header"><div><span className="eyebrow">22 scheduled Indian languages</span><h1 className="page-title">CropLens in your language.</h1><p className="page-lede">Choose the language that feels natural in the field. English, Hindi and Kannada are live in this prototype.</p></div><div className="pill gold"><Languages size={15} /> Current: {languages.find((item) => item.code === language)?.native}</div></div><section className="card card-padding"><div className="lang-grid">{languages.map((item) => <button key={item.code} className={`language-option ${item.code === language ? 'selected' : ''}`} onClick={() => choose(item.code)} data-testid={`button-language-${item.code}`}><strong>{item.native}</strong><span>{item.english} · {item.available ? 'Available now' : 'Coming soon'}</span></button>)}</div></section><div className="card card-padding" style={{ marginTop: 14 }}><div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}><Accessibility size={23} color="hsl(var(--primary))" /><div><h2 className="card-title">Designed for easy reading</h2><p className="muted" style={{ fontSize: 13, lineHeight: 1.5, marginBottom: 0 }}>Large controls, short sentences and voice support are part of every language experience.</p></div></div></div></Page>;
}

function SettingsPage({ language, setLanguage }: { language: SupportedCopy; setLanguage: (language: SupportedCopy) => void }) {
  const [offline, setOffline] = useStoredState('croplens-offline-data', true);
  const [largeText, setLargeText] = useStoredState('croplens-large-text', false);
  const [voice, setVoice] = useStoredState('croplens-voice-enabled', true);
  const notify = useNotice();
  useEffect(() => { document.documentElement.style.fontSize = largeText ? '112%' : '100%'; return () => { document.documentElement.style.fontSize = '100%'; }; }, [largeText]);
  return <Page><div className="page-header"><div><span className="eyebrow">Make CropLens yours</span><h1 className="page-title">Settings</h1><p className="page-lede">Your choices are saved on this phone. No account is needed for these basics.</p></div><div className="pill"><SettingsIcon size={14} /> Local settings</div></div><div className="grid-2"><section className="card card-padding"><div className="card-head"><div><span className="eyebrow">Language</span><h2 className="card-title">How CropLens speaks</h2></div><Languages size={21} color="hsl(var(--primary))" /></div><div className="setting-row"><div className="setting-copy"><strong>App language</strong><span>{languages.find((item) => item.code === language)?.native}</span></div><Link href="/language" className="ghost-button" data-testid="link-settings-language">Change <ChevronRight size={15} /></Link></div><div className="setting-row"><div className="setting-copy"><strong>Voice answers</strong><span>Allow CropLens to read answers aloud</span></div><button className={`toggle ${voice ? 'on' : ''}`} onClick={() => setVoice(!voice)} aria-label="Toggle voice answers" data-testid="toggle-voice"><div className="toggle-knob" /></button></div></section><section className="card card-padding"><div className="card-head"><div><span className="eyebrow">Data & access</span><h2 className="card-title">Ready for the field</h2></div><WifiOff size={21} color="hsl(164 45% 34%)" /></div><div className="setting-row"><div className="setting-copy"><strong>Offline guides</strong><span>Keep crop guides and listings on this phone</span></div><button className={`toggle ${offline ? 'on' : ''}`} onClick={() => setOffline(!offline)} aria-label="Toggle offline guides" data-testid="toggle-offline"><div className="toggle-knob" /></button></div><div className="setting-row"><div className="setting-copy"><strong>Use less data</strong><span>Load text before images when signal is weak</span></div><button className="toggle on" onClick={() => notify('Basic data mode is on for this prototype.')} aria-label="Basic data mode enabled" data-testid="toggle-basic-data"><div className="toggle-knob" /></button></div></section><section className="card card-padding"><div className="card-head"><div><span className="eyebrow">Accessibility</span><h2 className="card-title">Make it easier to see</h2></div><Accessibility size={21} color="hsl(var(--primary))" /></div><div className="setting-row"><div className="setting-copy"><strong>Larger text</strong><span>Increase app text size across this device</span></div><button className={`toggle ${largeText ? 'on' : ''}`} onClick={() => setLargeText(!largeText)} aria-label="Toggle larger text" data-testid="toggle-large-text"><div className="toggle-knob" /></button></div><div className="setting-row"><div className="setting-copy"><strong>High contrast colors</strong><span>Use strong borders and clear labels</span></div><button className="toggle on" onClick={() => notify('High contrast is always on in CropLens.')} aria-label="High contrast is enabled" data-testid="toggle-contrast"><div className="toggle-knob" /></button></div></section><section className="card card-padding"><div className="card-head"><div><span className="eyebrow">About this prototype</span><h2 className="card-title">A trusted second look</h2></div><CircleAlert size={21} color="hsl(var(--accent-foreground))" /></div><p className="muted" style={{ fontSize: 13, lineHeight: 1.55 }}>CropLens is a frontend prototype using local sample data. It does not replace an agriculture officer, soil test or local expert.</p><button className="danger-button" onClick={() => { localStorage.clear(); notify('Local CropLens data cleared.'); }} data-testid="button-clear-data"><Trash2 size={16} /> Clear saved data</button></section></div></Page>;
}

function NotFoundPage() {
  return <Page><div className="empty-state"><CircleAlert size={36} /><h1 className="page-title">That page is not in the field map.</h1><p>Let's take you back to the CropLens home.</p><Link href="/" className="primary-button" data-testid="link-not-found-home">Go home <ArrowRight size={16} /></Link></div></Page>;
}

function RouterContent({ language, setLanguage }: { language: SupportedCopy; setLanguage: (language: SupportedCopy) => void }) {
  return <Shell language={language} setLanguage={setLanguage}><Switch><Route path="/" component={() => <Home language={language} />} /><Route path="/scan" component={ScanPage} /><Route path="/result" component={ResultPage} /><Route path="/crop-info" component={CropInfoPage} /><Route path="/weather" component={WeatherPage} /><Route path="/marketplace" component={MarketplacePage} /><Route path="/news" component={NewsPage} /><Route path="/voice" component={VoicePage} /><Route path="/language" component={() => <LanguagePage language={language} setLanguage={setLanguage} />} /><Route path="/settings" component={() => <SettingsPage language={language} setLanguage={setLanguage} />} /><Route component={NotFoundPage} /></Switch></Shell>;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  const [language, setLanguage] = useStoredState<SupportedCopy>('croplens-language', 'en');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);
  const value = useMemo(() => ({ language, setLanguage }), [language, setLanguage]);
  return <QueryClientlessProviders><NoticeContext.Provider value={setNotice}><LocationProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><RoutedErrorBoundary><RouterContent language={value.language} setLanguage={value.setLanguage} /></RoutedErrorBoundary></WouterRouter></LocationProvider><AnimatePresence>{notice && <motion.div className="toast-note" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} data-testid="status-notice">{notice}</motion.div>}</AnimatePresence></NoticeContext.Provider></QueryClientlessProviders>;
}

function QueryClientlessProviders({ children }: { children: ReactNode }) {
  return <TooltipProvider><ErrorBoundary><div className="app-root">{children}</div><Toaster /></ErrorBoundary></TooltipProvider>;
}

export default App;