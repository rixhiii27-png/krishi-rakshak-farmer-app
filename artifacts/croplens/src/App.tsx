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
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { copy, cropGuides, languages, marketListings, newsItems, type SupportedCopy } from '@/lib/croplens-data';

type Listing = (typeof marketListings)[number];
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
  return (
    <Page>
      <div className="page-header"><div><span className="eyebrow">Local forecast · Mandya, Karnataka</span><h1 className="page-title">Plan your work around the sky.</h1><p className="page-lede">A simple view of the next few days, so water and spray go on the right day.</p></div><button className="ghost-button header-action" onClick={() => window.location.reload()} data-testid="button-refresh-weather"><RotateCcw size={16} /> Refresh forecast</button></div>
      <div className="grid-2"><section className="card weather-card" style={{ minHeight: 230 }}><div className="eyebrow" style={{ color: 'hsl(188 38% 28%)' }}>Now · 10:20 AM</div><div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16 }}><CloudSun size={36} /><span style={{ fontSize: 16 }}>Partly cloudy</span></div><div className="weather-temp">29°</div><div style={{ fontSize: 13 }}>Feels like 31° · visibility clear</div><div className="forecast-grid" style={{ marginTop: 18 }}><div><span className="mono" style={{ fontSize: 11 }}>High</span><strong style={{ display: 'block', fontSize: 17 }}>31°</strong></div><div><span className="mono" style={{ fontSize: 11 }}>Low</span><strong style={{ display: 'block', fontSize: 17 }}>23°</strong></div><div><span className="mono" style={{ fontSize: 11 }}>Rain</span><strong style={{ display: 'block', fontSize: 17 }}>18%</strong></div><div><span className="mono" style={{ fontSize: 11 }}>Wind</span><strong style={{ display: 'block', fontSize: 17 }}>11 km/h</strong></div></div></section>
        <section className="card card-padding"><div className="card-head"><div><span className="eyebrow">Next 4 days</span><h2 className="card-title">Rain forecast</h2></div><CloudRain size={21} color="hsl(195 48% 43%)" /></div><div className="forecast-grid">{[['Tue','29°','18%'],['Wed','28°','42%'],['Thu','27°','64%'],['Fri','30°','21%']].map(([day, temp, rain]) => <div className="forecast-day" key={day}><strong>{day}</strong><span>{temp}</span><small>{rain} rain</small></div>)}</div><div className="info-block"><h3>Today’s farming note</h3><p>Good window for weeding and applying compost. If you need to spray, finish by 3 PM and avoid the rainy window tomorrow.</p></div></section>
        <section className="card card-padding"><div className="card-head"><h2 className="section-title">At a glance</h2><Gauge size={21} color="hsl(var(--primary))" /></div><div className="data-row"><span className="data-label"><Thermometer size={17} />Temperature</span><strong className="data-value">29° C</strong></div><div className="data-row"><span className="data-label"><Droplets size={17} />Humidity</span><strong className="data-value">67%</strong></div><div className="data-row"><span className="data-label"><Wind size={17} />Wind</span><strong className="data-value">11 km/h SW</strong></div></section>
        <section className="alert-card"><strong>Rain warning for Wednesday</strong><p>Move harvested produce under cover tonight. Delay pesticide spraying until the rain passes.</p><Link href="/crop-info" className="ghost-button" style={{ marginTop: 13 }} data-testid="link-weather-guides">Check crop guide <ArrowRight size={15} /></Link></section>
      </div>
    </Page>
  );
}

function MarketplacePage() {
  const notify = useNotice();
  const [localListings, setLocalListings] = useStoredState<Listing[]>('croplens-market-listings', []);
  const [showForm, setShowForm] = useState(false);
  const [buyerView, setBuyerView] = useState(false);
  const [form, setForm] = useState({ crop: '', quantity: '', price: '', location: 'Mandya, Karnataka' });
  const listings = [...localListings, ...marketListings];
  const createListing = (event: FormEvent) => {
    event.preventDefault();
    if (!form.crop || !form.quantity || !form.price) { notify('Add crop, quantity and expected price.'); return; }
    const item: Listing = { id: `local-${Date.now()}`, crop: form.crop, quantity: `${form.quantity} quintals`, price: `₹${form.price} / quintal`, location: form.location, seller: 'Your farm', fresh: 'Saved just now' };
    setLocalListings([item, ...localListings]); setForm({ crop: '', quantity: '', price: '', location: 'Mandya, Karnataka' }); setShowForm(false); notify('Your crop is now visible to nearby buyers.');
  };
  return (
    <Page>
      <div className="page-header"><div><span className="eyebrow">Sell with a little more information</span><h1 className="page-title">{buyerView ? 'Find crops nearby.' : 'A fairer place to sell.'}</h1><p className="page-lede">{buyerView ? 'Browse farmer listings and connect directly. Prices are shared openly.' : 'See what farmers are offering, or add your own crop listing in under a minute.'}</p></div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button className="ghost-button" onClick={() => setBuyerView(!buyerView)} data-testid="button-toggle-buyer-view"><Store size={16} /> {buyerView ? 'Farmer view' : 'Buyer view'}</button><button className="primary-button" onClick={() => setShowForm(true)} data-testid="button-create-listing"><Plus size={17} /> Add crop</button></div></div>
      {showForm && <motion.form initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="card card-padding" style={{ marginBottom: 16 }} onSubmit={createListing}><div className="card-head"><div><span className="eyebrow">New listing</span><h2 className="card-title">Tell buyers what you have</h2></div><button type="button" className="icon-button" onClick={() => setShowForm(false)} aria-label="Close listing form" data-testid="button-close-listing-form"><X size={18} /></button></div><div className="grid-2"><label><span className="field-label">Crop name</span><input className="text-input" value={form.crop} onChange={(event) => setForm({ ...form, crop: event.target.value })} placeholder="e.g. Paddy" data-testid="input-listing-crop" /></label><label><span className="field-label">Quantity (quintals)</span><input className="text-input" type="number" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} placeholder="e.g. 12" data-testid="input-listing-quantity" /></label><label><span className="field-label">Expected price per quintal</span><input className="text-input" type="number" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="e.g. 2400" data-testid="input-listing-price" /></label><label><span className="field-label">Village or market</span><input className="text-input" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} data-testid="input-listing-location" /></label></div><button className="primary-button" type="submit" style={{ marginTop: 15 }} data-testid="button-publish-listing"><Save size={16} /> Publish listing</button></motion.form>}
      <div className="filter-row"><button className="filter-chip active" data-testid="button-filter-all">All crops</button><button className="filter-chip" onClick={() => notify('Showing listings within 50 km.')} data-testid="button-filter-nearby"><MapPin size={13} style={{ verticalAlign: 'middle' }} /> Near me</button><button className="filter-chip" onClick={() => notify('Price comparison is updated when connected.')} data-testid="button-filter-price">Best price</button></div>
      <div className="listing-grid">{listings.map((item) => <article className="card listing-card" key={item.id} data-testid={`card-listing-${item.id}`}><div className="listing-top"><div><span className="pill gold">{item.crop}</span><h2 className="listing-title" style={{ marginTop: 9 }}>{item.quantity}</h2><span className="listing-meta"><MapPin size={13} style={{ verticalAlign: 'middle' }} /> {item.location}</span></div><span className="listing-price">{item.price}</span></div><div className="listing-bottom"><span className="listing-meta">{item.seller} · {item.fresh}</span>{buyerView ? <button className="ghost-button" onClick={() => notify(`Connection request sent to ${item.seller}.`)} data-testid={`button-connect-${item.id}`}><Phone size={14} /> Connect</button> : item.id.startsWith('local-') ? <button className="ghost-button" onClick={() => { setLocalListings(localListings.filter((listing) => listing.id !== item.id)); notify('Listing removed.'); }} data-testid={`button-delete-${item.id}`}><Trash2 size={14} /> Remove</button> : <span className="pill">Open to buyers</span>}</div></article>)}</div>
      <div className="card card-padding" style={{ marginTop: 14, display: 'flex', gap: 12, alignItems: 'flex-start' }}><ShieldCheck size={21} color="hsl(164 45% 34%)" /><div><strong style={{ fontFamily: 'var(--app-font-serif)', fontSize: 18 }}>A safer first conversation</strong><p className="muted" style={{ fontSize: 12, lineHeight: 1.5, margin: '5px 0 0' }}>CropLens only shares the details you choose. Meet in a public market and confirm the final rate before handing over produce.</p></div></div>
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
  return <QueryClientlessProviders><NoticeContext.Provider value={setNotice}><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><RoutedErrorBoundary><RouterContent language={value.language} setLanguage={value.setLanguage} /></RoutedErrorBoundary></WouterRouter><AnimatePresence>{notice && <motion.div className="toast-note" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} data-testid="status-notice">{notice}</motion.div>}</AnimatePresence></NoticeContext.Provider></QueryClientlessProviders>;
}

function QueryClientlessProviders({ children }: { children: ReactNode }) {
  return <TooltipProvider><ErrorBoundary><div className="app-root">{children}</div><Toaster /></ErrorBoundary></TooltipProvider>;
}

export default App;