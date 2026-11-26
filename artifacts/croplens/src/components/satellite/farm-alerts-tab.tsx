import React, { useState } from 'react';
import {
  Bell,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  TrendingDown,
  Activity,
  ShieldCheck,
  Radio,
  ExternalLink,
  ChevronRight,
  Info,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { FarmAlert, MonitoringScore } from '@/lib/satellite-client';

interface FarmAlertsTabProps {
  alerts: FarmAlert[];
  monitoringScore?: MonitoringScore;
  isMonitoringEnabled: boolean;
  onToggleMonitoring: (enabled: boolean) => void;
  onSelectAlert?: (alert: FarmAlert) => void;
}

export const FarmAlertsTab: React.FC<FarmAlertsTabProps> = ({
  alerts,
  monitoringScore,
  isMonitoringEnabled,
  onToggleMonitoring,
  onSelectAlert,
}) => {
  const [selectedAlert, setSelectedAlert] = useState<FarmAlert | null>(null);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'VEGETATION STRESS':
        return <TrendingDown className="w-5 h-5 text-rose-500" />;
      case 'MOISTURE CHANGE':
        return <Droplets className="w-5 h-5 text-blue-500" />;
      case 'RAPID CHANGE':
        return <Activity className="w-5 h-5 text-amber-500" />;
      case 'DATA QUALITY WARNING':
      default:
        return <AlertTriangle className="w-5 h-5 text-slate-500" />;
    }
  };

  const getConfidenceBadge = (conf: 'Low' | 'Medium' | 'High') => {
    switch (conf) {
      case 'High':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
            High Confidence
          </span>
        );
      case 'Medium':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
            Medium Confidence
          </span>
        );
      case 'Low':
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-500/15 text-slate-800 dark:text-slate-300 border border-slate-500/30">
            Low Confidence
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. MONITORING SCORE & AUTOMATIC MONITORING TOGGLE BANNER */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span>CONTINUOUS SATELLITE MONITORING</span>
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              Automated Farm Stress Detection
            </h3>
            <p className="text-xs text-slate-300 max-w-xl">
              Continuously screens upcoming Copernicus Sentinel-2 observations (&lt;30% cloud) to alert you to significant vegetation or moisture shifts.
            </p>
          </div>

          {/* Toggle Button */}
          <div className="flex flex-col sm:items-end gap-2 bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-200">
                {isMonitoringEnabled ? 'Monitoring Active' : 'Monitoring Disabled'}
              </span>
              <button
                type="button"
                onClick={() => onToggleMonitoring(!isMonitoringEnabled)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isMonitoringEnabled ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    isMonitoringEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            <span className="text-[10px] text-slate-400 text-right">
              {isMonitoringEnabled
                ? 'Farm will be evaluated upon each new clear satellite pass'
                : 'Tap switch to enable automatic observation checks'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. KRISHI RAKSHAK MONITORING SCORE (ANALYTICAL INDICATOR) */}
      {monitoringScore && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Composite Analytics
              </span>
              <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                KRISHI RAKSHAK Monitoring Score
              </h4>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {monitoringScore.score}/100
              </span>
              <span className="px-2.5 py-1 rounded-xl text-xs font-black bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
                {monitoringScore.rating}
              </span>
            </div>
          </div>

          {/* Breakdown Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[10px] text-slate-500 uppercase block font-bold">Vegetation Vigor</span>
              <strong className="text-sm font-black text-slate-900 dark:text-white mt-0.5 block">
                {monitoringScore.breakdown.vegetationVigor}/30
              </strong>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[10px] text-slate-500 uppercase block font-bold">Moisture Retention</span>
              <strong className="text-sm font-black text-slate-900 dark:text-white mt-0.5 block">
                {monitoringScore.breakdown.moistureRetention}/30
              </strong>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[10px] text-slate-500 uppercase block font-bold">Spatial Stability</span>
              <strong className="text-sm font-black text-slate-900 dark:text-white mt-0.5 block">
                {monitoringScore.breakdown.spatialStability}/25
              </strong>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[10px] text-slate-500 uppercase block font-bold">Weather Resilience</span>
              <strong className="text-sm font-black text-slate-900 dark:text-white mt-0.5 block">
                {monitoringScore.breakdown.weatherResilience}/15
              </strong>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-[11px] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>{monitoringScore.disclaimer}</span>
          </div>
        </div>
      )}

      {/* 3. ALERTS LIST */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Automated Notifications
            </span>
            <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
              Farm Health Alerts ({alerts.length})
            </h4>
          </div>
        </div>

        {alerts.length === 0 ? (
          <div className="p-8 text-center bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs flex flex-col items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            <span className="font-bold">No significant vegetation or moisture stress detected.</span>
            <span className="text-[11px] text-slate-600 dark:text-slate-400">
              Farm conditions remain stable across analyzed Copernicus Sentinel-2 observations.
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                onClick={() => {
                  setSelectedAlert(alert);
                  if (onSelectAlert) onSelectAlert(alert);
                }}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-emerald-500/40 transition-colors cursor-pointer space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm shrink-0">
                      {getAlertIcon(alert.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                          {alert.type}
                        </span>
                        {getConfidenceBadge(alert.confidence)}
                      </div>
                      <h5 className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                        {alert.title}
                      </h5>
                    </div>
                  </div>

                  <span className="text-[11px] font-bold text-slate-500 shrink-0">
                    {alert.formattedDate}
                  </span>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {alert.message}
                </p>

                {alert.affectedPercentage > 0 && (
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <span>Monitored farm area affected: <strong>{alert.affectedPercentage}%</strong></span>
                  </div>
                )}

                {/* Field Inspection Advisory */}
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Field Action:</strong> {alert.recommendedInspection}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
