import { useState } from 'react';
import { Link } from 'wouter';
import {
  CloudSun,
  CloudRain,
  Sun,
  Cloud,
  CloudLightning,
  CloudFog,
  Wind,
  Droplets,
  RotateCcw,
  MapPin,
  ChevronRight,
  AlertCircle,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  Search,
} from 'lucide-react';
import { useLocationService } from '@/components/location-context';
import { ALL_INDIAN_AGRICULTURAL_DISTRICTS } from '@/lib/location-service';

function getWeatherIcon(weatherCode?: number, size = 28) {
  if (weatherCode === undefined) return <CloudSun size={size} />;
  if (weatherCode === 0 || weatherCode === 1) return <Sun size={size} color="hsl(38 92% 50%)" />;
  if (weatherCode === 2 || weatherCode === 3) return <CloudSun size={size} color="hsl(195 48% 43%)" />;
  if ([45, 48].includes(weatherCode)) return <CloudFog size={size} color="hsl(200 20% 50%)" />;
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(weatherCode)) {
    return <CloudRain size={size} color="hsl(195 70% 45%)" />;
  }
  if ([95, 96, 99].includes(weatherCode)) return <CloudLightning size={size} color="hsl(280 65% 55%)" />;
  return <Cloud size={size} color="hsl(195 30% 50%)" />;
}

export function HomeWeatherCard() {
  const {
    location,
    status,
    message,
    accuracyWarning,
    weather,
    weatherLoading,
    weatherError,
    requestLocation,
    refreshLocation,
    selectManualLocation,
  } = useLocationService();

  const [showManualPicker, setShowManualPicker] = useState(false);
  const [manualSearch, setManualSearch] = useState('');

  const today = weather?.days && weather.days.length > 0 ? weather.days[0] : undefined;

  const filteredDistricts = manualSearch.trim()
    ? ALL_INDIAN_AGRICULTURAL_DISTRICTS.filter(
        (d) =>
          d.placeName.toLowerCase().includes(manualSearch.toLowerCase()) ||
          d.district.toLowerCase().includes(manualSearch.toLowerCase()) ||
          d.state.toLowerCase().includes(manualSearch.toLowerCase()),
      ).slice(0, 15)
    : ALL_INDIAN_AGRICULTURAL_DISTRICTS.slice(0, 12);

  // 1. Loading / Detecting GPS State
  if (status === 'detecting' || (status === 'idle' && !location)) {
    return (
      <section className="card weather-card" style={{ minHeight: 240, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <div className="eyebrow" style={{ color: 'hsl(188 38% 28%)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Navigation size={13} className="spin" />
            WEATHER TODAY · DETECTING GPS
          </div>
          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="skeleton" style={{ width: 36, height: 36, borderRadius: '50%' }} />
              <div>
                <strong style={{ fontSize: 16, display: 'block', color: 'hsl(188 45% 20%)' }}>
                  📍 Detecting your location...
                </strong>
                <span style={{ fontSize: 12, opacity: 0.75 }}>
                  Reading high-accuracy device GPS coordinates
                </span>
              </div>
            </div>
            <div className="skeleton" style={{ width: '45%', height: 44, margin: '14px 0 8px', borderRadius: 8 }} />
            <div className="skeleton" style={{ width: '80%', height: 16, borderRadius: 6 }} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 10, borderTop: '1px solid hsl(188 38% 28% / .15)' }}>
          <span style={{ fontSize: 11, opacity: 0.8 }}>Please allow browser location prompt</span>
          <button
            type="button"
            className="ghost-button"
            style={{ fontSize: 12, padding: '4px 10px', height: 'auto', borderColor: 'hsl(188 38% 19% / .24)' }}
            onClick={() => setShowManualPicker(true)}
          >
            Choose manually
          </button>
        </div>

        {showManualPicker && (
          <div style={{ marginTop: 10, padding: 10, background: 'hsl(var(--card))', borderRadius: 8, border: '1px solid hsl(var(--border))' }}>
            <span style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Select Agricultural District:</span>
            <select
              className="select-input"
              value=""
              onChange={(e) => {
                const item = ALL_INDIAN_AGRICULTURAL_DISTRICTS.find(
                  (d) => `${d.state}-${d.district}-${d.placeName}` === e.target.value,
                );
                if (item) {
                  selectManualLocation(item);
                  setShowManualPicker(false);
                }
              }}
              style={{ width: '100%', fontSize: 13 }}
            >
              <option value="">Select your district...</option>
              {ALL_INDIAN_AGRICULTURAL_DISTRICTS.slice(0, 30).map((d) => (
                <option key={`${d.state}-${d.district}-${d.placeName}`} value={`${d.state}-${d.district}-${d.placeName}`}>
                  {d.placeName} ({d.district}, {d.state})
                </option>
              ))}
            </select>
          </div>
        )}
      </section>
    );
  }

  // 2. Permission Denied State
  if (status === 'permission-denied') {
    return (
      <section className="card weather-card" style={{ minHeight: 240, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: 'hsl(38 90% 96%)', borderColor: 'hsl(38 90% 75%)' }}>
        <div>
          <div className="eyebrow" style={{ color: 'hsl(38 80% 30%)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <AlertCircle size={14} color="hsl(38 90% 45%)" />
            WEATHER TODAY · GPS PERMISSION REQUIRED
          </div>
          <div style={{ marginTop: 12 }}>
            <strong style={{ fontSize: 15, display: 'block', color: 'hsl(38 80% 20%)' }}>
              Location access is required for accurate local weather.
            </strong>
            <p style={{ fontSize: 12, color: 'hsl(38 50% 30%)', margin: '6px 0 12px', lineHeight: 1.4 }}>
              CropLens needs device GPS coordinates to query live meteorological feeds without hard-coded estimates.
            </p>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <button
              type="button"
              className="primary-button"
              style={{ fontSize: 13, padding: '8px 14px', flex: 1 }}
              onClick={() => void requestLocation({ forceFresh: true })}
            >
              <Navigation size={14} /> Enable Location
            </button>
            <button
              type="button"
              className="ghost-button"
              style={{ fontSize: 13, padding: '8px 12px', borderColor: 'hsl(38 80% 40% / .4)' }}
              onClick={() => setShowManualPicker(!showManualPicker)}
            >
              Search manually
            </button>
          </div>

          {showManualPicker && (
            <div style={{ marginTop: 8, padding: 8, background: 'hsl(var(--card))', borderRadius: 8, border: '1px solid hsl(var(--border))' }}>
              <select
                className="select-input"
                value=""
                onChange={(e) => {
                  const item = ALL_INDIAN_AGRICULTURAL_DISTRICTS.find(
                    (d) => `${d.state}-${d.district}-${d.placeName}` === e.target.value,
                  );
                  if (item) {
                    selectManualLocation(item);
                    setShowManualPicker(false);
                  }
                }}
                style={{ width: '100%', fontSize: 12 }}
              >
                <option value="">Choose your agricultural district...</option>
                {ALL_INDIAN_AGRICULTURAL_DISTRICTS.slice(0, 30).map((d) => (
                  <option key={`${d.state}-${d.district}-${d.placeName}`} value={`${d.state}-${d.district}-${d.placeName}`}>
                    {d.placeName} ({d.district}, {d.state})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>
    );
  }

  // 3. Error / Position Unavailable State
  if (status === 'error' && !location) {
    return (
      <section className="card weather-card" style={{ minHeight: 240, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: 'hsl(0 80% 98%)', borderColor: 'hsl(0 80% 85%)' }}>
        <div>
          <div className="eyebrow" style={{ color: 'hsl(0 70% 35%)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <AlertCircle size={14} color="hsl(0 75% 45%)" />
            WEATHER TODAY · GPS DETECTION FAILED
          </div>
          <div style={{ marginTop: 12 }}>
            <strong style={{ fontSize: 15, display: 'block', color: 'hsl(0 70% 25%)' }}>
              Unable to detect your current location.
            </strong>
            <p style={{ fontSize: 12, color: 'hsl(0 50% 35%)', margin: '6px 0 12px', lineHeight: 1.4 }}>
              Please enable device GPS/location permission and try again, or select your nearest agricultural market town.
            </p>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="primary-button"
              style={{ fontSize: 13, padding: '8px 14px', flex: 1 }}
              onClick={() => void requestLocation({ forceFresh: true })}
            >
              <RotateCcw size={14} /> Retry Location
            </button>
            <button
              type="button"
              className="ghost-button"
              style={{ fontSize: 13, padding: '8px 12px' }}
              onClick={() => setShowManualPicker(!showManualPicker)}
            >
              Select manually
            </button>
          </div>

          {showManualPicker && (
            <div style={{ marginTop: 8, padding: 8, background: 'hsl(var(--card))', borderRadius: 8, border: '1px solid hsl(var(--border))' }}>
              <select
                className="select-input"
                value=""
                onChange={(e) => {
                  const item = ALL_INDIAN_AGRICULTURAL_DISTRICTS.find(
                    (d) => `${d.state}-${d.district}-${d.placeName}` === e.target.value,
                  );
                  if (item) {
                    selectManualLocation(item);
                    setShowManualPicker(false);
                  }
                }}
                style={{ width: '100%', fontSize: 12 }}
              >
                <option value="">Select agricultural district...</option>
                {ALL_INDIAN_AGRICULTURAL_DISTRICTS.slice(0, 30).map((d) => (
                  <option key={`${d.state}-${d.district}-${d.placeName}`} value={`${d.state}-${d.district}-${d.placeName}`}>
                    {d.placeName} ({d.district}, {d.state})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>
    );
  }

  // 4. Ready State (Location Detected & Weather available)
  const placeTitle = location
    ? [location.placeName, location.district !== location.placeName ? location.district : '', location.state]
        .filter(Boolean)
        .join(', ')
    : 'Detected Location';

  return (
    <section className="card weather-card" style={{ minHeight: 250, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        {/* Card Header & Eyebrow */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
          <div>
            <div className="eyebrow" style={{ color: 'hsl(188 38% 28%)', display: 'flex', alignItems: 'center', gap: 5 }}>
              {location?.source === 'gps' ? (
                <>
                  <Navigation size={12} />
                  WEATHER TODAY · CURRENT LOCATION
                </>
              ) : (
                <>
                  <MapPin size={12} />
                  WEATHER TODAY · MANUAL SELECTION
                </>
              )}
            </div>
            <strong
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 15,
                color: 'hsl(188 45% 18%)',
                marginTop: 2,
                fontWeight: 600,
                wordBreak: 'break-word',
              }}
              title={placeTitle}
            >
              <MapPin size={14} color="hsl(188 50% 30%)" style={{ flexShrink: 0 }} />
              <span>{location?.placeName || 'Current Location'}</span>
              {location?.state && (
                <span style={{ fontSize: 12, fontWeight: 400, opacity: 0.8 }}>
                  ({location.state})
                </span>
              )}
            </strong>
          </div>

          <button
            type="button"
            className="ghost-button"
            style={{
              padding: '3px 8px',
              height: 'auto',
              fontSize: 11,
              borderColor: 'hsl(188 38% 19% / .24)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              flexShrink: 0,
            }}
            onClick={() => void refreshLocation()}
            disabled={weatherLoading || (status as string) === 'requesting' || (status as string) === 'detecting'}
            title="Request fresh GPS coordinates and update weather"
            data-testid="button-refresh-weather-gps"
          >
            <RotateCcw size={12} className={weatherLoading || (status as string) === 'requesting' || (status as string) === 'detecting' ? 'spin' : ''} />
            <span>↻ Refresh</span>
          </button>
        </div>

        {/* Low Accuracy Warning */}
        {accuracyWarning && location?.accuracy && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 8px',
              background: 'hsl(38 90% 50% / .15)',
              borderRadius: 6,
              fontSize: 11,
              color: 'hsl(38 80% 25%)',
              margin: '6px 0',
            }}
          >
            <AlertTriangle size={13} color="hsl(38 90% 45%)" />
            <span>Low GPS accuracy (±{Math.round(location.accuracy)}m)</span>
            <button
              type="button"
              className="ghost-button"
              style={{ fontSize: 10, padding: '1px 5px', height: 'auto', marginLeft: 'auto' }}
              onClick={() => void refreshLocation()}
            >
              Retry
            </button>
          </div>
        )}

        {/* Current Weather Presentation */}
        {weatherLoading && !weather ? (
          <div style={{ margin: '14px 0' }}>
            <div className="skeleton" style={{ width: 80, height: 38, borderRadius: 8 }} />
            <div className="skeleton" style={{ width: '60%', height: 16, marginTop: 6, borderRadius: 4 }} />
          </div>
        ) : weather ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {getWeatherIcon(weather.current.weatherCode, 32)}
                <div>
                  <span style={{ fontSize: 14, fontWeight: 500, color: 'hsl(188 45% 20%)', display: 'block' }}>
                    {weather.current.condition}
                  </span>
                  <span style={{ fontSize: 11, opacity: 0.75 }}>
                    Feels like {Math.round(weather.current.feelsLike)}°C
                  </span>
                </div>
              </div>
              <div className="weather-temp" style={{ margin: 0, fontSize: 36, lineHeight: 1 }}>
                {Math.round(weather.current.temperature)}°C
              </div>
            </div>

            {/* Metrics Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: 6,
                marginTop: 12,
                padding: '8px 10px',
                background: 'hsl(188 40% 92% / .6)',
                borderRadius: 8,
                fontSize: 11,
                textAlign: 'center',
              }}
            >
              <div>
                <span style={{ opacity: 0.75, display: 'block', fontSize: 10 }}>Rain Risk</span>
                <strong style={{ color: 'hsl(188 60% 25%)' }}>{today?.rainProbability ?? 0}%</strong>
              </div>
              <div>
                <span style={{ opacity: 0.75, display: 'block', fontSize: 10 }}>Wind</span>
                <strong style={{ color: 'hsl(188 60% 25%)' }}>{Math.round(weather.current.windSpeed)} km/h</strong>
              </div>
              <div>
                <span style={{ opacity: 0.75, display: 'block', fontSize: 10 }}>Humidity</span>
                <strong style={{ color: 'hsl(188 60% 25%)' }}>{weather.current.humidity}%</strong>
              </div>
            </div>

            {/* Dynamic Agricultural Advisory */}
            <div
              style={{
                fontSize: 11,
                lineHeight: 1.4,
                color: 'hsl(188 45% 22%)',
                marginTop: 8,
                padding: '6px 8px',
                background: 'hsl(188 38% 95% / .8)',
                borderRadius: 6,
                borderLeft: '3px solid hsl(188 48% 40%)',
              }}
            >
              {weather.interpretation}
            </div>
          </>
        ) : weatherError ? (
          <div style={{ margin: '10px 0', fontSize: 12, color: 'hsl(0 60% 40%)' }}>
            <AlertCircle size={14} style={{ display: 'inline', marginRight: 4 }} />
            {weatherError}
          </div>
        ) : null}
      </div>

      {/* Card Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 12, paddingTop: 8, borderTop: '1px solid hsl(188 38% 28% / .18)' }}>
        <span style={{ fontSize: 10, opacity: 0.7, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
          {location?.source === 'gps' ? (
            <>
              <CheckCircle2 size={11} color="hsl(164 50% 36%)" />
              Live GPS Feed
            </>
          ) : (
            'Manual District'
          )}
        </span>
        <Link
          href="/weather"
          className="ghost-button"
          style={{
            padding: '4px 10px',
            fontSize: 12,
            height: 'auto',
            borderColor: 'hsl(188 38% 19% / .24)',
            color: 'hsl(188 48% 20%)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
          data-testid="link-weather-detail"
        >
          Full 6-day forecast <ChevronRight size={14} />
        </Link>
      </div>
    </section>
  );
}
