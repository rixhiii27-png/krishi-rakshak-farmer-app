import { useState, useEffect } from 'react';
import {
  Sparkles,
  TrendingUp,
  Scale,
  PackageCheck,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { useLocationService } from '@/components/location-context';
import { geminiClient, type MarketSellingAdvice } from '@/lib/gemini-client';

interface GeminiMarketCardProps {
  cropName: string;
  prices?: any[];
}

export function GeminiMarketCard({ cropName, prices = [] }: GeminiMarketCardProps) {
  const { language } = useI18n();
  const { location } = useLocationService();
  const [advice, setAdvice] = useState<MarketSellingAdvice | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadAdvice = async (forceRefresh = false) => {
    if (!cropName) return;

    const locationStr = location
      ? [location.district, location.state].filter(Boolean).join(', ')
      : undefined;

    const cacheKey = `croplens-market-intel-${cropName.toLowerCase().trim()}-${language}-${locationStr || 'default'}`;

    if (!forceRefresh) {
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          setAdvice(JSON.parse(cached));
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
      const res = await geminiClient.getMarketAdvice({
        cropName,
        prices,
        location: locationStr,
        language,
      });
      setAdvice(res);
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify(res));
      } catch {
        // ignore storage quota
      }
    } catch (err: any) {
      setError(
        err?.message ||
          'Market selling intelligence is currently generating. Using standard mandi guidance.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdvice(false);
  }, [cropName, language, location?.state, location?.district]);

  return (
    <section className="card card-padding" style={{ marginTop: 14 }}>
      <div className="card-head">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>
              Gemini Market Intelligence
            </span>
            <span className="pill gold" style={{ fontSize: 10, padding: '2px 6px' }}>
              Selling Strategy
            </span>
          </div>
          <h2 className="card-title">Selling & Post-Harvest Advisory: {cropName}</h2>
        </div>
        <button
          type="button"
          className="ghost-button"
          onClick={() => loadAdvice(true)}
          disabled={loading}
          style={{ height: 32, fontSize: 12 }}
          data-testid="button-refresh-gemini-market"
        >
          <RotateCcw size={13} className={loading ? 'spin' : ''} /> Refresh
        </button>
      </div>

      {loading && !advice && (
        <div style={{ padding: '16px 0' }}>
          <div className="skeleton" style={{ height: 90, borderRadius: 10 }} />
          <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
            Analyzing price spread and post-harvest economics for {cropName}…
          </p>
        </div>
      )}

      {error && !advice && (
        <div className="alert-card" style={{ marginTop: 8 }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {advice && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
          <div className="grid-2" style={{ gap: 10 }}>
            {/* Price Trend Insight */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: 'hsl(var(--secondary) / 0.35)',
                border: '1px solid hsl(var(--border))',
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, marginBottom: 4 }}>
                <TrendingUp size={15} color="hsl(var(--primary))" /> Price Spread & Trend
              </strong>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, opacity: 0.9 }}>
                {advice.priceTrendInsight}
              </p>
            </div>

            {/* Recommended Selling Strategy */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: 'hsl(142 40% 95% / 0.7)',
                border: '1px solid hsl(142 40% 82%)',
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'hsl(142 60% 25%)', marginBottom: 4 }}>
                <Scale size={15} /> Selling Strategy
              </strong>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: 'hsl(142 70% 18%)' }}>
                {advice.sellingStrategy}
              </p>
            </div>
          </div>

          {/* Post-Harvest Handling */}
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
            }}
          >
            <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, marginBottom: 4 }}>
              <PackageCheck size={15} color="hsl(var(--primary))" /> Post-Harvest Value Preservation:
            </strong>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, opacity: 0.88 }}>
              {advice.postHarvestCare}
            </p>
          </div>

          {/* Negotiation Tips */}
          {advice.negotiationTips.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {advice.negotiationTips.map((tip, i) => (
                <span key={i} className="pill" style={{ fontSize: 12 }}>
                  💡 {tip}
                </span>
              ))}
            </div>
          )}

          <small className="muted" style={{ fontSize: 11, fontStyle: 'italic' }}>
            {advice.disclaimer}
          </small>
        </div>
      )}
    </section>
  );
}
