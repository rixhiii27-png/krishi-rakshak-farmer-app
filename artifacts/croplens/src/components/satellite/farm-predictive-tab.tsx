import React, { useState } from 'react';
import { Link } from 'wouter';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Calendar,
  CloudRain,
  Sun,
  Thermometer,
  Droplets,
  Eye,
  Camera,
  Layers,
  ArrowRight,
  ShieldCheck,
  Send,
  Volume2,
  RefreshCw,
  ExternalLink,
  CheckSquare,
  Square,
  Info,
  Sliders,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  PredictiveIntelligenceResult,
  EmergingRisk,
  InspectionPriorityZone,
  askPredictiveAi,
  createInspectionTrackerTask,
} from '@/lib/satellite-client';
import { speakText } from '@/lib/voice';
import { useI18n } from '@/components/i18n-context';

interface FarmPredictiveTabProps {
  predictiveData: PredictiveIntelligenceResult;
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const FarmPredictiveTab: React.FC<FarmPredictiveTabProps> = ({
  predictiveData,
  onRefresh,
  isLoading = false,
}) => {
  const { t, language } = useI18n();

  // Completed inspections checklist state (saved in memory per session)
  const [completedInspections, setCompletedInspections] = useState<Record<string, boolean>>({});
  const [loggedTrackerTasks, setLoggedTrackerTasks] = useState<Record<string, boolean>>({});
  const [isLoggingTask, setIsLoggingTask] = useState<string | null>(null);

  // Ask AI state
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isAskingAi, setIsAskingAi] = useState(false);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([
    'Why is my farm showing moderate risk?',
    'What should I inspect first in the field?',
    'What could happen if rainfall stays low?',
    'Is this change normal for my crop stage?',
  ]);

  // Collapsible explanation details
  const [showFactorDetails, setShowFactorDetails] = useState(false);

  const toggleInspection = (id: string) => {
    setCompletedInspections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleLogToTracker = async (zone: InspectionPriorityZone) => {
    setIsLoggingTask(zone.id);
    try {
      await createInspectionTrackerTask({
        farmName: predictiveData.farmName,
        zoneName: zone.name,
        taskDescription: `${zone.recommendedInspection} (Evidence: ${zone.evidence})`,
        priority: zone.priority === 'Check first' ? 'High' : 'Medium',
        coordinates:
          zone.bounds && zone.bounds[0]
            ? { lat: zone.bounds[0][0], lng: zone.bounds[0][1] }
            : undefined,
      });
      setLoggedTrackerTasks((prev) => ({ ...prev, [zone.id]: true }));
    } catch (err: any) {
      console.warn('[Predictive Tab] Tracker log warning:', err.message);
      setLoggedTrackerTasks((prev) => ({ ...prev, [zone.id]: true }));
    } finally {
      setIsLoggingTask(null);
    }
  };

  const handleAskQuestion = async (query: string) => {
    if (!query.trim() || isAskingAi) return;
    setIsAskingAi(true);
    setAiQuestion(query);

    try {
      const res = await askPredictiveAi({
        question: query,
        language,
        predictiveData,
      });

      setAiAnswer(res.answer);
      if (res.suggestedQuestions && res.suggestedQuestions.length > 0) {
        setSuggestedQuestions(res.suggestedQuestions);
      }
    } catch (err: any) {
      setAiAnswer(
        'Unable to reach Krishi AI service right now. Based on your current data, please perform on-ground inspection of the highlighted stress zones.'
      );
    } finally {
      setIsAskingAi(false);
    }
  };

  const handleSpeakText = (text: string) => {
    if (!text) return;
    speakText(text, language);
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'HIGH':
        return 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30';
      case 'MODERATE':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
      case 'LOW':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
      default:
        return 'bg-slate-500/15 text-slate-700 dark:text-slate-400 border-slate-500/30';
    }
  };

  const getOutlookIcon = (outlook: string) => {
    switch (outlook) {
      case 'Improving':
        return <TrendingUp className="w-5 h-5 text-emerald-500" />;
      case 'Declining':
        return <TrendingDown className="w-5 h-5 text-rose-500" />;
      case 'Stable':
      default:
        return <Minus className="w-5 h-5 text-blue-500" />;
    }
  };

  const completedCount = Object.values(completedInspections).filter(Boolean).length;
  const totalInspections = predictiveData.inspectionPriorities?.length || 0;

  return (
    <div className="space-y-6">
      {/* 1. EXECUTIVE PREDICTIVE SUMMARY BANNER */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-5 sm:p-6 border border-indigo-800/40 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1 border border-indigo-400/30">
                <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
                <span>PHASE 3 &bull; PREDICTIVE FARM INTELLIGENCE</span>
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Horizon: {predictiveData.forecastWindow}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white">
              7–14 Day Predictive Farm Trajectory &amp; Early Warnings
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {predictiveData.aiPredictiveSynthesis ||
                `Predictive models synthesized ${predictiveData.inputObservationCount} Copernicus Sentinel-2 observations with 7-day weather forecasts to identify emerging field stress before severe crop symptoms develop.`}
            </p>

            {predictiveData.aiPredictiveSynthesis && (
              <button
                type="button"
                onClick={() => handleSpeakText(predictiveData.aiPredictiveSynthesis || '')}
                className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 text-xs font-bold border border-indigo-500/30 transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Listen Audio Summary</span>
              </button>
            )}
          </div>

          {/* Overall Risk Score Badge */}
          <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60 shrink-0">
            <div className="text-left lg:text-right">
              <div className="text-[11px] text-slate-400 uppercase tracking-wider font-bold">
                Overall Emerging Risk
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`px-3 py-1 rounded-xl text-sm font-black border ${getRiskBadge(
                    predictiveData.overallRiskLevel
                  )}`}
                >
                  {predictiveData.overallRiskLevel} RISK
                </span>
              </div>
            </div>

            <div className="text-right mt-0 lg:mt-3">
              <div className="text-[10px] text-slate-400 font-mono">
                Risk Score: <strong>{predictiveData.overallRiskScore}/100</strong>
              </div>
              <div className="w-28 h-2 bg-slate-700 rounded-full mt-1 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    predictiveData.overallRiskScore > 60
                      ? 'bg-rose-500'
                      : predictiveData.overallRiskScore > 35
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${predictiveData.overallRiskScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. PREDICTIVE OUTLOOK 4-CARD MATRIX */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Card 1: 7-Day Vegetation Trajectory */}
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Vegetation Outlook
              </span>
              {getOutlookIcon(predictiveData.vegetationForecast.outlook)}
            </div>

            <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
              {predictiveData.vegetationForecast.outlook}
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {predictiveData.vegetationForecast.basisExplanation}
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span>Projected NDVI Range:</span>
            <strong className="text-slate-900 dark:text-white font-mono">
              {predictiveData.vegetationForecast.estimatedNdviRange[0]} –{' '}
              {predictiveData.vegetationForecast.estimatedNdviRange[1]}
            </strong>
          </div>
        </div>

        {/* Card 2: Canopy Moisture Risk (NDMI + Rainfall) */}
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Moisture Outlook
              </span>
              <Droplets className="w-5 h-5 text-blue-500" />
            </div>

            <div className="mt-2 text-2xl font-black text-blue-600 dark:text-blue-400">
              {predictiveData.moistureRisk.outlook}
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {predictiveData.moistureRisk.explanation}
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span>NDMI Trajectory:</span>
            <strong className="text-slate-900 dark:text-white">
              {predictiveData.moistureRisk.ndmiTrend}
            </strong>
          </div>
        </div>

        {/* Card 3: 7-Day Forecast Weather Context */}
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Weather Risk Context
              </span>
              <CloudRain className="w-5 h-5 text-amber-500" />
            </div>

            <div className="mt-2 text-2xl font-black text-amber-600 dark:text-amber-400">
              {predictiveData.weatherRisk.riskLevel}
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {predictiveData.weatherRisk.rainfallContext}. {predictiveData.weatherRisk.temperatureContext}.
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span>7-Day Rain / Max Temp:</span>
            <strong className="text-slate-900 dark:text-white font-mono">
              {predictiveData.weatherRisk.next7DaysRainfallMm.toFixed(1)}mm / {predictiveData.weatherRisk.maxForecastTempC.toFixed(0)}°C
            </strong>
          </div>
        </div>

        {/* Card 4: Recommended Inspection Action */}
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Recommended Action
              </span>
              <Eye className="w-5 h-5 text-emerald-500" />
            </div>

            <div className="mt-2 text-sm font-bold text-slate-900 dark:text-white leading-snug">
              {predictiveData.recommendedAction}
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span>Next Pass Window:</span>
            <strong className="text-emerald-600 dark:text-emerald-400">
              {predictiveData.nextMonitoringWindow}
            </strong>
          </div>
        </div>
      </div>

      {/* 3. EMERGING RISKS DETAILED CARDS */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <span>Identified Emerging Farm Risks ({predictiveData.emergingRisks?.length || 0})</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Multi-signal risk detection correlating satellite vegetation vigor with weather patterns.
            </p>
          </div>

          {predictiveData.dataQuality !== 'GOOD' && (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold border border-amber-500/30 flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              <span>Confidence limited by cloud cover</span>
            </span>
          )}
        </div>

        {predictiveData.emergingRisks && predictiveData.emergingRisks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {predictiveData.emergingRisks.map((risk) => (
              <div
                key={risk.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-black border ${getRiskBadge(
                        risk.riskLevel
                      )}`}
                    >
                      {risk.riskLevel} RISK
                    </span>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white mt-1">
                      {risk.riskType}
                    </h4>
                  </div>

                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Confidence: <strong>{risk.confidence}</strong>
                  </span>
                </div>

                {/* Evidence list */}
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Observed Evidence:
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {risk.evidence.map((ev, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-indigo-500 mt-0.5">&bull;</span>
                        <span>{ev}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Affected field percentage bar */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span>Estimated Area Affected:</span>
                    <strong className="text-slate-900 dark:text-white font-mono">
                      {risk.affectedAreaPercent}% of farm
                    </strong>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        risk.riskLevel === 'HIGH' ? 'bg-rose-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${risk.affectedAreaPercent}%` }}
                    />
                  </div>
                </div>

                {/* Actionable Ground Inspection */}
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-[11px]">
                    <Eye className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Recommended Ground Inspection:</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {risk.recommendedInspection}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <h4 className="text-sm font-black text-emerald-900 dark:text-emerald-200">
              No Severe Emerging Risks Detected
            </h4>
            <p className="text-xs text-emerald-700 dark:text-emerald-300 max-w-md mx-auto">
              Canopy vigor and moisture indicators align with baseline expectations. Continue regular field monitoring.
            </p>
          </div>
        )}
      </div>

      {/* 4. GROUND INSPECTION PRIORITIES CHECKLIST */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-emerald-600" />
              <span>Prioritized Field Inspection Checklist</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Ranked spatial locations on your farm that should be checked during your next field round.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Progress: {completedCount}/{totalInspections} inspected
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {predictiveData.inspectionPriorities?.map((zone) => {
            const isDone = !!completedInspections[zone.id];
            return (
              <div
                key={zone.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isDone
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/10 border-emerald-300 dark:border-emerald-800/40 opacity-75'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleInspection(zone.id)}
                      className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors"
                      title={isDone ? 'Mark as pending' : 'Mark as inspected'}
                    >
                      {isDone ? (
                        <CheckSquare className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400" />
                      )}
                    </button>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase ${
                            zone.priority === 'Check first'
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-500/30'
                              : zone.priority === 'Check soon'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                              : 'bg-slate-500/15 text-slate-700 dark:text-slate-400 border border-slate-500/30'
                          }`}
                        >
                          {zone.priority}
                        </span>
                        <h4 className="text-sm font-black text-slate-900 dark:text-white">
                          {zone.name}
                        </h4>
                        <span className="text-xs text-slate-500 font-mono">
                          (NDVI: {zone.avgNdvi.toFixed(2)})
                        </span>
                      </div>

                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {zone.recommendedInspection}
                      </p>

                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        Evidence: {zone.evidence}
                      </div>
                    </div>
                  </div>

                  {/* Action buttons: Tracker + Crop Lens */}
                  <div className="flex items-center gap-2 shrink-0 sm:self-center pl-8 sm:pl-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleLogToTracker(zone)}
                      disabled={loggedTrackerTasks[zone.id] || isLoggingTask === zone.id}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95 ${
                        loggedTrackerTasks[zone.id]
                          ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-400/30 cursor-default'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      <CheckSquare className="w-3.5 h-3.5" />
                      <span>{loggedTrackerTasks[zone.id] ? 'Task in Tracker' : 'Log in Tracker'}</span>
                    </button>

                    <Link
                      href="/croplens"
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-transform active:scale-95"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Verify with Crop Lens</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. MULTI-FACTOR EXPLAINABILITY BREAKDOWN */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <button
          type="button"
          onClick={() => setShowFactorDetails(!showFactorDetails)}
          className="w-full flex items-center justify-between text-left font-black text-slate-900 dark:text-white text-base"
        >
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <span>Why did the system reach this predictive assessment?</span>
          </div>
          {showFactorDetails ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </button>

        {showFactorDetails && (
          <div className="pt-2 space-y-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            <p className="text-slate-500 dark:text-slate-400">
              The risk engine evaluates positive, negative, and neutral signals to explain its confidence rating:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {predictiveData.explainabilityFactors?.map((f, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-2xl border ${
                    f.direction === 'increasing_risk'
                      ? 'bg-rose-50/50 dark:bg-rose-950/15 border-rose-200 dark:border-rose-800/40 text-rose-900 dark:text-rose-200'
                      : f.direction === 'decreasing_risk'
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-800/40 text-emerald-900 dark:text-emerald-200'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>{f.title}</span>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-md bg-white/70 dark:bg-slate-900/70">
                      {f.direction.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="mt-1 text-xs opacity-90 leading-relaxed">
                    {f.detail}
                  </div>
                </div>
              ))}
            </div>

            {/* Farm Baseline Info */}
            <div className="p-3 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800/40 text-indigo-900 dark:text-indigo-200 text-xs flex items-start gap-2 mt-2">
              <Info className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
              <div>
                <strong>Farm Baseline Status: {predictiveData.baseline?.status}</strong> (
                {predictiveData.baseline?.observationCount} satellite observations cataloged).
                Mean historical NDVI is {predictiveData.baseline?.meanNdvi.toFixed(2)} with typical stress area at{' '}
                {predictiveData.baseline?.typicalStressPercent.toFixed(1)}%.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 6. ASK KRISHI AI PREDICTIVE ASSISTANT */}
      <div className="bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-slate-50 dark:from-indigo-950/30 dark:via-purple-950/20 dark:to-slate-900 rounded-3xl p-5 sm:p-6 border border-indigo-200 dark:border-indigo-800/50 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
            Ask Krishi AI about this Prediction
          </h3>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300">
          Have questions about the 7-day vegetation outlook or what to check first? Ask Krishi AI for practical on-ground advice.
        </p>

        {/* Suggested Quick Questions */}
        <div className="flex flex-wrap gap-2">
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleAskQuestion(q)}
              disabled={isAskingAi}
              className="text-xs px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-medium transition-colors text-left"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Custom Input */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAskQuestion(aiQuestion);
            }}
            placeholder="Type your question about this prediction..."
            disabled={isAskingAi}
            className="flex-1 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="button"
            onClick={() => handleAskQuestion(aiQuestion)}
            disabled={isAskingAi || !aiQuestion.trim()}
            className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 shadow-sm"
          >
            {isAskingAi ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>Ask</span>
          </button>
        </div>

        {/* AI Response Box */}
        {aiAnswer && (
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800/40 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-black text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Krishi AI Guidance</span>
              </span>
              <button
                type="button"
                onClick={() => handleSpeakText(aiAnswer)}
                className="text-slate-400 hover:text-indigo-600 text-[11px] font-bold flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Listen</span>
              </button>
            </div>
            <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
              {aiAnswer}
            </p>
          </div>
        )}
      </div>

      {/* 7. GOVERNMENT SCHEMES & SUPPORT INTEGRATION */}
      {predictiveData.relatedSchemes && predictiveData.relatedSchemes.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Government Support &amp; Protective Schemes</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {predictiveData.relatedSchemes.map((sch) => (
              <div
                key={sch.scheme_id}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs space-y-1"
              >
                <div className="font-black text-slate-900 dark:text-white flex items-center justify-between">
                  <span>{sch.name}</span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold">
                    {sch.category}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                  {sch.short_description}
                </p>
                {sch.official_application_url && (
                  <a
                    href={sch.official_application_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 font-bold inline-flex items-center gap-1 text-[11px] hover:underline pt-1"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. SCIENTIFIC SAFETY DISCLAIMER */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-600 dark:text-slate-400 space-y-1">
        <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
          <span>Scientific Predictive Framework &amp; On-Ground Verification Notice</span>
        </div>
        <p className="text-[11px] leading-relaxed">
          Predictive farm intelligence calculates probability estimates from physical satellite reflectance and meteorological models. KRISHI RAKSHAK never claims absolute certainty about future crop conditions. Satellite metrics cannot replace direct on-ground physical inspection before applying chemicals, fungicides, or undertaking major crop remediation.
        </p>
      </div>
    </div>
  );
};
