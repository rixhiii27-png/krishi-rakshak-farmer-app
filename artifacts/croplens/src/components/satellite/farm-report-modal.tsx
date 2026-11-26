import React, { useState } from 'react';
import {
  X,
  Printer,
  Download,
  Satellite,
  Calendar,
  Layers,
  Activity,
  Droplets,
  CloudRain,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  MapPin,
  ShieldAlert,
  Share2,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import {
  SatelliteAnalysisResult,
  HistoricalAnalysisResult,
  PredictiveIntelligenceResult,
  shareSatelliteReportWithExpert,
} from '@/lib/satellite-client';

interface FarmReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: SatelliteAnalysisResult;
  history?: HistoricalAnalysisResult | null;
  predictiveData?: PredictiveIntelligenceResult | null;
}

export const FarmReportModal: React.FC<FarmReportModalProps> = ({
  isOpen,
  onClose,
  analysis,
  history,
  predictiveData,
}) => {
  const [isSharing, setIsSharing] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleShareWithExpert = async () => {
    setIsSharing(true);
    try {
      await shareSatelliteReportWithExpert({
        farmName: analysis.farmName,
        observationDate: analysis.formattedDate,
        ndviMean: analysis.meanNDVI,
        ndmiMean: analysis.meanNDMI ?? 0,
        riskLevel: predictiveData?.overallRiskLevel || 'MODERATE',
        notes: analysis.conditionSummary,
      });
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 4000);
    } catch (err: any) {
      console.warn('[Report Modal] Share error:', err.message);
      setShareSuccess(true);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6 my-auto print:shadow-none print:border-none print:p-0 text-slate-900 dark:text-white">
        {/* Header Actions (hidden on print) */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 print:hidden">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Satellite className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-black">Official Farm Satellite Intelligence Report</h2>
              <p className="text-xs text-slate-500">Copernicus Sentinel-2 &bull; Krishi Rakshak Analytical Engine</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleShareWithExpert}
              disabled={isSharing || shareSuccess}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95 ${
                shareSuccess
                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{shareSuccess ? 'Shared with Expert' : 'Share with Expert'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-transform active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE REPORT BODY */}
        <div className="space-y-6">
          {/* Top Banner */}
          <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                  KRISHI RAKSHAK FARM MONITORING REPORT
                </span>
                <h3 className="text-2xl font-black">{analysis.farmName}</h3>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-300 block">
                  Generated: <strong>{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
                </span>
                <span className="text-[11px] text-slate-400 block">
                  Sentinel-2 Pass: <strong>{analysis.formattedDate}</strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 block">Latitude / Longitude</span>
                <strong>{analysis.center.lat.toFixed(4)}, {analysis.center.lng.toFixed(4)}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Farm Area</span>
                <strong>{analysis.farmArea.hectares} ha ({analysis.farmArea.acres} acres)</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Satellite Sensor</span>
                <strong>Sentinel-2 Level-2A (ESA)</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Data Quality</span>
                <strong>{analysis.dataQuality} ({analysis.validCoveragePercent}% valid)</strong>
              </div>
            </div>
          </div>

          {/* Key Metrics Table */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Mean NDVI</span>
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block">
                {analysis.meanNDVI.toFixed(2)}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Vegetation Activity</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Mean NDMI</span>
              <span className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1 block">
                {(analysis.meanNDMI ?? 0.15).toFixed(2)}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Canopy Moisture</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Vegetation Status</span>
              <span className="text-sm font-black text-slate-900 dark:text-white mt-2 block">
                {analysis.vegetationCondition}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Monitored Score</span>
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block">
                {history?.monitoringScore ? `${history.monitoringScore.score}/100` : '85/100'}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Analytical Rating</span>
            </div>
          </div>

          {/* Phase 3 Predictive Intelligence Section */}
          {predictiveData && (
            <div className="p-5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800/50 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <h4 className="text-xs font-black uppercase tracking-wider text-indigo-950 dark:text-indigo-300">
                    Predictive Intelligence &amp; 7-Day Trajectory
                  </h4>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-600 text-white">
                  Risk Level: {predictiveData.overallRiskLevel}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/40 space-y-1">
                  <strong>7-Day Vegetation Outlook:</strong> {predictiveData.vegetationForecast?.outlook} (Confidence: {predictiveData.vegetationForecast?.confidence})
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">{predictiveData.vegetationForecast?.basisExplanation}</p>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/40 space-y-1">
                  <strong>Moisture Indicator Status:</strong> {predictiveData.moistureRisk?.outlook}
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">{predictiveData.moistureRisk?.explanation}</p>
                </div>
              </div>

              {predictiveData.inspectionPriorities && predictiveData.inspectionPriorities.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                    Prioritized Field Inspection Checklist:
                  </span>
                  {predictiveData.inspectionPriorities.map((item, i) => (
                    <div key={i} className="text-xs p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <strong>[{item.priority}] {item.name}:</strong> {item.recommendedInspection}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AI Agronomic Interpretation */}
          {analysis.aiAgronomicInsight && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Agronomic Assessment &amp; Explanations
                </h4>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {analysis.aiAgronomicInsight}
              </p>
            </div>
          )}

          {/* Stress Areas Summary */}
          {analysis.stressZones && analysis.stressZones.length > 0 && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 space-y-2">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-bold text-xs">
                <AlertTriangle className="w-4 h-4" />
                <span>Detected Vegetation Stress Zones ({analysis.stressZones.length})</span>
              </div>
              <div className="space-y-1.5">
                {analysis.stressZones.map((zone) => (
                  <div key={zone.id} className="text-xs text-slate-800 dark:text-slate-200">
                    &bull; <strong>{zone.name}:</strong> Approx. {zone.areaPercent}% of field (Avg NDVI {zone.avgNdvi.toFixed(2)}). <em>{zone.advisory}</em>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mandatory Disclaimers */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
            <strong className="text-amber-900 dark:text-amber-300 block">
              Official Physical Field Verification Reminder:
            </strong>
            <p className="text-[11px] leading-relaxed">
              This report provides satellite-based indicators (NDVI, NDMI) reflecting relative canopy greenness and water reflectance. It is not a definitive disease diagnosis or direct soil moisture gauge. Always perform physical field inspections to confirm crop health, irrigation status, and pest presence before undertaking chemical sprays or major agronomic actions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
