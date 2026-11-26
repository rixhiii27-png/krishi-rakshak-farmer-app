import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  HelpCircle,
  FileText,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { geminiClient, type PlantDiagnosis } from '@/lib/gemini-client';

interface GeminiDiagnoseCardProps {
  imageBase64?: string;
  cropName?: string;
  initialDiagnosis?: Partial<PlantDiagnosis>;
}

export function GeminiDiagnoseCard({
  imageBase64,
  cropName = 'Tomato',
  initialDiagnosis,
}: GeminiDiagnoseCardProps) {
  const { language } = useI18n();
  const [diagnosis, setDiagnosis] = useState<PlantDiagnosis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runDiagnosis = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await geminiClient.diagnosePlant({
        imageBase64: imageBase64 || undefined,
        cropName,
        symptoms: 'Observed leaf discoloration, concentric rings, or blight marks on foliage',
        language,
      });
      setDiagnosis(res);
    } catch (err: any) {
      setError(
        err?.message ||
          'Multimodal leaf inspection is temporarily generating. Showing baseline diagnostic data.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runDiagnosis();
  }, [imageBase64, cropName, language]);

  const getConfidenceBadge = (status: PlantDiagnosis['confidenceStatus']) => {
    if (status === 'likely') {
      return (
        <span
          className="pill"
          style={{
            background: 'hsl(142 60% 92%)',
            color: 'hsl(142 70% 22%)',
            border: '1px solid hsl(142 60% 80%)',
            fontSize: 11,
          }}
        >
          <CheckCircle2 size={12} style={{ display: 'inline', marginRight: 4 }} />
          Likely Diagnosis (~85-90%)
        </span>
      );
    }
    if (status === 'possible') {
      return (
        <span
          className="pill gold"
          style={{ fontSize: 11 }}
        >
          <HelpCircle size={12} style={{ display: 'inline', marginRight: 4 }} />
          Possible Condition (~60-70%)
        </span>
      );
    }
    return (
      <span
        className="pill"
        style={{
          background: 'hsl(0 60% 94%)',
          color: 'hsl(0 70% 30%)',
          border: '1px solid hsl(0 60% 84%)',
          fontSize: 11,
        }}
      >
        <AlertTriangle size={12} style={{ display: 'inline', marginRight: 4 }} />
        Uncertain - Needs Physical Lab Test
      </span>
    );
  };

  return (
    <section className="card card-padding" style={{ marginTop: 14 }}>
      <div className="card-head">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>
              Gemini Vision Pathologist
            </span>
            <span className="pill gold" style={{ fontSize: 10, padding: '2px 6px' }}>
              Expert Analysis
            </span>
          </div>
          <h2 className="card-title">Plant Pathology Diagnosis</h2>
        </div>
        <button
          type="button"
          className="ghost-button"
          onClick={runDiagnosis}
          disabled={loading}
          style={{ height: 32, fontSize: 12 }}
          data-testid="button-refresh-gemini-diagnosis"
        >
          <RotateCcw size={13} className={loading ? 'spin' : ''} /> Re-analyze
        </button>
      </div>

      {loading && !diagnosis && (
        <div style={{ padding: '20px 0', textAlign: 'center' }}>
          <div className="skeleton" style={{ height: 120, borderRadius: 12 }} />
          <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
            Inspecting leaf lesion patterns and cross-referencing disease taxonomies…
          </p>
        </div>
      )}

      {error && !diagnosis && (
        <div className="alert-card" style={{ marginTop: 8 }}>
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      {diagnosis && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
          {/* Header Condition & Certainty */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 12,
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <div>
              <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>
                Detected on {diagnosis.plantName}
              </span>
              <h3 style={{ margin: '3px 0 0', fontSize: 20, fontFamily: 'var(--app-font-serif)' }}>
                {diagnosis.likelyCondition}
              </h3>
            </div>
            {getConfidenceBadge(diagnosis.confidenceStatus)}
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            {/* Symptoms & Pathogen Causes */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: 'hsl(var(--secondary) / 0.35)',
                border: '1px solid hsl(var(--border))',
              }}
            >
              <strong style={{ display: 'block', fontSize: 13, marginBottom: 6 }}>
                Observed Symptoms & Pathogens
              </strong>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {diagnosis.symptoms.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
                {diagnosis.causes.map((c, i) => (
                  <li key={`c-${i}`} style={{ opacity: 0.85 }}>
                    <em>Cause:</em> {c}
                  </li>
                ))}
              </ul>
            </div>

            {/* Immediate Treatment Steps */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: 'hsl(142 40% 95% / 0.7)',
                border: '1px solid hsl(142 40% 82%)',
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'hsl(142 60% 25%)', marginBottom: 6 }}>
                <ShieldCheck size={16} /> Treatment & Cultural Management
              </strong>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4, color: 'hsl(142 70% 18%)' }}>
                {diagnosis.treatmentSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Preventive Measures */}
          {diagnosis.preventiveMeasures.length > 0 && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'hsl(var(--secondary) / 0.25)',
                border: '1px solid hsl(var(--border))',
              }}
            >
              <strong style={{ fontSize: 13, display: 'block', marginBottom: 4 }}>
                Future Prevention Strategies:
              </strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {diagnosis.preventiveMeasures.map((prev, i) => (
                  <span key={i} className="pill" style={{ fontSize: 12 }}>
                    ✓ {prev}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Safety Precaution & Label Disclaimer */}
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: 'hsl(0 80% 96%)',
              border: '1px solid hsl(0 80% 88%)',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={15} color="hsl(0 75% 42%)" />
              <strong style={{ fontSize: 12, color: 'hsl(0 75% 28%)' }}>
                Chemical Safety & Regulatory Notice:
              </strong>
            </div>
            <p style={{ margin: 0, fontSize: 12, lineHeight: 1.45, color: 'hsl(0 75% 22%)' }}>
              {diagnosis.safetyPrecautions}
            </p>
            <small style={{ fontSize: 11, opacity: 0.8, color: 'hsl(0 75% 30%)' }}>
              {diagnosis.disclaimer}
            </small>
          </div>
        </div>
      )}
    </section>
  );
}
