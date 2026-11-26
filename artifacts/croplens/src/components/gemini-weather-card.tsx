import { useState, useEffect } from 'react';
import {
  Sparkles,
  CloudRain,
  Droplets,
  AlertTriangle,
  Clock,
  Bug,
  RotateCcw,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { useLocationService } from '@/components/location-context';
import { geminiClient, type WeatherAdvisory } from '@/lib/gemini-client';

interface GeminiWeatherCardProps {
  forecast: any;
  crops?: string[];
}

export function GeminiWeatherCard({ forecast, crops = ['Paddy', 'Tomato', 'Pulses'] }: GeminiWeatherCardProps) {
  const { language } = useI18n();
  const { location } = useLocationService();
  const [advisory, setAdvisory] = useState<WeatherAdvisory | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadAdvisory = async (forceRefresh = false) => {
    if (!forecast || !forecast.current) return;

    const locKey = location ? `${location.district || ''}-${location.state || ''}` : 'default';
    const cacheKey = `croplens-weather-intel-${locKey}-${language}`;

    if (!forceRefresh) {
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          setAdvisory(JSON.parse(cached));
          setLoading(false);
          return;
        }
      } catch {
        // Cache miss
      }
    }

    setLoading(true);
    setError('');

    try {
      const result = await geminiClient.getWeatherAdvisory({
        forecast,
        location: location
          ? {
              placeName: location.placeName,
              district: location.district,
              state: location.state,
            }
          : undefined,
        crops,
        language,
      });
      setAdvisory(result);
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify(result));
      } catch {
        // ignore
      }
    } catch (err: any) {
      setError(
        err?.message ||
          'Weather advisory intelligence is temporarily generating. Using standard forecast directives.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdvisory(false);
  }, [forecast?.fetchedAt, location?.placeName, language]);

  if (!forecast) return null;

  return (
    <section className="card card-padding" style={{ marginTop: 14 }}>
      <div className="card-head">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>
              Gemini Agricultural Meteorology
            </span>
            <span className="pill gold" style={{ fontSize: 10, padding: '2px 6px' }}>
              AI Field Advice
            </span>
          </div>
          <h2 className="card-title">Live Operational Directives</h2>
        </div>
        <button
          type="button"
          className="ghost-button"
          onClick={() => loadAdvisory(true)}
          disabled={loading}
          style={{ height: 32, fontSize: 12 }}
          data-testid="button-refresh-gemini-weather"
        >
          <RotateCcw size={13} className={loading ? 'spin' : ''} /> Refresh
        </button>
      </div>

      {loading && !advisory && (
        <div style={{ padding: '16px 0' }}>
          <div className="skeleton" style={{ height: 100, borderRadius: 10 }} />
          <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
            Calculating crop impact based on humidity, temperature & rain outlook…
          </p>
        </div>
      )}

      {error && !advisory && (
        <div className="alert-card" style={{ marginTop: 8 }}>
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      {advisory && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
          {/* Executive Summary */}
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: 'hsl(var(--primary) / 0.1)',
              border: '1px solid hsl(var(--primary) / 0.2)',
              fontSize: 14,
              lineHeight: 1.5,
              fontWeight: 500,
            }}
          >
            {advisory.summary}
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            {/* Irrigation Guidance */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'hsl(195 50% 96% / 0.7)',
                border: '1px solid hsl(195 50% 86%)',
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'hsl(195 65% 30%)', marginBottom: 4 }}>
                <Droplets size={15} /> Irrigation Directive
              </strong>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: 'hsl(195 70% 18%)' }}>
                {advisory.irrigationGuidance}
              </p>
            </div>

            {/* Rain & Harvest Precautions */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'hsl(215 50% 96% / 0.7)',
                border: '1px solid hsl(215 50% 86%)',
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'hsl(215 65% 30%)', marginBottom: 4 }}>
                <CloudRain size={15} /> Rain Precautions
              </strong>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: 'hsl(215 70% 18%)' }}>
                {advisory.rainPrecautions}
              </p>
            </div>

            {/* Pathogen & Pest Risk */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'hsl(38 80% 95% / 0.7)',
                border: '1px solid hsl(38 80% 82%)',
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'hsl(38 80% 28%)', marginBottom: 4 }}>
                <Bug size={15} /> Disease & Pest Forecast
              </strong>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: 'hsl(38 80% 18%)' }}>
                {advisory.pestDiseaseRisk}
              </p>
            </div>

            {/* Field Work Timing */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'hsl(142 40% 95% / 0.7)',
                border: '1px solid hsl(142 40% 82%)',
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'hsl(142 60% 25%)', marginBottom: 4 }}>
                <Clock size={15} /> Optimal Spray & Field Timing
              </strong>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: 'hsl(142 70% 18%)' }}>
                {advisory.fieldWorkTiming}
              </p>
            </div>
          </div>

          {/* Safety Alert */}
          {advisory.safetyAlert && (
            <div
              style={{
                background: 'hsl(0 80% 96%)',
                border: '1px solid hsl(0 80% 88%)',
                borderRadius: 8,
                padding: '8px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertTriangle size={15} color="hsl(0 75% 42%)" />
              <span style={{ fontSize: 12, color: 'hsl(0 75% 25%)' }}>
                <strong>Field Warning:</strong> {advisory.safetyAlert}
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
