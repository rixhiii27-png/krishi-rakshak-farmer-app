import React, { useState } from 'react';
import {
  Droplets,
  TrendingUp,
  TrendingDown,
  Minus,
  Info,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { HistoricalObservation } from '@/lib/satellite-client';

interface FarmMoistureTabProps {
  currentNdmi?: number;
  moistureCondition?: 'Lower moisture indicator' | 'Moderate moisture indicator' | 'Higher moisture indicator';
  moistureTrend?: 'Moisture Improving' | 'Moisture Stable' | 'Moisture Declining' | 'Insufficient Data';
  observations: HistoricalObservation[];
  selectedPeriod: number;
  onPeriodChange: (days: number) => void;
  onToggleMoistureLayer?: () => void;
  isMoistureLayerActive?: boolean;
}

export const FarmMoistureTab: React.FC<FarmMoistureTabProps> = ({
  currentNdmi = 0.15,
  moistureCondition = 'Moderate moisture indicator',
  moistureTrend = 'Moisture Stable',
  observations,
  selectedPeriod,
  onPeriodChange,
  onToggleMoistureLayer,
  isMoistureLayerActive = false,
}) => {
  const [selectedObs, setSelectedObs] = useState<HistoricalObservation | null>(null);

  const getMoistureBadge = (cond: string) => {
    switch (cond) {
      case 'Higher moisture indicator':
        return {
          badge: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
          desc: 'Indicates high canopy water content / dense irrigated green foliage.',
        };
      case 'Lower moisture indicator':
        return {
          badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
          desc: 'Indicates lower canopy moisture; may signal water stress, dry soil surface, or senescing crop.',
        };
      case 'Moderate moisture indicator':
      default:
        return {
          badge: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
          desc: 'Balanced canopy hydration consistent with active vegetation growth.',
        };
    }
  };

  const getTrendBadge = (trend: string) => {
    switch (trend) {
      case 'Moisture Improving':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-blue-500/15 text-blue-800 dark:text-blue-300 border border-blue-500/30">
            <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
            <span>Moisture Signal Improving</span>
          </span>
        );
      case 'Moisture Declining':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
            <TrendingDown className="w-3.5 h-3.5 text-amber-600" />
            <span>Moisture Signal Declining</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-slate-500/15 text-slate-800 dark:text-slate-300 border border-slate-500/30">
            <Minus className="w-3.5 h-3.5 text-slate-500" />
            <span>Moisture Signal Stable</span>
          </span>
        );
    }
  };

  const activeBadgeInfo = getMoistureBadge(moistureCondition);

  return (
    <div className="space-y-6">
      {/* 1. MOISTURE INTELLIGENCE HERO BANNER */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5" />
                <span>NDMI &bull; CANOPY MOISTURE INTELLIGENCE</span>
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              Normalized Difference Moisture Index
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Derived from Sentinel-2 Near-Infrared (B08) and Shortwave-Infrared (B11) reflectance to estimate crop canopy moisture levels.
            </p>
          </div>

          <div className="flex flex-col sm:items-end">
            <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">
              Current Moisture Status
            </span>
            <div className={`mt-0.5 px-3 py-1.5 rounded-2xl border text-sm font-black flex items-center gap-1.5 ${activeBadgeInfo.badge}`}>
              <Droplets className="w-4 h-4" />
              <span>{moistureCondition}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SCIENTIFIC SAFETY NOTICE (MANDATORY GUARDRAIL) */}
      <div className="p-4 rounded-3xl bg-blue-500/10 border-2 border-blue-500/20 text-slate-900 dark:text-slate-100 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed">
          <strong className="text-blue-900 dark:text-blue-300 block mb-0.5">
            Agricultural Safety Notice:
          </strong>
          NDMI is a vegetation/canopy moisture-related indicator derived from satellite reflectance. It is not a direct soil-moisture measurement. Moisture signals should always be confirmed by direct field inspection before making irrigation decisions.
        </div>
      </div>

      {/* 3. CORE METRICS & BAND COMBINATION */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Metric 1: Mean NDMI */}
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
            Average NDMI
          </div>
          <div className="mt-2">
            <div className="text-3xl font-black text-blue-600 dark:text-blue-400">
              {currentNdmi >= 0 ? `+${currentNdmi.toFixed(2)}` : currentNdmi.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
              Normal range: -0.20 to +0.40
            </div>
          </div>
        </div>

        {/* Metric 2: Trend */}
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
            Moisture Trend
          </div>
          <div className="mt-2">
            <div>{getTrendBadge(moistureTrend)}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">
              Evaluated over monitored satellite passes
            </div>
          </div>
        </div>

        {/* Metric 3: Band Configuration */}
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
            Spectral Band Formula
          </div>
          <div className="mt-2">
            <div className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
              (B08 NIR - B11 SWIR) / (B08 + B11)
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1">
              Copernicus Sentinel-2 BOA Surface Reflectance
            </div>
          </div>
        </div>
      </div>

      {/* 4. MOISTURE HISTORY GRAPH */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Moisture History
            </span>
            <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
              NDMI Canopy Moisture Changes Over Time
            </h4>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl">
            {[
              { label: '30D', days: 30 },
              { label: '60D', days: 60 },
              { label: '90D', days: 90 },
              { label: '6M', days: 180 },
              { label: '1Y', days: 365 },
            ].map((p) => (
              <button
                key={p.days}
                type="button"
                onClick={() => onPeriodChange(p.days)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  selectedPeriod === p.days
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Moisture Chart */}
        {observations.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 text-xs">
            Moisture analysis is unavailable for this observation period.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="h-44 sm:h-52 w-full flex items-end justify-between gap-2 border-b border-l border-slate-200 dark:border-slate-700 px-3 pb-2 relative">
              {observations.map((obs, idx) => {
                const normalizedNdmi = Math.max(10, Math.min(100, Math.round(((obs.meanNDMI + 0.2) / 0.6) * 100)));
                const isSelected = selectedObs?.id === obs.id;

                return (
                  <div
                    key={obs.id || idx}
                    className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer"
                    onClick={() => setSelectedObs(obs)}
                  >
                    <div
                      style={{ height: `${normalizedNdmi}%` }}
                      className={`w-full max-w-[28px] rounded-t-lg transition-all duration-300 flex items-center justify-center py-1 ${
                        isSelected
                          ? 'bg-gradient-to-t from-blue-600 to-cyan-400 ring-2 ring-blue-400 shadow-md scale-105'
                          : obs.meanNDMI >= 0.2
                          ? 'bg-blue-500 hover:bg-blue-400'
                          : obs.meanNDMI >= 0.05
                          ? 'bg-teal-500 hover:bg-teal-400'
                          : 'bg-amber-500 hover:bg-amber-400'
                      }`}
                    >
                      <span className="text-[9px] font-black text-white px-0.5">
                        {obs.meanNDMI.toFixed(2)}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-2 truncate max-w-[50px] text-center">
                      {obs.formattedDate.split(',')[0]}
                    </span>
                  </div>
                );
              })}
            </div>

            {selectedObs && (
              <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-blue-900 dark:text-blue-300">
                    Observation: {selectedObs.formattedDate}
                  </span>
                  <div className="text-slate-700 dark:text-slate-300 mt-0.5">
                    Mean NDMI: <strong>{selectedObs.meanNDMI.toFixed(2)}</strong> &bull; Condition: <strong>{selectedObs.moistureCondition}</strong>
                  </div>
                </div>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  Valid Coverage: {selectedObs.validCoveragePercent}%
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
