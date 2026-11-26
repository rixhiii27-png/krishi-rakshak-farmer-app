import React from 'react';
import {
  CloudRain,
  Sun,
  Thermometer,
  Wind,
  Info,
  Layers,
  Calendar,
  Sparkles,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';
import { WeatherCorrelationPoint } from '@/lib/satellite-client';

interface FarmWeatherTabProps {
  correlationPoints: WeatherCorrelationPoint[];
  insights: string[];
  rainfallContext?: string;
}

export const FarmWeatherTab: React.FC<FarmWeatherTabProps> = ({
  correlationPoints,
  insights,
  rainfallContext,
}) => {
  return (
    <div className="space-y-6">
      {/* 1. WEATHER + SATELLITE HERO BANNER */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1">
                <CloudRain className="w-3.5 h-3.5" />
                <span>METEOROLOGICAL INTEGRATION</span>
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              Weather + Satellite Correlation
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Cross-references Copernicus Sentinel-2 canopy greenness and moisture signals with actual on-ground precipitation and temperatures from Open-Meteo.
            </p>
          </div>
        </div>
      </div>

      {/* 2. CRITICAL SCIENTIFIC SAFETY NOTICE (CORRELATION != CAUSATION) */}
      <div className="p-4 rounded-3xl bg-amber-500/10 border-2 border-amber-500/20 text-slate-900 dark:text-slate-100 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed">
          <strong className="text-amber-900 dark:text-amber-300 block mb-0.5">
            Important Interpretation Guardrail:
          </strong>
          Vegetation and weather relationships are reported as observed correlations, not definitive proofs of causation. Observed decline during low rainfall periods indicates that water stress is a potential contributing factor, but physical field verification for pests, diseases, or soil compaction is necessary.
        </div>
      </div>

      {/* 3. SATELLITE + WEATHER INSIGHTS */}
      {insights.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Sparkles className="w-4 h-4" />
            </span>
            <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
              Observed Weather Correlation Insights
            </h4>
          </div>

          <div className="space-y-2">
            {insights.map((insight, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 leading-relaxed flex items-start gap-2.5"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <span>{insight}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. COMBINED TIMELINE TABLE & CARDS */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Integrated Timeline
          </span>
          <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
            Observation Dates vs Rainfall & Temperature
          </h4>
        </div>

        {correlationPoints.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 text-xs">
            No correlated weather and satellite observation points available for this period.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {correlationPoints.map((pt, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/80 pb-2">
                  <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{pt.date}</span>
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                    {pt.condition}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {/* Satellite Metrics */}
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Canopy (NDVI)
                    </span>
                    <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                      {pt.ndvi !== undefined ? pt.ndvi.toFixed(2) : '—'}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Moisture (NDMI)
                    </span>
                    <span className="text-sm font-black text-blue-600 dark:text-blue-400">
                      {pt.ndmi !== undefined ? pt.ndmi.toFixed(2) : '—'}
                    </span>
                  </div>

                  {/* Weather Metrics */}
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase">
                      <CloudRain className="w-3 h-3 text-blue-500" />
                      <span>Daily Rain</span>
                    </span>
                    <span className="text-sm font-black text-slate-900 dark:text-white">
                      {pt.rainfallMm} mm
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase">
                      <Thermometer className="w-3 h-3 text-amber-500" />
                      <span>Max Temp</span>
                    </span>
                    <span className="text-sm font-black text-slate-900 dark:text-white">
                      {pt.maxTempC}°C
                    </span>
                  </div>
                </div>

                {pt.correlationObservation && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight pt-1">
                    {pt.correlationObservation}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
