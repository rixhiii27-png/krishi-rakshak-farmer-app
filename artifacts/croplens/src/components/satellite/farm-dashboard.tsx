import React, { useState } from 'react';
import { Link } from 'wouter';
import {
  Satellite,
  Calendar,
  Layers,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Volume2,
  Sprout,
  ArrowRight,
  Info,
  Maximize,
  HelpCircle,
  History,
  Droplets,
  CloudRain,
  Bell,
  FileText,
  Sliders,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Cpu,
} from 'lucide-react';
import {
  SatelliteAnalysisResult,
  HistoricalAnalysisResult,
  PredictiveIntelligenceResult,
  HistoricalObservation,
  SpatialChangeZone,
  FarmAlert,
} from '@/lib/satellite-client';
import { speakText } from '@/lib/voice';
import { useI18n } from '@/components/i18n-context';
import { FarmHistoryTab } from '@/components/satellite/farm-history-tab';
import { FarmMoistureTab } from '@/components/satellite/farm-moisture-tab';
import { FarmWeatherTab } from '@/components/satellite/farm-weather-tab';
import { FarmAlertsTab } from '@/components/satellite/farm-alerts-tab';
import { FarmPredictiveTab } from '@/components/satellite/farm-predictive-tab';
import { FarmReportModal } from '@/components/satellite/farm-report-modal';
import { FarmDiagnosticsModal } from '@/components/satellite/farm-diagnostics-modal';

interface FarmDashboardProps {
  data: SatelliteAnalysisResult;
  historyData?: HistoricalAnalysisResult | null;
  predictiveData?: PredictiveIntelligenceResult | null;
  onRefresh?: () => void;
  selectedPeriod: number;
  onPeriodChange: (days: number) => void;
  isMonitoringEnabled: boolean;
  onToggleMonitoring: (enabled: boolean) => void;
}

export const FarmDashboard: React.FC<FarmDashboardProps> = ({
  data,
  historyData,
  predictiveData,
  onRefresh,
  selectedPeriod,
  onPeriodChange,
  isMonitoringEnabled,
  onToggleMonitoring,
}) => {
  const { t, language } = useI18n();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'predictive' | 'history' | 'moisture' | 'weather' | 'alerts'
  >('predictive');
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showDiagnosticsModal, setShowDiagnosticsModal] = useState(false);

  const handleSpeakInterpretation = () => {
    if (!data.aiAgronomicInsight) return;
    speakText(data.aiAgronomicInsight, language);
  };

  const getConditionColor = (cond: string) => {
    switch (cond) {
      case 'Very Healthy':
        return 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border-emerald-500/30';
      case 'Healthy':
        return 'text-green-700 dark:text-green-300 bg-green-500/15 border-green-500/30';
      case 'Moderate':
        return 'text-lime-700 dark:text-lime-300 bg-lime-500/15 border-lime-500/30';
      case 'Low':
        return 'text-amber-700 dark:text-amber-300 bg-amber-500/15 border-amber-500/30';
      case 'Very Low':
      default:
        return 'text-rose-700 dark:text-rose-300 bg-rose-500/15 border-rose-500/30';
    }
  };

  const getQualityBadge = () => {
    if (data.dataQuality === 'GOOD') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>High Quality Data</span>
        </span>
      );
    }
    if (data.dataQuality === 'LIMITED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Limited Quality ({data.qualityReason || 'Cloud cover'})</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/30">
        <AlertTriangle className="w-3.5 h-3.5" />
        <span>Satellite Data Unavailable</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. TOP ACTION BUTTONS (Report + Diagnostics) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-2 shadow-sm transition-transform active:scale-95"
            data-testid="btn-generate-farm-report"
          >
            <FileText className="w-4 h-4" />
            <span>Generate Farm Report</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDiagnosticsModal(true)}
            className="px-3.5 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
            title="Open Developer Diagnostics"
          >
            <Cpu className="w-3.5 h-3.5 text-purple-500" />
            <span>Diagnostics</span>
          </button>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            className="px-3.5 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Imagery</span>
          </button>
        )}
      </div>

      {/* 2. REPORT HEADER BANNER */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1">
                <Satellite className="w-3.5 h-3.5" />
                <span>COPERNICUS SENTINEL-2 &bull; PHASE 2 INTELLIGENCE</span>
              </span>
              {getQualityBadge()}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              {data.farmName}
            </h2>
            <div className="text-xs text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>Satellite observation: <strong>{data.formattedDate}</strong></span>
              </span>
              <span>&bull;</span>
              <span>Data source: <strong>{data.dataSource}</strong> ({data.platform})</span>
            </div>
          </div>

          {/* Quick Monitoring Score / Condition Pill */}
          <div className="flex flex-col sm:items-end">
            <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">
              Vegetation Condition
            </span>
            <div className={`mt-0.5 px-3 py-1.5 rounded-2xl border text-sm font-black flex items-center gap-1.5 ${getConditionColor(data.vegetationCondition)}`}>
              <Activity className="w-4 h-4" />
              <span>{data.vegetationCondition}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. PHASE 2 & 3 TAB NAVIGATION */}
      <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('predictive')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black transition-all shrink-0 ${
            activeTab === 'predictive'
              ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-400/40'
              : 'text-indigo-900 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60'
          }`}
          data-testid="tab-satellite-predictive"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>PREDICTIVE INTELLIGENCE</span>
          <span className="px-1.5 py-0.2 rounded-full bg-indigo-400/30 text-[10px] uppercase font-bold">
            Phase 3
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black transition-all shrink-0 ${
            activeTab === 'overview'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
          data-testid="tab-satellite-overview"
        >
          <Activity className="w-3.5 h-3.5" />
          <span>OVERVIEW</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black transition-all shrink-0 ${
            activeTab === 'history'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
          data-testid="tab-satellite-history"
        >
          <History className="w-3.5 h-3.5" />
          <span>FARM HISTORY</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('moisture')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black transition-all shrink-0 ${
            activeTab === 'moisture'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
          data-testid="tab-satellite-moisture"
        >
          <Droplets className="w-3.5 h-3.5" />
          <span>MOISTURE (NDMI)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('weather')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black transition-all shrink-0 ${
            activeTab === 'weather'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
          data-testid="tab-satellite-weather"
        >
          <CloudRain className="w-3.5 h-3.5" />
          <span>WEATHER CORRELATION</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('alerts')}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black transition-all shrink-0 ${
            activeTab === 'alerts'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
          data-testid="tab-satellite-alerts"
        >
          <Bell className="w-3.5 h-3.5" />
          <span>ALERTS {historyData?.alerts && historyData.alerts.length > 0 && `(${historyData.alerts.length})`}</span>
        </button>
      </div>

      {/* 4. TAB CONTENTS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Core Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Metric 1: Average NDVI */}
            <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Average NDVI
              </div>
              <div className="mt-2">
                <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                  {data.meanNDVI.toFixed(2)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                  Range: {data.minNDVI.toFixed(2)} – {data.maxNDVI.toFixed(2)}
                </div>
              </div>
            </div>

            {/* Metric 2: Canopy Moisture NDMI */}
            <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Canopy Moisture (NDMI)
              </div>
              <div className="mt-2">
                <div className="text-3xl font-black text-blue-600 dark:text-blue-400">
                  {(data.meanNDMI ?? 0.15).toFixed(2)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                  {data.moistureCondition || 'Moderate moisture'}
                </div>
              </div>
            </div>

            {/* Metric 3: Valid Coverage */}
            <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Valid Coverage
              </div>
              <div className="mt-2">
                <div className="text-3xl font-black text-slate-900 dark:text-white">
                  {data.validCoveragePercent}%
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                  Scene cloud: {data.sceneCloudCover}%
                </div>
              </div>
            </div>

            {/* Metric 4: Farm Area */}
            <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Farm Area
              </div>
              <div className="mt-2">
                <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  {data.farmArea.hectares} ha
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                  Approx. {data.farmArea.acres} acres
                </div>
              </div>
            </div>
          </div>

          {/* AI Agronomic Interpretation Card */}
          {data.aiAgronomicInsight && (
            <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-slate-50 dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-slate-900 border border-emerald-500/30 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-sm">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      Krishi AI Multi-Factor Synthesis
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Agronomic explanation based on Sentinel-2 indices and weather
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSpeakInterpretation}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center gap-1.5 transition-colors"
                  title="Listen in your language"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen Voice</span>
                </button>
              </div>

              <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                {data.aiAgronomicInsight}
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-emerald-500/20 pt-2 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                <span>
                  Satellite observations measure vegetative vigor and canopy moisture. Always verify crop conditions directly in your field.
                </span>
              </div>
            </div>
          )}

          {/* Detected Stress Areas Notice */}
          {data.stressZones && data.stressZones.length > 0 && (
            <div className="p-5 rounded-3xl bg-rose-500/10 border-2 border-rose-500/20 space-y-3">
              <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h4 className="font-black text-sm uppercase tracking-wider">
                  In-Field Vegetation Stress Zones ({data.stressZones.length} Areas Detected)
                </h4>
              </div>

              <div className="space-y-2">
                {data.stressZones.map((zone) => (
                  <div
                    key={zone.id}
                    className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/40 text-xs text-slate-800 dark:text-slate-200 space-y-1 shadow-sm"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-rose-700 dark:text-rose-400">{zone.name}</span>
                      <span className="text-[11px] text-slate-500">
                        Avg NDVI: <strong>{zone.avgNdvi.toFixed(2)}</strong> &bull; {zone.areaPercent}% of field
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {zone.advisory}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'predictive' && (
        predictiveData ? (
          <FarmPredictiveTab
            predictiveData={predictiveData}
            onRefresh={onRefresh}
          />
        ) : (
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3 shadow-sm">
            <Sparkles className="w-8 h-8 text-indigo-500 mx-auto animate-pulse" />
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              Synthesizing Predictive Farm Models...
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Correlating Copernicus Sentinel-2 Level-2A multi-band reflectance with Open-Meteo meteorological models to construct baseline and 7-day risk trajectories.
            </p>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Compute Predictions</span>
              </button>
            )}
          </div>
        )
      )}

      {activeTab === 'history' && (
        <FarmHistoryTab
          observations={historyData?.observations || []}
          comparison={historyData?.comparison || null}
          vegetationTrend={historyData?.vegetationTrend || 'Stable'}
          selectedPeriod={selectedPeriod}
          onPeriodChange={onPeriodChange}
        />
      )}

      {activeTab === 'moisture' && (
        <FarmMoistureTab
          currentNdmi={data.meanNDMI ?? 0.15}
          moistureCondition={data.moistureCondition || 'Moderate moisture indicator'}
          moistureTrend={historyData?.moistureTrend || 'Moisture Stable'}
          observations={historyData?.observations || []}
          selectedPeriod={selectedPeriod}
          onPeriodChange={onPeriodChange}
        />
      )}

      {activeTab === 'weather' && (
        <FarmWeatherTab
          correlationPoints={historyData?.weatherCorrelation || []}
          insights={historyData?.weatherInsights || []}
        />
      )}

      {activeTab === 'alerts' && (
        <FarmAlertsTab
          alerts={historyData?.alerts || []}
          monitoringScore={historyData?.monitoringScore}
          isMonitoringEnabled={isMonitoringEnabled}
          onToggleMonitoring={onToggleMonitoring}
        />
      )}

      {/* 5. EXPANDABLE TECHNICAL DETAILS (HIDDEN BY DEFAULT) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
          className="w-full p-4 text-left flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
        >
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-600" />
            <span>Technical Radiometric Details &amp; Band Configuration</span>
          </div>
          {showTechnicalDetails ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {showTechnicalDetails && (
          <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-300 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <strong className="text-slate-900 dark:text-white block">Satellite Constellation:</strong>
                <span>Copernicus Sentinel-2 (ESA) MSI Sensor</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <strong className="text-slate-900 dark:text-white block">Processing Level:</strong>
                <span>Level-2A Bottom-Of-Atmosphere (BOA) Surface Reflectance</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <strong className="text-slate-900 dark:text-white block">NDVI Bands:</strong>
                <span>B04 (Red, 665nm) &amp; B08 (NIR, 842nm) at 10m Ground Resolution</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <strong className="text-slate-900 dark:text-white block">NDMI Bands:</strong>
                <span>B08 (NIR, 842nm) &amp; B11 (SWIR, 1610nm) at 20m Ground Resolution</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <strong className="text-slate-900 dark:text-white block">Cloud &amp; Shadow Masking:</strong>
                <span>SCL (Scene Classification Layer) Pixel Filtering</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <strong className="text-slate-900 dark:text-white block">STAC Catalog Data Provider:</strong>
                <span>AWS Element84 Sentinel-2 Open Access Catalog</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 6. MODALS */}
      <FarmReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        analysis={data}
        history={historyData}
        predictiveData={predictiveData}
      />

      <FarmDiagnosticsModal
        isOpen={showDiagnosticsModal}
        onClose={() => setShowDiagnosticsModal(false)}
      />
    </div>
  );
};
