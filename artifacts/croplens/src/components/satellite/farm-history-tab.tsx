import React, { useState } from 'react';
import {
  History,
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  Layers,
  ArrowRight,
  Info,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Sliders,
  ChevronRight,
  Eye,
  RefreshCw,
} from 'lucide-react';
import {
  HistoricalObservation,
  ObservationComparison,
  SpatialChangeZone,
} from '@/lib/satellite-client';

interface FarmHistoryTabProps {
  observations: HistoricalObservation[];
  comparison: ObservationComparison | null;
  vegetationTrend: 'Improving' | 'Stable' | 'Declining' | 'Insufficient Data';
  selectedPeriod: number;
  onPeriodChange: (days: number) => void;
  onSelectObservation?: (obs: HistoricalObservation) => void;
  onSelectChangeZone?: (zone: SpatialChangeZone) => void;
  isLoading?: boolean;
}

export const FarmHistoryTab: React.FC<FarmHistoryTabProps> = ({
  observations,
  comparison,
  vegetationTrend,
  selectedPeriod,
  onPeriodChange,
  onSelectObservation,
  onSelectChangeZone,
  isLoading,
}) => {
  const [selectedObsAId, setSelectedObsAId] = useState<string>(() => {
    return observations[observations.length - 1]?.id || '';
  });
  const [selectedObsBId, setSelectedObsBId] = useState<string>(() => {
    return observations[0]?.id || '';
  });
  const [activePoint, setActivePoint] = useState<HistoricalObservation | null>(null);

  const usableObs = observations.filter((o) => o.dataQuality !== 'UNAVAILABLE');

  const getTrendBadge = (trend: string) => {
    switch (trend) {
      case 'Improving':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>Vegetation Activity Improving</span>
          </span>
        );
      case 'Declining':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
            <TrendingDown className="w-3.5 h-3.5 text-amber-600" />
            <span>Vegetation Activity Declining</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-slate-500/15 text-slate-800 dark:text-slate-300 border border-slate-500/30">
            <Minus className="w-3.5 h-3.5 text-slate-500" />
            <span>Vegetation Activity Stable</span>
          </span>
        );
    }
  };

  const getChangeBadge = (cat: string) => {
    switch (cat) {
      case 'Improved':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
      case 'Declined':
        return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';
      case 'Stable':
        return 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30';
      default:
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. PERIOD SELECTOR & TREND BANNER */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <History className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Historical Vegetation Monitoring
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Track real Copernicus Sentinel-2 NDVI canopy changes over time
              </p>
            </div>
          </div>
        </div>

        {/* Period Selector Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl">
          {[
            { label: '30 Days', days: 30 },
            { label: '60 Days', days: 60 },
            { label: '90 Days', days: 90 },
            { label: '6 Months', days: 180 },
            { label: '1 Year', days: 365 },
          ].map((p) => (
            <button
              key={p.days}
              type="button"
              onClick={() => onPeriodChange(p.days)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedPeriod === p.days
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. NDVI TIME-SERIES GRAPH */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Time-Series Timeline
            </span>
            <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
              Mean NDVI Over Time (Sentinel-2 L2A)
            </h4>
          </div>
          <div>{getTrendBadge(vegetationTrend)}</div>
        </div>

        {/* Chart Visualization */}
        {usableObs.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 text-xs">
            No clear Copernicus observations available in this date range. Try selecting a broader period (e.g. 90 Days or 6 Months).
          </div>
        ) : (
          <div className="space-y-4">
            {/* SVG Interactive Chart */}
            <div className="relative pt-6 pb-2">
              <div className="h-44 sm:h-56 w-full flex items-end justify-between gap-2 border-b border-l border-slate-200 dark:border-slate-700 px-3 pb-2 relative">
                {/* Reference Grid lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
                  <div className="border-b border-slate-400 text-[10px] pl-1">0.80 (Dense Healthy)</div>
                  <div className="border-b border-slate-400 text-[10px] pl-1">0.50 (Moderate Canopy)</div>
                  <div className="border-b border-slate-400 text-[10px] pl-1">0.20 (Low Vegetation)</div>
                  <div className="border-b border-slate-400 text-[10px] pl-1">0.00</div>
                </div>

                {usableObs.map((obs, idx) => {
                  const ndviHeight = Math.max(10, Math.min(100, Math.round((obs.meanNDVI / 0.9) * 100)));
                  const isSelected = activePoint?.id === obs.id;

                  return (
                    <div
                      key={obs.id || idx}
                      className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer"
                      onClick={() => {
                        setActivePoint(obs);
                        if (onSelectObservation) onSelectObservation(obs);
                      }}
                    >
                      {/* Bar / Node */}
                      <div
                        style={{ height: `${ndviHeight}%` }}
                        className={`w-full max-w-[28px] rounded-t-lg transition-all duration-300 flex flex-col justify-between items-center py-1 ${
                          isSelected
                            ? 'bg-gradient-to-t from-emerald-600 to-teal-400 ring-2 ring-emerald-400 shadow-md scale-105'
                            : obs.meanNDVI >= 0.5
                            ? 'bg-emerald-500 hover:bg-emerald-400'
                            : obs.meanNDVI >= 0.35
                            ? 'bg-lime-500 hover:bg-lime-400'
                            : 'bg-amber-500 hover:bg-amber-400'
                        }`}
                      >
                        <span className="text-[10px] font-black text-white px-0.5">
                          {obs.meanNDVI.toFixed(2)}
                        </span>
                      </div>

                      {/* Date label */}
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mt-2 truncate max-w-[50px] text-center">
                        {obs.formattedDate.split(',')[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Point Detail Card */}
            {activePoint && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-slate-900 dark:text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    Observation: {activePoint.formattedDate}
                  </div>
                  <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                    Mean NDVI: {activePoint.meanNDVI.toFixed(2)} &bull; Valid Coverage: {activePoint.validCoveragePercent}%
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    Cloud Cover: {activePoint.sceneCloudCover}% &bull; Stress Area: {activePoint.stressAreaPercentage}% &bull; Quality: {activePoint.dataQuality}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
                    {activePoint.moistureCondition}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. HISTORICAL COMPARISON (Observation A vs Observation B) */}
      {usableObs.length >= 2 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Compare Observations
              </span>
              <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                Two-Date Vegetation Difference Analysis
              </h4>
            </div>
          </div>

          {/* Comparison Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div>
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                Earlier Observation (A)
              </label>
              <select
                value={selectedObsAId}
                onChange={(e) => setSelectedObsAId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                {usableObs.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.formattedDate} (NDVI {o.meanNDVI.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                Recent Observation (B)
              </label>
              <select
                value={selectedObsBId}
                onChange={(e) => setSelectedObsBId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                {usableObs.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.formattedDate} (NDVI {o.meanNDVI.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Comparison Metrics Grid */}
          {comparison && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 block">NDVI Difference</span>
                  <div className={`text-xl font-black mt-1 ${comparison.ndviDifference >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {comparison.ndviDifference >= 0 ? `+${comparison.ndviDifference.toFixed(2)}` : comparison.ndviDifference.toFixed(2)}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 block">Percentage Change</span>
                  <div className={`text-xl font-black mt-1 ${comparison.percentageChange >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {comparison.percentageChange >= 0 ? `+${comparison.percentageChange}%` : `${comparison.percentageChange}%`}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 block">Stress Area Change</span>
                  <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                    {comparison.stressAreaDifference >= 0 ? `+${comparison.stressAreaDifference}%` : `${comparison.stressAreaDifference}%`}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 block">Valid Coverage Shift</span>
                  <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                    {comparison.validCoverageDifference >= 0 ? `+${comparison.validCoverageDifference}%` : `${comparison.validCoverageDifference}%`}
                  </div>
                </div>
              </div>

              {/* Farmer Friendly Summary Card */}
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                    <strong>Observation Summary:</strong> {comparison.summary}
                  </div>
                </div>

                {comparison.possibleCauses.length > 0 && (
                  <div className="pt-2 border-t border-emerald-500/20 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                      Possible Contributing Factors (Inspect on ground):
                    </span>
                    <ul className="list-disc list-inside space-y-0.5">
                      {comparison.possibleCauses.map((cause, cidx) => (
                        <li key={cidx}>{cause}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. SPATIAL VEGETATION CHANGE MAP & ZONES */}
      {comparison?.changeZones && comparison.changeZones.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Spatial Change Map
            </span>
            <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
              Detected In-Field Vegetation Shifts
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Identifies specific zones where canopy greenness changed significantly between observations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {comparison.changeZones.map((zone) => (
              <div
                key={zone.id}
                onClick={() => onSelectChangeZone && onSelectChangeZone(zone)}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-emerald-500/50 cursor-pointer transition-colors space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {zone.approxLocation}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border ${getChangeBadge(zone.category)}`}>
                    {zone.category}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1 text-center bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Prev NDVI</span>
                    <strong className="text-slate-700 dark:text-slate-300">{zone.previousNdvi.toFixed(2)}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Curr NDVI</span>
                    <strong className="text-slate-700 dark:text-slate-300">{zone.currentNdvi.toFixed(2)}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Difference</span>
                    <strong className={zone.ndviDifference >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {zone.ndviDifference >= 0 ? `+${zone.ndviDifference.toFixed(2)}` : zone.ndviDifference.toFixed(2)}
                    </strong>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">
                  {zone.statusNote}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
