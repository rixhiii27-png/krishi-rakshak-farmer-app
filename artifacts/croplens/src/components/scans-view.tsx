import { useState, useEffect } from 'react';
import {
  ScanLine,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Leaf,
  Filter,
  Camera,
} from 'lucide-react';
import { offlineStore, type SavedScanResult, type UserFeedback } from '@/lib/offline-store';
import { searchPlantDatabase } from '@/lib/plant-search';
import { Link } from 'wouter';

interface ScansViewProps {
  onSelectScan?: (scan: SavedScanResult) => void;
  onNavigateToCrop?: (cropId: string) => void;
}

export function ScansView({ onSelectScan, onNavigateToCrop }: ScansViewProps) {
  const [scans, setScans] = useState<SavedScanResult[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFeedback, setFilterFeedback] = useState<'all' | 'correct' | 'incorrect' | 'unreviewed'>('all');
  const [activeScanModal, setActiveScanModal] = useState<SavedScanResult | null>(null);
  const [correctionText, setCorrectionText] = useState('');

  const loadScans = () => {
    const list = offlineStore.getScanResults();
    setScans(list);
  };

  useEffect(() => {
    loadScans();
  }, []);

  const handleFeedback = (scan: SavedScanResult, isCorrect: boolean, correction?: string) => {
    const feedback: UserFeedback = {
      scanId: scan.id,
      predictedPlant: scan.title,
      predictedScientificName: scan.scientificName,
      isCorrect,
      userCorrection: correction,
      timestamp: Date.now(),
    };
    offlineStore.recordUserFeedback(feedback);
    loadScans();
    if (activeScanModal?.id === scan.id) {
      setActiveScanModal(null);
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    offlineStore.deleteScanResult(id);
    loadScans();
    if (activeScanModal?.id === id) {
      setActiveScanModal(null);
    }
  };

  const handleClearAll = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
        if (!window.confirm('Clear all stored diagnostic scan records from this device?')) {
          return;
        }
      }
    } catch {
      // In restricted iframe environments where confirm is blocked
    }
    offlineStore.clearAllScans();
    setScans([]);
  };

  const filteredScans = scans.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      s.title.toLowerCase().includes(q) ||
      (s.scientificName && s.scientificName.toLowerCase().includes(q)) ||
      (s.conditionName && s.conditionName.toLowerCase().includes(q));

    const matchesFeedback =
      filterFeedback === 'all' ||
      (filterFeedback === 'correct' && s.feedback === 'correct') ||
      (filterFeedback === 'incorrect' && s.feedback === 'incorrect') ||
      (filterFeedback === 'unreviewed' && !s.feedback);

    return matchesSearch && matchesFeedback;
  });

  const formatRelativeTime = (timestamp: number) => {
    const diffSec = Math.floor((Date.now() - timestamp) / 1000);
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)} min ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} hours ago`;
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Banner & Offline Status */}
      <div
        className="card card-padding"
        style={{
          background: 'linear-gradient(135deg, hsl(var(--primary) / 0.08), hsl(var(--card)))',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="pill gold" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={13} />
              Offline Database
            </span>
            <span style={{ fontSize: 12, opacity: 0.75 }}>
              {scans.length} diagnostic scan{scans.length === 1 ? '' : 's'} stored locally
            </span>
          </div>
          <h2 style={{ fontSize: 20, margin: '6px 0 2px', fontFamily: 'var(--app-font-serif)' }}>
            Diagnostic Scans Archive
          </h2>
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>
            Instant offline access to past plant diagnoses, disease alerts, and scientific management records.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Link href="/scan" className="primary-button" style={{ fontSize: 13, height: 38 }} data-testid="button-new-scan-from-archive">
            <Camera size={15} />
            New Field Scan
          </Link>
          {scans.length > 0 && (
            <button
              className="ghost-button"
              onClick={handleClearAll}
              style={{ fontSize: 12, height: 38, color: 'hsl(var(--destructive))' }}
              title="Clear device scan history"
              data-testid="button-clear-all-scans"
            >
              <Trash2 size={15} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="filter-row" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}
          />
          <input
            type="text"
            className="text-input"
            style={{ paddingLeft: 36, height: 38, fontSize: 13 }}
            placeholder="Search scans by plant, scientific name, or disease..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-scans"
          />
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {(['all', 'correct', 'incorrect', 'unreviewed'] as const).map((mode) => (
            <button
              key={mode}
              className={`filter-chip ${filterFeedback === mode ? 'active' : ''}`}
              onClick={() => setFilterFeedback(mode)}
              style={{ fontSize: 12, textTransform: 'capitalize' }}
              data-testid={`filter-scan-${mode}`}
            >
              {mode === 'all' ? 'All Scans' : mode === 'unreviewed' ? 'Pending Review' : mode}
            </button>
          ))}
        </div>
      </div>

      {/* Scans Grid */}
      {filteredScans.length === 0 ? (
        <div className="card card-padding empty-state" style={{ padding: '40px 20px', textAlign: 'center' }}>
          <ScanLine size={36} color="hsl(var(--muted-foreground))" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: 16, margin: '0 0 4px', fontFamily: 'var(--app-font-serif)' }}>
            No past scans found
          </h3>
          <p className="muted" style={{ fontSize: 13, margin: '0 0 16px' }}>
            {searchQuery
              ? `No saved diagnosis matches "${searchQuery}". Try searching by crop name or disease.`
              : 'Scan crops with Crop Lens to build your local diagnostic history.'}
          </p>
          <Link href="/scan" className="primary-button" style={{ display: 'inline-flex', margin: '0 auto' }}>
            <Camera size={15} />
            Start First Scan
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 14,
          }}
        >
          {filteredScans.map((scan) => {
            const plantKnowledge = searchPlantDatabase(scan.title || scan.scientificName || '', { maxResults: 1 }).bestMatch?.plant;
            const targetCropId = plantKnowledge?.id || 'mango';

            return (
              <article
                key={scan.id}
                className="card card-padding"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  cursor: 'pointer',
                  border: '1px solid hsl(var(--border))',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                }}
                onClick={() => {
                  setActiveScanModal(scan);
                  if (onSelectScan) onSelectScan(scan);
                }}
                data-testid={`card-saved-scan-${scan.id}`}
              >
                {/* Header: Title, Timestamp, & Delete */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 8,
                        background: 'hsl(var(--primary) / 0.12)',
                        color: 'hsl(var(--primary))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Leaf size={20} />
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: 16, fontFamily: 'var(--app-font-serif)', lineHeight: 1.2 }}>
                        {scan.title}
                      </h4>
                      {scan.scientificName && (
                        <span style={{ fontSize: 12, fontStyle: 'italic', opacity: 0.75 }}>
                          {scan.scientificName}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    className="ghost-button"
                    style={{ padding: 4, height: 28, width: 28, minHeight: 28, opacity: 0.6 }}
                    onClick={(e) => handleDelete(scan.id, e)}
                    title="Delete this scan"
                    data-testid={`button-delete-scan-${scan.id}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {/* Condition / Disease Diagnosis */}
                {scan.conditionName && (
                  <div
                    style={{
                      background: 'hsl(var(--muted) / 0.6)',
                      padding: '8px 10px',
                      borderRadius: 6,
                      fontSize: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                    }}
                  >
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--primary))' }}>
                      DIAGNOSIS
                    </span>
                    <strong style={{ fontSize: 13 }}>{scan.conditionName}</strong>
                  </div>
                )}

                {/* Badges & Meta */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, flexWrap: 'wrap', gap: 6 }}>
                  <span className="pill gold" style={{ fontSize: 10, padding: '2px 6px' }}>
                    Confidence: {scan.confidence}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, opacity: 0.7 }}>
                    <Clock size={12} />
                    {formatRelativeTime(scan.savedAt)}
                  </span>
                </div>

                {/* Feedback status & actions */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid hsl(var(--border))',
                    paddingTop: 8,
                    marginTop: 4,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                    {scan.feedback === 'correct' ? (
                      <span style={{ color: 'hsl(142 71% 35%)', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 500 }}>
                        <CheckCircle2 size={14} /> Confirmed
                      </span>
                    ) : scan.feedback === 'incorrect' ? (
                      <span style={{ color: 'hsl(var(--destructive))', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 500 }}>
                        <XCircle size={14} /> Flagged: {scan.userCorrection || 'Incorrect'}
                      </span>
                    ) : (
                      <span style={{ opacity: 0.6, fontSize: 11 }}>Feedback unconfirmed</span>
                    )}
                  </div>

                  <Link
                    href={`/crop-info`}
                    onClick={(e) => {
                      e.stopPropagation();
                      try {
                        sessionStorage.setItem('croplens-target-crop-id', targetCropId);
                      } catch {}
                    }}
                    className="ghost-button"
                    style={{ fontSize: 11, height: 28, padding: '0 8px', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    data-testid={`link-crop-guide-${scan.id}`}
                  >
                    View Guide <ExternalLink size={12} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal / Detail View for Active Scan */}
      {activeScanModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 100,
          }}
          onClick={() => setActiveScanModal(null)}
        >
          <div
            className="card card-padding"
            style={{
              maxWidth: 520,
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              background: 'hsl(var(--card))',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>
                  Stored Diagnostic Record
                </span>
                <h3 style={{ margin: '4px 0 0', fontSize: 20, fontFamily: 'var(--app-font-serif)' }}>
                  {activeScanModal.title}
                </h3>
                {activeScanModal.scientificName && (
                  <p style={{ margin: 0, fontStyle: 'italic', fontSize: 13, opacity: 0.8 }}>
                    {activeScanModal.scientificName}
                  </p>
                )}
              </div>
              <button
                className="icon-button"
                onClick={() => setActiveScanModal(null)}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <span className="pill gold">Confidence: {activeScanModal.confidence}</span>
              <span className="pill" style={{ background: 'hsl(var(--muted))' }}>
                Saved {formatRelativeTime(activeScanModal.savedAt)}
              </span>
            </div>

            {activeScanModal.conditionName && (
              <div style={{ background: 'hsl(var(--muted) / 0.4)', padding: 12, borderRadius: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--primary))' }}>
                  DETECTED CONDITION
                </span>
                <h4 style={{ margin: '4px 0 6px', fontSize: 15 }}>{activeScanModal.conditionName}</h4>
                {activeScanModal.symptoms && activeScanModal.symptoms.length > 0 && (
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, lineHeight: 1.5 }}>
                    {activeScanModal.symptoms.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeScanModal.immediateAction && activeScanModal.immediateAction.length > 0 && (
              <div>
                <strong style={{ fontSize: 13, display: 'block', marginBottom: 4 }}>
                  Recommended Action:
                </strong>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, lineHeight: 1.5 }}>
                  {activeScanModal.immediateAction.map((a, idx) => (
                    <li key={idx}>{a}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Farmer Verification & Feedback */}
            <div style={{ borderTop: '1px solid hsl(var(--border))', paddingTop: 12 }}>
              <span style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>
                Is this diagnostic identification accurate?
              </span>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <button
                  className={`ghost-button ${activeScanModal.feedback === 'correct' ? 'pill gold' : ''}`}
                  style={{ flex: 1, fontSize: 12, height: 34 }}
                  onClick={() => handleFeedback(activeScanModal, true)}
                  data-testid="button-feedback-modal-correct"
                >
                  <CheckCircle2 size={14} color="hsl(142 71% 35%)" />
                  Accurate Identification
                </button>
                <button
                  className={`ghost-button ${activeScanModal.feedback === 'incorrect' ? 'pill' : ''}`}
                  style={{ flex: 1, fontSize: 12, height: 34, borderColor: activeScanModal.feedback === 'incorrect' ? 'hsl(var(--destructive))' : undefined }}
                  onClick={() => {
                    const correction = prompt('Enter the actual plant or condition name:', activeScanModal.userCorrection || '');
                    if (correction !== null) {
                      handleFeedback(activeScanModal, false, correction);
                    }
                  }}
                  data-testid="button-feedback-modal-incorrect"
                >
                  <XCircle size={14} color="hsl(var(--destructive))" />
                  Incorrect / Correct
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <button
                className="secondary-button"
                onClick={() => setActiveScanModal(null)}
                style={{ fontSize: 12, height: 34 }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
